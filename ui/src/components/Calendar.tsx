import { Box, ButtonBase, Typography } from '@mui/material'
import {
  Day,
  DayPicker,
  Week,
  type DayProps,
  type WeekProps,
} from '@daypicker/react'
import { es } from '@daypicker/react/locale/es'
import { createContext, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from '../app/theme'
import { dateFromIso, isoDate } from '../services/calendar'
import { formatCalendarDate } from '../services/dateFormatting'
import { calendarWeekSegments } from '../services/calendarEvents'

export type CalendarDayStatus = {
  tone?: 'free' | 'partial' | 'none' | 'unlimited'
  label?: string
  hideMarkers?: boolean
}

type CommonProps = {
  today: string
  disabled?: boolean
  minDate?: string
  days?: Record<string, CalendarDayStatus>
}
type RangeProps = CommonProps & {
  mode: 'range'
  numberOfMonths?: 1 | 2
  month?: string
  onMonthChange?: (month: string) => void
  startDate: string
  endDate: string
  onChange: (startDate: string, endDate: string) => void
}
export type CalendarEvent = {
  id: string
  kind: 'reservation' | 'stay' | 'block'
  startDate: string
  endDate: string
  label: string
  accessibleLabel?: string
}

type CalendarEvents = {
  items: CalendarEvent[]
  onSelect: (event: CalendarEvent, date: string) => void
}

const CalendarEventsContext = createContext<CalendarEvents | undefined>(
  undefined,
)

type WeekEvents = {
  segments: ReturnType<typeof calendarWeekSegments<CalendarEvent>>
  lanes: number
}

const WeekEventsContext = createContext<WeekEvents | undefined>(undefined)

function WeekWithEvents(props: WeekProps) {
  const events = useContext(CalendarEventsContext)
  const days = props.week.days.map(({ isoDate, outside }) => ({
    date: isoDate,
    inMonth: !outside,
  }))
  const segments = calendarWeekSegments(days, events?.items ?? [])
  const lanes = segments.reduce(
    (count, segment) => Math.max(count, segment.lane + 1),
    0,
  )
  return (
    <WeekEventsContext value={{ segments, lanes }}>
      <Week {...props} />
    </WeekEventsContext>
  )
}

function DayWithEvents(props: DayProps) {
  const events = useContext(CalendarEventsContext)
  const week = useContext(WeekEventsContext)
  const segments = week?.segments.filter(
    ({ date }) => date === props.day.isoDate,
  )
  return (
    <Box component={Day} {...props} sx={uiStyles.calendarEventDay}>
      {props.children}
      {events &&
        week &&
        segments?.map((segment) => (
          <Box key={segment.event.id} sx={uiStyles.calendarEventSpan(segment)}>
            {segment.lane === 0 && (
              <ButtonBase
                aria-label={segment.event.accessibleLabel}
                title={segment.event.label}
                sx={uiStyles.calendarEvent(segment.event.kind, week.lanes > 1)}
                onClick={() => events.onSelect(segment.event, segment.date)}
              >
                <Typography component="span" variant="caption" noWrap>
                  {segment.event.label}
                </Typography>
              </ButtonBase>
            )}
            <Box
              aria-hidden="true"
              sx={uiStyles.calendarInlineEvent(
                segment.event.kind,
                segment.lane,
                week.lanes,
              )}
            />
          </Box>
        ))}
    </Box>
  )
}

type SingleProps = CommonProps & {
  mode: 'single'
  month: string
  selectedDate?: string
  events?: CalendarEvents
  reserveEventSpace?: boolean
  days: Record<string, CalendarDayStatus>
  onMonthChange: (month: string) => void
  onChange: (date: string) => void
}

/** ISO calendar dates stay independent of the browser's timezone and picker library. */
export default function Calendar(props: RangeProps | SingleProps) {
  const { t, i18n } = useTranslation()
  const common = {
    locale: es,
    timeZone: 'UTC',
    today: dateFromIso(props.today),
    showOutsideDays: true,
    fixedWeeks: true,
    navLayout: 'around' as const,
    modifiers: {
      free: (date: Date) => props.days?.[isoDate(date)]?.tone === 'free',
      partial: (date: Date) => props.days?.[isoDate(date)]?.tone === 'partial',
      none: (date: Date) => props.days?.[isoDate(date)]?.tone === 'none',
      hideMarkers: (date: Date) =>
        Boolean(props.days?.[isoDate(date)]?.hideMarkers),
      unlimited: (date: Date) =>
        props.days?.[isoDate(date)]?.tone === 'unlimited',
    },
    modifiersClassNames: uiProps.calendarStatusClasses,
    labels: props.days
      ? {
          labelDayButton: (date: Date, modifiers: Record<string, boolean>) => {
            const iso = isoDate(date)
            const status = props.days?.[iso]
            const label = status ? status.label : t('calendar.noData')
            const dateLabel = formatCalendarDate(iso, i18n.language, {
              style: 'full',
            })
            const day = modifiers.today
              ? `${dateLabel}, ${t('calendar.today')}`
              : dateLabel
            return label ? `${day}: ${label}` : day
          },
        }
      : undefined,
    disabled: props.disabled
      ? true
      : props.minDate
        ? { before: dateFromIso(props.minDate) }
        : false,
  }
  if (props.mode === 'range')
    return (
      <Box
        sx={
          props.days
            ? uiStyles.availabilityDateCalendar
            : props.numberOfMonths === 2
              ? uiStyles.reservationTwoMonthCalendar
              : uiStyles.dateRangeCalendar
        }
      >
        <DayPicker
          {...common}
          mode="range"
          numberOfMonths={props.numberOfMonths}
          showOutsideDays={props.numberOfMonths !== 2}
          defaultMonth={dateFromIso(props.startDate || props.today)}
          month={props.month ? dateFromIso(`${props.month}-01`) : undefined}
          onMonthChange={
            props.onMonthChange
              ? (month) => props.onMonthChange?.(isoDate(month).slice(0, 7))
              : undefined
          }
          selected={
            props.startDate
              ? {
                  from: dateFromIso(props.startDate),
                  to: props.endDate ? dateFromIso(props.endDate) : undefined,
                }
              : undefined
          }
          onSelect={(range) =>
            props.onChange(
              range?.from ? isoDate(range.from) : '',
              range?.to ? isoDate(range.to) : '',
            )
          }
          min={1}
          max={366}
          resetOnSelect
          required
          aria-label={t('dateRange.label')}
        />
      </Box>
    )

  return (
    <Box sx={uiStyles.availabilityDateCalendar}>
      <CalendarEventsContext value={props.events}>
        <DayPicker
          {...common}
          mode="single"
          components={
            props.events || props.reserveEventSpace
              ? { Week: WeekWithEvents, Day: DayWithEvents }
              : undefined
          }
          month={dateFromIso(`${props.month}-01`)}
          onMonthChange={(month) =>
            props.onMonthChange(isoDate(month).slice(0, 7))
          }
          selected={
            props.selectedDate ? dateFromIso(props.selectedDate) : undefined
          }
          onSelect={(date) => {
            if (date) props.onChange(isoDate(date))
          }}
          required
          disabled={
            props.disabled
              ? true
              : (date) =>
                  !props.days[isoDate(date)] ||
                  !isoDate(date).startsWith(props.month)
          }
          aria-label={t('calendar.title')}
        />
      </CalendarEventsContext>
    </Box>
  )
}
