import { expect, it } from 'vitest'
import { timeOfDay } from './timeOfDay'

it.each([
  [0, 'dark', 'home.evening', 'night'],
  [5, 'dark', 'home.evening', 'night'],
  [6, 'light', 'home.morning', 'morning'],
  [11, 'light', 'home.morning', 'morning'],
  [12, 'light', 'home.afternoon', 'afternoon'],
  [18, 'light', 'home.afternoon', 'afternoon'],
  [19, 'dark', 'home.evening', 'night'],
  [23, 'dark', 'home.evening', 'night'],
])('a las %i usa tema %s y saludo %s', (hour, mode, greeting, period) => {
  expect(timeOfDay(new Date(2026, 8, 20, hour).getHours())).toEqual({
    mode,
    greeting,
    period,
  })
})
