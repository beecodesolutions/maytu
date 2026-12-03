import { Box, Button, ButtonGroup, Stack, Typography } from '@mui/material'
import { moneyIncrement } from '@camping/contracts'
import { useTranslation } from 'react-i18next'
import { uiProps, uiStyles } from '../app/theme'
import { formatMoney } from '../services/money'
import PaymentFields, { type PaymentFieldsProps } from './PaymentFields'

export default function PaymentStep(
  props: PaymentFieldsProps & { totalLabel: string },
) {
  const { t, i18n } = useTranslation()
  const increment = BigInt(moneyIncrement(props.currency, props.moneyDecimals))
  const percentageDivisor = 100n * increment
  return (
    <Stack {...uiProps.stackStandard}>
      <Box sx={uiStyles.reservationReviewBox2}>
        <Typography color="text.secondary">{props.totalLabel}</Typography>
        <Typography variant="metricLarge">
          {formatMoney(props.balance, props.currency, i18n.language)}
        </Typography>
      </Box>
      {props.balance > 0 ? (
        <Stack {...uiProps.stackSmall}>
          <Box>
            <ButtonGroup
              size="small"
              aria-label={t('paymentStep.quickAmounts')}
              disabled={props.busy}
            >
              {[25, 50, 100].map((percent) => (
                <Button
                  key={percent}
                  type="button"
                  onClick={() => {
                    const numerator = BigInt(props.balance) * BigInt(percent)
                    const units =
                      (numerator + percentageDivisor / 2n) / percentageDivisor
                    props.payment.setAmount(
                      Math.min(props.balance, Number(units * increment)),
                    )
                  }}
                >
                  {t('paymentStep.percent', { percent })}
                </Button>
              ))}
            </ButtonGroup>
          </Box>
          <PaymentFields {...props} />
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
}: {
  busy: boolean
  canConfirm: boolean
  hasPayment: boolean
}) {
  const { t } = useTranslation()
  return (
    <Button type="submit" variant="contained" disabled={busy || !canConfirm}>
      {t(
        busy
          ? 'checkIn.saving'
          : hasPayment
            ? 'paymentStep.withPayment'
            : 'paymentStep.withoutPayment',
      )}
    </Button>
  )
}
