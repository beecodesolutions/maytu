import {
  Box,
  Button,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useId } from 'react'
import { moneyIncrement } from '@camping/contracts'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from '../app/theme'
import { formatMoney } from '../services/money'
import PaymentFields, { type PaymentFieldsProps } from './PaymentFields'

export default function PaymentStep(
  props: PaymentFieldsProps & { totalLabel: string },
) {
  const { t, i18n } = useTranslation()
  const headingId = useId()
  const increment = BigInt(moneyIncrement(props.currency, props.moneyDecimals))
  const percentageDivisor = 100n * increment
  const currentAmount = props.payment.amount ?? props.balance
  const quickAmounts = [0, 25, 50, 100].map((percent) => {
    const numerator = BigInt(props.balance) * BigInt(percent)
    const units = (numerator + percentageDivisor / 2n) / percentageDivisor
    const amount = Math.min(props.balance, Number(units * increment))
    return { percent, amount }
  })
  return (
    <Stack {...uiProps.stackStandard}>
      <Box sx={uiStyles.reservationReviewBox2}>
        <Typography color="text.secondary">{props.totalLabel}</Typography>
        <Typography variant="metricLarge">
          {formatMoney(props.balance, props.currency, i18n.language)}
        </Typography>
      </Box>
      {props.balance > 0 ? (
        <Stack
          component="section"
          aria-labelledby={headingId}
          {...uiProps.stackSmall}
        >
          <Typography id={headingId} component="h3" variant="h6">
            {t('paymentStep.amountSection')}
          </Typography>
          <PaymentFields
            {...props}
            amountActions={
              <ToggleButtonGroup
                size="small"
                color="primary"
                fullWidth
                value={quickAmounts
                  .filter(({ amount }) => amount === currentAmount)
                  .map(({ percent }) => percent)}
                aria-label={t('paymentStep.quickAmounts')}
                disabled={props.busy}
              >
                {quickAmounts.map(({ percent, amount }) => (
                  <ToggleButton
                    key={percent}
                    value={percent}
                    type="button"
                    onClick={() => props.payment.setAmount(amount)}
                  >
                    {t('paymentStep.percent', { percent })}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            }
          />
        </Stack>
      ) : (
        <Typography color="text.secondary">
          {t('paymentStep.noBalance')}
        </Typography>
      )}
    </Stack>
  )
}

export function PaymentStepConfirm({
  busy,
  canConfirm,
  hasPayment,
  label,
}: {
  busy: boolean
  canConfirm: boolean
  label?: string
  hasPayment: boolean
}) {
  const { t } = useTranslation()
  return (
    <Button type="submit" variant="contained" disabled={busy || !canConfirm}>
      {(!busy && label) ||
        t(
          busy
            ? 'checkIn.saving'
            : hasPayment
              ? 'paymentStep.withPayment'
              : 'paymentStep.withoutPayment',
        )}
    </Button>
  )
}
