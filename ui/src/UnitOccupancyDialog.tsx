import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Autocomplete,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import {
  todayInTimezone,
  type CampingProfile,
  type UnitOccupancyEvent,
} from '@camping/contracts'
import { skipToken } from '@reduxjs/toolkit/query'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from './app/theme'
import {
  closeWorkspaceDialog,
  openWorkspaceDialog,
  replaceWorkspaceDialog,
} from './app/workspaceDialog'
import Calendar from './components/Calendar'
import LucideIcon from './components/LucideIcon'
import {
  useAccommodationTypesQuery,
  useAccommodationUnitsQuery,
  useUnitOccupancyQuery,
} from './services/api'
import { monthKey, monthRange } from './services/calendar'
import {
  formatCalendarDate,
  formatCalendarDateRange,
} from './services/dateFormatting'
import { formatMoney } from './services/money'
import { occupiesDate } from './services/calendarEvents'

type Selection = {
  kind: 'unit-occupancy'
  unitId?: string
  month?: string
  date?: string
}

type EventSelection = { key: string; focus: boolean }
const eventKinds = ['reservation', 'stay', 'block'] as const

export default function UnitOccupancyDialog({
  profile,
  selection,
}: {
  profile: CampingProfile
  selection: Selection
}) {
  const { t, i18n } = useTranslation()
  const [eventSelection, setEventSelection] = useState<EventSelection | null>(
    null,
  )
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const units = useAccommodationUnitsQuery()
  const types = useAccommodationTypesQuery()
  const unitsReady = units.isSuccess && types.isSuccess
  const options = unitsReady ? (units.currentData ?? []) : []
  const unit = options.find(({ id }) => id === selection.unitId)
  const typeNames = new Map(
    types.currentData?.map(({ id, name }) => [id, name]),
  )
  const localToday = todayInTimezone(profile.timezone)
  const month = selection.month ?? monthKey(localToday)
  const range = monthRange(month)
  const occupancy = useUnitOccupancyQuery(
    unit
      ? { unitId: unit.id, checkInDate: range.start, checkOutDate: range.end }
      : skipToken,
    { refetchOnMountOrArgChange: true },
  )
  const today = occupancy.currentData?.today ?? localToday
  const date = selection.date?.startsWith(month)
    ? selection.date
    : monthKey(today) === month
      ? today
      : range.start
  const events = occupancy.currentData?.events ?? []
  const dayEvents = events.filter((event) => occupiesDate(event, date))
  const dateLabel = formatCalendarDate(date, i18n.language, { style: 'full' })
  const unitLabel = (option: (typeof options)[number]) =>
    [option.name, typeNames.get(option.typeId)].filter(Boolean).join(' · ')
  const change = (patch: Partial<Selection>) =>
    replaceWorkspaceDialog({ ...selection, ...patch })

  return (
    <Dialog
      open
      fullScreen={fullScreen}
      fullWidth
      maxWidth="lg"
      aria-labelledby="unit-occupancy-title"
      onClose={closeWorkspaceDialog}
    >
      <DialogTitle id="unit-occupancy-title">
        {t('unitOccupancy.title')}
      </DialogTitle>
      <DialogContent dividers>
        <Stack {...uiProps.stackStandard}>
          {unitsReady && options.length > 0 && (
            <Box sx={uiStyles.unitOccupancyToolbar}>
              <Autocomplete
                fullWidth
                size="small"
                options={options}
                openText={t('common.open')}
                closeText={t('common.close')}
                clearText={t('common.clear')}
                value={unit ?? null}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                getOptionLabel={unitLabel}
                onChange={(_, value) => {
                  setEventSelection(null)
                  change({ unitId: value?.id })
                }}
                renderInput={(params) => (
                  <TextField {...params} label={t('unitOccupancy.unit')} />
                )}
              />
              {unit && (
                <Button
                  onClick={() => {
                    setEventSelection(null)
                    const date = todayInTimezone(profile.timezone)
                    const currentMonth = monthKey(date)
                    change({ month: currentMonth, date })
                    if (month === currentMonth && date !== today)
                      void occupancy.refetch()
                  }}
                >
                  {t('calendar.today')}
                </Button>
              )}
            </Box>
          )}
          {(units.isLoading || types.isLoading) && (
            <Typography role="status">{t('common.loading')}</Typography>
          )}
          {(units.isError || types.isError) && (
            <Alert
              severity="error"
              action={
                <Button
                  onClick={() => {
                    void units.refetch()
                    void types.refetch()
                  }}
                >
                  {t('common.retry')}
                </Button>
              }
            >
              {t('unitOccupancy.loadError')}
            </Alert>
          )}
          {unitsReady && !unit && (
            <Typography color="text.secondary">
              {t(
                options.length
                  ? 'unitOccupancy.chooseUnit'
                  : 'unitOccupancy.noUnits',
              )}
            </Typography>
          )}
          {unit && (
            <Box sx={uiStyles.unitOccupancyGrid}>
              <Stack {...uiProps.stackStandard}>
                <Calendar
                  mode="single"
                  month={month}
                  today={today}
                  selectedDate={date}
                  days={Object.fromEntries(
                    range.days
                      .filter((day) => day.inMonth)
                      .map((day) => {
                        const kinds = fullScreen
                          ? new Set(
                              events
                                .filter((event) =>
                                  occupiesDate(event, day.date),
                                )
                                .map((event) => event.kind),
                            )
                          : []
                        return [
                          day.date,
                          {
                            label: [...kinds]
                              .map((kind) => t(`unitOccupancy.${kind}`))
                              .join(', '),
                          },
                        ]
                      }),
                  )}
                  events={{
                    items: occupancy.isError
                      ? []
                      : events.map((event) => {
                          const category = t(`unitOccupancy.${event.kind}`)
                          return {
                            id: `${event.kind}:${event.id}`,
                            kind: event.kind,
                            startDate: event.startDate,
                            endDate: event.endDate,
                            label:
                              event.kind === 'block'
                                ? category
                                : event.responsibleName,
                            accessibleLabel:
                              event.kind === 'block'
                                ? category
                                : `${event.responsibleName} · ${category}`,
                          }
                        }),
                    onSelect: (event, eventDate) => {
                      setEventSelection({ key: event.id, focus: true })
                      change({ date: eventDate })
                    },
                  }}
                  disabled={!occupancy.currentData || occupancy.isError}
                  onMonthChange={(nextMonth) => {
                    setEventSelection(null)
                    change({ month: nextMonth, date: undefined })
                  }}
                  onChange={(nextDate) => {
                    const matchingEvents = fullScreen
                      ? events.filter((event) => occupiesDate(event, nextDate))
                      : []
                    const event =
                      matchingEvents.length === 1
                        ? matchingEvents[0]
                        : undefined
                    setEventSelection(
                      event
                        ? { key: `${event.kind}:${event.id}`, focus: true }
                        : null,
                    )
                    change({ date: nextDate })
                  }}
                />
                <Stack {...uiProps.rowMedium} useFlexGap sx={uiStyles.wrapRow}>
                  {eventKinds.map((kind) => (
                    <Typography
                      key={kind}
                      variant="caption"
                      sx={uiStyles.unitOccupancyLegend(kind)}
                    >
                      {t(`unitOccupancy.${kind}`)}
                    </Typography>
                  ))}
                </Stack>
              </Stack>
              <Stack
                component="section"
                aria-labelledby="unit-occupancy-day"
                {...uiProps.stackMedium}
              >
                <Typography component="h2" id="unit-occupancy-day" variant="h3">
                  {dateLabel}
                </Typography>
                {occupancy.isFetching && !occupancy.currentData && (
                  <Typography role="status">{t('common.loading')}</Typography>
                )}
                {occupancy.isError && (
                  <Alert
                    severity="error"
                    action={
                      <Button onClick={() => void occupancy.refetch()}>
                        {t('common.retry')}
                      </Button>
                    }
                  >
                    {t('unitOccupancy.eventsError')}
                  </Alert>
                )}
                {occupancy.currentData &&
                  !occupancy.isError &&
                  (dayEvents.length === 0 ? (
                    <Typography color="text.secondary">
                      {t(
                        events.length
                          ? 'unitOccupancy.emptyDay'
                          : 'unitOccupancy.emptyMonth',
                      )}
                    </Typography>
                  ) : (
                    <Box key={`${unit.id}:${date}`}>
                      {dayEvents.map((event) => {
                        const key = `${event.kind}:${event.id}`
                        return (
                          <OccupancyEvent
                            key={key}
                            event={event}
                            today={today}
                            unit={unitLabel(unit)}
                            selection={
                              eventSelection?.key === key
                                ? eventSelection
                                : null
                            }
                            onExpand={(expanded) =>
                              setEventSelection(
                                expanded ? { key, focus: false } : null,
                              )
                            }
                          />
                        )
                      })}
                    </Box>
                  ))}
              </Stack>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeWorkspaceDialog}>{t('common.close')}</Button>
      </DialogActions>
    </Dialog>
  )
}

function OccupancyEvent({
  event,
  today,
  unit,
  selection,
  onExpand,
}: {
  event: UnitOccupancyEvent
  today: string
  unit: string
  selection: EventSelection | null
  onExpand: (expanded: boolean) => void
}) {
  const { t, i18n } = useTranslation()
  const summaryId = useId()
  const detailsId = useId()
  const summaryRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (selection?.focus) summaryRef.current?.focus()
  }, [selection])
  const formatted = (value: string) => formatCalendarDate(value, i18n.language)
  const title =
    event.kind === 'block' ? t('unitOccupancy.block') : event.responsibleName
  const category = t(`unitOccupancy.${event.kind}`)
  const status =
    event.kind === 'stay'
      ? t(`unitOccupancy.${event.status}`)
      : event.kind === 'reservation'
        ? t(`calendar.status.${event.status}`)
        : null
  const dates =
    event.kind === 'block'
      ? [
          [t('unitOccupancy.blockStart'), formatted(event.startDate)],
          [t('unitOccupancy.blockEnd'), formatted(event.endDate)],
        ]
      : [
          [t('unitOccupancy.start'), formatted(event.startDate)],
          [
            t('unitOccupancy.estimatedDeparture'),
            formatted(
              event.kind === 'stay' ? event.estimatedDeparture : event.endDate,
            ),
          ],
          ...(event.kind === 'stay' && event.actualDeparture
            ? [
                [
                  t('unitOccupancy.actualDeparture'),
                  formatted(event.actualDeparture),
                ],
              ]
            : []),
        ]
  let facts = [[t('unitOccupancy.unit'), unit], ...dates]
  if (event.kind !== 'block') {
    const money = (amount: number) =>
      formatMoney(amount, event.account.currency, i18n.language)
    const { totalMinor, paidMinor, balanceMinor } = event.account
    facts = [
      ...facts,
      [t('stay.people'), String(event.adults + event.children + event.infants)],
      [t('stay.total'), money(totalMinor)],
      [t('stay.paid'), money(paidMinor)],
      [
        t(balanceMinor < 0 ? 'stay.credit' : 'stay.balance'),
        money(Math.abs(balanceMinor)),
      ],
    ]
  }
  const datesLabel = formatCalendarDateRange(
    event.startDate,
    event.kind === 'stay'
      ? (event.actualDeparture ?? event.estimatedDeparture)
      : event.endDate,
    today,
    i18n.language,
  )

  return (
    <Accordion
      disableGutters
      expanded={selection !== null}
      onChange={(_, expanded) => onExpand(expanded)}
      slotProps={{ transition: { unmountOnExit: true } }}
    >
      <AccordionSummary
        component="button"
        ref={summaryRef}
        id={summaryId}
        aria-controls={detailsId}
        expandIcon={<LucideIcon icon={ChevronDown} />}
        sx={uiStyles.unitOccupancyEventSummary}
      >
        <Stack {...uiProps.stackTight} sx={uiStyles.shrinkable}>
          <Typography
            component="span"
            variant="subtitle2"
            sx={uiStyles.wrappedText}
          >
            {title}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={uiStyles.unitOccupancyLegend(event.kind)}
          >
            {status ? `${category} · ${status}` : datesLabel}
          </Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <Stack {...uiProps.stackMedium}>
          <Box component="dl" sx={uiStyles.unitOccupancyFacts}>
            {facts.map(([label, value]) => (
              <Box key={label}>
                <Typography
                  component="dt"
                  variant="caption"
                  color="text.secondary"
                >
                  {label}
                </Typography>
                <Typography component="dd" variant="body2">
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>
          {event.kind === 'block' ? (
            <Typography variant="body2" sx={uiStyles.wrappedText}>
              {event.reason || t('unitOccupancy.noReason')}
            </Typography>
          ) : (
            <Box>
              <Button
                variant="outlined"
                onClick={() =>
                  openWorkspaceDialog(
                    event.kind === 'reservation'
                      ? { kind: 'reservation-detail', id: event.id }
                      : { kind: 'stay', id: event.id, action: 'detail' },
                  )
                }
              >
                {t(
                  event.kind === 'reservation'
                    ? 'unitOccupancy.viewReservation'
                    : 'unitOccupancy.viewStay',
                )}
              </Button>
            </Box>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  )
}
