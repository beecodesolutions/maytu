import { it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { useForm } from 'react-hook-form'
import { CalendarDays } from 'lucide-react'
import { CapacitySearchOption } from './CapacitySearchOption'
import ReservationOfferPrice from './ReservationOfferPrice'
import GuestCountFields from './components/GuestCountFields'
import ManualPriceFields from './components/ManualPriceFields'
import ReservationHeaderSummary from './components/ReservationHeaderSummary'
import {
  emptyManualPrice,
  manualPriceFromDraft,
} from './services/manualPricing'
import ReservationAccordion from './components/ReservationAccordion'
import {
  reservationDefaults,
  reservationGuestLimit,
  type ReservationFormValues,
} from './reservations/schema'
import { i18nReady } from './app/i18n'
await i18nReady

it('shows optional pricing actions without empty fields until an option is added', () => {
  const markup = renderToStaticMarkup(
    <ManualPriceFields
      draft={emptyManualPrice}
      currency="CLP"
      onChange={() => {}}
    />,
  )
  expect(markup).toContain('No hay descuentos manuales.')
  expect(markup).toContain('Agregar ajuste de tarifa diaria')
  expect(markup).toContain('Agregar descuento sobre el total')
  expect(markup).not.toContain('>Importe')
  expect(manualPriceFromDraft(emptyManualPrice)).toBeUndefined()
  expect(manualPriceFromDraft({ ...emptyManualPrice, nightly: '' })).toBeNull()
  expect(manualPriceFromDraft({ ...emptyManualPrice, nightly: 12000 })).toEqual(
    { groupNightlyMinor: 12000, discount: undefined, reason: undefined },
  )
  expect(
    manualPriceFromDraft({
      ...emptyManualPrice,
      discountType: 'fixed',
      fixed: 1000,
      reason: 'Promoción',
    }),
  ).toMatchObject({ discount: { type: 'fixed', value: 1000 } })
})

it.each([
  {
    draft: { ...emptyManualPrice, nightly: '' } as const,
    title: 'Ajuste de tarifa diaria',
    remove: 'Quitar ajuste',
    label: 'Importe',
    suffix: 'CLP',
  },
  {
    draft: { ...emptyManualPrice, discountType: 'fixed' } as const,
    title: 'Descuento sobre el total',
    remove: 'Quitar descuento',
    label: 'Importe',
    suffix: 'CLP',
  },
  {
    draft: { ...emptyManualPrice, discountType: 'percent' } as const,
    title: 'Descuento sobre el total',
    remove: 'Quitar descuento',
    label: 'Porcentaje',
    suffix: '%',
  },
])(
  'only shows the selected pricing option: $title',
  ({ draft, title, remove, label, suffix }) => {
    const markup = renderToStaticMarkup(
      <ManualPriceFields draft={draft} currency="CLP" onChange={() => {}} />,
    )
    expect(markup).toContain(title)
    expect(markup).toContain(remove)
    expect(markup).toContain(`>${label}`)
    expect(markup).toContain(`>${suffix}</p>`)
    expect(markup).not.toContain('No hay descuentos manuales.')
    expect(markup).not.toContain('Agregar ajuste de tarifa diaria')
    expect(markup).not.toContain('Agregar descuento sobre el total')
  },
)

it('adds the selected unit and responsible guest after dates and guest counts', () => {
  const markup = renderToStaticMarkup(
    <ReservationHeaderSummary
      startDate="2026-10-30"
      endDate="2026-11-09"
      today="2026-10-30"
      guestCounts={{ adults: 2, children: 1, pets: 0 }}
      accommodation={{ name: 'Cabaña · Mirador', kind: 'individual' }}
      responsibleName="Ana García"
    />,
  ).replace(/<style[^>]*>.*?<\/style>/gs, '')
  expect(markup).toMatch(
    /10 noches.*aria-label="Adultos".*aria-label="Niños".*Cabaña · Mirador.*aria-label="Responsable de la reserva".*Ana García/s,
  )
  expect(markup).not.toContain('aria-label="Mascotas"')
})

it('summarizes the selected storage space and vehicle plate without guest counts', () => {
  const markup = renderToStaticMarkup(
    <ReservationHeaderSummary
      startDate="2026-10-30"
      endDate="2026-11-02"
      today="2026-10-30"
      accommodation={{ name: 'Espacio 2', kind: 'vehicle_storage' }}
      responsibleName="Ana García"
      vehiclePlate="AB123"
    />,
  ).replace(/<style[^>]*>.*?<\/style>/gs, '')
  expect(markup).toMatch(
    /3 noches.*Espacio 2.*Ana García.*aria-label="Placa".*AB123/s,
  )
  expect(markup).not.toContain('aria-label="Adultos"')
})

it.each([
  { nights: 4, type: 'PERCENTAGE', label: '10% de descuento' },
  { nights: 5, type: 'PERCENTAGE', label: '10% de descuento por bloque' },
  {
    nights: 7,
    type: 'FIXED_PRICE',
    label: 'Paquete de 6 noches aplicado · MXN 1.400 por reserva',
  },
] as const)(
  'shows the regular total and $type benefit for a $nights-night offer',
  ({ nights, type, label }) => {
    const html = renderToStaticMarkup(
      <ReservationOfferPrice
        offer={{
          regularTotalMinor: 180000,
          longStayDiscountApplied: true,
          priceSnapshot: {
            basis: 'per_unit',
            currency: 'MXN',
            nights,
            baseNightlyPriceMinor: 45000,
            totalMinor: 126000,
            pricing: {
              basis: 'per_unit',
              baseNightlyPriceMinor: 45000,
              rates: { adults: 0, children: 0, infants: 0 },
              includedOccupancy: { adults: 3, children: 0, infants: 0 },
              extraPersonRates: { adults: 0, children: 0, infants: 0 },
              petNightlyPriceMinor: 0,
              weekdays: [],
              discounts: [
                {
                  blockNights: type === 'FIXED_PRICE' ? 6 : 4,
                  benefit: {
                    type,
                    value: type === 'FIXED_PRICE' ? 140000 : 1000,
                  },
                  repeat: false,
                },
              ],
            },
            breakdown: {
              nights: [],
              accommodationMinor: 140000,
              humanMinor: 0,
              petMinor: 0,
              discountMinor: 14000,
              discountRuleIndex: 0,
            },
          },
        }}
      />,
    )
    expect(html).toMatch(/<s [^>]*>MXN\s1\.800<\/s>/)
    expect(html).toContain('Precio habitual:')
    expect(html).toMatch(/MXN\s1\.260/)
    expect(html).toContain(`por ${nights} noches`)
    expect(html).toContain('Descuento por estadía larga')
    expect(html.replaceAll('\u00a0', ' ')).toContain(`>${label}</span>`)
    if (type === 'FIXED_PRICE') expect(html).toContain('MuiChip-colorSecondary')
  },
)

it('keeps the closed search panel summary on a button that does not submit the form', () => {
  const html = renderToStaticMarkup(
    <ReservationAccordion
      title="Fechas"
      summary="31 dic → 3 ene · 3 noches"
      icon={CalendarDays}
      expanded={false}
      onOpen={() => {}}
    >
      Calendario
    </ReservationAccordion>,
  ).replace(/<style[^>]*>.*?<\/style>/gs, '')
  expect(html).toMatch(
    /<button(?=[^>]*type="button")(?=[^>]*aria-expanded="false")[^>]*>.*31 dic → 3 ene · 3 noches/,
  )
})

it('keeps the pricing panel header operable when it is open', () => {
  const html = renderToStaticMarkup(
    <ReservationAccordion
      title="Ajustes y descuentos"
      expanded
      onOpen={() => {}}
      onClose={() => {}}
    >
      Descuento manual
    </ReservationAccordion>,
  ).replace(/<style[^>]*>.*?<\/style>/gs, '')
  expect(html).toContain('aria-expanded="true"')
  expect(html).not.toContain('aria-disabled="true"')
})

function GuestForm({
  withStepper = false,
  separateInfantCount = true,
  showPetCount = true,
}: {
  withStepper?: boolean
  separateInfantCount?: boolean
  showPetCount?: boolean
}) {
  const {
    register,
    formState: { errors },
  } = useForm<ReservationFormValues>({
    defaultValues: reservationDefaults('UTC'),
  })
  return (
    <GuestCountFields
      ageRanges={{
        adults: { min: 16, max: null },
        children: { min: 3, max: 15 },
        infants: { min: 0, max: 2 },
      }}
      register={register}
      errors={errors}
      onChange={() => {}}
      stepper={
        withStepper
          ? {
              counts: { adults: 1, children: 0 },
              max: reservationGuestLimit,
              onCountChange: () => {},
            }
          : undefined
      }
      separateInfantCount={separateInfantCount}
      showPetCount={showPetCount}
    />
  )
}
it('shows an icon for each guest input and reuses configured age labels', () => {
  const html = renderToStaticMarkup(<GuestForm />)
  for (const name of ['adults', 'children', 'infants', 'pets'])
    expect(html).toContain(`name="${name}"`)
  expect(html.match(/<svg\b/g)).toHaveLength(4)
  for (const text of ['Mascotas', '16+', '3–15', '0–2'])
    expect(html).toContain(text)
})
it('displays configured ages and named controls for the guest steppers', () => {
  const html = renderToStaticMarkup(<GuestForm withStepper />)
  expect(html).toContain('16 años o más')
  expect(html).toContain('3–15 años')
  expect(html).toContain('0–2 años')
  expect(html).toContain('aria-label="Aumentar cantidad de Niños"')
  expect(html).toMatch(
    /<button(?=[^>]*aria-label="Reducir cantidad de Niños")(?=[^>]*disabled="")[^>]*>/,
  )
})
it('includes babies in the child range and removes untracked fields', () => {
  const html = renderToStaticMarkup(
    <GuestForm withStepper separateInfantCount={false} showPetCount={false} />,
  )
  expect(html).toContain('name="children"')
  expect(html).toContain('aria-label="Niños (0–15)"')
  expect(html).toContain('0–15 años')
  expect(html).not.toContain('name="infants"')
  expect(html).not.toContain('name="pets"')
})
it('insufficient-capacity filter defaults off and can be enabled', () => {
  const off = renderToStaticMarkup(<CapacitySearchOption onChange={() => {}} />)
  expect(off).toContain('Incluir alojamientos con capacidad insuficiente')
  expect(off).not.toContain('checked=""')
  const on = renderToStaticMarkup(
    <CapacitySearchOption checked onChange={() => {}} />,
  )
  expect(on).toContain('checked=""')
})
