import type { UnitOccupancyEvent } from '@camping/contracts'
import { addDays, type CalendarDay } from './calendar'

type EventDates = { startDate: string; endDate: string }

type Segment<T> = {
  event: T
  date: string
  column: number
  endColumn: number
  lane: number
  continuesBefore: boolean
  continuesAfter: boolean
}

export function occupancyEventKey(event: UnitOccupancyEvent): string {
  return `${event.kind}:${event.id}`
}

export function occupiesDate(event: EventDates, date: string): boolean {
  return event.startDate <= date && date < event.endDate
}

export function calendarWeekSegments<T extends EventDates>(
  days: Pick<CalendarDay, 'date' | 'inMonth'>[],
  events: T[],
): Segment<T>[] {
  const segments = events.flatMap((event) => {
    const occupied = days.filter(
      ({ date, inMonth }) => inMonth && occupiesDate(event, date),
    )
    const first = occupied[0]
    const last = occupied.at(-1)
    if (!first || !last) return []

    const column = days.indexOf(first) + 1
    return [
      {
        event,
        date: first.date,
        column,
        endColumn: column + occupied.length,
        continuesBefore: event.startDate < first.date,
        continuesAfter: event.endDate > addDays(last.date, 1),
      },
    ]
  })
  segments.sort((a, b) => a.column - b.column || b.endColumn - a.endColumn)

  const laneEnds: number[] = []
  return segments.map((segment) => {
    const availableLane = laneEnds.findIndex((end) => end <= segment.column)
    const lane = availableLane < 0 ? laneEnds.length : availableLane
    laneEnds[lane] = segment.endColumn
    return { ...segment, lane }
  })
}
