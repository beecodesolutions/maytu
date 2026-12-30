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
import CalendarGuestRow from './CalendarGuestRow'
import SectionCard from './components/SectionCard'
import LucideIcon from './components/LucideIcon'
import {
  formatCalendarDate,
  formatCalendarDateRange,
} from './services/dateFormatting'
import { occupancyEventKey } from './services/calendarEvents'

export type EventSelection = { key: string; date: string; focus: boolean }
const eventKinds = ['reservation', 'stay', 'block'] as const

export function UnitOccupancyLegend({
  vehicleStorage = false,
}: { vehicleStorage?: boolean } = {}) {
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
          {t(
            vehicleStorage && kind === 'stay'
              ? 'vehicleStorage.status.checked_in'
              : `unitOccupancy.${kind}`,
          )}
        </Typography>
      ))}
    </Stack>
  )
}

export default function UnitOccupancyDetail({
  date,
  today,
  accommodationLabel,
  unitName,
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
  accommodationLabel: string
  unitName?: string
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
      flat
      title={formatCalendarDate(date, i18n.language, { style: 'full' })}
      subtitle={accommodationLabel}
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
            <Stack key={date} {...uiProps.stackMedium}>
              {events.map((event) => {
                const key = occupancyEventKey(event)
                const selected =
                  selection?.key === key && selection.date === date
                    ? selection
                    : null
                if (event.kind !== 'block') {
                  const isStay = event.kind === 'stay'
                  const statusLabel = event.vehicleLabel
                    ? isStay
                      ? t(
                          event.status === 'overdue'
                            ? 'vehicleStorage.overduePickup'
                            : event.status === 'closed'
                              ? 'vehicleStorage.status.checked_out'
                              : 'vehicleStorage.status.checked_in',
                        )
                      : t(`vehicleStorage.status.${event.status}`)
                    : isStay && event.status !== 'active'
                      ? t(`unitOccupancy.${event.status}`)
                      : t(
                          `calendar.status.${isStay ? 'checked_in' : event.status}`,
                        )
                  return (
                    <CalendarGuestRow
                      key={key}
                      event={
                        isStay
                          ? {
                              ...event,
                              endDate:
                                event.actualDeparture ??
                                event.estimatedDeparture,
                            }
                          : event
                      }
                      statusLabel={statusLabel}
                      onOpen={() =>
                        openWorkspaceDialog(
                          isStay
                            ? { kind: 'stay', id: event.id, action: 'detail' }
                            : { kind: 'reservation-detail', id: event.id },
                        )
                      }
                      identity={{
                        kind: event.vehicleLabel
                          ? 'vehicle_storage'
                          : 'individual',
                        label: unitName ?? '',
                      }}
                      today={today}
                      focusRequest={selected ?? undefined}
                    />
                  )
                }
                return (
                  <BlockEvent
                    key={key}
                    event={event}
                    today={today}
                    unitName={unitName}
                    selection={selected}
                    onExpand={(expanded) =>
                      onSelectionChange(
                        expanded ? { key, date, focus: false } : null,
                      )
                    }
                  />
                )
              })}
            </Stack>
          ))}
      </Stack>
    </SectionCard>
  )
}

function BlockEvent({
  event,
  today,
  unitName,
  selection,
  onExpand,
}: {
  event: Extract<UnitOccupancyEvent, { kind: 'block' }>
  today: string
  unitName?: string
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
  const facts = [
    ...(unitName ? [[t('unitOccupancy.unit'), unitName]] : []),
    [
      t('unitOccupancy.blockStart'),
      formatCalendarDate(event.startDate, i18n.language),
    ],
    [
      t('unitOccupancy.blockEnd'),
      formatCalendarDate(event.endDate, i18n.language),
    ],
  ]
  const datesLabel = formatCalendarDateRange(
    event.startDate,
    event.endDate,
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
            {t('unitOccupancy.block')}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={uiStyles.unitOccupancyLegend('block')}
          >
            {datesLabel}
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
          <Typography variant="body2" sx={uiStyles.wrappedText}>
            {event.reason || t('unitOccupancy.noReason')}
          </Typography>
        </Stack>
      </AccordionDetails>
    </Accordion>
  )
}
