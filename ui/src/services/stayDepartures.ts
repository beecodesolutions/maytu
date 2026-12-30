import type { Stay } from '@camping/contracts'

type DatedStay = Pick<Stay, 'closure' | 'estimatedDeparture'>

export function checkoutDepartureDate(
  stay: Pick<Stay, 'reservationId' | 'estimatedDeparture' | 'kind'> | undefined,
  directDeparture: string,
): string {
  return stay?.reservationId && stay.kind !== 'vehicle_storage'
    ? stay.estimatedDeparture
    : directDeparture
}

export function groupStayDepartures<T extends DatedStay>(
  stays: readonly T[],
  date: string,
) {
  const today: T[] = []
  const overdue: T[] = []
  for (const stay of stays) {
    if (stay.closure || !stay.estimatedDeparture) continue
    if (stay.estimatedDeparture === date) today.push(stay)
    else if (stay.estimatedDeparture < date) overdue.push(stay)
  }
  return { today, overdue }
}

export function retainDepartingStay(stays: Stay[], departing?: Stay): Stay[] {
  if (!departing || stays.some((stay) => stay.id === departing.id)) return stays
  return [...stays, departing].sort(
    (left, right) =>
      right.createdAt.localeCompare(left.createdAt) ||
      right.id.localeCompare(left.id),
  )
}
