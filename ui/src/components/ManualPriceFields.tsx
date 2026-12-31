import { MenuItem, Stack, TextField } from '@mui/material'
import type { MoneyDecimals } from '@camping/contracts'
import type { ManualPriceDraft } from '../services/manualPricing'
import { useTranslation } from 'react-i18next'
import { uiProps } from '../app/theme'
import MoneyField from './MoneyField'

export default function ManualPriceFields({
  draft,
  onChange,
  currency,
  moneyDecimals,
  storage = false,
  disabled = false,
}: {
  draft: ManualPriceDraft
  onChange: (draft: ManualPriceDraft) => void
  currency: string
  moneyDecimals?: MoneyDecimals
  storage?: boolean
  disabled?: boolean
}) {
  const { t } = useTranslation()
  return (
    <Stack {...uiProps.stackForm}>
      <MoneyField
        label={t(
          storage
            ? 'pricing.manualStorageNightly'
            : 'pricing.manualGroupNightly',
        )}
        currency={currency}
        moneyDecimals={moneyDecimals}
        valueMinor={draft.nightly}
        onChangeMinor={(nightly) => onChange({ ...draft, nightly })}
        disabled={disabled}
      />
      <TextField
        select
        label={t('pricing.manualDiscount')}
        value={draft.discountType}
        onChange={(event) => {
          const value = event.target.value
          if (value === '' || value === 'fixed' || value === 'percent')
            onChange({ ...draft, discountType: value })
        }}
        disabled={disabled}
        slotProps={{ inputLabel: { shrink: true } }}
      >
        <MenuItem value="">{t('pricing.noManualDiscount')}</MenuItem>
        <MenuItem value="fixed">{t('pricing.FIXED_AMOUNT')}</MenuItem>
        <MenuItem value="percent">{t('pricing.PERCENTAGE')}</MenuItem>
      </TextField>
      {draft.discountType === 'fixed' && (
        <MoneyField
          label={t('pricing.discountAmount')}
          valueMinor={draft.fixed}
          currency={currency}
          moneyDecimals={moneyDecimals}
          onChangeMinor={(fixed) => onChange({ ...draft, fixed })}
          disabled={disabled}
          required
        />
      )}
      {draft.discountType === 'percent' && (
        <TextField
          label={t('pricing.discountPercent')}
          value={draft.percent}
          onChange={(event) =>
            onChange({ ...draft, percent: event.target.value })
          }
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
          disabled={disabled}
          required
        />
      )}
      {(draft.nightly !== '' || !!draft.discountType) && (
        <TextField
          label={t('vehicleStorage.adjustmentReason')}
          value={draft.reason}
          onChange={(event) =>
            onChange({ ...draft, reason: event.target.value })
          }
          slotProps={{ htmlInput: { maxLength: 500 } }}
          disabled={disabled}
          required
        />
      )}
    </Stack>
  )
}
