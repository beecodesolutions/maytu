type DateFormat = 'compact' | 'long' | 'full' | 'numeric' | 'weekday'

export function formatCalendarDate(
  date: string,
  locale: string,
  { style = 'compact', today }: { style?: DateFormat; today?: string } = {},
): string {
  const year = date.slice(0, 4) === today?.slice(0, 4) ? undefined : 'numeric'
  const formats: Record<DateFormat, Intl.DateTimeFormatOptions> = {
    compact: { day: 'numeric', month: 'short', year },
    long: { day: 'numeric', month: 'long', year },
    full: { dateStyle: 'full' },
    numeric: { day: 'numeric', month: 'numeric' },
    weekday: { weekday: 'long' },
  }
  return new Intl.DateTimeFormat(locale, {
    ...formats[style],
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`))
}

export function formatCalendarDateRange(
  startDate: string,
  endDate: string,
  today: string,
  locale: string,
): string {
  const year = today.slice(0, 4)
  const options =
    startDate.slice(0, 4) === year && endDate.slice(0, 4) === year
      ? { today }
      : undefined
  const start = formatCalendarDate(startDate, locale, options)
  const end = formatCalendarDate(endDate, locale, options)
  return `${start} → ${end}`
}
