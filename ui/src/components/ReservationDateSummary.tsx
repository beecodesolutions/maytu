import { Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { reservationNights, reservationRangeDates } from '../reservations/dates'

type Props = {
  startDate: string
  endDate: string
  today: string
  announce?: boolean
}

export default function ReservationDateSummary({
  startDate,
  endDate,
  today,
  announce,
}: Props) {
  const { t, i18n } = useTranslation()
  const count = reservationNights(startDate, endDate)
  if (!count && !announce) return null
  return (
    <Typography
      component="p"
      variant="subtitle2"
      aria-live={announce ? 'polite' : undefined}
    >
      {count
        ? `${reservationRangeDates(startDate, endDate, today, i18n.language)} · ${t('reservationCreate.nights', { count })}`
        : ''}
    </Typography>
  )
}
