import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Stack,
  Typography,
} from '@mui/material'
import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import type { UnitOccupancyEvent } from '@camping/contracts'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from './app/theme'
import { openWorkspaceDialog } from './app/workspaceDialog'
import SectionCard from './components/SectionCard'
import LucideIcon from './components/LucideIcon'
import {
  formatCalendarDate,
  formatCalendarDateRange,
} from './services/dateFormatting'
import { occupancyEventKey } from './services/calendarEvents'
import { formatMoney } from './services/money'

export type EventSelection = { key: string; date: string; focus: boolean }
const eventKinds = ['reservation', 'stay', 'block'] as const

export function UnitOccupancyLegend() {
  const { t } = useTranslation()
  return (
    <Stack {...uiProps.rowMedium} useFlexGap sx={uiStyles.wrapRow}>
      <Typography variant="caption">
        <Box
          component="span"
          aria-hidden="true"
          sx={uiStyles.availabilityLegendMarker('free')}
        />
        {t('calendar.free')}
      </Typography>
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
  )
}

export default function UnitOccupancyDetail({
  date,
  today,
  unit,
  events,
  emptyMonth,
  loading,
  error,
  onRetry,
  selection,
  onSelectionChange,
}: {
  date: string
  today: string
  unit: string
  events?: UnitOccupancyEvent[]
  emptyMonth: boolean
  loading: boolean
  error: boolean
  onRetry: () => void
  selection: EventSelection | null
  onSelectionChange: (selection: EventSelection | null) => void
}) {
  const { t, i18n } = useTranslation()
  return (
    <SectionCard
      title={formatCalendarDate(date, i18n.language, { style: 'full' })}
      subtitle={unit}
    >
      <Stack {...uiProps.stackMedium} sx={uiStyles.dayDetailBox}>
        {loading && (
          <Typography role="status">{t('common.loading')}</Typography>
        )}
        {error && (
          <Alert
            severity="error"
            action={<Button onClick={onRetry}>{t('common.retry')}</Button>}
          >
            {t('unitOccupancy.eventsError')}
          </Alert>
        )}
        {events &&
          !error &&
          (events.length === 0 ? (
            <Typography color="text.secondary">
              {t(
                emptyMonth
                  ? 'unitOccupancy.emptyMonth'
                  : 'unitOccupancy.emptyDay',
              )}
            </Typography>
          ) : (
            <Box key={date}>
              {events.map((event) => {
                const key = occupancyEventKey(event)
                return (
                  <OccupancyEvent
                    key={key}
                    event={event}
                    today={today}
                    unit={unit}
                    selection={
                      selection?.key === key && selection.date === date
                        ? selection
                        : null
                    }
                    onExpand={(expanded) =>
                      onSelectionChange(
                        expanded ? { key, date, focus: false } : null,
                      )
                    }
                  />
                )
              })}
            </Box>
          ))}
      </Stack>
    </SectionCard>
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
