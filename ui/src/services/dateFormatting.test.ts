import { expect, it } from 'vitest'
import { formatCalendarDate, formatCalendarDateRange } from './dateFormatting'

it.each(['es-MX', 'es-CL'])(
  'uses Spanish month names and includes years when needed (%s)',
  (locale) => {
    const today = '2026-11-28'
    expect(
      formatCalendarDateRange('2026-11-27', '2026-12-01', today, locale),
    ).toBe('27 nov → 1 dic')
    expect(
      formatCalendarDateRange('2026-12-09', '2026-12-10', today, locale),
    ).toBe('9 dic → 10 dic')
    expect(
      formatCalendarDateRange('2026-11-30', '2026-12-01', today, locale),
    ).toBe('30 nov → 1 dic')
    expect(
      formatCalendarDateRange('2026-12-31', '2027-01-02', today, locale),
    ).toBe('31 dic 2026 → 2 ene 2027')
  },
)

it('uses readable dates and omits only the current camping year', () => {
  expect(
    formatCalendarDate('2026-10-30', 'es-CL', {
      style: 'long',
      today: '2026-10-30',
    }),
  ).toBe('30 de octubre')
  expect(
    formatCalendarDate('2026-11-09', 'es-CL', {
      style: 'long',
      today: '2026-10-30',
    }),
  ).toBe('9 de noviembre')
  expect(
    formatCalendarDate('2027-01-02', 'es-CL', {
      style: 'long',
      today: '2026-12-31',
    }),
  ).toBe('2 de enero de 2027')
  expect(
    formatCalendarDate('2025-10-30', 'es-CL', {
      style: 'long',
      today: '2026-10-30',
    }),
  ).toBe('30 de octubre de 2025')
})

it('keeps the year change visible in the short reservation range', () => {
  expect(
    formatCalendarDateRange('2026-12-31', '2027-01-03', '2026-12-31', 'es-CO', {
      short: true,
    }),
  ).toBe('31/12/26 → 3/1/27')
})
