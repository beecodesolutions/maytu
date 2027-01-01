import { useEffect, useRef, useState } from 'react'
import { uiProps, uiStyles } from './app/theme'
import { Controller, useForm, useWatch } from 'react-hook-form'
import {
  applyManualPrice,
  roundMoneyMinor,
  type CampingProfile,
} from '@camping/contracts'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import GuestCountFields from './components/GuestCountFields'
import CountrySelect from './checkIn/CountrySelect'
import FlowDialogTitle from './components/FlowDialogTitle'
import PaymentStep, { PaymentStepConfirm } from './components/PaymentStep'
import ManualPriceFields from './components/ManualPriceFields'
import {
  emptyManualPrice,
  manualPriceFromDraft,
} from './services/manualPricing'
import { usePaymentDraft } from './components/useOptionalPayment'
import { useCreateStayMutation } from './services/api'
import { formatMoney } from './services/money'
import {
  checkInDefaults,
  checkInSchemaForTimezone,
  todayInTimezone,
  type CheckInValues,
  type CheckInRequest,
} from './checkIn/schema'

type CheckInDialogProps = {
  onClose: () => void
  onSuccess: (name: string, stayId: string) => void
  profile: CampingProfile
}

export default function CheckInDialog({
  onClose,
  onSuccess,
  profile,
}: CheckInDialogProps) {
  const { t, i18n } = useTranslation()
  const { timezone, ageRanges, rates, currency, moneyDecimals } = profile
  const payment = usePaymentDraft()
  const [priceDraft, setPriceDraft] = useState(emptyManualPrice)
  const [step, setStep] = useState(0)
  const [retryPayment, setRetryPayment] = useState<CheckInRequest | null>(null)
  const sending = useRef(false)
  const contentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 })
    if (step > 0) contentRef.current?.focus({ preventScroll: true })
  }, [step])
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const [createStay, { isError, isLoading, reset: resetSave }] =
    useCreateStayMutation()
  const {
    register,
    control,
    setValue,
    getFieldState,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<CheckInValues, undefined, CheckInRequest>({
    resolver: zodResolver(checkInSchemaForTimezone(timezone)),
    defaultValues: checkInDefaults(timezone),
  })
  const hasVehicle = useWatch({ control, name: 'hasVehicle' })
  const [arrivalDate, estimatedDeparture, adults, children, infants] = useWatch(
    {
      control,
      name: [
        'arrivalDate',
        'estimatedDeparture',
        'adults',
        'children',
        'infants',
      ],
    },
  )
  const today = todayInTimezone(timezone)
  const nights = Math.max(
    1,
    Math.round(
      (Date.parse(estimatedDeparture || today) - Date.parse(arrivalDate)) /
        86_400_000,
    ),
  )
  const manualPrice = manualPriceFromDraft(priceDraft)
  const subtotal =
    nights *
    (adults * rates.adults +
      children * rates.children +
      infants * rates.infants)
  let balance = 0
  let invalidPrice = manualPrice === null
  let appliedPrice: ReturnType<typeof applyManualPrice> | undefined
  try {
    if (Number.isSafeInteger(subtotal) && subtotal >= 0) {
      if (manualPrice)
        appliedPrice = applyManualPrice(subtotal, nights, manualPrice)
      balance = roundMoneyMinor(
        appliedPrice?.totalMinor ?? subtotal,
        currency,
        moneyDecimals,
      )
    }
  } catch (error) {
    if (!(error instanceof RangeError)) throw error
    invalidPrice = true
  }
  const paymentInput = payment.input(balance, today)
  const canConfirm =
    !invalidPrice &&
    (balance === 0 || payment.amount === 0 || paymentInput !== null)
  const errorText = (message: string | undefined) =>
    message ? t(message, { defaultValue: t('validation.invalid') }) : undefined

  const busy = isSubmitting || isLoading
  const save = async (attempt: CheckInRequest) => {
    if (sending.current) return
    sending.current = true
    try {
      const result = await createStay(attempt).unwrap()
      onSuccess(attempt.responsibleName, result.id)
    } catch (error) {
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? error.status
          : undefined
      const rejected =
        typeof status === 'number' && status >= 400 && status < 500
      setRetryPayment(attempt.payment && !rejected ? attempt : null)
    } finally {
      sending.current = false
    }
  }

  const submit = () =>
    handleSubmit(async (values) => {
      if (retryPayment) return save(retryPayment)
      if (!canConfirm) return
      await save({
        ...values,
        ...(manualPrice ? { manualPrice } : {}),
        ...(paymentInput ? { payment: paymentInput } : {}),
      })
    })()

  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      fullScreen={fullScreen}
      slotProps={{ paper: { sx: uiStyles.reservationCreateDialogPaper } }}
      aria-labelledby="check-in-title"
    >
      <FlowDialogTitle
        onClose={onClose}
        closeDisabled={busy}
        id="check-in-title"
        title={t('checkIn.title')}
        steps={[
          t('checkIn.stayStep'),
          t('reservationCreate.step4'),
          t('paymentStep.title'),
        ]}
        step={step}
      />
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (busy) return
          if (step === 0) {
            void trigger(
              [
                'arrivalDate',
                'estimatedDeparture',
                'adults',
                'children',
                'infants',
                'pets',
              ],
              { shouldFocus: true },
            ).then((valid) => {
              if (valid) setStep(1)
            })
          } else if (step === 1) {
            void handleSubmit(() => setStep(2))()
          } else if (retryPayment) {
            void save(retryPayment)
          } else {
            void submit()
          }
        }}
        sx={uiStyles.reservationCreateDialogForm}
      >
        <DialogContent
          dividers
          ref={contentRef}
          tabIndex={-1}
          sx={uiStyles.reservationCreateDialogDialogContent(false)}
        >
          <Stack {...uiProps.stackForm}>
            {isError && (
              <Alert severity="error">
                {t(
                  retryPayment
                    ? 'checkIn.paymentUncertain'
                    : 'checkIn.saveError',
                )}
              </Alert>
            )}
            <Box
              component="fieldset"
              hidden={step === 2}
              disabled={busy || Boolean(retryPayment)}
              sx={uiStyles.fieldsetReset}
            >
              <Box hidden={step !== 0}>
                <Stack
                  component="section"
                  aria-labelledby="check-in-reservation-title"
                  {...uiProps.stackStandard}
                >
                  <Typography
                    id="check-in-reservation-title"
                    component="h2"
                    variant="subtitle1"
                    sx={uiStyles.boldText}
                  >
                    {t('checkIn.reservationSection')}
                  </Typography>
                  <Stack {...uiProps.responsiveRow}>
                    <TextField
                      label={t('checkIn.arrivalDate')}
                      type="date"
                      required
                      fullWidth
                      error={!!errors.arrivalDate}
                      helperText={errorText(errors.arrivalDate?.message)}
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: {
                          ...register('arrivalDate'),
                          max: todayInTimezone(timezone),
                        },
                      }}
                    />
                    <TextField
                      label={t('checkIn.estimatedDeparture')}
                      type="date"
                      fullWidth
                      error={!!errors.estimatedDeparture}
                      helperText={errorText(errors.estimatedDeparture?.message)}
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: {
                          ...register('estimatedDeparture'),
                          min: arrivalDate,
                        },
                      }}
                    />
                  </Stack>
                  <Box>
                    <Box sx={uiStyles.guestCountGrid}>
                      <GuestCountFields
                        ageRanges={ageRanges}
                        separateInfantCount={profile.separateInfantCount}
                        showPetCount={profile.showPetCount}
                        register={register}
                        errors={errors}
                      />
                    </Box>
                  </Box>
                </Stack>
              </Box>
              <Box hidden={step !== 1}>
                <Stack {...uiProps.stackForm} useFlexGap>
                  <Stack
                    component="section"
                    aria-labelledby="check-in-responsible-title"
                    {...uiProps.stackStandard}
                  >
                    <Typography
                      id="check-in-responsible-title"
                      component="h2"
                      variant="subtitle1"
                      sx={uiStyles.boldText}
                    >
                      {t('checkIn.responsibleSection')}
                    </Typography>
                    <TextField
                      label={t('checkIn.responsibleName')}
                      required
                      fullWidth
                      autoComplete="name"
                      error={!!errors.responsibleName}
                      helperText={errorText(errors.responsibleName?.message)}
                      slotProps={{ htmlInput: register('responsibleName') }}
                    />
                    <Stack {...uiProps.responsiveRow}>
                      <Controller
                        name="nationality"
                        control={control}
                        render={({ field }) => (
                          <CountrySelect
                            label={t('checkIn.nationality')}
                            value={field.value}
                            inputRef={field.ref}
                            onBlur={field.onBlur}
                            disabled={isSubmitting}
                            error={errorText(errors.nationality?.message)}
                            onChange={(country) => {
                              field.onChange(country)
                              if (!getFieldState('phoneCountry').isDirty)
                                setValue('phoneCountry', country, {
                                  shouldValidate: true,
                                })
                            }}
                          />
                        )}
                      />
                      <TextField
                        label={t('checkIn.document')}
                        fullWidth
                        slotProps={{ htmlInput: register('document') }}
                      />
                    </Stack>
                    <Box sx={uiStyles.contactFields}>
                      <Controller
                        name="phoneCountry"
                        control={control}
                        render={({ field }) => (
                          <CountrySelect
                            label={t('checkIn.phoneCountryCode')}
                            value={field.value}
                            inputRef={field.ref}
                            onBlur={field.onBlur}
                            onChange={field.onChange}
                            disabled={isSubmitting}
                            error={errorText(errors.phoneCountry?.message)}
                            callingCode
                          />
                        )}
                      />
                      <TextField
                        label={t('checkIn.phone')}
                        type="tel"
                        autoComplete="tel-national"
                        fullWidth
                        error={!!errors.phone}
                        helperText={errorText(errors.phone?.message)}
                        slotProps={{ htmlInput: register('phone') }}
                      />
                    </Box>
                  </Stack>
                  <Divider />
                  <Stack
                    component="section"
                    aria-labelledby="check-in-vehicle-title"
                    {...uiProps.stackStandard}
                  >
                    <Stack
                      {...uiProps.rowSmall}

                      sx={uiStyles.rowBetween}
                    >
                      <Typography
                        id="check-in-vehicle-title"
                        component="h2"
                        variant="subtitle1"
                        sx={uiStyles.boldText}
                      >
                        {t('checkIn.vehicleSection')}
                      </Typography>
                      <Button
                        type="button"
                        size="small"
                        variant="outlined"
                        disabled={isSubmitting}
                        onClick={() =>
                          setValue('hasVehicle', !hasVehicle, {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      >
                        {t(
                          hasVehicle
                            ? 'checkIn.withoutVehicle'
                            : 'checkIn.addVehicle',
                        )}
                      </Button>
                    </Stack>
                    {hasVehicle && (
                      <Stack {...uiProps.responsiveRow}>
                        <TextField
                          label={t('checkIn.vehicleDescription')}
                          fullWidth
                          slotProps={{
                            htmlInput: register('vehicleDescription'),
                          }}
                        />
                        <TextField
                          label={t('checkIn.licensePlate')}
                          fullWidth
                          slotProps={{ htmlInput: register('licensePlate') }}
                        />
                      </Stack>
                    )}
                  </Stack>
                  <Divider />
                  <Stack
                    component="section"
                    aria-labelledby="check-in-notes-title"
                    {...uiProps.stackStandard}
                  >
                    <Typography
                      id="check-in-notes-title"
                      component="h2"
                      variant="subtitle1"
                      sx={uiStyles.boldText}
                    >
                      {t('checkIn.notesSection')}
                    </Typography>
                    <TextField
                      label={t('checkIn.location')}
                      fullWidth
                      helperText={t('checkIn.locationHint')}
                      slotProps={{ htmlInput: register('location') }}
                    />
                  </Stack>
                </Stack>
              </Box>
            </Box>
            {step === 2 && (
              <Stack {...uiProps.stackForm}>
                <ManualPriceFields
                  draft={priceDraft}
                  onChange={setPriceDraft}
                  currency={currency}
                  moneyDecimals={moneyDecimals}
                  disabled={busy || Boolean(retryPayment)}
                />
                {appliedPrice && (
                  <Typography variant="body2">
                    {t('pricing.manualPriceSummary', {
                      subtotal: formatMoney(
                        appliedPrice.totalMinor + appliedPrice.discountMinor,
                        currency,
                        i18n.language,
                      ),
                      discount: formatMoney(
                        appliedPrice.discountMinor,
                        currency,
                        i18n.language,
                      ),
                    })}
                  </Typography>
                )}
                <PaymentStep
                  totalLabel={t('checkIn.totalAtArrival')}
                  payment={payment}
                  balance={balance}
                  currency={currency}
                  moneyDecimals={moneyDecimals}
                  busy={busy || Boolean(retryPayment)}
                />
              </Stack>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={uiStyles.reservationCreateDialogDialogActions}>
          {step > 0 && !retryPayment && (
            <Button
              type="button"
              onClick={() => {
                resetSave()
                setStep(step - 1)
              }}
              disabled={busy}
            >
              {t('reservationCreate.back')}
            </Button>
          )}
          {step === 2 && !retryPayment ? (
            <PaymentStepConfirm
              busy={busy}
              canConfirm={canConfirm}
              hasPayment={paymentInput !== null}
            />
          ) : (
            <Button type="submit" variant="contained" disabled={busy}>
              {t(
                busy
                  ? 'checkIn.saving'
                  : retryPayment
                    ? 'reservationCreate.retrySave'
                    : 'reservationCreate.continue',
              )}
            </Button>
          )}
        </DialogActions>
      </Box>
    </Dialog>
  )
}
