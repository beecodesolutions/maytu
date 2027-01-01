const assert = require('node:assert/strict')
const { before, after, test } = require('node:test')
const { randomUUID } = require('node:crypto')
const argon2 = require('argon2')
process.env.NODE_ENV = 'test'
process.env.DB_SCHEMA = 'camping_private'
process.env.DB_PORT ??= '5434'
process.env.DB_NAME ??= 'camping_test'
process.env.ALLOWED_ORIGIN = 'http://localhost:5173'
process.env.REQUIRE_ORIGIN = 'true'
assert.equal(
  process.env.DATABASE_URL
    ? new URL(process.env.DATABASE_URL).pathname.slice(1)
    : process.env.DB_NAME,
  'camping_test',
)
const { createDataSource } = require('../dist/database/data-source')
const { createNestApp } = require('../dist/main')
const { CampingEntity } = require('../dist/database/entities/camping.entity')
const { UserEntity } = require('../dist/database/entities/user.entity')
const { StayEntity } = require('../dist/database/entities/stay.entity')
const {
  AccommodationTypeEntity,
} = require('../dist/database/entities/accommodation-type.entity')
const {
  AccommodationUnitEntity,
} = require('../dist/database/entities/accommodation-unit.entity')
const id = randomUUID(),
  foreignId = randomUUID(),
  userId = randomUUID()
const username = `money-${id}`
const ageRanges = {
  infants: { min: 0, max: 5 },
  children: { min: 6, max: 17 },
  adults: { min: 18, max: null },
}
const today = new Date().toISOString().slice(0, 10)
const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
let db, app, base, cookie, wholeStay, centsStay
async function request(
  path,
  body,
  method = body === undefined ? 'GET' : 'POST',
) {
  const response = await fetch(base + '/api' + path, {
    method,
    headers: {
      origin: process.env.ALLOWED_ORIGIN,
      ...(cookie ? { cookie } : {}),
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await response.text()
  return {
    status: response.status,
    value: text ? JSON.parse(text) : null,
    headers: response.headers,
  }
}
async function setting(value) {
  const result = await request(
    '/camping/money-settings',
    { moneyDecimals: value },
    'PATCH',
  )
  assert.equal(result.status, 200, JSON.stringify(result.value))
  return result.value
}
async function createStay() {
  const result = await request('/stays', {
    responsibleName: 'Money test',
    document: '',
    nationality: '',
    phone: '',
    arrivalDate: today,
    estimatedDeparture: '',
    adults: 1,
    children: 0,
    infants: 0,
    hasVehicle: false,
    vehicleDescription: '',
    licensePlate: '',
    location: '',
  })
  assert.equal(result.status, 201, JSON.stringify(result.value))
  return (await request('/stays/' + result.value.id)).value
}
before(async () => {
  db = createDataSource()
  await db.initialize()
  await db.query('CREATE SCHEMA IF NOT EXISTS camping_private')
  await db.runMigrations()
  for (const campingId of [id, foreignId])
    await db.getRepository(CampingEntity).save({
      id: campingId,
      stableKey: `money-${campingId}`,
      name: 'Money test',
      country: 'MX',
      currency: 'MXN',
      timezone: 'UTC',
      ageRanges,
      rates: { adults: 120050, children: 0, infants: 0 },
    })
  await db.getRepository(UserEntity).save({
    id: userId,
    campingId: id,
    username,
    name: 'Money tester',
    passwordHash: await argon2.hash('test-only-money-password'),
    enabled: true,
    passwordChangedAt: new Date(),
  })
  app = await createNestApp()
  app.useLogger(false)
  await app.listen(0, '127.0.0.1')
  base = `http://127.0.0.1:${app.getHttpServer().address().port}`
  const login = await request('/auth/login', {
    username,
    password: 'test-only-money-password',
  })
  assert.equal(login.status, 201)
  cookie = login.headers.get('set-cookie').split(';')[0]
})
after(async () => {
  if (app) await app.close()
  if (db?.isInitialized) await db.destroy()
})
test('direct check-in keeps the agreed nightly price, discount and separate extras through re-quoting', async () => {
  const arrival = new Date(Date.parse(today) - 2 * 86400000)
    .toISOString()
    .slice(0, 10)
  const checkIn = await request('/stays', {
    responsibleName: 'Agreed group price',
    document: '',
    nationality: '',
    phone: '',
    arrivalDate: arrival,
    estimatedDeparture: arrival,
    adults: 6,
    children: 0,
    infants: 0,
    hasVehicle: false,
    vehicleDescription: '',
    licensePlate: '',
    location: '',
    manualPrice: {
      groupNightlyMinor: 120000,
      discount: { type: 'fixed', value: 20000 },
      reason: 'Tarifa acordada',
    },
  })
  assert.equal(checkIn.status, 201, JSON.stringify(checkIn.value))
  const path = '/stays/' + checkIn.value.id
  const stay = await request(path)
  assert.equal(stay.status, 200, JSON.stringify(stay.value))
  assert.equal(stay.value.account.totalMinor, 220000)
  assert.equal(stay.value.accommodationPriceSnapshot.totalMinor, 100000)
  assert.equal(
    stay.value.accommodationPriceSnapshot.manualPrice.reason,
    'Tarifa acordada',
  )
  const extra = await request(path + '/extras', {
    category: 'Servicios',
    description: 'Lavandería',
    quantity: 2,
    unitPriceMinor: 1000,
  })
  assert.equal(extra.status, 201, JSON.stringify(extra.value))
  const quote = await request(path + '/quote', { departureDate: today })
  assert.equal(quote.status, 201, JSON.stringify(quote.value))
  assert.equal(quote.value.accommodationMinor, 220000)
  assert.equal(quote.value.extrasMinor, 2000)
  assert.equal(quote.value.totalMinor, 222000)
})
test('tent group rate applies from six adults in search, quote, and confirmation', async () => {
  const zero = { adults: 0, children: 0, infants: 0 }
  const type = await request('/accommodations/types', {
    name: 'Camping con carpa propia',
    inventoryMode: 'unlimited',
    maxOccupancy: null,
    baseNightlyPriceMinor: 0,
    enabled: true,
    pricing: {
      basis: 'per_person',
      rates: { ...zero, adults: 30000 },
      includedOccupancy: zero,
      extraPersonRates: zero,
      petNightlyPriceMinor: 0,
      weekdays: [],
      discounts: [
        {
          blockNights: 1,
          repeat: true,
          benefit: { type: 'ADULT_GROUP_RATE', minimumAdults: 6, value: 20000 },
        },
      ],
    },
  })
  assert.equal(type.status, 201, JSON.stringify(type.value))
  const dates = {
    checkInDate: today,
    checkOutDate: new Date(Date.parse(today) + 2 * 86400000)
      .toISOString()
      .slice(0, 10),
  }
  for (const [adults, rate] of [
    [5, 30000],
    [6, 20000],
    [7, 20000],
  ]) {
    const search = await request('/reservations/search', {
      ...dates,
      adults,
      children: 2,
      infants: 0,
    })
    assert.equal(search.status, 201, JSON.stringify(search.value))
    const offer = search.value.offers.find(
      ({ input }) => input.accommodationTypeId === type.value.id,
    )
    assert.equal(offer.priceSnapshot.totalMinor, adults * rate * 2)
    assert.equal(
      offer.regularTotalMinor,
      adults < 6 ? undefined : adults * 60000,
    )
    if (adults !== 6) continue
    const quote = await request('/reservations/quote', offer.input)
    assert.equal(quote.status, 201, JSON.stringify(quote.value))
    assert.equal(quote.value.priceSnapshot.totalMinor, 240000)
    const reservation = await request('/reservations', {
      ...offer.input,
      responsibleName: 'Grupo de prueba',
      idempotencyKey: randomUUID(),
      acceptedTotalMinor: 240000,
    })
    assert.equal(reservation.status, 201, JSON.stringify(reservation.value))
    assert.equal(reservation.value.priceSnapshot.totalMinor, 240000)
  }
})

test('Motorhome applies the long-stay rate and keeps a manual discount on the reservation', async () => {
  const zero = { adults: 0, children: 0, infants: 0 }
  const type = await request('/accommodations/types', {
    name: 'Motorhome',
    inventoryMode: 'unlimited',
    maxOccupancy: null,
    baseNightlyPriceMinor: 30000,
    enabled: true,
    pricing: {
      basis: 'per_unit',
      rates: zero,
      includedOccupancy: { ...zero, adults: 2 },
      extraPersonRates: { ...zero, adults: 15000 },
      petNightlyPriceMinor: 0,
      weekdays: [],
      discounts: [],
      extendedStay: {
        minimumNights: 4,
        rates: {
          baseNightlyPriceMinor: 25000,
          extraPersonRates: { ...zero, adults: 10000 },
        },
      },
    },
  })
  assert.equal(type.status, 201, JSON.stringify(type.value))
  const input = {
    accommodationTypeId: type.value.id,
    checkInDate: today,
    checkOutDate: new Date(Date.parse(today) + 4 * 86400000)
      .toISOString()
      .slice(0, 10),
    adults: 3,
    children: 1,
    infants: 0,
  }
  const regular = await request('/reservations/quote', input)
  assert.equal(regular.status, 201, JSON.stringify(regular.value))
  assert.equal(regular.value.priceSnapshot.totalMinor, 140000)
  const search = await request('/reservations/search', {
    checkInDate: input.checkInDate,
    checkOutDate: input.checkOutDate,
    adults: input.adults,
    children: input.children,
    infants: input.infants,
  })
  assert.equal(search.status, 201, JSON.stringify(search.value))
  const offer = search.value.offers.find(
    ({ input: candidate }) => candidate.accommodationTypeId === type.value.id,
  )
  assert.equal(offer.regularTotalMinor, 180000)
  assert.equal(offer.longStayDiscountApplied, true)
  assert.equal(offer.priceSnapshot.totalMinor, 140000)
  assert.equal(offer.priceSnapshot.breakdown.discountMinor, 0)
  const manualPrice = {
    discount: { type: 'percent', value: 1000 },
    reason: 'Descuento autorizado',
  }
  const created = await request('/reservations', {
    ...input,
    responsibleName: 'Motorhome group',
    manualPrice,
    acceptedTotalMinor: 126000,
    idempotencyKey: randomUUID(),
  })
  assert.equal(created.status, 201, JSON.stringify(created.value))
  assert.equal(created.value.priceSnapshot.manualDiscountMinor, 14000)
  const edit = await request('/reservations/' + created.value.id + '/quote', {
    version: created.value.version,
    manualPrice: null,
  })
  assert.equal(edit.status, 201, JSON.stringify(edit.value))
  assert.equal(edit.value.priceSnapshot.totalMinor, 140000)
})
test('the storage quote uses the same manual subtotal discount', async () => {
  const type = await request('/accommodations/types', {
    kind: 'vehicle_storage',
    name: 'Guarda sin espacios',
    inventoryMode: 'unlimited',
    maxOccupancy: null,
    baseNightlyPriceMinor: 30000,
    enabled: true,
  })
  assert.equal(type.status, 201, JSON.stringify(type.value))
  const result = await request('/reservations/quote', {
    kind: 'vehicle_storage',
    accommodationTypeId: type.value.id,
    checkInDate: today,
    checkOutDate: tomorrow,
    adults: 0,
    children: 0,
    infants: 0,
    manualPrice: {
      discount: { type: 'fixed', value: 5000 },
      reason: 'Descuento autorizado',
    },
  })
  assert.equal(result.status, 201, JSON.stringify(result.value))
  assert.equal(result.value.priceSnapshot.totalMinor, 25000)
  assert.equal(result.value.priceSnapshot.manualDiscountMinor, 5000)
})
test('default zero decimals rounds a new stay exactly once and exposes its adjustment', async () => {
  assert.equal((await request('/camping')).value.moneyDecimals, 0)
  wholeStay = await createStay()
  assert.equal(wholeStay.moneyDecimals, 0)
  assert.equal(wholeStay.account.totalMinor, 120100)
  const quote = await request('/stays/' + wholeStay.id + '/quote', {
    departureDate: today,
  })
  assert.equal(quote.value.accommodationMinor, 120050)
  assert.equal(quote.value.roundingMinor, 50)
  assert.equal(quote.value.totalMinor, 120100)
})
test('settings are strict, tenant scoped, audited, and do not rewrite existing prices', async () => {
  assert.equal(
    (await request('/camping/money-settings', { moneyDecimals: 2 }, 'PATCH'))
      .status,
    400,
  )
  assert.equal(
    (
      await request(
        '/camping/money-settings',
        { moneyDecimals: null, campingId: foreignId },
        'PATCH',
      )
    ).status,
    400,
  )
  await setting(null)
  centsStay = await createStay()
  assert.equal(centsStay.account.totalMinor, 120050)
  assert.equal(centsStay.moneyDecimals, null)
  await setting(0)
  assert.equal(
    (await request('/stays/' + centsStay.id)).value.account.totalMinor,
    120050,
  )
  assert.equal(
    (await request('/stays/' + wholeStay.id)).value.account.totalMinor,
    120100,
  )
  assert.equal(
    (await db.getRepository(CampingEntity).findOneByOrFail({ id: foreignId }))
      .moneyDecimals,
    0,
  )
  const [audit] = await db.query(
    "SELECT count(*)::int AS count FROM camping_private.audit_logs WHERE camping_id=$1 AND action='camping.money_settings_updated'",
    [id],
  )
  assert.equal(audit.count, 2)
})
test('new whole-unit records reject fractional prices/payments; old precision still accepts exact cents', async () => {
  const payment = {
    amountMinor: 50,
    method: 'cash',
    paidOn: today,
    note: '',
    idempotencyKey: randomUUID(),
  }
  assert.equal(
    (await request('/stays/' + wholeStay.id + '/payments', payment)).status,
    400,
  )
  assert.equal(
    (await request('/stays/' + centsStay.id + '/payments', payment)).status,
    201,
  )
  assert.equal(
    (
      await request('/extra-templates', {
        description: 'Fraction',
        category: '',
        unitPriceMinor: 50,
      })
    ).status,
    400,
  )
  assert.equal(
    (
      await request(
        '/camping/rates',
        { adults: 120051, children: 0, infants: 0 },
        'PATCH',
      )
    ).status,
    400,
  )
  // Simulate a pre-migration stay: NULL must retain the original exact account.
  await db
    .getRepository(StayEntity)
    .update(wholeStay.id, { moneyDecimals: null })
  assert.equal(
    (await request('/stays/' + wholeStay.id)).value.account.totalMinor,
    120050,
  )
})
test('reservation and linked stay retain the accepted rounding policy across configuration changes', async () => {
  const type = await db.getRepository(AccommodationTypeEntity).save({
    campingId: id,
    name: 'Existing fractional tariff',
    inventoryMode: 'individual',
    maxOccupancy: 2,
    baseNightlyPriceMinor: 120050,
    enabled: true,
  })
  const unit = await db.getRepository(AccommodationUnitEntity).save({
    campingId: id,
    typeId: type.id,
    maxOccupancy: 2,
    name: 'Unit',
    enabled: true,
  })
  const input = {
    accommodationTypeId: type.id,
    unitId: unit.id,
    checkInDate: today,
    checkOutDate: tomorrow,
    adults: 1,
    children: 0,
    infants: 0,
  }
  const quoted = await request('/reservations/quote', input)
  assert.equal(quoted.status, 201, JSON.stringify(quoted.value))
  assert.equal(quoted.value.priceSnapshot.totalMinor, 120100)
  const created = await request('/reservations', {
    ...input,
    responsibleName: 'Reservation money',
    idempotencyKey: randomUUID(),
    acceptedTotalMinor: 120100,
  })
  assert.equal(created.status, 201, JSON.stringify(created.value))
  const reservation = created.value
  await setting(null)
  const quote = await request(
    '/reservations/' + reservation.id + '/check-in/quote',
    { version: reservation.version, arrivalDate: today },
  )
  assert.equal(quote.value.priceSnapshot.totalMinor, 120100)
  assert.equal(quote.value.priceSnapshot.moneyDecimals, 0)
  const checked = await request(
    '/reservations/' + reservation.id + '/check-in',
    {
      version: reservation.version,
      arrivalDate: today,
      acceptedTotalMinor: 120100,
    },
  )
  assert.equal(checked.status, 201, JSON.stringify(checked.value))
  const stay = (await request('/stays/' + checked.value.stayId)).value
  assert.equal(stay.moneyDecimals, 0)
  assert.equal(stay.account.totalMinor, 120100)
})
