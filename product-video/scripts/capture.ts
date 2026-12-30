import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { chromium, type Locator } from 'playwright'
import {
  demoSeconds,
  fps,
  viewport,
  type Cue,
  type Take,
} from '../src/capture-data.ts'

const ui = new URL(process.env.TOUR_UI ?? 'http://127.0.0.1:55173')
const api = new URL(process.env.TOUR_API ?? 'http://127.0.0.1:53010')
for (const endpoint of [ui, api]) {
  assert(endpoint.protocol === 'http:' && endpoint.hostname === '127.0.0.1')
}

const rodrigoStory = process.env.MAYTU_TOUR === 'cobros-rodrigo'
const work = rodrigoStory ? '.work/rodrigo' : '.work'
await mkdir(work, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.TOUR_CHROMIUM,
})
const staging = await mkdtemp(`${work}/take-`)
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
  const login = await context.request.post(
    new URL('/api/auth/login', api).href,
    {
      headers: { Origin: ui.origin },
      data: { username: 'tour-demo', password: process.env.USER_PASSWORD },
    },
  )
  assert(login.ok(), `Falló la sesión local: ${login.status()}`)

  if (rodrigoStory) {
    await context.addInitScript(() =>
      localStorage.setItem('maytu.appearance', 'light'),
    )
  }
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  await page.goto(ui.href)
  const total = page.getByRole('region', { name: 'Pendiente de cobro' })
  await total.waitFor()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))

  // Apply the commercial currency notation only in this recording context.
  await page.addStyleTag({
    content: `
      [aria-labelledby="balance-title"] p:has(> span)::before { content: '$'; }
      [aria-labelledby="balance-title"] p > span { display: none; }
      [role="dialog"] .MuiFormHelperText-root { visibility: hidden; }
      [data-tour-money] { font-size: 0; }
      [data-tour-money]::after { content: attr(data-tour-money); font-size: .875rem; }
    `,
  })
  await page.locator('#active-stays-title').waitFor()
  await page.locator('.MuiListItem-root span').evaluateAll((elements) => {
    for (const element of elements) {
      const amount = element.textContent?.match(/^CLP\s+([\d.]+)$/)
      if (amount) element.setAttribute('data-tour-money', `$${amount[1]}`)
    }
  })

  const profile = async () => {
    const response = await context.request.get(
      new URL('/api/camping', api).href,
    )
    assert(response.ok(), `Falló la consulta de Hoy: ${response.status()}`)
    return (await response.json()) as {
      pendingAmountMinor: number
      currency: string
      moneyDecimals: number
    }
  }
  const before = await profile()
  assert.equal(before.currency, 'CLP')
  assert.equal(before.moneyDecimals, 0)

  await page.screencast.start({
    path: `${staging}/screen.webm`,
    size: viewport,
    fps,
    quality: 95,
  })
  const start = performance.now()
  const time = () => (performance.now() - start) / 1000
  const at = (seconds: number) => pause(Math.max(0, (seconds - time()) * 1000))
  const spot = async (target: Locator): Promise<Cue> => {
    const rect = await target.boundingBox()
    assert(rect, 'El elemento de la captura debe estar visible')
    return { time: time(), rect }
  }
  const taps: Cue[] = []
  const tap = async (target: Locator) => {
    taps.push(await spot(target))
    await target.tap()
  }
  const reveal = async (target: Locator) => {
    await target.evaluate((element) =>
      element.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    )
    await pause(550)
  }
  const displayed = async (target: Locator, expected: number) => {
    const amount = new Intl.NumberFormat('es-CL').format(expected)
    await target.getByText(amount, { exact: false }).first().waitFor()
  }

  const verifyDollarNotation = async () => {
    const notation = await total
      .locator('p:has(> span)')
      .evaluate((element) => ({
        prefix: getComputedStyle(element, '::before').content,
        unitVisibility: getComputedStyle(element.querySelector('span')!)
          .display,
      }))
    assert.equal(notation.prefix, '"$"')
    assert.equal(notation.unitVisibility, 'none')
  }

  await displayed(total, before.pendingAmountMinor)
  await verifyDollarNotation()
  const openingTotal = await spot(total)
  const guest = page.getByRole('button', { name: /Rodrigo Salazar/ }).first()
  await at(4.3)
  await reveal(guest)
  await at(5.65)
  const fetchedStay = page.waitForResponse(
    (response) =>
      /\/api\/stays\/[\w-]+$/.test(new URL(response.url()).pathname) &&
      response.request().method() === 'GET' &&
      response.ok(),
  )
  await tap(guest)
  const selected = (await (await fetchedStay).json()) as {
    account: { totalMinor: number; paidMinor: number; balanceMinor: number }
  }
  const dialog = page.getByRole('dialog')
  const balance = dialog.getByText('Pendiente', { exact: true }).locator('..')
  await reveal(balance)
  const stayBalance = await spot(balance)
  await displayed(balance, selected.account.balanceMinor)

  const amount = rodrigoStory ? selected.account.balanceMinor : 10_000
  if (rodrigoStory) {
    assert.equal(selected.account.paidMinor, 10_000)
    assert.equal(
      selected.account.totalMinor - selected.account.paidMinor,
      amount,
    )
    await dialog.getByText('$10.000', { exact: true }).first().waitFor()
  }
  assert(amount > 0 && selected.account.balanceMinor >= amount)
  const field = dialog.getByRole('textbox', { name: 'Monto' })
  await at(10.7)
  await reveal(field)
  const paymentField = await spot(field)
  await at(11.9)
  await tap(field)
  await field.pressSequentially(String(amount), { delay: 115 })
  const submit = dialog.getByRole('button', {
    name: 'Registrar pago',
    exact: true,
  })
  await at(13.25)
  await reveal(submit)
  await at(15.05)
  const payment = page.waitForResponse(
    (response) =>
      response.url().endsWith('/payments') &&
      response.request().method() === 'POST',
  )
  await tap(submit)
  const result = await payment
  assert(result.ok(), `Falló el registro del pago: ${result.status()}`)
  assert.equal(result.request().postDataJSON().amountMinor, amount)
  const updated = (await result.json()) as typeof selected
  assert.equal(
    selected.account.balanceMinor - updated.account.balanceMinor,
    amount,
  )
  await displayed(balance, updated.account.balanceMinor)
  const recordedPayment = await spot(
    dialog
      .getByRole('heading', { name: 'Pagos', exact: true })
      .locator('..')
      .getByText(`$${new Intl.NumberFormat('es-CL').format(amount)}`, {
        exact: true,
      }),
  )

  let rodrigo: Take['rodrigo']
  if (rodrigoStory) {
    assert.equal(updated.account.balanceMinor, 0)
    await at(17.05)
    await reveal(balance)
    await balance.getByText('$0', { exact: true }).waitFor()
    rodrigo = {
      updatedBalance: await spot(balance),
      submitPayment: taps.at(-1)!,
      advanceMinor: selected.account.paidMinor,
      amountMinor: amount,
    }
  }
  await at(rodrigoStory ? 21 : 17.6)
  const close = dialog.getByRole('button', { name: 'Cerrar', exact: true })
  await tap(close)
  await dialog.waitFor({ state: 'hidden' })
  await page.locator('#workspace-scroll').evaluate((element) => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    element.scrollTo({ top: 0, behavior: 'smooth' })
  })
  await pause(550)
  const after = await profile()
  assert.equal(before.pendingAmountMinor - after.pendingAmountMinor, amount)
  await displayed(total, after.pendingAmountMinor)
  await verifyDollarNotation()
  const closingTotal = await spot(total)

  const verification = {
    currency: before.currency,
    amountMinor: amount,
    stayTotal: selected.account.totalMinor,
    stayPaidBefore: selected.account.paidMinor,
    stayBefore: selected.account.balanceMinor,
    stayAfter: updated.account.balanceMinor,
    pendingBefore: before.pendingAmountMinor,
    pendingAfter: after.pendingAmountMinor,
  }
  console.log(verification)
  const take: Take = {
    duration: demoSeconds,
    openingTotal,
    stayBalance,
    paymentField,
    recordedPayment,
    closingTotal,
    taps,
    ...(rodrigo && { rodrigo }),
  }
  await at(demoSeconds + 0.8)
  await page.screencast.stop()
  await context.close()
  await rename(`${staging}/screen.webm`, `${work}/screen.webm`)
  await writeFile(`${work}/take.json`, JSON.stringify(take, null, 2))
  await writeFile(
    `${work}/verification.json`,
    JSON.stringify(verification, null, 2),
  )
} finally {
  await browser.close()
  await rm(staging, { recursive: true, force: true })
}
