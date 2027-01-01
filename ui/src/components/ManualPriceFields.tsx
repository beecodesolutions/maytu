import {
  Box,
  Button,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import type { ReactNode } from 'react'
import type { MoneyDecimals } from '@camping/contracts'
import type { ManualPriceDraft } from '../services/manualPricing'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from '../app/theme'
import MoneyField from './MoneyField'

export function ManualPriceOption({
  title,
  description,
  removeLabel,
  onRemove,
  disabled,
  children,
}: {
  title: string
  description: string
  removeLabel: string
  onRemove: () => void
  disabled: boolean
  children: ReactNode
}) {
  return (
    <Stack {...uiProps.stackStandard}>
      <Box sx={uiStyles.manualPriceToolbar}>
        <Stack>
          <Typography
            component="h4"
            variant="subtitle1"
            sx={uiStyles.manualPriceOptionTitle}
          >
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Stack>
        <Button
          type="button"
          variant="outlined"
          size="small"
          disabled={disabled}
          onClick={onRemove}
        >
          {removeLabel}
        </Button>
      </Box>
      <Stack {...uiProps.stackSmall}>{children}</Stack>
    </Stack>
  )
}

export default function ManualPriceFields({
  draft,
  onChange,
  currency,
  moneyDecimals,
  additionalAction,
  disabled = false,
}: {
  draft: ManualPriceDraft
  onChange: (draft: ManualPriceDraft) => void
  currency: string
  moneyDecimals?: MoneyDecimals
  additionalAction?: ReactNode
  disabled?: boolean
}) {
  const { t } = useTranslation()
  const hasRate = draft.nightly !== null
  const hasDiscount = !!draft.discountType
  const reasonField = (
    <TextField
      label={t('pricing.optionalAdjustmentReason')}
      value={draft.reason}
      onChange={(event) => onChange({ ...draft, reason: event.target.value })}
      slotProps={{ htmlInput: { maxLength: 500 } }}
      disabled={disabled}
      fullWidth
    />
  )
  if (!hasRate && !hasDiscount) {
    return (
      <Box sx={uiStyles.manualPriceToolbar}>
        <Typography variant="body2" color="text.secondary">
          {t('pricing.emptyManualDiscounts')}
        </Typography>
        <Box sx={uiStyles.manualPriceActions}>
          <Button
            type="button"
            variant="outlined"
            size="small"
            disabled={disabled}
            onClick={() => onChange({ ...draft, nightly: '' })}
          >
            {t('pricing.addManualRate')}
          </Button>
          <Button
            type="button"
            variant="outlined"
            size="small"
            disabled={disabled}
            onClick={() => onChange({ ...draft, discountType: 'fixed' })}
          >
            {t('pricing.addManualDiscount')}
          </Button>
          {additionalAction}
        </Box>
      </Box>
    )
  }

  return (
    <Stack {...uiProps.stackForm}>
      {draft.nightly !== null && (
        <ManualPriceOption
          title={t('pricing.manualRateTitle')}
          description={t('pricing.manualRateHelp')}
          removeLabel={t('pricing.removeManualRate')}
          disabled={disabled}
          onRemove={() =>
            onChange({
              ...draft,
              nightly: null,
              reason: hasDiscount ? draft.reason : '',
            })
          }
        >
          <Box sx={uiStyles.manualPriceFieldsRow}>
            <MoneyField
              label={t('pricing.manualAmount')}
              currency={currency}
              showCurrencyInInput
              moneyDecimals={moneyDecimals}
              valueMinor={draft.nightly}
              onChangeMinor={(nightly) => onChange({ ...draft, nightly })}
              disabled={disabled}
              required
              fullWidth
            />
            {reasonField}
          </Box>
        </ManualPriceOption>
      )}
      {hasDiscount && (
        <ManualPriceOption
          title={t('pricing.manualDiscountTitle')}
          description={t('pricing.manualDiscountHelp')}
          removeLabel={t('pricing.removeManualDiscount')}
          disabled={disabled}
          onRemove={() =>
            onChange({
              ...draft,
              discountType: '',
              fixed: '',
              percent: '',
              reason: hasRate ? draft.reason : '',
            })
          }
        >
          <TextField
            select
            label={t('pricing.manualDiscountType')}
            value={draft.discountType}
            onChange={(event) => {
              const value = event.target.value
              if (value === 'fixed' || value === 'percent')
                onChange({ ...draft, discountType: value })
            }}
            disabled={disabled}
          >
            <MenuItem value="fixed">{t('pricing.FIXED_AMOUNT')}</MenuItem>
            <MenuItem value="percent">{t('pricing.PERCENTAGE')}</MenuItem>
          </TextField>
          <Box sx={uiStyles.manualPriceFieldsRow}>
            {draft.discountType === 'fixed' ? (
              <MoneyField
                label={t('pricing.manualAmount')}
                valueMinor={draft.fixed}
                currency={currency}
                showCurrencyInInput
                moneyDecimals={moneyDecimals}
                onChangeMinor={(fixed) => onChange({ ...draft, fixed })}
                disabled={disabled}
                required
                fullWidth
              />
            ) : (
              <TextField
                label={t('pricing.discountPercent')}
                value={draft.percent}
                onChange={(event) =>
                  onChange({ ...draft, percent: event.target.value })
                }
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">%</InputAdornment>
                    ),
                  },
                  htmlInput: { inputMode: 'decimal' },
                }}
                disabled={disabled}
                required
                fullWidth
              />
            )}
            {!hasRate && reasonField}
          </Box>
        </ManualPriceOption>
      )}
    </Stack>
  )
}
