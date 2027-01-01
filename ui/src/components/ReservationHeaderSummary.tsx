import { Box, Typography } from '@mui/material'
import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { AccommodationIdentityIcon } from '../AccommodationIdentity'
import { uiStyles } from '../app/theme'
import type { AccommodationIdentityKind } from '../services/accommodationIdentity'
import { GuestCountSummary, type GuestCounts } from './GuestCountFields'
import LucideIcon from './LucideIcon'
import ReservationDateSummary from './ReservationDateSummary'

export default function ReservationHeaderSummary({
  startDate,
  endDate,
  today,
  guestCounts,
  accommodation,
  responsibleName,
  vehiclePlate,
}: {
  startDate: string
  endDate: string
  today: string
  guestCounts?: GuestCounts
  accommodation?: { name: string; kind: AccommodationIdentityKind }
  responsibleName?: string
  vehiclePlate?: string
}) {
  const { t } = useTranslation()
  return (
    <Box
      role="group"
      aria-label={t('reservationCreate.headerSummary')}
      sx={uiStyles.reservationInlineSummary}
    >
      <ReservationDateSummary
        startDate={startDate}
        endDate={endDate}
        today={today}
        asChip
      />
      {guestCounts && <GuestCountSummary counts={guestCounts} compact />}
      {accommodation && (
        <Box sx={uiStyles.reservationDecisionChip}>
          <AccommodationIdentityIcon kind={accommodation.kind} />
          <Typography component="span" variant="subtitle2">
            {accommodation.name}
          </Typography>
        </Box>
      )}
      {responsibleName && (
        <Box
          role="group"
          aria-label={t('reservationCreate.responsibleGuest')}
          sx={uiStyles.reservationDecisionChip}
        >
          <LucideIcon
            icon={UserRound}
            fontSize="small"
            color="primary"
            aria-hidden
            sx={uiStyles.reservationInlineGuestIcon}
          />
          <Typography component="span" variant="subtitle2">
            {responsibleName}
          </Typography>
        </Box>
      )}
      {vehiclePlate && (
        <Box
          role="group"
          aria-label={t('checkIn.licensePlate')}
          sx={uiStyles.reservationDecisionChip}
        >
          <AccommodationIdentityIcon kind="vehicle_storage" />
          <Typography component="span" variant="subtitle2">
            {vehiclePlate}
          </Typography>
        </Box>
      )}
    </Box>
  )
}
