import { expect, it } from 'vitest'
import { reservationGuestGroups } from './review'

it('omits empty guest groups while retaining children/infants when used', () => {
  expect(
    reservationGuestGroups({ adults: 1, children: 0, infants: 0 }),
  ).toEqual([{ name: 'adults', count: 1 }])
  expect(
    reservationGuestGroups({ adults: 0, children: 2, infants: 1 }),
  ).toEqual([
    { name: 'children', count: 2 },
    { name: 'infants', count: 1 },
  ])
})
