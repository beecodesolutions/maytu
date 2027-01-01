import { Box, Chip, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { uiStyles } from './app/theme'
import type { CreationQuote } from './reservations/creationState'
import { formatBlockDiscount } from './reservations/review'
import { formatMoney } from './services/money'

export default function ReservationOfferPrice({
  offer,
}: {
  offer: Pick<
    CreationQuote,
    'priceSnapshot' | 'regularTotalMinor' | 'longStayDiscountApplied'
  >
}) {
  const { t, i18n } = useTranslation()
  const {
    priceSnapshot: price,
    regularTotalMinor,
    longStayDiscountApplied,
  } = offer
  const { breakdown, pricing, totalMinor, currency, nights } = price
  const ruleIndex = breakdown?.discountRuleIndex
  const blockDiscount = (breakdown?.discountMinor ?? 0) > 0
  const rule = ruleIndex == null ? undefined : pricing?.discounts[ruleIndex]
  const benefitLabel = rule
    ? formatBlockDiscount(rule.benefit, price, t, i18n.language)
    : t('pricing.discount')
  const blockLabel =
    rule && nights > rule.blockNights
      ? t('reservationCreate.discountPerBlock', { benefit: benefitLabel })
      : benefitLabel
  const showRegularPrice =
    regularTotalMinor !== undefined && regularTotalMinor > totalMinor
  const money = (amount: number) => formatMoney(amount, currency, i18n.language)

  return (
    <Box>
      <Box sx={uiStyles.reservationOfferPrice}>
        {showRegularPrice && (
          <>
            <Box component="span" sx={uiStyles.visuallyHidden}>
              {t('reservationCreate.regularPrice', {
                amount: money(regularTotalMinor),
              })}
            </Box>
            <Typography
              component="s"
              variant="body2"
              color="text.secondary"
              aria-hidden
            >
              {money(regularTotalMinor)}
            </Typography>
          </>
        )}
        <Typography component="span" variant="subtitle2">
          {money(totalMinor)}
        </Typography>
        <Typography component="span" variant="body2" color="text.secondary">
          {t('reservationCreate.priceDuration', { count: nights })}
        </Typography>
      </Box>
      {(longStayDiscountApplied || blockDiscount) && (
        <Box sx={uiStyles.reservationOfferDiscounts}>
          {longStayDiscountApplied && (
            <Chip
              color="success"
              size="small"
              sx={uiStyles.reservationOfferDiscountChip}
              label={t('reservationCreate.longStayDiscount')}
            />
          )}
          {blockDiscount && (
            <Chip
              color="success"
              size="small"
              sx={uiStyles.reservationOfferDiscountChip}
              label={blockLabel}
            />
          )}
        </Box>
      )}
    </Box>
  )
}
