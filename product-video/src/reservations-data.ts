import type { Cue } from './capture-data.ts'

export const reservationOpening = 10
export const reservationDemo = 31
export const reservationClosing = 4

export type ReservationTake = {
  duration: number
  offers: Cue
  confirmation: Cue
  overview: Cue
  unit: Cue
  taps: Cue[]
}
