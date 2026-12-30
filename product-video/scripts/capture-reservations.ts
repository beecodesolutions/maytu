import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { chromium, type Locator } from 'playwright'
import { fps, viewport, type Cue } from '../src/capture-data.ts'
import {
  reservationDemo,
  type ReservationTake,
} from '../src/reservations-data.ts'

const ui = new URL(process.env.TOUR_UI ?? 'http://127.0.0.1:55173')
const api = new URL(process.env.TOUR_API ?? 'http://127.0.0.1:53010')
for (const endpoint of [ui, api]) {
  assert(endpoint.protocol === 'http:' && endpoint.hostname === '127.0.0.1')
}

const work = '.work/reservas'
await mkdir(work, { recursive: true })
const staging = await mkdtemp(`${work}/take-`)
const browser = await chromium.launch({
  executablePath: process.env.TOUR_CHROMIUM,
})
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
    [ui.origin, api.origin].includes(new URL(route.request().url()).origin)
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
  await request('/auth/login', {
    username: 'tour-demo',
    password: process.env.USER_PASSWORD,
  })
  const profile = await request<{ name: string; timezone: string }>('/camping')
  assert.equal(profile.name, 'Refugio Los Alisos')
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: profile.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format()
  const date = new Date(`${today}T12:00:00Z`)
  const fridayOffset = (5 - date.getUTCDay() + 7) % 7 || 7
  const day = (offset: number) => {
    const value = new Date(date)
    value.setUTCDate(value.getUTCDate() + offset)
    return value.toISOString().slice(0, 10)
  }
  const startDate = day(fridayOffset)
  const endDate = day(fridayOffset + 2)
  const createType = <T extends object>(type: T) =>
    request<{ id: string }>('/accommodations/types', { enabled: true, ...type })
  const createUnit = (typeId: string, name: string, maxOccupancy: number) =>
    request<{ id: string }>('/accommodations/units', {
      typeId,
      name,
      maxOccupancy,
      enabled: true,
    })
  const parcel = await createType({
    name: 'Parcela para carpa',
    inventoryMode: 'unlimited',
    maxOccupancy: null,
    baseNightlyPriceMinor: 6000,
  })
  const cabin = await createType({
    name: 'Cabaña',
    inventoryMode: 'individual',
    maxOccupancy: 2,
    baseNightlyPriceMinor: 32000,
  })
  const cabinUnit = await createUnit(cabin.id, 'Cabaña', 2)
  const room = await createType({
    name: 'Habitación compartida',
    inventoryMode: 'shared',
    maxOccupancy: 4,
    baseNightlyPriceMinor: 9000,
    pricing: {
      basis: 'per_bed',
      rates: { adults: 0, children: 0, infants: 0 },
      extraPersonRates: { adults: 0, children: 0, infants: 0 },
      includedOccupancy: { adults: 0, children: 0, infants: 0 },
      petNightlyPriceMinor: 0,
      weekdays: [],
      discounts: [],
    },
  })
  const roomUnit = await createUnit(room.id, 'Habitación compartida', 4)
  for (let index = 0; index < 4; index++) {
    await request(`/accommodations/units/${roomUnit.id}/beds`, {
      name: `Cama ${index + 1}`,
      enabled: true,
      position: index,
    })
  }

  async function book(
    typeId: string,
    unitId: string | null,
    checkInDate: string,
    checkOutDate: string,
    adults: number,
    responsibleName: string,
  ) {
    const input = {
      accommodationTypeId: typeId,
      unitId,
      checkInDate,
      checkOutDate,
      adults,
      children: 0,
      infants: 0,
    }
    const quote = await request<{ priceSnapshot: { totalMinor: number } }>(
      '/reservations/quote',
      input,
    )
    return request('/reservations', {
      ...input,
      responsibleName,
      acceptedTotalMinor: quote.priceSnapshot.totalMinor,
      idempotencyKey: randomUUID(),
    })
  }
  // Leave two beds available for the two guests in the conversation.
  await book(room.id, roomUnit.id, startDate, endDate, 2, 'Elena Vargas')
  // Independent fictional bookings give the monthly view some context.
  await book(
    room.id,
    roomUnit.id,
    day(fridayOffset + 3),
    day(fridayOffset + 5),
    4,
    'Marta León',
  )
  await book(
    cabin.id,
    cabinUnit.id,
    day(fridayOffset + 3),
    day(fridayOffset + 5),
    2,
    'Ana Ríos',
  )

  await context.addInitScript(() =>
    localStorage.setItem('maytu.appearance', 'light'),
  )
  const page = await context.newPage()
  page.setDefaultTimeout(6500)
  await page.goto(new URL(`/reservas?fecha=${startDate}`, ui).href)
  const quoteButton = page.getByRole('button', {
    name: 'Cotizar reserva',
    exact: true,
  })
  await quoteButton.waitFor()
  await page.getByRole('button', { name: 'Todos', exact: true }).waitFor()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.screencast.start({
    path: `${staging}/screen.webm`,
    size: viewport,
    fps,
    quality: 95,
  })
  const start = performance.now()
  const time = () => (performance.now() - start) / 1000
  const at = (seconds: number) => pause(Math.max(0, (seconds - time()) * 1000))
  const point = async (target: Locator): Promise<Cue> => {
    const rect = await target.boundingBox()
    assert(rect, 'Elemento de captura fuera de vista')
    return { time: time(), rect }
  }
  const taps: Cue[] = []
  const tap = async (target: Locator) => {
    await target.scrollIntoViewIfNeeded()
    taps.push(await point(target))
    await target.tap()
  }
  const dialog = page.getByRole('dialog')
  const button = (name: string) =>
    dialog.getByRole('button', { name, exact: true })
  const dayCell = (root: Locator, iso: string) =>
    root.locator(`[data-day="${iso}"] button`).first()
  await at(0.4)
  await tap(quoteButton)
  await dialog.waitFor()
  await at(1.25)
  // Real native date fields, with the app's calendar updating to match.
  await dialog.locator('input[type=date]').nth(1).fill(endDate)
  await at(2.3)
  await dialog.locator('input[type=date]').nth(0).fill(startDate)
  await at(3.25)
  const adultField = dialog.locator('input[name="adults"]')
  await adultField.scrollIntoViewIfNeeded()
  await adultField.fill('2')

  await at(5.95)
  const search = page.waitForResponse(
    (r) => r.url().endsWith('/reservations/search') && r.ok(),
  )
  await tap(button('Buscar disponibilidad'))
  const results = (await (await search).json()) as {
    offers: {
      input: { accommodationTypeId: string }
      priceSnapshot: { totalMinor: number }
    }[]
  }
  assert.deepEqual(
    new Set(results.offers.map(({ input }) => input.accommodationTypeId)),
    new Set([parcel.id, cabin.id, room.id]),
  )
  const list = dialog.getByRole('radiogroup', { name: 'Opciones disponibles' })
  await list.waitFor()
  await list.scrollIntoViewIfNeeded()
  const offers = await point(list)
  const cabinRadio = list.getByRole('radio', { name: /^Cabaña/ })
  await cabinRadio.waitFor()
  await at(13.6)
  await tap(cabinRadio)
  await at(14.4)
  await tap(button('Continuar'))
  await at(15.5)
  await tap(button('Continuar con la reserva'))
  const nameField = dialog.locator('input[name=responsibleName]')
  await at(16.6)
  await nameField.fill('Camila Torres')
  assert.equal(await nameField.inputValue(), 'Camila Torres')
  await at(18.15)
  await tap(button('Continuar'))
  await at(20.05)
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().endsWith('/reservations') && r.request().method() === 'POST',
    ),
    tap(button('Confirmar')),
  ])
  assert(response.ok(), await response.text())
  const reservation = (await response.json()) as {
    id: string
    unitId: string
    checkInDate: string
    checkOutDate: string
    status: string
  }
  assert.equal(reservation.unitId, cabinUnit.id)
  assert.equal(reservation.checkInDate, startDate)
  assert.equal(reservation.checkOutDate, endDate)
  assert.equal(reservation.status, 'confirmed')
  const detail = page.getByRole('dialog', { name: 'Detalle de reserva' })
  const confirmed = detail.getByText('Confirmada', { exact: true })
  await confirmed.waitFor()
  const confirmation = await point(confirmed)
  await at(22.4)
  await tap(detail.getByRole('button', { name: 'Cerrar', exact: true }))
  await detail.waitFor({ state: 'hidden' })
  const calendar = page.locator('[aria-label="Disponibilidad"]').first()
  await calendar.waitFor()
  const dateCell = dayCell(calendar, startDate)
  await dateCell.waitFor()
  await calendar.evaluate((el) =>
    el.scrollIntoView({ block: 'center', behavior: 'smooth' }),
  )
  await pause(400)
  const overview = await point(calendar)
  assert.match((await dateCell.getAttribute('aria-label')) ?? '', /Parcial/)
  await at(26.65)
  const typeFilter = page.getByRole('combobox', { name: 'Tipo de alojamiento' })
  await tap(typeFilter)
  const occupancy = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname.endsWith(`/${cabinUnit.id}/occupancy`) &&
      r.ok(),
  )
  await tap(page.getByRole('option', { name: 'Cabaña', exact: true }))
  const occupancyData = (await (await occupancy).json()) as {
    events: { responsibleName?: string; startDate: string; endDate: string }[]
  }
  assert(
    occupancyData.events.some(
      (event) =>
        event.responsibleName === 'Camila Torres' &&
        event.startDate === startDate &&
        event.endDate === endDate,
    ),
  )
  // The mobile calendar shows the selected day's reservations under the grid.
  const event = page.getByRole('button', { name: /Camila Torres.*Confirmada/ })
  await event.waitFor()
  await calendar.scrollIntoViewIfNeeded()
  await at(28.3)
  await event.scrollIntoViewIfNeeded()
  const unit = await point(event)

  assert(
    time() < reservationDemo - 0.8,
    'El recorrido superó la duración prevista',
  )
  await at(reservationDemo + 0.35)
  await page.screencast.stop()
  await context.close()
  await rename(`${staging}/screen.webm`, `${work}/screen.webm`)
  const take: ReservationTake = {
    duration: reservationDemo,
    offers,
    confirmation,
    overview,
    unit,
    taps,
  }
  await writeFile(`${work}/take.json`, JSON.stringify(take, null, 2))
  await writeFile(
    `${work}/verification.json`,
    JSON.stringify(
      {
        reservation,
        offerPricesMinor: results.offers.map(
          (offer) => offer.priceSnapshot.totalMinor,
        ),
        startDate,
        endDate,
        generalDay: 'Parcial',
      },
      null,
      2,
    ),
  )
  console.log(
    'Tres opciones, reserva confirmada y ambos calendarios verificados:',
    startDate,
    endDate,
  )
} catch (error) {
  const page = browser.contexts()[0]?.pages()[0]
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
