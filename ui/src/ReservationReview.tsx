import type { AgeRanges } from '@camping/contracts'
import type { ReactNode } from 'react'
import ReservationDateSummary from './components/ReservationDateSummary'
import { GuestCountSummary } from './components/GuestCountFields'
import ReservationTariffBreakdown from './ReservationTariffBreakdown'
import { uiProps, uiStyles } from './app/theme'
import { Alert, Box, Divider, Stack, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import type { CreationQuote } from './reservations/creationState'
import { reservationGuestGroups } from './reservations/review'
import { formatMoney } from './services/money'

type Props = {
  quote: CreationQuote
  showResponsibleName?: boolean
  today: string
  ageRanges?: AgeRanges
  showBookingSummary?: boolean
  beforeTotal?: ReactNode
}

export default function ReservationReview({
  quote,
  showResponsibleName = true,
  today,
  ageRanges,
  showBookingSummary = true,
  beforeTotal,
}: Props) {
  const { t, i18n } = useTranslation()
  const price = quote.priceSnapshot
  const guests = reservationGuestGroups(quote.input)
  const lodging = quote.input.kind !== 'vehicle_storage'
  const money = (amount: number) =>
    formatMoney(amount, price.currency, i18n.language)
  return (
    <Stack
      {...uiProps.stackSection}
      aria-label={t('reservationCreate.summary')}
    >
      {showBookingSummary && (
        <>
          <Box>
            <Typography variant="h3">{quote.accommodationName}</Typography>
            {showResponsibleName && quote.responsibleName && (
              <Typography variant="body1" sx={uiStyles.smallTopGap}>
                {quote.responsibleName}
              </Typography>
            )}
          </Box>
          <ReservationDateSummary
            startDate={quote.input.checkInDate}
            endDate={quote.input.checkOutDate}
            today={today}
          />
          {lodging && (
            <GuestCountSummary
              counts={quote.input}
              ageRanges={
                price.basis === 'per_person' ? price.ageRanges : ageRanges
              }
            />
          )}
          <Divider />
        </>
      )}
      <Stack {...uiProps.stackSmall}>
        <Typography component={showBookingSummary ? 'h4' : 'h3'} variant="h6">
          {t('pricing.tariffBreakdown')}
        </Typography>
        {price.breakdown ? (
          <ReservationTariffBreakdown
            quote={quote}
            breakdown={price.breakdown}
            today={today}
          />
        ) : price.basis !== 'per_person' ? (
          <Typography color="text.secondary">
            {t(
              quote.input.kind === 'vehicle_storage'
                ? 'vehicleStorage.unitRate'
                : 'reservationCreate.unitRate',
              {
                amount: money(price.baseNightlyPriceMinor),
              },
            )}
          </Typography>
        ) : (
          guests.map(({ name, count }) => (
            <Stack
              key={name}
              {...uiProps.row}
              sx={uiStyles.reservationReviewStack2}
            >
              <Typography color="text.secondary">
                {t(`reservationCreate.guest_${name}`, { count })}
              </Typography>
              <Typography sx={uiStyles.reservationReviewTypography6}>
                {count} × {money(price.rates[name])} ×{' '}
                {t('reservationCreate.nights', { count: price.nights })}
              </Typography>
            </Stack>
          ))
        )}
        {!price.breakdown && !!price.adjustmentMinor && (
          <Typography variant="body2" color="text.secondary">
            {t('pricing.adjustment')}: {money(price.adjustmentMinor)} ·{' '}
            {price.adjustmentReason}
          </Typography>
        )}
        {!!price.roundingMinor && (
          <Typography variant="body2" color="text.secondary">
            {t('reservationCreate.rounding', {
              amount: money(price.roundingMinor),
            })}
          </Typography>
        )}
        {beforeTotal}
      </Stack>
      <Box sx={uiStyles.reservationReviewBox2}>
        <Typography color="text.secondary">
          {t('reservationCreate.totalLabel')}
        </Typography>
        <Typography
          variant="metricLarge"
          sx={uiStyles.reservationReviewTypography7}
        >
          {money(price.totalMinor)}
        </Typography>
      </Box>
      {quote.occupancyWarning && (
        <Alert severity="warning">
          {t('reservationCreate.overCapacity', {
            max: quote.occupancyWarning.maxOccupancy,
            people: quote.occupancyWarning.people,
          })}
        </Alert>
      )}
    </Stack>
  )
}
