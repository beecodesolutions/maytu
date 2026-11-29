import { useCallback, useId } from 'react'
import {
  Box,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import { paymentMethodSchema, type MoneyDecimals } from '@camping/contracts'
import { uiProps } from '../app/theme'
import MoneyField from './MoneyField'
import type { useOptionalPayment } from './useOptionalPayment'

export default function OptionalPaymentFields({
  payment,
  balance,
  currency,
  moneyDecimals,
  busy,
}: {
  payment: ReturnType<typeof useOptionalPayment>
  balance: number
  currency: string
  moneyDecimals?: MoneyDecimals
  busy: boolean
}) {
  const { t } = useTranslation()
  const id = useId()
  const revealFields = useCallback((element: HTMLDivElement | null) => {
    element?.scrollIntoView({ block: 'nearest' })
  }, [])
  if (balance <= 0 && !payment.enabled) return null
  return (
    <Stack {...uiProps.stackSmall}>
      <Box>
        <FormControlLabel
          label={t('stay.recordPayment')}
          disabled={busy}
          control={
            <Checkbox
              checked={payment.enabled}
              onChange={(_, checked) => payment.setEnabled(checked)}
              slotProps={{
                input: { 'aria-controls': payment.enabled ? id : undefined },
              }}
            />
          }
        />
      </Box>
      {payment.enabled && (
        <Stack id={id} ref={revealFields} {...uiProps.responsiveRowSmall}>
          <MoneyField
            label={t('stay.paymentAmount')}
            currency={currency}
            moneyDecimals={moneyDecimals}
            valueMinor={payment.amount ?? (balance > 0 ? balance : '')}
            onChangeMinor={payment.setAmount}
            error={
              typeof payment.amount === 'number' && payment.amount > balance
            }
            helperText={
              typeof payment.amount === 'number' && payment.amount > balance
                ? t('stay.paymentTooLarge')
                : undefined
            }
            disabled={busy}
            fullWidth
          />
          <TextField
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
      )}
    </Stack>
  )
}
