import { CapacitySearchOption } from './CapacitySearchOption'
import ReservationOfferCapacity from './ReservationOfferCapacity'
import GuestCountFields from './components/GuestCountFields'
import { uiProps, uiStyles } from './app/theme'
import { useEffect, useReducer, useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Radio,
  RadioGroup,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { AccommodationIdentityIcon } from './AccommodationIdentity'
import {
  reservationSearchSchema,
  reservationCreateSchema,
  type ReservationResponse,
  type CampingProfile,
  type ReservationCreate,
  type ReservationKind,
  todayInTimezone,
} from '@camping/contracts'
import DateRangeCalendar from './components/DateRangeCalendar'
import ReservationDateSummary from './components/ReservationDateSummary'
import OverlandVehicleIcon from './assets/OverlandVehicleIcon'
import { BedDouble } from 'lucide-react'
import LucideIcon from './components/LucideIcon'
import CountrySelect from './checkIn/CountrySelect'
import MoneyField from './components/MoneyField'
import ManualPriceFields from './components/ManualPriceFields'
import {
  emptyManualPrice,
  manualPriceFromDraft,
} from './services/manualPricing'
import ReservationReview from './ReservationReview'
import FlowDialogTitle from './components/FlowDialogTitle'
import PaymentStep, { PaymentStepConfirm } from './components/PaymentStep'
import { usePaymentDraft } from './components/useOptionalPayment'
import { departureForNights, reservationNights } from './reservations/dates'
import {
  useReservationSearchMutation,
  useAccommodationTypesQuery,
  useAccommodationUnitsQuery,
  useReservationCreateMutation,
  useReservationQuoteCreateMutation,
} from './services/api'
import { formatMoney } from './services/money'
import { createUuid } from './services/uuid'
import {
  creationReducer,
  initialCreationState,
  reservationFailure,
  type CreationQuote,
} from './reservations/creationState'
import {
  reservationContact,
  reservationDefaults,
  reservationFormSchema,
  reservationQuoteInput,
  reservationValidationFields,
  type ReservationFormValues,
} from './reservations/schema'

type Props = {
  checkInOnCreate?: boolean
  open: boolean
  profile: CampingProfile
  onClose: () => void
  onSuccess: (reservation: ReservationResponse) => void
}

// Kept mounted by the workspace so Back/reopening preserves uncertain attempts.
export default function ReservationCreateDialog({
  open,
  profile,
  checkInOnCreate = false,
  onClose,
  onSuccess,
}: Props) {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const typesQuery = useAccommodationTypesQuery(undefined, { skip: !open })
  const unitsQuery = useAccommodationUnitsQuery(undefined, { skip: !open })
  const types = typesQuery.data ?? []
  const units = unitsQuery.data ?? []
  const usableTypes = types.filter(
    (type) =>
      type.enabled &&
      (type.inventoryMode === 'unlimited' ||
        units.some((unit) => unit.enabled && unit.typeId === type.id)),
  )
  const [requestedKind, setRequestedKind] = useState<ReservationKind | null>(
    null,
  )
  const hasLodging = usableTypes.some((type) => type.kind !== 'vehicle_storage')
  const hasStorage = usableTypes.some((type) => type.kind === 'vehicle_storage')
  const storage =
    hasStorage && (!hasLodging || requestedKind === 'vehicle_storage')
  const matchingTypes = usableTypes.filter(
    (type) => (type.kind === 'vehicle_storage') === storage,
  )
  const [state, dispatch] = useReducer(creationReducer, initialCreationState)
  const [requestQuote, quoteRequest] = useReservationQuoteCreateMutation()
  const [createReservation] = useReservationCreateMutation()
  const [step, setStep] = useState(0)
  const [agreedTotal, setAgreedTotal] = useState<number | ''>('')
  const [priceDraft, setPriceDraft] = useState(emptyManualPrice)
  const manualPrice = manualPriceFromDraft(priceDraft)
  const [adjustmentReason, setAdjustmentReason] = useState('')
  const [offers, setOffers] = useState<CreationQuote[] | null>(null)
  const [selected, setSelected] = useState<CreationQuote | null>(null)
  const [includeInsufficientCapacity, setIncludeInsufficientCapacity] =
    useState(false)
  const [typeFilter, setTypeFilter] = useState('')
  const [unitFilter, setUnitFilter] = useState('')
  const payment = usePaymentDraft()
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(false)
  const [searchOffers] = useReservationSearchMutation()
  const searchRevision = useRef(0)
  const searchingRef = useRef(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const sending = useRef(false)
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getFieldState,
    getValues,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationFormSchema(types, units)),
    defaultValues: reservationDefaults(profile.timezone),
  })
  const typeId = useWatch({ control, name: 'accommodationTypeId' })
  const checkInDate = useWatch({ control, name: 'checkInDate' })
  const checkOutDate = useWatch({ control, name: 'checkOutDate' })
  const [nightsDraft, setNightsDraft] = useState<string | null>(null)
  const nights = reservationNights(checkInDate, checkOutDate)
  const invalidNights =
    nightsDraft !== null &&
    departureForNights(checkInDate, nightsDraft) === null
  const selectedType = types.find((type) => type.id === typeId)
  const accommodationTitle =
    selectedType &&
    units.filter((unit) => unit.enabled && unit.typeId === selectedType.id)
      .length <= 1
      ? selectedType.name
      : selected?.accommodationName
  const filterUnits = typeFilter
    ? units.filter((unit) => unit.enabled && unit.typeId === typeFilter)
    : []
  const showUnitFilter = filterUnits.length > 1
  const activeUnitFilter =
    showUnitFilter && filterUnits.some((unit) => unit.id === unitFilter)
      ? unitFilter
      : ''
  const visibleOffers = (offers ?? []).filter(
    ({ input }) =>
      (!typeFilter || input.accommodationTypeId === typeFilter) &&
      (!activeUnitFilter || input.unitId === activeUnitFilter),
  )
  const offerGroups = [
    {
      title: t(
        storage
          ? 'vehicleStorage.withoutSpaces'
          : 'reservationCreate.campingOptions',
      ),
      kind: storage ? ('vehicle_storage' as const) : ('camping' as const),
      offers: visibleOffers.filter(({ input }) => !input.unitId),
    },
    {
      title: t(
        storage ? 'vehicleStorage.withSpaces' : 'reservationCreate.roomOptions',
      ),
      kind: storage ? ('vehicle_storage' as const) : ('individual' as const),
      offers: visibleOffers.filter(({ input }) => input.unitId),
    },
  ].filter((group) => group.offers.length > 0)
  const locked = state.attempt !== null
  const saving = state.phase === 'saving'
  const loading = typesQuery.isLoading || unitsQuery.isLoading
  const inventoryError = typesQuery.isError || unitsQuery.isError
  const noInventory = !loading && !inventoryError && usableTypes.length === 0
  const canChooseService = hasLodging && hasStorage
  const choosingService =
    canChooseService && !requestedKind && !locked && !loading && !inventoryError
  const quote = state.quote
  const balance = quote?.priceSnapshot.totalMinor ?? 0
  const paymentInput = payment.input(balance, todayInTimezone(profile.timezone))
  const canConfirm =
    balance === 0 || payment.amount === 0 || paymentInput !== null
  const reviewing = step >= 2
  useEffect(() => {
    if (open) {
      contentRef.current?.scrollTo({ top: 0 })
      if (reviewing || (canChooseService && !choosingService))
        contentRef.current?.focus({ preventScroll: true })
    }
  }, [open, reviewing, step, canChooseService, choosingService])
  const changed = () => {
    dispatch({ type: 'change' })
  }
  const searchChanged = () => {
    searchRevision.current += 1
    setOffers(null)
    setSelected(null)
    setAgreedTotal('')
    setPriceDraft(emptyManualPrice)
    setAdjustmentReason('')
    setValue('accommodationTypeId', '')
    setValue('unitId', '')
    setValue('capacityOverrideReason', '')
    setSearchError(false)
    changed()
  }
  const search = async () => {
    if (searchingRef.current) return
    if (offers?.length) {
      setStep(1)
      return
    }
    const values = getValues()
    const searchInput = reservationSearchSchema.safeParse({
      ...(storage ? { kind: 'vehicle_storage' } : {}),
      checkInDate: values.checkInDate,
      checkOutDate: values.checkOutDate,
      adults: storage ? 0 : values.adults,
      children: storage ? 0 : values.children,
      infants: storage ? 0 : values.infants,
      pets: storage ? 0 : (values.pets ?? 0),
      includeInsufficientCapacity: !storage && includeInsufficientCapacity,
    })
    if (
      !searchInput.success ||
      searchInput.data.checkInDate < todayInTimezone(profile.timezone)
    ) {
      setSearchError(true)
      return
    }
    const revision = searchRevision.current
    searchingRef.current = true
    setSearching(true)
    setSearchError(false)
    try {
      const { offers: results } = await searchOffers(searchInput.data).unwrap()
      if (revision !== searchRevision.current) return
      const found = results.map((offer) => ({ ...offer, responsibleName: '' }))
      setOffers(found)
      if (storage && found.length === 1) {
        const [offer] = found
        setSelected(offer)
        setValue('accommodationTypeId', offer.input.accommodationTypeId)
        setValue('unitId', offer.input.unitId ?? '')
        setStep(2)
      } else if (results.length) setStep(1)
    } catch {
      if (revision === searchRevision.current) setSearchError(true)
    } finally {
      searchingRef.current = false
      setSearching(false)
    }
  }
  const datesChanged = (arrival: string, departure: string) => {
    setNightsDraft(null)
    setValue('checkInDate', arrival, { shouldDirty: true })
    setValue('checkOutDate', departure, { shouldDirty: true })
    searchChanged()
  }
  const nightsChanged = (value: string) => {
    searchChanged()
    const departure = departureForNights(checkInDate, value)
    setNightsDraft(departure ? null : value)
    if (departure)
      setValue('checkOutDate', departure, {
        shouldDirty: true,
        shouldValidate: true,
      })
  }
  const errorText = (message?: string) =>
    message ? t(message, { defaultValue: t('validation.invalid') }) : undefined

  const quoteValues = async () => {
    const values = getValues()
    if (!selected || !selectedType || locked || manualPrice === null) return
    clearErrors('capacityOverrideReason')
    const revision = state.revision
    if ((values.capacityOverrideReason?.length ?? 0) > 500) {
      setError('capacityOverrideReason', {
        type: 'validate',
        message: 'validation.invalid',
      })
      return
    }
    const input = {
      ...reservationQuoteInput(values, selectedType),
      ...(manualPrice ? { manualPrice } : {}),
      ...(storage && agreedTotal !== ''
        ? {
            agreedTotalMinor: agreedTotal,
            priceAdjustmentReason: adjustmentReason.trim(),
          }
        : {}),
    }

    dispatch({ type: 'quote-start' })
    try {
      const result = await requestQuote(input).unwrap()
      const refreshedQuote: CreationQuote = {
        ...result,
        input,
        responsibleName: '',
        accommodationName: selected.accommodationName,
      }
      dispatch({ type: 'quote-success', revision, quote: refreshedQuote })
      if (
        result.priceSnapshot.totalMinor === selected.priceSnapshot.totalMinor &&
        result.priceSnapshot.currency === selected.priceSnapshot.currency
      ) {
        setStep(3)
      }
    } catch (error) {
      for (const name of reservationValidationFields(error))
        setError(name, { type: 'server', message: 'validation.invalid' })
      const failure = reservationFailure(error)
      dispatch({
        type: 'quote-error',
        revision,
        error: failure.uncertain
          ? 'reservationCreate.quoteError'
          : failure.message,
      })
    }
  }

  const saveAttempt = async (attempt: ReservationCreate) => {
    if (sending.current) return
    sending.current = true
    dispatch({ type: 'save-start', attempt })
    try {
      const result = await createReservation(attempt).unwrap()
      dispatch({ type: 'reset' })
      reset(reservationDefaults(profile.timezone))
      setRequestedKind(null)
      setAgreedTotal('')
      setPriceDraft(emptyManualPrice)
      setAdjustmentReason('')
      setStep(0)
      setOffers(null)
      setSelected(null)
      setTypeFilter('')
      setUnitFilter('')

      payment.reset()
      onSuccess(result)
    } catch (error) {
      for (const name of reservationValidationFields(error))
        setError(name, { type: 'server', message: 'validation.invalid' })
      const failure = reservationFailure(error)
      if (!failure.uncertain) {
        setStep(2)
      }
      dispatch({
        type: 'save-error',
        uncertain: failure.uncertain,
        error: failure.message,
      })
    } finally {
      sending.current = false
    }
  }

  const saveValues = () =>
    handleSubmit(async (values) => {
      if (!quote || locked || !canConfirm || sending.current) return
      const attempt = reservationCreateSchema.parse({
        ...quote.input,
        ...reservationContact(values),
        ...(storage
          ? {
              licensePlate: values.licensePlate,
              vehicleDescription: values.vehicleDescription,
            }
          : {}),
        acceptedTotalMinor: quote.priceSnapshot.totalMinor,
        idempotencyKey: createUuid(),
        ...(checkInOnCreate && { checkInOnCreate: true }),
        ...(paymentInput ? { payment: paymentInput } : {}),
      })
      await saveAttempt(attempt)
    })()

  const retryInventory = () => {
    void typesQuery.refetch()
    void unitsQuery.refetch()
  }

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      fullScreen={fullScreen}
      slotProps={{ paper: { sx: uiStyles.reservationCreateDialogPaper } }}
      aria-labelledby="reservation-create-title"
    >
      <FlowDialogTitle
        onClose={onClose}
        closeDisabled={saving}
        id="reservation-create-title"
        title={t(
          checkInOnCreate
            ? storage && !choosingService
              ? 'vehicleStorage.registerDelivery'
              : 'checkIn.title'
            : 'reservationCreate.title',
        )}
        steps={[
          ...(canChooseService ? [t('vehicleStorage.chooseService')] : []),
          t('reservationCreate.step1'),
          t('reservationCreate.step2'),
          t('reservationCreate.step3'),
          t('reservationCreate.step4'),
          t('paymentStep.title'),
        ]}
        step={canChooseService ? (choosingService ? 0 : step + 1) : step}
      />
      <Box
        component="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (
            choosingService ||
            saving ||
            searching ||
            quoteRequest.isLoading ||
            isSubmitting ||
            invalidNights
          )
            return
          if (step === 0) void search()
          else if (step === 1 && selected) setStep(2)
          else if (step === 2) {
            if (quote) setStep(3)
            else void quoteValues()
          } else if (step === 3 && quote) {
            void handleSubmit(() => setStep(4))()
          } else if (step === 4) {
            if (state.attempt) void saveAttempt(state.attempt)
            else void saveValues()
          }
        }}
        sx={uiStyles.reservationCreateDialogForm}
      >
        <DialogContent
          dividers
          ref={contentRef}
          tabIndex={-1}
          sx={uiStyles.reservationCreateDialogDialogContent}
        >
          {choosingService ? (
            <Box sx={uiStyles.reservationServiceChoices}>
              {(
                [
                  {
                    kind: 'lodging',
                    label: 'vehicleStorage.lodging',
                    icon: BedDouble,
                  },
                  {
                    kind: 'vehicle_storage',
                    label: 'vehicleStorage.title',
                    icon: null,
                  },
                ] as const
              ).map(({ kind, label, icon }) => (
                <Button
                  key={kind}
                  type="button"
                  variant="outlined"
                  color="inherit"
                  sx={uiStyles.reservationServiceChoice(
                    kind === 'vehicle_storage',
                  )}
                  onClick={() => {
                    setRequestedKind(kind)
                    setTypeFilter('')
                    setUnitFilter('')
                    searchChanged()
                  }}
                >
                  <Box
                    component="span"
                    sx={uiStyles.reservationServiceChoiceIcon}
                  >
                    {icon ? (
                      <LucideIcon
                        icon={icon}
                        fontSize="large"
                        aria-hidden="true"
                      />
                    ) : (
                      <OverlandVehicleIcon
                        fontSize="large"
                        aria-hidden="true"
                      />
                    )}
                  </Box>
                  <Typography component="span" variant="subtitle1">
                    {t(label)}
                  </Typography>
                </Button>
              ))}
            </Box>
          ) : (
            <Stack {...uiProps.stackForm}>
              {searchError && (
                <Alert severity="error">
                  {t(
                    storage
                      ? 'vehicleStorage.searchError'
                      : 'reservationCreate.searchError',
                  )}
                </Alert>
              )}
              {offers?.length === 0 && (
                <Alert severity="info">{t('reservationCreate.noOffers')}</Alert>
              )}
              {step === 1 && offers && (
                <Stack {...uiProps.stackForm}>
                  <ReservationDateSummary
                    startDate={checkInDate}
                    endDate={checkOutDate}
                    today={todayInTimezone(profile.timezone)}
                  />
                  <Box sx={uiStyles.reservationOfferFilters}>
                    <TextField
                      select
                      fullWidth
                      label={t(
                        storage
                          ? 'vehicleStorage.storageType'
                          : 'reservationCreate.type',
                      )}
                      slotProps={uiProps.selectWithEmptyOption}
                      value={typeFilter}
                      onChange={(event) => {
                        setTypeFilter(event.target.value)
                        setUnitFilter('')
                      }}
                    >
                      <MenuItem value="">{t('reservationCreate.all')}</MenuItem>
                      {matchingTypes.map((type) => (
                        <MenuItem key={type.id} value={type.id}>
                          {type.name}
                        </MenuItem>
                      ))}
                    </TextField>
                    {showUnitFilter && (
                      <TextField
                        select
                        fullWidth
                        label={t(
                          storage
                            ? 'vehicleStorage.space'
                            : 'reservationCreate.unit',
                        )}
                        slotProps={uiProps.selectWithEmptyOption}
                        value={activeUnitFilter}
                        onChange={(event) => setUnitFilter(event.target.value)}
                      >
                        <MenuItem value="">
                          {t('reservationCreate.all')}
                        </MenuItem>
                        {filterUnits.map((unit) => (
                          <MenuItem key={unit.id} value={unit.id}>
                            {unit.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  </Box>
                  {offers.length > 0 && offerGroups.length === 0 && (
                    <Alert severity="info">
                      {t('reservationCreate.noOffers')}
                    </Alert>
                  )}
                  <RadioGroup
                    aria-label={t('reservationCreate.step2')}
                    sx={uiStyles.reservationOfferGroups}
                    value={
                      selected
                        ? `${selected.input.accommodationTypeId}:${selected.input.unitId ?? ''}`
                        : ''
                    }
                  >
                    {offerGroups.map((group) => (
                      <Box
                        key={group.title}
                        sx={uiStyles.reservationOfferGroup}
                      >
                        {offerGroups.length > 1 && (
                          <Typography variant="h3">
                            <Stack
                              component="span"
                              {...uiProps.rowSmall}
                              sx={uiStyles.alignCenter}
                            >
                              <AccommodationIdentityIcon kind={group.kind} />
                              <span>{group.title}</span>
                            </Stack>
                          </Typography>
                        )}
                        {group.offers.map((offer) => {
                          const { accommodationTypeId, unitId } = offer.input
                          const key = `${accommodationTypeId}:${unitId ?? ''}`
                          const typeName = types.find(
                            ({ id }) => id === accommodationTypeId,
                          )?.name
                          const typeUnits = units.filter(
                            (unit) =>
                              unit.enabled &&
                              unit.typeId === accommodationTypeId,
                          )
                          const unitName =
                            typeUnits.length > 1
                              ? typeUnits.find(({ id }) => id === unitId)?.name
                              : undefined
                          return (
                            <FormControlLabel
                              key={key}
                              value={key}
                              disableTypography
                              sx={uiStyles.reservationOfferRow}
                              control={<Radio size="small" />}
                              label={
                                <Box sx={uiStyles.reservationOfferDetails}>
                                  <Typography
                                    component="span"
                                    variant="subtitle2"
                                  >
                                    {unitName ??
                                      typeName ??
                                      offer.accommodationName}
                                  </Typography>
                                  <Typography
                                    component="span"
                                    variant="subtitle2"
                                    sx={uiStyles.tariffBreakdownAmount}
                                  >
                                    {formatMoney(
                                      offer.priceSnapshot.totalMinor,
                                      offer.priceSnapshot.currency,
                                      i18n.language,
                                    )}
                                  </Typography>
                                  <Box
                                    sx={uiStyles.reservationOfferDescription}
                                  >
                                    {unitName &&
                                      typeName &&
                                      unitName !== typeName && (
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {typeName}
                                        </Typography>
                                      )}
                                    {!storage && (
                                      <ReservationOfferCapacity offer={offer} />
                                    )}
                                  </Box>
                                </Box>
                              }
                              onChange={() => {
                                setSelected(offer)
                                setValue(
                                  'accommodationTypeId',
                                  offer.input.accommodationTypeId,
                                )
                                setValue('unitId', offer.input.unitId ?? '')
                                if (offer !== selected) {
                                  setAgreedTotal('')
                                  setPriceDraft(emptyManualPrice)
                                  setAdjustmentReason('')
                                  setValue('capacityOverrideReason', '')
                                  clearErrors('capacityOverrideReason')
                                }
                                changed()
                              }}
                            />
                          )
                        })}
                      </Box>
                    ))}
                  </RadioGroup>
                </Stack>
              )}

              {step === 2 && quoteRequest.isLoading && (
                <Typography role="status">{t('checkIn.quoting')}</Typography>
              )}
              {state.error && (
                <Alert severity="error">{errorText(state.error)}</Alert>
              )}
              {!locked && loading && (
                <Typography role="status">{t('common.loading')}</Typography>
              )}
              {!locked && inventoryError && (
                <Alert
                  severity="error"
                  action={
                    <Button onClick={retryInventory}>
                      {t('common.retry')}
                    </Button>
                  }
                >
                  {t('reservationCreate.inventoryError')}
                </Alert>
              )}
              {!locked && noInventory && (
                <Alert severity="info">
                  {t('reservationCreate.noInventory')}
                </Alert>
              )}
              <Box
                component="fieldset"
                hidden={step === 1 || step === 4}
                disabled={
                  locked ||
                  loading ||
                  inventoryError ||
                  noInventory ||
                  quoteRequest.isLoading
                }
                sx={uiStyles.fieldsetReset}
              >
                <Stack {...uiProps.stackForm} useFlexGap>
                  <Box hidden={step !== 0}>
                    <Stack {...uiProps.stackForm}>
                      <DateRangeCalendar
                        editable
                        vehicleStorage={storage}
                        startDate={checkInDate}
                        endDate={checkOutDate}
                        today={todayInTimezone(profile.timezone)}
                        minDate={todayInTimezone(profile.timezone)}
                        disabled={
                          locked ||
                          loading ||
                          inventoryError ||
                          noInventory ||
                          searching
                        }
                        onChange={datesChanged}
                        summaryField={
                          <TextField
                            name="nights"
                            label={t('reservationCreate.nightsField')}
                            sx={uiStyles.dateRangeNightsField}
                            id="reservation-nights"
                            type="number"
                            required
                            fullWidth
                            value={nightsDraft ?? nights}
                            onChange={(event) =>
                              nightsChanged(event.target.value)
                            }
                            disabled={locked || !checkInDate}
                            error={invalidNights}
                            slotProps={{
                              inputLabel: { shrink: true },
                              htmlInput: {
                                'aria-describedby': invalidNights
                                  ? 'reservation-nights-error'
                                  : undefined,
                                min: 1,
                                max: 366,
                                step: 1,
                                inputMode: 'numeric',
                              },
                            }}
                          />
                        }
                      />
                      {invalidNights && (
                        <Typography
                          id="reservation-nights-error"
                          role="alert"
                          variant="caption"
                          color="error"
                        >
                          {t('reservationCreate.invalidNights')}
                        </Typography>
                      )}
                      {!storage && (
                        <>
                          <Box sx={uiStyles.reservationGuestCountGrid}>
                            <GuestCountFields
                              ageRanges={profile.ageRanges}
                              register={register}
                              errors={errors}
                              onChange={searchChanged}
                            />
                          </Box>
                          <CapacitySearchOption
                            checked={includeInsufficientCapacity}
                            onChange={(value) => {
                              setIncludeInsufficientCapacity(value)
                              searchChanged()
                            }}
                          />
                        </>
                      )}
                    </Stack>
                  </Box>
                  {step === 2 && selected && (
                    <Stack {...uiProps.stackForm}>
                      <ReservationReview
                        quote={quote ?? selected}
                        accommodationTitle={accommodationTitle}
                        ageRanges={profile.ageRanges}
                        today={todayInTimezone(profile.timezone)}
                      />
                      {agreedTotal === '' && (
                        <ManualPriceFields
                          draft={priceDraft}
                          onChange={(draft) => {
                            setPriceDraft(draft)
                            changed()
                          }}
                          currency={selected.priceSnapshot.currency}
                          moneyDecimals={selected.priceSnapshot.moneyDecimals}
                          storage={storage}
                        />
                      )}
                      {storage && manualPrice === undefined && (
                        <Stack {...uiProps.responsiveRow}>
                          <MoneyField
                            label={t('vehicleStorage.agreedTotal')}
                            valueMinor={agreedTotal}
                            currency={selected.priceSnapshot.currency}
                            moneyDecimals={selected.priceSnapshot.moneyDecimals}
                            onChangeMinor={(value) => {
                              setAgreedTotal(value)
                              changed()
                            }}
                          />
                          {agreedTotal !== '' && (
                            <TextField
                              label={t('vehicleStorage.adjustmentReason')}
                              required
                              value={adjustmentReason}
                              onChange={(event) => {
                                setAdjustmentReason(event.target.value)
                                changed()
                              }}
                              slotProps={{ htmlInput: { maxLength: 500 } }}
                            />
                          )}
                        </Stack>
                      )}
                      {selected.capacityMatch === 'INSUFFICIENT' && (
                        <TextField
                          fullWidth
                          label={t('pricing.capacityOverride')}
                          error={!!errors.capacityOverrideReason}
                          helperText={errorText(
                            errors.capacityOverrideReason?.message,
                          )}
                          slotProps={{
                            htmlInput: register('capacityOverrideReason', {
                              onChange: () => changed(),
                            }),
                          }}
                        />
                      )}
                    </Stack>
                  )}
                  <Box hidden={step !== 3}>
                    <Stack {...uiProps.stackForm}>
                      <Typography>
                        {accommodationTitle ?? quote?.accommodationName}
                      </Typography>
                      <ReservationDateSummary
                        startDate={checkInDate}
                        endDate={checkOutDate}
                        today={todayInTimezone(profile.timezone)}
                      />
                      <TextField
                        label={t('checkIn.responsibleName')}
                        required
                        fullWidth
                        autoComplete="name"
                        error={!!errors.responsibleName}
                        helperText={errorText(errors.responsibleName?.message)}
                        slotProps={{ htmlInput: register('responsibleName') }}
                      />
                      {storage && (
                        <Stack {...uiProps.responsiveRow}>
                          <TextField
                            label={t('checkIn.licensePlate')}
                            error={!!errors.licensePlate}
                            helperText={errorText(errors.licensePlate?.message)}
                            slotProps={{ htmlInput: register('licensePlate') }}
                          />
                          <TextField
                            label={t('checkIn.vehicleDescription')}
                            error={!!errors.vehicleDescription}
                            helperText={errorText(
                              errors.vehicleDescription?.message,
                            )}
                            slotProps={{
                              htmlInput: register('vehicleDescription'),
                            }}
                          />
                        </Stack>
                      )}
                      {!storage && (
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
                                disabled={
                                  locked ||
                                  loading ||
                                  inventoryError ||
                                  noInventory
                                }
                                error={errorText(errors.nationality?.message)}
                                onChange={(country) => {
                                  field.onChange(country)
                                  if (!getFieldState('phoneCountry').isDirty)
                                    setValue('phoneCountry', country)
                                }}
                              />
                            )}
                          />
                          <TextField
                            label={t('checkIn.document')}
                            fullWidth
                            error={!!errors.document}
                            helperText={errorText(errors.document?.message)}
                            slotProps={{ htmlInput: register('document') }}
                          />
                        </Stack>
                      )}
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
                              disabled={
                                locked ||
                                loading ||
                                inventoryError ||
                                noInventory
                              }
                              error={errorText(errors.phoneCountry?.message)}
                              callingCode
                            />
                          )}
                        />
                        <TextField
                          label={t('checkIn.phone')}
                          type="tel"
                          fullWidth
                          autoComplete="tel-national"
                          error={!!errors.phone}
                          helperText={errorText(errors.phone?.message)}
                          slotProps={{ htmlInput: register('phone') }}
                        />
                      </Box>
                      <TextField
                        label={t('reservationCreate.email')}
                        type="email"
                        fullWidth
                        autoComplete="email"
                        error={!!errors.email}
                        helperText={errorText(errors.email?.message)}
                        slotProps={{ htmlInput: register('email') }}
                      />
                      <TextField
                        label={t('reservationCreate.source')}
                        fullWidth
                        required
                        error={!!errors.source}
                        helperText={errorText(errors.source?.message)}
                        slotProps={{ htmlInput: register('source') }}
                      />
                      <TextField
                        label={t('reservationCreate.notes')}
                        multiline
                        minRows={2}
                        fullWidth
                        error={!!errors.notes}
                        helperText={errorText(errors.notes?.message)}
                        slotProps={{ htmlInput: register('notes') }}
                      />
                    </Stack>
                  </Box>
                </Stack>
              </Box>
              {step === 4 && quote && (
                <PaymentStep
                  totalLabel={t('reservationCreate.totalLabel')}
                  payment={payment}
                  balance={quote.priceSnapshot.totalMinor}
                  currency={quote.priceSnapshot.currency}
                  moneyDecimals={quote.priceSnapshot.moneyDecimals}
                  busy={locked || saving}
                />
              )}
            </Stack>
          )}
        </DialogContent>
        {!choosingService && (
          <DialogActions sx={uiStyles.reservationCreateDialogDialogActions}>
            {(step > 0 || (canChooseService && !!requestedKind)) && !locked && (
              <Button
                onClick={() => {
                  if (step === 0) {
                    setRequestedKind(null)
                    searchChanged()
                    return
                  }
                  if (step < 3) changed()
                  setStep(step - 1)
                }}
                disabled={saving || searching || quoteRequest.isLoading}
              >
                {t('reservationCreate.back')}
              </Button>
            )}
            {step === 4 && quote && !locked ? (
              <PaymentStepConfirm
                busy={
                  isSubmitting ||
                  saving ||
                  loading ||
                  inventoryError ||
                  noInventory
                }
                canConfirm={canConfirm}
                label={
                  checkInOnCreate
                    ? t(
                        storage
                          ? 'vehicleStorage.deliveryFor'
                          : 'reservationCreate.checkInFor',
                        {
                          amount: formatMoney(
                            quote.priceSnapshot.totalMinor,
                            quote.priceSnapshot.currency,
                            i18n.language,
                          ),
                        },
                      )
                    : undefined
                }
                hasPayment={paymentInput !== null}
              />
            ) : (
              <Button
                type="submit"
                variant="contained"
                disabled={
                  searching ||
                  (step === 0 && !nights) ||
                  (step === 1 && !selected) ||
                  (step === 2 &&
                    (manualPrice === null ||
                      (agreedTotal !== '' && !adjustmentReason.trim()))) ||
                  saving ||
                  invalidNights ||
                  isSubmitting ||
                  quoteRequest.isLoading ||
                  (!locked && (loading || inventoryError || noInventory))
                }
              >
                {saving
                  ? t('checkIn.saving')
                  : state.phase === 'uncertain'
                    ? t('reservationCreate.retrySave')
                    : quoteRequest.isLoading
                      ? t('checkIn.quoting')
                      : t(
                          step === 0
                            ? 'reservationCreate.search'
                            : step === 2
                              ? 'reservationCreate.enterDetails'
                              : 'reservationCreate.continue',
                        )}
              </Button>
            )}
          </DialogActions>
        )}
      </Box>
    </Dialog>
  )
}
