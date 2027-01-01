import {
  Baby,
  Minus,
  PawPrint,
  PersonStanding,
  Plus,
  UserRound,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Box, IconButton, InputBase, Stack, Typography } from '@mui/material'
import { uiProps, uiStyles } from '../app/theme'
import type { AgeRanges } from '@camping/contracts'
import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'
import IconNumberField from './IconNumberField'
import LucideIcon from './LucideIcon'

const guestCounts = ['adults', 'children', 'infants', 'pets'] as const
export type GuestCount = (typeof guestCounts)[number]
export type GuestCounts = Partial<Record<GuestCount, number>>

const icons = {
  adults: UserRound,
  children: PersonStanding,
  infants: Baby,
  pets: PawPrint,
}

function formatGuestAgeRange(range: AgeRanges['adults']) {
  return range.max === null ? `${range.min}+` : `${range.min}–${range.max}`
}

function guestAgeSuffix(name: GuestCount, ageRanges?: AgeRanges) {
  const range = name === 'pets' ? undefined : ageRanges?.[name]
  return range ? ` (${formatGuestAgeRange(range)})` : ''
}

export function GuestCountSummary({
  counts,
  ageRanges,
  compact = false,
}: {
  counts: GuestCounts
  ageRanges?: AgeRanges
  compact?: boolean
}) {
  const { t } = useTranslation()
  const groups = guestCounts.flatMap((name) => {
    const count = counts[name] ?? 0
    return count > 0 ? [{ name, count }] : []
  })
  if (groups.length === 0) return null

  return (
    <Box
      sx={
        compact
          ? uiStyles.reservationGuestCountSummary
          : uiStyles.reservationGuestCountGrid
      }
    >
      {groups.map(({ name, count }) => (
        <Box
          key={name}
          role={compact ? 'group' : undefined}
          aria-label={compact ? t(`checkIn.${name}`) : undefined}
        >
          {!compact && (
            <Typography variant="body2" color="text.secondary">
              {t(`checkIn.${name}`)}
              {guestAgeSuffix(name, ageRanges)}
            </Typography>
          )}
          <Stack
            {...(compact ? uiProps.rowTight : uiProps.rowSmall)}
            sx={uiStyles.alignCenter}
          >
            <LucideIcon
              icon={icons[name]}
              fontSize="small"
              aria-hidden
              sx={compact ? uiStyles.reservationInlineGuestIcon : undefined}
            />
            <Typography sx={uiStyles.semiboldText}>{count}</Typography>
          </Stack>
        </Box>
      ))}
    </Box>
  )
}

export default function GuestCountFields({
  ageRanges,
  register,
  errors,
  onChange,
  stepper,
  separateInfantCount = true,
  showPetCount = true,
}: {
  ageRanges?: AgeRanges
  register: (
    name: GuestCount,
    options: { valueAsNumber: true },
  ) => UseFormRegisterReturn
  errors: Partial<Record<GuestCount, FieldError>>
  onChange?: () => void
  stepper?: {
    counts: GuestCounts
    max: number
    onCountChange: (name: GuestCount, count: number) => void
    childrenFree?: boolean
  }
  separateInfantCount?: boolean
  showPetCount?: boolean
}) {
  const { t } = useTranslation()
  const ranges =
    ageRanges && !separateInfantCount
      ? { ...ageRanges, children: { ...ageRanges.children, min: 0 } }
      : ageRanges
  const visibleCounts = guestCounts.filter(
    (name) =>
      (name !== 'infants' || separateInfantCount) &&
      (name !== 'pets' || showPetCount),
  )
  const fields = visibleCounts.map((name) => {
    const message = errors[name]?.message
    const label = t(`checkIn.${name}`)
    const ages = guestAgeSuffix(name, ranges)
    const error = message
      ? t(message, { defaultValue: t('validation.invalid') })
      : undefined
    const { ref, ...input } = register(name, { valueAsNumber: true })
    if (stepper) {
      const count = stepper.counts[name]
      const current = Number.isFinite(count)
        ? Math.min(stepper.max, Math.max(0, Math.trunc(count ?? 0)))
        : 0
      const range = name === 'pets' ? undefined : ranges?.[name]
      const ageDescription =
        range &&
        (range.max === null
          ? t('reservationCreate.guestAgeAtLeast', { age: range.min })
          : t('reservationCreate.guestAgeRange', {
              range: formatGuestAgeRange(range),
            }))
      const free = name === 'children' && stepper.childrenFree
      return (
        <Box key={name} sx={uiStyles.reservationGuestStepperRow}>
          <Box>
            <Typography variant="subtitle2">{label}</Typography>
            {(ageDescription || free) && (
              <Typography variant="body2" color="text.secondary">
                {ageDescription}
                {free && (ageDescription ? ' · ' : '')}
                {free && t('reservationCreate.freeGuest')}
              </Typography>
            )}
            {error && (
              <Typography role="alert" variant="caption" color="error">
                {error}
              </Typography>
            )}
          </Box>
          <Stack
            {...uiProps.rowTight}
            sx={uiStyles.reservationGuestStepperControls}
          >
            <IconButton
              aria-label={t('reservationCreate.removeGuest', {
                category: label,
              })}
              disabled={current <= 0}
              onClick={() => stepper.onCountChange(name, current - 1)}
              type="button"
              color="primary"
            >
              <LucideIcon icon={Minus} fontSize="small" />
            </IconButton>
            <InputBase
              type="number"
              inputRef={ref}
              error={!!error}
              name={input.name}
              onBlur={input.onBlur}
              sx={uiStyles.reservationGuestStepperInput}
              slotProps={{
                input: {
                  'aria-label': label + ages,
                  min: 0,
                  max: stepper.max,
                  step: 1,
                  inputMode: 'numeric',
                },
              }}
              onChange={(event) => {
                void input.onChange(event)
                onChange?.()
              }}
            />
            <IconButton
              aria-label={t('reservationCreate.addGuest', { category: label })}
              disabled={current >= stepper.max}
              onClick={() => stepper.onCountChange(name, current + 1)}
              type="button"
              color="primary"
            >
              <LucideIcon icon={Plus} fontSize="small" />
            </IconButton>
          </Stack>
        </Box>
      )
    }
    return (
      <IconNumberField
        key={name}
        label={label + ages}
        onChange={onChange}
        icon={icons[name]}
        required
        fullWidth
        error={!!errors[name]}
        helperText={error}
        slotProps={{
          htmlInput: {
            ...input,
            ref,
            min: 0,
            step: 1,
            inputMode: 'numeric',
          },
        }}
      />
    )
  })
  return fields
}
