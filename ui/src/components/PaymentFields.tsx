import { MenuItem, Stack, TextField } from '@mui/material'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { paymentMethodSchema, type MoneyDecimals } from '@camping/contracts'
import { uiProps, uiStyles } from '../app/theme'
import MoneyField from './MoneyField'
import type { usePaymentDraft } from './useOptionalPayment'

export type PaymentFieldsProps = {
  payment: Pick<
    ReturnType<typeof usePaymentDraft>,
    'amount' | 'setAmount' | 'method' | 'setMethod'
  >
  balance: number
  currency: string
  moneyDecimals?: MoneyDecimals
  busy: boolean
}

export default function PaymentFields({
  payment,
  balance,
  currency,
  moneyDecimals,
  busy,
  amountActions,
}: PaymentFieldsProps & { amountActions?: ReactNode }) {
  const { t } = useTranslation()
  const exceedsBalance =
    typeof payment.amount === 'number' && payment.amount > balance
  const amountField = (
    <MoneyField
      label={t('stay.paymentAmount')}
      currency={currency}
      showCurrencyInInput
      moneyDecimals={moneyDecimals}
      valueMinor={payment.amount ?? (balance > 0 ? balance : '')}
      onChangeMinor={payment.setAmount}
      error={exceedsBalance}
      helperText={exceedsBalance ? t('stay.paymentTooLarge') : undefined}
      disabled={busy}
      fullWidth
    />
  )
  return (
    <Stack {...uiProps.responsiveRowSmall}>
      {amountActions ? (
        <Stack {...uiProps.stackSmall} sx={uiStyles.flexContent}>
          {amountField}
          {amountActions}
        </Stack>
      ) : (
        amountField
      )}
      <TextField
        sx={amountActions ? uiStyles.flexContent : undefined}
        select
        label={t('stay.paymentMethod')}
        value={payment.method}
        onChange={(event) => {
          const method = paymentMethodSchema.safeParse(event.target.value)
          if (method.success) payment.setMethod(method.data)
        }}
        disabled={busy}
        fullWidth
      >
        <MenuItem value="cash">{t('stay.paymentMethods.cash')}</MenuItem>
        <MenuItem value="transfer">
          {t('stay.paymentMethods.transfer')}
        </MenuItem>
        <MenuItem value="card">{t('stay.paymentMethods.card')}</MenuItem>
      </TextField>
    </Stack>
  )
}
