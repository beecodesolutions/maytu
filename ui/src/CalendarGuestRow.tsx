import { Chip, ListItemButton, Stack, Typography } from '@mui/material'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import AccommodationIdentity from './AccommodationIdentity'
import { uiProps, uiStyles } from './app/theme'
import type { AccommodationIdentityValue } from './services/accommodationIdentity'
import { formatCalendarDateRange } from './services/dateFormatting'

type Props = {
  event: {
    responsibleName: string
    vehicleLabel?: string
    adults: number
    children: number
    infants: number
    startDate: string
    endDate: string
  }
  statusLabel: string
  onOpen: () => void
  identity: AccommodationIdentityValue
  today: string
  focusRequest?: { focus: boolean }
}

export default function CalendarGuestRow({
  event,
  statusLabel,
  onOpen,
  identity,
  today,
  focusRequest,
}: Props) {
  const { i18n } = useTranslation()
  const rowRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focusRequest?.focus) rowRef.current?.focus()
  }, [focusRequest])

  return (
    <ListItemButton
      ref={rowRef}
      disableGutters
      sx={uiStyles.dayDetailReservationButton}
      onClick={onOpen}
    >
      <Stack {...uiProps.row} sx={uiStyles.availabilityCalendarStack}>
        <Typography sx={uiStyles.boldText}>
          {event.vehicleLabel ?? event.responsibleName}
        </Typography>
        <Chip size="small" label={statusLabel} />
      </Stack>
      <AccommodationIdentity
        identity={identity}
        people={
          event.vehicleLabel
            ? undefined
            : event.adults + event.children + event.infants
        }
      />
      <Typography variant="caption" color="text.secondary">
        {formatCalendarDateRange(
          event.startDate,
          event.endDate,
          today,
          i18n.language,
        )}
      </Typography>
    </ListItemButton>
  )
}
