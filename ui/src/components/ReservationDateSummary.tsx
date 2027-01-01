import { Box, Typography } from '@mui/material'
import { CalendarDays } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { uiStyles } from '../app/theme'
import { reservationNights } from '../reservations/dates'
import { formatCalendarDateRange } from '../services/dateFormatting'
import LucideIcon from './LucideIcon'

type Props = {
  startDate: string
  endDate: string
  today: string
  announce?: boolean
  asChip?: boolean
}

export default function ReservationDateSummary({
  startDate,
  endDate,
  today,
  announce,
  asChip = false,
}: Props) {
  const { t, i18n } = useTranslation()
  const count = reservationNights(startDate, endDate)
  if (!count && !announce) return null
  const dateRange = count
    ? formatCalendarDateRange(startDate, endDate, today, i18n.language)
    : ''
  const nights = count ? ` · ${t('reservationCreate.nights', { count })}` : ''
  const dates = (
    <Typography
      component="p"
      variant="subtitle2"
      aria-live={announce ? 'polite' : undefined}
    >
      {asChip && count ? (
        <>
          <Box component="span" sx={uiStyles.desktopInline} aria-hidden>
            {dateRange}
          </Box>
          <Box component="span" sx={uiStyles.mobileOnlyInline} aria-hidden>
            {formatCalendarDateRange(startDate, endDate, today, i18n.language, {
              short: true,
            })}
          </Box>
          <Box component="span" sx={uiStyles.visuallyHidden}>
            {dateRange}
          </Box>
        </>
      ) : (
        dateRange
      )}
      {nights}
    </Typography>
  )
  if (!asChip) return dates

  return (
    <Box sx={uiStyles.reservationDecisionChip}>
      <LucideIcon
        icon={CalendarDays}
        fontSize="small"
        color="primary"
        aria-hidden
        sx={uiStyles.reservationInlineGuestIcon}
      />
      {dates}
    </Box>
  )
}
