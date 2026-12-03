import { expect, it } from 'vitest'
import { addDays } from './calendar'
import { calendarWeekSegments } from './calendarEvents'

const december = Array.from({ length: 14 }, (_, index) => {
  const date = addDays('2026-11-30', index)
  return { date, inMonth: date.startsWith('2026-12') }
})

it('clips long events to the month and splits them at the weekly boundary', () => {
  const event = { startDate: '2026-11-30', endDate: '2026-12-09' }
  expect(calendarWeekSegments(december.slice(0, 7), [event])).toEqual([
    {
      event,
      date: '2026-12-01',
      column: 2,
      endColumn: 8,
      lane: 0,
      continuesBefore: true,
      continuesAfter: true,
    },
  ])
  expect(calendarWeekSegments(december.slice(7, 14), [event])).toEqual([
    {
      event,
      date: '2026-12-07',
      column: 1,
      endColumn: 3,
      lane: 0,
      continuesBefore: true,
      continuesAfter: false,
    },
  ])
})

it('stacks overlaps while reusing a lane on a checkout date', () => {
  const first = { startDate: '2026-12-01', endDate: '2026-12-04' }
  const overlap = { startDate: '2026-12-02', endDate: '2026-12-05' }
  const next = { startDate: '2026-12-04', endDate: '2026-12-06' }
  expect(
    calendarWeekSegments(december.slice(0, 7), [next, overlap, first]).map(
      ({ date, column, endColumn, lane }) => ({
        date,
        column,
        endColumn,
        lane,
      }),
    ),
  ).toEqual([
    { date: '2026-12-01', column: 2, endColumn: 5, lane: 0 },
    { date: '2026-12-02', column: 3, endColumn: 6, lane: 1 },
    { date: '2026-12-04', column: 5, endColumn: 7, lane: 0 },
  ])
})
