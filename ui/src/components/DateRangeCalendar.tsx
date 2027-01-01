import { useId, useState } from 'react'
import { Box, Stack, TextField, Typography } from '@mui/material'
import Calendar, { type CalendarDayStatus } from './Calendar'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from '../app/theme'
import { addDays } from '../services/calendar'
import { z } from 'zod'
import ReservationDateSummary from './ReservationDateSummary'
import { formatCalendarDate } from '../services/dateFormatting'

type Props = {
  startDate: string
  endDate: string
  today: string
  minDate?: string
  month?: string
  numberOfMonths?: 1 | 2
  onMonthChange?: (month: string) => void
  days?: Record<string, CalendarDayStatus>
  calendarOnly?: boolean
  vehicleStorage?: boolean
  editable?: boolean
  disabled?: boolean
  onChange: (startDate: string, endDate: string) => void
}

export default function DateRangeCalendar({
  startDate,
  endDate,
  today,
  minDate,
  month,
  numberOfMonths,
  onMonthChange,
  days,
  calendarOnly = false,
  vehicleStorage = false,
  editable = false,
  disabled = false,
  onChange,
}: Props) {
  const { t, i18n } = useTranslation()
  const fieldId = useId()
  const [editedMonth, setEditedMonth] = useState<string>()
  const validStart = z.iso.date().safeParse(startDate).success
  const validEnd = z.iso.date().safeParse(endDate).success
  const pastStart = Boolean(minDate && validStart && startDate < minDate)
  const invalidEnd = validStart && validEnd && endDate <= startDate
  const firstDeparture =
    validStart && startDate < '9999-12-31' ? addDays(startDate, 1) : minDate
  const changeMonth = (nextMonth: string) => {
    setEditedMonth(nextMonth)
    onMonthChange?.(nextMonth)
  }
  const editDate = (name: 'start' | 'end', value: string) => {
    if (z.iso.date().safeParse(value).success) changeMonth(value.slice(0, 7))
    onChange(
      name === 'start' ? value : startDate,
      name === 'end' ? value : endDate,
    )
  }
  return (
    <Stack {...uiProps.stackStandard}>
      {!calendarOnly && (
        <Box sx={uiStyles.reservationReviewBox}>
          {(['start', 'end'] as const).map((name) => {
            const isStart = name === 'start'
            const label = vehicleStorage
              ? t(
                  isStart
                    ? 'vehicleStorage.expectedDelivery'
                    : 'vehicleStorage.expectedPickup',
                )
              : t(`dateRange.${name}`)
            const value = isStart ? startDate : endDate
            const id = `${fieldId}-${name}`
            const displayDate = (isStart ? validStart : validEnd)
              ? formatCalendarDate(value, i18n.language, {
                  style: editable ? 'compact' : 'long',
                  today,
                })
              : undefined
            return editable ? (
              <TextField
                key={name}
                id={id}
                label={label}
                type="date"
                required
                fullWidth
                disabled={disabled}
                error={isStart ? pastStart : invalidEnd}
                value={value}
                onChange={(event) => editDate(name, event.target.value)}
                sx={uiStyles.dateRangeDateField(Boolean(displayDate))}
                slotProps={{
                  inputLabel: { shrink: true },
                  input: {
                    ...{ 'data-display-date': displayDate },
                    'aria-describedby':
                      !isStart && invalidEnd ? `${fieldId}-error` : undefined,
                  },
                  htmlInput: {
                    min: isStart ? minDate : firstDeparture,
                    max: '9999-12-31',
                  },
                }}
              />
            ) : (
              <Box key={name} aria-live="polite">
                <Typography variant="subtitle2" color="primary.main">
                  {label}
                </Typography>
                <Typography>
                  {displayDate ?? t('dateRange.selectDate')}
                </Typography>
              </Box>
            )
          })}
        </Box>
      )}
      {editable && invalidEnd && (
        <Typography
          id={`${fieldId}-error`}
          role="alert"
          variant="caption"
          color="error"
        >
          {t(
            vehicleStorage
              ? 'vehicleStorage.datesInvalid'
              : 'reservationCreate.invalidDeparture',
          )}
        </Typography>
      )}
      {editable && (
        <Box sx={calendarOnly ? uiStyles.visuallyHidden : undefined}>
          <ReservationDateSummary
            startDate={pastStart ? '' : startDate}
            endDate={endDate}
            today={today}
            announce
          />
        </Box>
      )}
      <Calendar
        mode="range"
        numberOfMonths={numberOfMonths}
        startDate={validStart && !pastStart ? startDate : ''}
        endDate={validEnd && !invalidEnd ? endDate : ''}
        today={today}
        minDate={minDate}
        month={month ?? editedMonth}
        onMonthChange={editable ? changeMonth : onMonthChange}
        days={days}
        disabled={disabled}
        onChange={onChange}
      />
    </Stack>
  )
}
