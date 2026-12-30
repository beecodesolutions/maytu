import type { Cue, Rect } from './capture-data.ts'

export const weekendScenes = {
  search: 8,
  options: 6,
  overview: 7,
  unit: 7,
  booking: 12,
  arrival: 10,
  balance: 8,
  payment: 10,
  today: 12,
} as const

export type WeekendScene = keyof typeof weekendScenes
export type WeekendClip = {
  start: number
  end: number
  focus?: Rect
  taps: Cue[]
}

export type WeekendTake = {
  duration: number
  clips: Record<WeekendScene, WeekendClip>
  offerRows: Record<'parcela' | 'habitacion' | 'cabana', Rect>
  advance: number
  pending: number
}

export const weekendDuration = 105
