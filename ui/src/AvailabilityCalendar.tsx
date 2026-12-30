import SectionCard from './components/SectionCard'
import { uiProps, uiStyles } from './app/theme'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Alert,
  Box,
  Button,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { skipToken } from '@reduxjs/toolkit/query'
import Calendar, { type CalendarDayStatus } from './components/Calendar'
import CalendarLegend from './components/CalendarLegend'
import UnitOccupancyDetail, {
  UnitOccupancyLegend,
  type EventSelection,
} from './UnitOccupancyDetail'
import {
  replaceReservationCalendarFilters,
  useReservationCalendarFilters,
} from './app/workspaceLocation'
import { occupiesDate, occupancyEventKey } from './services/calendarEvents'
import CalendarGuestRow from './CalendarGuestRow'
import { openWorkspaceDialog } from './app/workspaceDialog'
import { AccommodationIdentityIcon } from './AccommodationIdentity'
import { buildAccommodationIdentity } from './services/accommodationIdentity'
import type {
  AccommodationType,
  CampingProfile,
  ReservationResponse,
} from '@camping/contracts'
import { todayInTimezone } from '@camping/contracts'
import {
  useAccommodationTypesQuery,
  useAccommodationUnitsQuery,
  useAvailabilityQuery,
  useLazyReservationsQuery,
  useUnitOccupancyQuery,
} from './services/api'
import {
  addDays,
  aggregateAvailabilityTone,
  availabilityForDate,
  monthKey,
  monthRange,
  typeNameById,
  type AvailabilitySummary,
} from './services/calendar'
import { formatCalendarDate } from './services/dateFormatting'

type Props = { profile: CampingProfile; refreshKey?: number }
const allTypes = 'all'

type TypeAvailability = {
  type: AccommodationType
  summary: AvailabilitySummary
}

type Translate = ReturnType<typeof useTranslation>['t']

function statusLabel(
  tone: Exclude<AvailabilitySummary['tone'], 'unlimited'>,
  t: Translate,
) {
  if (tone === 'free') return t('calendar.free')
  if (tone === 'partial') return t('calendar.partial')
  return t('calendar.none')
}

function TypeSummary({ type, summary }: TypeAvailability) {
  const { t } = useTranslation()
  if (type.inventoryMode === 'individual' && summary.total === 1) {
    const status =
      summary.reserved > 0
        ? { label: t('calendar.occupiedUnit'), color: 'warning' as const }
        : summary.blocked > 0
          ? { label: t('calendar.blockedUnit'), color: 'error' as const }
          : { label: t('calendar.free'), color: 'success' as const }

    return (
      <Box sx={uiStyles.dayDetailChips}>
        <Chip {...status} size="small" />
      </Box>
    )
  }

  return summary.tone === 'unlimited' ? (
    <Typography variant="body2" color="text.secondary">
      {t(
        type.kind === 'vehicle_storage'
          ? 'vehicleStorage.expectedVehicles'
          : 'calendar.unlimitedReservations',
        { count: summary.reserved },
      )}
    </Typography>
  ) : (
    <Box sx={uiStyles.dayDetailChips}>
      <Chip
        label={t(
          type.inventoryMode === 'shared'
            ? 'pricing.freeBeds'
            : 'calendar.freeCount',
          {
            count: summary.available ?? 0,
          },
        )}
        color="success"
        size="small"
      />
      {summary.reserved > 0 && (
        <Chip
          label={t(
            type.inventoryMode === 'shared'
              ? 'pricing.occupiedBeds'
              : 'calendar.occupiedCount',
            {
              count: summary.reserved,
            },
          )}
          color="warning"
          size="small"
        />
      )}
      {summary.blocked > 0 && (
        <Chip
          label={t(
            type.inventoryMode === 'shared'
              ? 'pricing.blockedBeds'
              : 'calendar.blockedCount',
            {
              count: summary.blocked,
            },
          )}
          color="error"
          size="small"
        />
      )}
    </Box>
  )
}

function DayDetail({
  date,
  today,
  typeId,
  availability,
  availabilityPending,
  typeNames,
  typeModes,
  unitNames,
  singletonUnits,
}: {
  date: string
  today: string
  typeId: string | undefined
  availability: TypeAvailability[]
  availabilityPending: boolean
  typeNames: Map<string, string>
  typeModes: Map<string, string>
  unitNames: Map<string, string>
  singletonUnits: Map<string, string | null>
}) {
  const { t, i18n } = useTranslation()
  const [readReservations] = useLazyReservationsQuery()
  const [reservationState, setReservationState] = useState<{
    status: 'idle' | 'loading' | 'ready' | 'error'
    items: ReservationResponse[]
  }>({ status: 'loading', items: [] })
  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const items: ReservationResponse[] = []
        const statuses = new Set(['confirmed', 'checked_in'])
        let page = 1
        let total = 0
        do {
          const result = await readReservations({
            ...(typeId === undefined ? {} : { typeId }),
            checkInDate: date,
            checkOutDate: addDays(date, 1),
            page,
            pageSize: 100,
          }).unwrap()
          total = result.total
          items.push(
            ...result.items.filter((item) => statuses.has(item.status)),
          )
          page += 1
        } while ((page - 1) * 100 < total)
        if (active) setReservationState({ status: 'ready', items })
      } catch {
        if (active) setReservationState({ status: 'error', items: [] })
      }
    })()
    return () => {
      active = false
    }
  }, [readReservations, date, typeId])
  const currentReservations = reservationState.items
  return (
    <SectionCard
      flat
      titleId="calendar-day-detail-title"
      title={formatCalendarDate(date, i18n.language, { style: 'full' })}
    >
      <Box sx={uiStyles.dayDetailBox}>
        {availabilityPending && (
          <Typography color="text.secondary">{t('common.loading')}</Typography>
        )}
        {availability.length > 0 && (
          <Box sx={uiStyles.dayDetailTypes(typeId === undefined)}>
            {availability.map(({ type, summary }) => (
              <Stack
                key={type.id}
                {...(typeId === undefined
                  ? uiProps.stackSmall
                  : uiProps.rowMedium)}
                useFlexGap
                sx={
                  typeId === undefined
                    ? undefined
                    : uiStyles.dayDetailFilteredType
                }
              >
                <Typography
                  component="span"
                  variant={typeId === undefined ? 'body1' : 'h3'}
                  sx={typeId === undefined ? uiStyles.boldText : undefined}
                >
                  <Box component="span" sx={uiStyles.inventoryLabel}>
                    <AccommodationIdentityIcon
                      kind={
                        type.inventoryMode === 'unlimited'
                          ? 'camping'
                          : 'individual'
                      }
                    />
                    {type.name}
                  </Box>
                </Typography>
                <TypeSummary type={type} summary={summary} />
              </Stack>
            ))}
          </Box>
        )}
        {reservationState.status === 'loading' && (
          <Typography color="text.secondary">{t('common.loading')}</Typography>
        )}
        {reservationState.status === 'error' && (
          <Alert severity="error">{t('calendar.detailError')}</Alert>
        )}
        {reservationState.status === 'ready' &&
          currentReservations.length === 0 && (
            <Typography color="text.secondary">
              {t('calendar.noReservations')}
            </Typography>
          )}
        <Stack {...uiProps.stackMedium}>
          {currentReservations.map((reservation) => (
            <CalendarGuestRow
              key={reservation.id}
              event={{
                ...reservation,
                vehicleLabel:
                  reservation.kind === 'vehicle_storage'
                    ? [reservation.licensePlate, reservation.vehicleDescription]
                        .filter(Boolean)
                        .join(' · ')
                    : undefined,
                startDate: reservation.checkInDate,
                endDate: reservation.checkOutDate,
              }}
              statusLabel={t(
                reservation.kind === 'vehicle_storage'
                  ? `vehicleStorage.status.${reservation.status}`
                  : `calendar.status.${reservation.status}`,
              )}
              onOpen={() =>
                openWorkspaceDialog({
                  kind: 'reservation-detail',
                  id: reservation.id,
                })
              }
              today={today}
              identity={buildAccommodationIdentity({
                reservation,
                unitOnly: typeId !== undefined,
                showUnit:
                  reservation.unitId === null ||
                  singletonUnits.get(reservation.accommodationTypeId) !==
                    reservation.unitId,
                typeNames,
                typeModes,
                unitNames,
                labels: {
                  accommodation: t('home.accommodation'),
                  freeCamping: t('home.freeCamping'),
                  unknownUnit: t('home.unknownUnit'),
                },
              })}
            />
          ))}
        </Stack>
      </Box>
    </SectionCard>
  )
}

export default function AvailabilityCalendar({
  profile,
  refreshKey = 0,
}: Props) {
  const { t } = useTranslation()
  const theme = useTheme()
  const compact = useMediaQuery(theme.breakpoints.down('sm'))
  const filters = useReservationCalendarFilters()
  const today = todayInTimezone(profile.timezone)
  const visibleDate = filters.date ?? today
  const month = monthKey(visibleDate)
  const [eventSelection, setEventSelection] = useState<EventSelection | null>(
    null,
  )
  const range = useMemo(() => monthRange(month), [month])
  const types = useAccommodationTypesQuery()
  const units = useAccommodationUnitsQuery()
  const enabledTypes = (types.currentData ?? []).filter((type) => type.enabled)
  const linkedUnit = (units.currentData ?? []).find(
    (unit) => unit.id === filters.unitId && unit.typeId === filters.typeId,
  )
  const displayedType = (types.currentData ?? []).find(
    (type) => type.id === filters.typeId && (type.enabled || linkedUnit),
  )
  const activeTypeId = displayedType?.id
  const unitOptions = activeTypeId
    ? (units.currentData ?? []).filter(
        (unit) =>
          unit.typeId === activeTypeId &&
          (unit.enabled || unit.id === linkedUnit?.id),
      )
    : []
  const unit =
    unitOptions.find(({ id }) => id === filters.unitId) ??
    (unitOptions.length === 1 ? unitOptions[0] : undefined)
  const unitName = unitOptions.length > 1 ? unit?.name : undefined
  const accommodationLabel = displayedType
    ? unitName && unitName !== displayedType.name
      ? `${unitName} · ${displayedType.name}`
      : displayedType.name
    : undefined
  const availability = useAvailabilityQuery(
    {
      checkInDate: range.start,
      checkOutDate: range.end,
      ...(activeTypeId === undefined ? {} : { typeId: activeTypeId }),
    },
    { skip: Boolean(unit) || !types.currentData?.length },
  )
  const occupancy = useUnitOccupancyQuery(
    unit
      ? { unitId: unit.id, checkInDate: range.start, checkOutDate: range.end }
      : skipToken,
    { refetchOnMountOrArgChange: true },
  )
  const occupancyToday = occupancy.currentData?.today ?? today
  const events = occupancy.isError ? [] : (occupancy.currentData?.events ?? [])
  const daysEvents = events.filter((event) => occupiesDate(event, visibleDate))
  const selectableTypes =
    displayedType && !displayedType.enabled
      ? [...enabledTypes, displayedType]
      : enabledTypes
  const updateDate = (nextDate: string) =>
    replaceReservationCalendarFilters({ ...filters, date: nextDate })
  const selectType = (typeId?: string) => {
    setEventSelection(null)
    replaceReservationCalendarFilters({ typeId, date: filters.date })
  }
  const unitNames = useMemo(
    () => new Map((units.data ?? []).map((unit) => [unit.id, unit.name])),
    [units.data],
  )
  const singletonUnits = useMemo(() => {
    const byType = new Map<string, string | null>()
    for (const unit of units.currentData ?? []) {
      if (!unit.enabled) continue
      byType.set(unit.typeId, byType.has(unit.typeId) ? null : unit.id)
    }
    return byType
  }, [units.currentData])
  const typeNames = useMemo(() => typeNameById(types.data ?? []), [types.data])
  const typeModes = useMemo(
    () =>
      new Map((types.data ?? []).map((type) => [type.id, type.inventoryMode])),
    [types.data],
  )
  const displayedTypes = displayedType ? [displayedType] : enabledTypes
  const availabilityByType = new Map(
    availability.currentData?.types.map((item) => [item.typeId, item]),
  )
  const availabilityByDate = range.days
    .filter((day) => day.inMonth)
    .map(({ date }) => ({
      date,
      typeSummaries: displayedTypes.flatMap((type) => {
        const summary = availabilityForDate(
          availabilityByType.get(type.id),
          date,
        )
        return summary ? [{ type, summary }] : []
      }),
    }))

  const days: Record<string, CalendarDayStatus> = {}
  for (const { date, typeSummaries } of availabilityByDate) {
    const summaries = typeSummaries.map(({ summary }) => summary)
    const tone = displayedType
      ? summaries[0]?.tone
      : aggregateAvailabilityTone(summaries)
    if (tone === 'unlimited') {
      days[date] = {}
    } else if (tone) {
      days[date] = { tone, label: statusLabel(tone, t) }
    } else if (!displayedType && availability.currentData) {
      days[date] = { label: t('calendar.noData') }
    }
  }

  const occupancyDays: Record<string, CalendarDayStatus> = {}
  if (unit) {
    for (const { date, inMonth } of range.days) {
      if (!inMonth) continue
      const kinds = new Set(
        events
          .filter((event) => occupiesDate(event, date))
          .map((event) => event.kind),
      )
      occupancyDays[date] = kinds.size
        ? {
            ...(kinds.has('reservation') && {
              tone: 'none',
              hideMarkers: true,
            }),
            label: [...kinds]
              .map((kind) => t(`unitOccupancy.${kind}`))
              .join(', '),
          }
        : occupancy.currentData && !occupancy.isError
          ? { tone: 'free', label: t('calendar.free') }
          : {}
    }
  }

  return (
    <Box sx={uiStyles.availabilityWorkspace}>
      <SectionCard
        flat
        title={t('calendar.title')}
        subtitle={t('navigation.reservationsHelp')}
      >
        <Box sx={uiStyles.availabilityToolbar}>
          {Boolean(types.currentData?.length) && (
            <Box sx={uiStyles.availabilityTypeFilters}>
              <Button
                variant={activeTypeId ? 'outlined' : 'contained'}
                size="small"
                aria-pressed={!activeTypeId}
                onClick={() => selectType()}
              >
                {t('calendar.allTypes')}
              </Button>
              <TextField
                select
                size="small"
                fullWidth
                label={t('reservationCreate.type')}
                value={activeTypeId ?? ''}
                disabled={selectableTypes.length === 0}
                onChange={(event) => selectType(event.target.value)}
              >
                {selectableTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id}>
                    <Stack
                      component="span"
                      {...uiProps.rowSmall}
                      sx={uiStyles.alignCenter}
                    >
                      <AccommodationIdentityIcon
                        kind={
                          type.inventoryMode === 'unlimited'
                            ? 'camping'
                            : 'individual'
                        }
                      />
                      <Typography component="span" noWrap>
                        {type.name}
                      </Typography>
                    </Stack>
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          )}
          {unitOptions.length > 1 && (
            <TextField
              select
              size="small"
              label={t('unitOccupancy.unit')}
              slotProps={uiProps.selectWithEmptyOption}
              sx={uiStyles.availabilityUnitFilter}
              value={unit?.id ?? ''}
              onChange={(event) => {
                setEventSelection(null)
                replaceReservationCalendarFilters({
                  ...filters,
                  unitId: event.target.value || undefined,
                })
              }}
            >
              <MenuItem value="">{t('unitOccupancy.allUnits')}</MenuItem>
              {unitOptions.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </TextField>
          )}
          <Button
            size="small"
            sx={uiStyles.availabilityToday}
            disabled={!types.currentData?.length}
            onClick={() => {
              setEventSelection(null)
              const date = todayInTimezone(profile.timezone)
              updateDate(date)
              if (unit && monthKey(date) === month && date !== occupancyToday)
                void occupancy.refetch()
            }}
          >
            {t('calendar.today')}
          </Button>
        </Box>
        <Stack {...uiProps.stackMedium} sx={uiStyles.calendarSurface}>
          {Boolean(types.currentData?.length) && (
            <Box component="section">
              <Calendar
                mode="single"
                reserveEventSpace
                today={unit ? occupancyToday : today}
                month={month}
                selectedDate={visibleDate}
                onMonthChange={(nextMonth) => {
                  setEventSelection(null)
                  updateDate(
                    nextMonth === monthKey(today) ? today : `${nextMonth}-01`,
                  )
                }}
                onChange={(nextDate) => {
                  const matches =
                    unit && compact
                      ? events.filter((event) => occupiesDate(event, nextDate))
                      : []
                  const event = matches.length === 1 ? matches[0] : undefined
                  setEventSelection(
                    event
                      ? {
                          key: occupancyEventKey(event),
                          date: nextDate,
                          focus: true,
                        }
                      : null,
                  )
                  updateDate(nextDate)
                }}
                days={unit ? occupancyDays : days}
                disabled={Boolean(
                  unit && (!occupancy.currentData || occupancy.isError),
                )}
                events={
                  unit
                    ? {
                        items: events.map((event) => {
                          const category = t(
                            event.kind === 'stay' && event.vehicleLabel
                              ? event.status === 'closed'
                                ? 'vehicleStorage.status.checked_out'
                                : 'vehicleStorage.status.checked_in'
                              : `unitOccupancy.${event.kind}`,
                          )
                          return {
                            id: occupancyEventKey(event),
                            kind: event.kind,
                            startDate: event.startDate,
                            endDate: event.endDate,
                            label:
                              event.kind === 'block'
                                ? category
                                : (event.vehicleLabel ?? event.responsibleName),
                            accessibleLabel:
                              event.kind === 'block'
                                ? category
                                : `${event.vehicleLabel ?? event.responsibleName} · ${category}`,
                          }
                        }),
                        onSelect: (event, date) => {
                          setEventSelection({
                            key: event.id,
                            date,
                            focus: true,
                          })
                          updateDate(date)
                        },
                      }
                    : undefined
                }
              />
            </Box>
          )}
          {unit ? (
            <UnitOccupancyLegend
              vehicleStorage={displayedType?.kind === 'vehicle_storage'}
            />
          ) : (
            <CalendarLegend />
          )}
        </Stack>
        {(types.isLoading ||
          availability.isLoading ||
          (activeTypeId && units.isLoading)) && (
          <Typography color="text.secondary">{t('common.loading')}</Typography>
        )}
        {(types.isError ||
          (!unit && availability.isError) ||
          (activeTypeId && units.isError)) && (
          <Alert
            severity="error"
            action={
              <Button
                onClick={() => {
                  if (types.isError) void types.refetch()
                  if (units.isError) void units.refetch()
                  if (!unit && availability.isError) void availability.refetch()
                }}
              >
                {t('common.retry')}
              </Button>
            }
          >
            {t(
              activeTypeId && units.isError
                ? 'unitOccupancy.loadError'
                : 'calendar.loadError',
            )}
          </Alert>
        )}
        {!types.isLoading && !types.isError && selectableTypes.length === 0 && (
          <Alert severity="info">{t('calendar.empty')}</Alert>
        )}
      </SectionCard>
      {unit && accommodationLabel ? (
        <UnitOccupancyDetail
          key={unit.id}
          date={visibleDate}
          today={occupancyToday}
          accommodationLabel={accommodationLabel}
          unitName={unitName}
          events={occupancy.currentData ? daysEvents : undefined}
          emptyMonth={events.length === 0}
          loading={occupancy.isFetching && !occupancy.currentData}
          error={occupancy.isError}
          onRetry={() => void occupancy.refetch()}
          selection={eventSelection}
          onSelectionChange={setEventSelection}
        />
      ) : (
        Boolean(types.currentData?.length) && (
          <DayDetail
            key={`${visibleDate}:${activeTypeId ?? allTypes}:${refreshKey}`}
            date={visibleDate}
            today={today}
            typeId={activeTypeId}
            availability={
              availabilityByDate.find(({ date }) => date === visibleDate)
                ?.typeSummaries ?? []
            }
            availabilityPending={
              availability.isFetching && !availability.currentData
            }
            typeNames={typeNames}
            typeModes={typeModes}
            unitNames={unitNames}
            singletonUnits={singletonUnits}
          />
        )
      )}
    </Box>
  )
}
