import { useCallback, useId } from 'react'
import { Box, Checkbox, FormControlLabel, Stack } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { uiProps } from '../app/theme'
import PaymentFields, { type PaymentFieldsProps } from './PaymentFields'
import type { useOptionalPayment } from './useOptionalPayment'

export default function OptionalPaymentFields({
  payment,
  balance,
  currency,
  moneyDecimals,
  busy,
}: Omit<PaymentFieldsProps, 'payment'> & {
  payment: ReturnType<typeof useOptionalPayment>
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
        <Box id={id} ref={revealFields}>
          <PaymentFields
            payment={payment}
            balance={balance}
            currency={currency}
            moneyDecimals={moneyDecimals}
            busy={busy}
          />
        </Box>
      )}
    </Stack>
  )
}
