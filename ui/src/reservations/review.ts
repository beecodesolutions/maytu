import type {
  BlockDiscount,
  ReservationPriceSnapshot,
  ReservationQuoteCreate,
} from '@camping/contracts'
import type { TFunction } from 'i18next'
import { formatMoney } from '../services/money'

export function formatBlockDiscount(
  benefit: BlockDiscount['benefit'],
  price: Pick<ReservationPriceSnapshot, 'basis' | 'currency'>,
  t: TFunction,
  locale: string,
): string {
  switch (benefit.type) {
    case 'PERCENTAGE':
      return t('pricing.percentOff', {
        percent: new Intl.NumberFormat(locale).format(benefit.value / 100),
      })
    case 'FIXED_AMOUNT':
      return t('pricing.fixedReduction', {
        amount: formatMoney(benefit.value, price.currency, locale),
      })
    case 'FIXED_PRICE':
      return t('pricing.blockPrice', {
        amount: formatMoney(benefit.value, price.currency, locale),
        basis: t(
          price.basis === 'per_bed'
            ? 'pricing.perBedLabel'
            : 'pricing.perReservationLabel',
        ),
      })
    case 'FREE_NIGHTS':
      return t('pricing.freeNights', { count: benefit.value })
    case 'ADULT_GROUP_RATE':
      return t('pricing.groupAdultNightlyPrice', {
        amount: formatMoney(benefit.value, price.currency, locale),
      })
  }
}

export function reservationGuestGroups(
  input: Pick<ReservationQuoteCreate, 'adults' | 'children' | 'infants'>,
) {
  return (['adults', 'children', 'infants'] as const)
    .filter((name) => input[name] > 0)
    .map((name) => ({ name, count: input[name] }))
}
