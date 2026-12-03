import type { ReservationQuoteCreate } from '@camping/contracts'

export function reservationGuestGroups(
  input: Pick<ReservationQuoteCreate, 'adults' | 'children' | 'infants'>,
) {
  return (['adults', 'children', 'infants'] as const)
    .filter((name) => input[name] > 0)
    .map((name) => ({ name, count: input[name] }))
}
