import { Chip, ListItemButton, Stack, Typography } from '@mui/material'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { ReservationResponse } from '@camping/contracts'
import AccommodationIdentity from './AccommodationIdentity'
import { uiProps, uiStyles } from './app/theme'
import { openWorkspaceDialog } from './app/workspaceDialog'
import type { AccommodationIdentityValue } from './services/accommodationIdentity'
import { formatCalendarDateRange } from './services/dateFormatting'

type Props = {
  reservation: Pick<
    ReservationResponse,
    | 'id'
    | 'responsibleName'
    | 'status'
    | 'adults'
    | 'children'
    | 'infants'
    | 'checkInDate'
    | 'checkOutDate'
  >
  identity: AccommodationIdentityValue
  today: string
  focusRequest?: { focus: boolean }
}

export default function CalendarReservationRow({
  reservation,
  identity,
  today,
  focusRequest,
}: Props) {
  const { t, i18n } = useTranslation()
  const rowRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focusRequest?.focus) rowRef.current?.focus()
  }, [focusRequest])

  return (
    <ListItemButton
      ref={rowRef}
      disableGutters
      sx={uiStyles.dayDetailReservationButton}
      onClick={() =>
        openWorkspaceDialog({ kind: 'reservation-detail', id: reservation.id })
      }
    >
      <Stack {...uiProps.row} sx={uiStyles.availabilityCalendarStack}>
        <Typography sx={uiStyles.boldText}>
          {reservation.responsibleName}
        </Typography>
        <Chip size="small" label={t(`calendar.status.${reservation.status}`)} />
      </Stack>
      <AccommodationIdentity
        identity={identity}
        people={reservation.adults + reservation.children + reservation.infants}
      />
      <Typography variant="caption" color="text.secondary">
        {formatCalendarDateRange(
          reservation.checkInDate,
          reservation.checkOutDate,
          today,
          i18n.language,
        )}
      </Typography>
    </ListItemButton>
  )
}
