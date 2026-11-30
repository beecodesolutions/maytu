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
import { useId } from 'react'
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
import Calendar, { type CalendarDayStatus } from './components/Calendar'
import LucideIcon from './components/LucideIcon'
import {
  useAccommodationTypesQuery,
  useAccommodationUnitsQuery,
  useUnitOccupancyQuery,
} from './services/api'
import {
  dateFromIso,
  monthKey,
  monthRange,
  type CalendarDay,
} from './services/calendar'
import { formatMoney } from './services/money'

type Selection = {
  kind: 'unit-occupancy'
  unitId?: string
  month?: string
  date?: string
}

const eventKinds = ['reservation', 'stay', 'block', 'mixed'] as const

function eventsOnDate(events: UnitOccupancyEvent[], date: string) {
  return events.filter(
    ({ startDate, endDate }) => startDate <= date && date < endDate,
  )
}

function dayStatuses(
  days: CalendarDay[],
  events: UnitOccupancyEvent[],
  t: ReturnType<typeof useTranslation>['t'],
): Record<string, CalendarDayStatus> {
  return Object.fromEntries(
    days
      .filter(({ inMonth }) => inMonth)
      .map(({ date }) => {
        const kinds = [
          ...new Set(eventsOnDate(events, date).map(({ kind }) => kind)),
        ]
        if (kinds.length === 0)
          return [date, { label: t('unitOccupancy.emptyDay') }]
        return [
          date,
          {
            eventKind: kinds.length === 1 ? kinds[0] : 'mixed',
            label: kinds.map((kind) => t(`unitOccupancy.${kind}`)).join(', '),
          },
        ]
      }),
  )
}

export default function UnitOccupancyDialog({
  profile,
  selection,
}: {
  profile: CampingProfile
  selection: Selection
}) {
  const { t, i18n } = useTranslation()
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
  const dayEvents = eventsOnDate(events, date)
  const dateLabel = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'full',
    timeZone: 'UTC',
  }).format(dateFromIso(date))
  const unitLabel = (option: (typeof options)[number]) =>
    [option.name, typeNames.get(option.typeId)].filter(Boolean).join(' · ')
  const change = (patch: Partial<Selection>) =>
    replaceWorkspaceDialog({ ...selection, ...patch })

  return (
    <Dialog
      open
      fullScreen={fullScreen}
      fullWidth
      maxWidth="md"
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
                onChange={(_, value) => change({ unitId: value?.id })}
                renderInput={(params) => (
                  <TextField {...params} label={t('unitOccupancy.unit')} />
                )}
              />
              {unit && (
                <Button
                  onClick={() => {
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
                  label={t('unitOccupancy.title')}
                  month={month}
                  today={today}
                  selectedDate={date}
                  days={
                    occupancy.currentData && !occupancy.isError
                      ? dayStatuses(range.days, events, t)
                      : {}
                  }
                  disabled={!occupancy.currentData || occupancy.isError}
                  onMonthChange={(nextMonth) =>
                    change({ month: nextMonth, date: undefined })
                  }
                  onChange={(nextDate) => change({ date: nextDate })}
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
                      {dayEvents.map((event) => (
                        <OccupancyEvent
                          key={`${event.kind}:${event.id}`}
                          event={event}
                          unit={unitLabel(unit)}
                        />
                      ))}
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
  unit,
}: {
  event: UnitOccupancyEvent
  unit: string
}) {
  const { t, i18n } = useTranslation()
  const summaryId = useId()
  const detailsId = useId()
  const format = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
  const formatted = (value: string) => format.format(dateFromIso(value))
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
  const datesLabel = `${formatted(event.startDate)} – ${formatted(
    event.kind === 'stay'
      ? (event.actualDeparture ?? event.estimatedDeparture)
      : event.endDate,
  )}`

  return (
    <Accordion
      disableGutters
      slotProps={{ transition: { unmountOnExit: true } }}
    >
      <AccordionSummary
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
