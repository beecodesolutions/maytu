import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import {
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { chromium, type Locator, type Page, type Response } from 'playwright'
import type {
  ReservationResponse,
  ReservationSearchResponse,
  Stay,
} from '../../contracts/src/index.ts'

type AccommodationOffer = ReservationSearchResponse['offers'][number]
import { fps, viewport, type Cue, type Rect } from '../src/capture-data.ts'
import { weekendStory } from '../src/weekend-copy.ts'
import type {
  WeekendClip,
  WeekendScene,
  WeekendTake,
} from '../src/weekend-data.ts'

const ui = new URL(process.env.TOUR_UI ?? 'http://127.0.0.1:55173')
const api = new URL(process.env.TOUR_API ?? 'http://127.0.0.1:53010')
for (const endpoint of [ui, api]) {
  assert(endpoint.protocol === 'http:' && endpoint.hostname === '127.0.0.1')
}
const clock = process.env.TOUR_CLOCK_FILE
assert(clock, 'Usa el entorno aislado del tour para capturar el fin de semana.')
const friday = new Date((await readFile(clock, 'utf8')).trim())
const sunday = new Date(friday.getTime() + 2 * 86_400_000)
const date = (day: Date) => day.toISOString().slice(0, 10)
const startDate = date(friday)
const endDate = date(sunday)

const checkout = process.env.MAYTU_TOUR === 'fin-de-semana-fotos'
const work = checkout ? '.work/fin-de-semana-fotos' : '.work/fin-de-semana'
await mkdir(work, { recursive: true })
const staging = await mkdtemp(`${work}/take-`)
const browser = await chromium.launch({
  executablePath: process.env.TOUR_CHROMIUM,
  env: { ...process.env, LANGUAGE: 'es_CL', LANG: 'es_CL.UTF-8' },
})
let page: Page | undefined
try {
  const context = await browser.newContext({
    viewport,
    screen: viewport,
    isMobile: true,
    hasTouch: true,
    locale: 'es-CL',
    colorScheme: 'light',
    serviceWorkers: 'block',
  })
  await context.route('**/*', (route) =>
    [api.origin, ui.origin].includes(new URL(route.request().url()).origin)
      ? route.continue()
      : route.abort(),
  )
  async function request<T>(path: string, data?: object): Promise<T> {
    const response = await context.request.fetch(
      new URL(`/api${path}`, api).href,
      {
        method: data ? 'POST' : 'GET',
        headers: { Origin: ui.origin },
        data,
      },
    )
    assert(
      response.ok(),
      `${path}: ${response.status()} ${await response.text()}`,
    )
    return response.json() as Promise<T>
  }
  const login = () =>
    request('/auth/login', {
      username: 'tour-demo',
      password: process.env.USER_PASSWORD,
    })
  const profile = () =>
    request<{ name: string; pendingAmountMinor: number; currency: string }>(
      '/camping',
    )
  await login()
  assert.equal((await profile()).name, 'Refugio Los Alisos')

  const accommodation = async (
    name: string,
    units: string[],
    capacity: number,
    baseNightlyPriceMinor: number,
    inventoryMode: 'individual' | 'shared' = 'individual',
  ) => {
    const type = await request<{ id: string }>('/accommodations/types', {
      name,
      inventoryMode,
      maxOccupancy: capacity,
      baseNightlyPriceMinor,
      enabled: true,
      ...(inventoryMode === 'shared' && {
        pricing: {
          basis: 'per_bed',
          rates: { adults: 0, children: 0, infants: 0 },
          extraPersonRates: { adults: 0, children: 0, infants: 0 },
          includedOccupancy: { adults: 0, children: 0, infants: 0 },
          petNightlyPriceMinor: 0,
          weekdays: [],
          discounts: [],
        },
      }),
    })
    const created = []
    for (const name of units) {
      created.push(
        await request<{ id: string }>('/accommodations/units', {
          typeId: type.id,
          name,
          maxOccupancy: capacity,
          enabled: true,
        }),
      )
    }
    return { type, units: created }
  }

  const campsite = await accommodation(
    weekendStory.campsiteType,
    [weekendStory.unit, 'Ceiba 1'],
    4,
    20_300,
  )
  const cabin = await accommodation('Cabaña', [weekendStory.cabin], 4, 32_000)
  const room = await accommodation(
    'Habitación compartida',
    ['Habitación compartida'],
    6,
    6_500,
    'shared',
  )
  const unit = campsite.units[0]!
  const roomUnit = room.units[0]!
  for (let index = 0; index < 6; index++) {
    await request(`/accommodations/units/${roomUnit.id}/beds`, {
      name: `Cama ${index + 1}`,
      enabled: true,
      position: index,
    })
  }

  const roomInput = {
    accommodationTypeId: room.type.id,
    unitId: roomUnit.id,
    checkInDate: startDate,
    checkOutDate: checkout
      ? date(new Date(friday.getTime() + 86_400_000))
      : endDate,
    adults: 2,
    children: 0,
    infants: 0,
  }
  const registerGuest = async (
    fixture: typeof roomInput,
    responsibleName: string,
    outstanding: number,
  ) => {
    const fixtureQuote = await request<{
      priceSnapshot: { totalMinor: number }
    }>('/reservations/quote', fixture)
    const fixtureReservation = await request<ReservationResponse>(
      '/reservations',
      {
        ...fixture,
        responsibleName,
        idempotencyKey: randomUUID(),
        acceptedTotalMinor: fixtureQuote.priceSnapshot.totalMinor,
      },
    )
    const fixtureArrival = await request<{
      priceSnapshot: { totalMinor: number }
    }>(`/reservations/${fixtureReservation.id}/check-in/quote`, {
      version: fixtureReservation.version,
      arrivalDate: startDate,
    })
    await request(`/reservations/${fixtureReservation.id}/check-in`, {
      version: fixtureReservation.version,
      arrivalDate: startDate,
      acceptedTotalMinor: fixtureArrival.priceSnapshot.totalMinor,
      payment: {
        amountMinor: fixtureArrival.priceSnapshot.totalMinor - outstanding,
        method: 'cash',
        paidOn: startDate,
        idempotencyKey: randomUUID(),
      },
    })
  }
  await registerGuest(roomInput, 'Laura Méndez', 12_000)
  // Future bookings fill selected January weekends without adding debt to Hoy.
  const january = (day: number) =>
    date(new Date(friday.getTime() + (day - 1) * 86_400_000))
  const futureBookings: [typeof campsite, number, string, number, number][] = [
    [campsite, 0, 'Elena Cruz', 5, 10],
    [campsite, 1, 'Jorge Díaz', 8, 11],
    [cabin, 0, 'Gabriela Ríos', 7, 10],
    [room, 0, 'Daniel Ortega', 8, 10],
    [cabin, 0, 'María Solís', 12, 15],
    [campsite, 0, 'Carlos León', 15, 17],
    [room, 0, 'Ana Vega', 16, 19],
    [campsite, 0, 'Pablo Silva', 21, 25],
    [campsite, 1, 'Clara Pérez', 22, 24],
    [room, 0, 'Martín Gil', 22, 24],
    [cabin, 0, 'Iván Mora', 20, 24],
    [cabin, 0, 'Sara Soto', 27, 31],
    [campsite, 0, 'Mauro Torres', 29, 31],
  ]
  for (const [
    type,
    index,
    responsibleName,
    arrival,
    departure,
  ] of futureBookings) {
    const input = {
      ...roomInput,
      accommodationTypeId: type.type.id,
      unitId: type.units[index]!.id,
      adults: type === room ? 6 : 2,
      checkInDate: january(arrival),
      checkOutDate: january(departure),
    }
    const quote = await request<{ priceSnapshot: { totalMinor: number } }>(
      '/reservations/quote',
      input,
    )
    await request('/reservations', {
      ...input,
      responsibleName,
      idempotencyKey: randomUUID(),
      acceptedTotalMinor: quote.priceSnapshot.totalMinor,
    })
  }
  const baseline = (await profile()).pendingAmountMinor
  assert.equal(baseline, 12_000)

  await context.addInitScript(() =>
    localStorage.setItem('maytu.appearance', 'light'),
  )
  const screen = (page = await context.newPage())
  await screen.clock.setFixedTime(friday)
  screen.setDefaultTimeout(7000)
  await screen.goto(new URL(`/reservas?fecha=${startDate}`, ui).href)
  const quote = screen.getByRole('button', {
    name: 'Cotizar reserva',
    exact: true,
  })
  const calendar = screen.locator('[aria-label="Disponibilidad"]').first()
  const calendarDay = calendar
    .locator(`[data-day="${startDate}"] button`)
    .first()
  const dialog = screen.getByRole('dialog')
  const button = (name: string, target = dialog) =>
    target.getByRole('button', { name, exact: true })
  await quote.waitFor()
  await calendarDay.waitFor()
  await screen.evaluate(() => document.fonts.ready)
  await screen.screencast.start({
    path: `${staging}/screen.webm`,
    size: viewport,
    fps,
    quality: 95,
  })
  const started = performance.now()
  const time = () => (performance.now() - started) / 1000
  const clips = {} as Record<WeekendScene, WeekendClip>
  let taps: Cue[] = []
  const rect = async (target: Locator) => {
    const box = await target.boundingBox()
    assert(box, 'El control debe estar visible.')
    return box
  }
  const tap = async (target: Locator) => {
    await target.scrollIntoViewIfNeeded()
    taps.push({ time: time(), rect: await rect(target) })
    await target.tap()
  }
  const reveal = async (target: Locator) => {
    await target.evaluate((element) =>
      element.scrollIntoView({ block: 'center', behavior: 'smooth' }),
    )
    await pause(520)
  }
  const clip = async (
    name: WeekendScene,
    action: () => Promise<Rect | void>,
  ) => {
    console.log(`Captura: ${name}`)
    taps = []
    await pause(420)
    const start = time()
    await pause(270)
    const focus = await action()
    await pause(600)
    clips[name] = { start, end: time(), taps, ...(focus && { focus }) }
  }
  const watch = (path: string, method = 'POST') =>
    screen.waitForResponse(
      (response: Response) =>
        new URL(response.url()).pathname === `/api${path}` &&
        response.request().method() === method,
    )
  const json = async <T>(response: Response) => {
    assert(
      response.ok(),
      `${response.url()} ${response.status()} ${await response.text()}`,
    )
    return response.json() as Promise<T>
  }
  const setSearch = async () => {
    await tap(quote)
    await dialog.waitFor()
    const day = (value: string) =>
      dialog.locator(`[data-day="${value}"] button`)
    await day(startDate).waitFor()
    // Keep the empty live region at its measured height between the two date taps.
    const summary = dialog
      .locator('p[aria-live="polite"]')
      .filter({ hasText: 'noche' })
    await summary.evaluate((el) => {
      el.style.minHeight = getComputedStyle(el).lineHeight
    })
    await pause(1150)
    await tap(day(startDate))
    await pause(1050)
    await tap(day(endDate))
    await pause(1250)
    assert.equal(
      await dialog.locator('input[type=date]').nth(0).inputValue(),
      startDate,
    )
    assert.equal(
      await dialog.locator('input[type=date]').nth(1).inputValue(),
      endDate,
    )
    for (const name of ['adults', 'children']) {
      const field = dialog.locator(`input[name="${name}"]`)
      await tap(field)
      await pause(320)
      await field.fill('2')
      await pause(680)
      await field.blur()
      await pause(240)
    }
  }
  const search = async () => {
    const response = watch('/reservations/search')
    await tap(button('Buscar disponibilidad'))
    const result = await json<{ offers: AccommodationOffer[] }>(await response)
    const offers = dialog.getByRole('radiogroup', {
      name: 'Opciones disponibles',
    })
    await offers.waitFor()
    return result.offers
  }
  const offerRadio = (name: string) =>
    dialog.getByRole('radio', { name: new RegExp(`^${name}`) })

  await clip('search', async () => {
    await setSearch()
  })
  let options: AccommodationOffer[] = []
  let offerRows!: WeekendTake['offerRows']
  const offerRow = async (name: string) => {
    const label = offerRadio(name).locator('xpath=ancestor::label[1]')
    await label.waitFor()
    return rect(label)
  }
  await clip('options', async () => {
    options = await search()
    assert(options.some(({ input }) => input.unitId === unit.id))
    assert(
      options.some(({ input }) => input.accommodationTypeId === cabin.type.id),
    )
    const totalFor = (id: string) =>
      options.find(({ input }) => input.accommodationTypeId === id)
        ?.priceSnapshot.totalMinor
    assert.equal(totalFor(campsite.type.id), 40_600)
    assert.equal(totalFor(room.type.id), 52_000)
    assert.equal(totalFor(cabin.type.id), 64_000)
    offerRows = {
      parcela: await offerRow(weekendStory.unit),
      habitacion: await offerRow('Habitación compartida'),
      cabana: await offerRow(weekendStory.cabin),
    }
  })
  await tap(button('Cerrar'))
  await dialog.waitFor({ state: 'hidden' })
  const general = await calendarDay.getAttribute('aria-label')
  assert.match(general ?? '', /Parcial/)
  const calendarStatus = (day: number) =>
    calendar
      .locator(`[data-day="${january(day)}"] button`)
      .first()
      .getAttribute('aria-label')
  const fullyBooked = await calendarStatus(8)
  const available = await calendarStatus(11)
  assert.match(fullyBooked ?? '', /Sin disponibilidad/i)
  assert.match(available ?? '', /Libre/i)
  await clip('overview', async () => {
    await reveal(calendar)
    await tap(calendarDay)
  })

  const typeFilter = screen.getByRole('combobox', {
    name: 'Tipo de alojamiento',
  })
  const unitFilter = screen.getByRole('combobox', { name: 'Unidad' })
  await clip('unit', async () => {
    await tap(typeFilter)
    await tap(
      screen.getByRole('option', {
        name: weekendStory.campsiteType,
        exact: true,
      }),
    )
    await tap(unitFilter)
    const occupancy = watch(`/accommodations/units/${unit.id}/occupancy`, 'GET')
    await tap(
      screen.getByRole('option', { name: weekendStory.unit, exact: true }),
    )
    await json(await occupancy)
    await reveal(calendar)
  })

  await tap(quote)
  await tap(offerRadio(weekendStory.unit))
  await tap(button('Continuar'))
  await tap(button('Continuar con la reserva'))
  const guestName = dialog.locator('input[name=responsibleName]')
  await guestName.waitFor()
  let reservation!: ReservationResponse
  const detail = screen.getByRole('dialog', { name: 'Detalle de reserva' })
  await clip('booking', async () => {
    await guestName.pressSequentially(weekendStory.guest, { delay: 53 })
    await tap(button('Continuar'))
    const response = watch('/reservations')
    await tap(button('Confirmar'))
    reservation = await json<ReservationResponse>(await response)
    await detail.getByText('Confirmada', { exact: true }).waitFor()
    assert.equal(reservation.unitId, unit.id)
    assert.equal(reservation.responsibleName, weekendStory.guest)
    assert.equal(reservation.checkInDate, startDate)
    assert.equal(reservation.checkOutDate, endDate)
    assert.equal(reservation.status, 'confirmed')
    assert.equal(reservation.adults, 2)
    assert.equal(reservation.children, 2)
    assert.equal(reservation.account.totalMinor, 40_600)
    assert.equal((await profile()).pendingAmountMinor, baseline)
    await tap(
      detail.getByRole('link', { name: 'Ver en calendario', exact: true }),
    )
    await detail.waitFor({ state: 'hidden' })
    await calendar.waitFor()
    const saved = screen.getByRole('button', {
      name: new RegExp(`${weekendStory.guest}.*Confirmada`),
    })
    await reveal(saved)
    await pause(720)
    await tap(saved)
    await detail.waitFor()
  })

  let checkedIn!: ReservationResponse
  await clip('arrival', async () => {
    await tap(button('Check-in', detail))
    const checkIn = screen.getByRole('dialog', { name: 'Registrar check-in' })
    await tap(button('Agregar vehículo', checkIn))
    await checkIn
      .getByRole('textbox', { name: 'Modelo / color' })
      .fill('Casa rodante gris')
    await tap(button('Cotizar ingreso', checkIn))
    await tap(checkIn.getByRole('checkbox', { name: 'Registrar pago' }))
    const advance = checkIn.getByRole('textbox', { name: 'Monto' })
    await advance.fill('10000')
    const response = watch(`/reservations/${reservation.id}/check-in`)
    await tap(button('Confirmar check-in', checkIn))
    checkedIn = await json<ReservationResponse>(await response)
    await detail
      .getByText(`Ingreso registrado · ${weekendStory.guest}`, { exact: true })
      .waitFor()
    assert.equal(checkedIn.status, 'checked_in')
    assert.equal(checkedIn.unitId, unit.id)
    assert.equal(checkedIn.account.paidMinor, 10_000)
    assert(checkedIn.stayId)
  })

  if (checkout) {
    // Another paid group is due to leave on Sunday. It adds no debt.
    await registerGuest(
      {
        ...roomInput,
        accommodationTypeId: cabin.type.id,
        unitId: cabin.units[0]!.id,
        checkOutDate: endDate,
      },
      'Carolina Ruiz',
      0,
    )
  }
  await writeFile(clock, sunday.toISOString() + '\n')
  await screen.clock.setFixedTime(sunday)
  await pause(340)
  await login()
  await screen.goto(ui.href)
  const dashboardStyles = `
    [aria-labelledby="balance-title"] p:has(> span)::before { content: '$'; }
    [aria-labelledby="balance-title"] p > span { display: none; }
    [role="dialog"] .MuiFormHelperText-root { visibility: hidden; }
  `
  await screen.addStyleTag({ content: dashboardStyles })
  const total = screen.getByRole('region', { name: 'Pendiente de cobro' })
  await total.waitFor()
  const guest = screen
    .getByRole('button', { name: new RegExp(weekendStory.guest) })
    .first()
  await reveal(guest)
  const balance = dialog.getByText('Pendiente', { exact: true }).locator('..')
  const before = (await profile()).pendingAmountMinor
  const amount = checkedIn.account.balanceMinor
  assert.equal(amount, 30_600)
  assert.equal(before, baseline + amount)

  await clip('balance', async () => {
    const response = watch(`/stays/${checkedIn.stayId}`, 'GET')
    await tap(guest)
    const stay = await json<Stay>(await response)
    assert.equal(stay.reservationId, reservation.id)
    assert.equal(stay.account?.balanceMinor, amount)
    await balance.getByText('$30.600', { exact: true }).waitFor()
    return rect(balance)
  })

  let settled!: Stay
  const shots: string[] = []
  const capture = async (name: string, target: Locator) => {
    const file = name + '.png'
    if (name !== 'checkout' && name !== 'closed') await reveal(target)
    await target.screenshot({ path: staging + '/' + file })
    shots.push(file)
  }
  if (checkout) {
    await button('Cerrar').tap()
    await dialog.waitFor({ state: 'hidden' })
    const exit = button('Check-out', guest.locator('xpath=ancestor::li[1]'))
    await reveal(exit)
    await clip('payment', async () => {
      await tap(exit)
      const confirm = button('Registrar pago y cerrar')
      await dialog.getByText('$30.600', { exact: true }).waitFor()
      await pause(650)
      await capture('checkout', dialog)
      await pause(1150)
      const response = watch(`/stays/${checkedIn.stayId}/close`)
      await tap(confirm)
      const closed = await response
      assert.equal(closed.request().postDataJSON().payment.amountMinor, amount)
      settled = await json<Stay>(closed)
      assert(settled.closure)
      assert.equal(settled.account?.balanceMinor, 0)
      await dialog.waitFor({ state: 'hidden' })
      const notice = screen
        .getByRole('alert')
        .filter({ hasText: 'Salida registrada. Saldo final: $0' })
      await notice.waitFor()
      await pause(650)
      await capture('closed', notice)
    })
  } else
    await clip('payment', async () => {
      const field = dialog.getByRole('textbox', { name: 'Monto' })
      await reveal(field)
      await tap(field)
      await field.pressSequentially(String(amount), { delay: 122 })
      const submit = button('Registrar pago')
      await reveal(submit)
      await pause(400)
      const response = watch(`/stays/${checkedIn.stayId}/payments`)
      await tap(submit)
      const payment = await response
      assert.equal(payment.request().postDataJSON().amountMinor, amount)
      settled = await json<Stay>(payment)
      assert.equal(settled.account?.balanceMinor, 0)
      await reveal(balance)
      await balance.getByText('$0', { exact: true }).waitFor()
    })

  let after = 0
  await clip('today', async () => {
    if (!checkout) {
      await tap(button('Cerrar'))
      await dialog.waitFor({ state: 'hidden' })
    } else {
      await screen.reload()
      await screen.addStyleTag({ content: dashboardStyles })
      await total.waitFor()
      await pause(800)
      await capture(
        'occupancy',
        screen.locator('[aria-labelledby="occupancy-title"]'),
      )
      const overdue = screen
        .getByRole('heading', { name: /Salidas atrasadas/ })
        .locator('..')
      await overdue.getByText('Laura Méndez').waitFor()
      await capture('overdue', overdue)
      await capture(
        'arrivals',
        screen
          .getByRole('heading', { name: /Llegadas esperadas/ })
          .locator('..'),
      )
      await capture(
        'departures',
        screen.getByRole('heading', { name: /Salidas de hoy/ }).locator('..'),
      )
      await capture('pending', total)
    }
    await reveal(total)
    after = (await profile()).pendingAmountMinor
    assert.equal(after, baseline)
    assert.equal(before - after, amount)
    const formatted = new Intl.NumberFormat('es-CL').format(after)
    const metric = total.locator('p').filter({ hasText: formatted }).first()
    await metric.waitFor()
    assert.equal(
      await metric.evaluate((el) => getComputedStyle(el, '::before').content),
      '"$"',
    )
    return rect(total)
  })

  await screen.screencast.stop()
  await context.close()
  await rename(`${staging}/screen.webm`, `${work}/screen.webm`)
  for (const file of shots)
    await rename(staging + '/' + file, work + '/' + file)
  const take: WeekendTake = {
    duration: time(),
    clips,
    offerRows,
    advance: 10_000,
    pending: amount,
  }
  const verification = {
    guest: weekendStory.guest,
    unit: weekendStory.unit,
    checkInDate: startDate,
    checkOutDate: endDate,
    offers: options.map(({ input, accommodationName, priceSnapshot }) => ({
      accommodationName,
      totalMinor: priceSnapshot.totalMinor,
      unitId: input.unitId,
      typeId: input.accommodationTypeId,
    })),
    aggregateCalendar: general,
    calendarExamples: { fullyBooked, available },
    reservationStatus: reservation.status,
    adults: reservation.adults,
    children: reservation.children,
    checkedIn: checkedIn.status,
    totalMinor: reservation.account.totalMinor,
    advanceMinor: take.advance,
    paymentMinor: amount,
    stayAfter: settled.account?.balanceMinor,
    pendingBefore: before,
    pendingAfter: after,
  }
  await writeFile(`${work}/take.json`, JSON.stringify(take, null, 2))
  await writeFile(
    `${work}/verification.json`,
    JSON.stringify(verification, null, 2),
  )
  console.log(verification)
} catch (error) {
  if (page && process.env.TOUR_DEBUG === '1') {
    await page.screenshot({ path: `${work}/diagnostic.png` }).catch(() => {})
    console.error(
      await page
        .locator('body')
        .ariaSnapshot({ timeout: 1000 })
        .catch(() => ''),
    )
  }
  throw error
} finally {
  await browser.close()
  await rm(staging, { recursive: true, force: true })
}
