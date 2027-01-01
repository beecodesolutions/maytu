import { afterEach, expect, it } from 'vitest'
import { ThemeProvider } from '@mui/material'
import { lightTheme } from './theme'
import { renderToStaticMarkup } from 'react-dom/server'
import OccupancyCard, { OccupancyMetricsView } from '../OccupancyCard'
import HomeHeader from '../HomeHeader'
import i18n, { i18nReady } from './i18n'

await i18nReady

afterEach(async () => {
  await i18n.changeLanguage('es-CL')
})

it('muestra textos españoles y plurales en componentes con fallback de idioma', async () => {
  await i18n.changeLanguage('fr')
  const render = (count: number) =>
    renderToStaticMarkup(
      <OccupancyCard
        activeGroups={count}
        activePeople={count}
        activeVehicles={count}
      />,
    )
  const singular = render(1)
  expect(singular).toContain('Ocupación actual')
  expect(singular).toContain('>grupo alojado<')
  expect(singular).toContain('>persona<')
  expect(singular).toContain('>vehículo<')
  const plural = render(2)
  expect(plural).toContain('>grupos alojados<')
  expect(plural).toContain('>personas<')
  expect(plural).toContain('>vehículos<')
})

it('conserva nombre del usuario y traduce saludo y acción', () => {
  const markup = renderToStaticMarkup(
    <ThemeProvider theme={lightTheme}>
      <HomeHeader
        name="Camping La Izuelina"
        greeting={i18n.t('home.morning')}
        userName=" Lucía "
        action={{ kind: 'check-in', onClick: () => {} }}
      />
    </ThemeProvider>,
  )
  expect(markup).toContain('Buenos días, Lucía')
  expect(markup).toContain('Registrar ingreso')
  expect(markup).toContain('Camping La Izuelina')
})

it('muestra solo los indicadores aplicables al inventario y filtro', () => {
  const zero = { groups: 0, people: 0, vehicles: 0 }
  const empty = { occupied: 0, total: 0, unoccupied: 0 }
  const summary = {
    total: zero,
    camping: zero,
    individual: zero,
    vehicle_storage: zero,
    individualUnits: { occupied: 2, total: 4, unoccupied: 2 },
    sharedBeds: { occupied: 0, total: 10, unoccupied: 10 },
  }
  const render = (
    value: typeof summary,
    filter: 'total' | 'camping' | 'individual' = 'total',
  ) =>
    renderToStaticMarkup(
      <ThemeProvider theme={lightTheme}>
        <OccupancyMetricsView summary={value} filter={filter} />
      </ThemeProvider>,
    )
  const mixed = render(summary)
  expect(mixed).toContain('unidades privadas')
  expect(mixed).toContain('camas compartidas')
  expect(mixed).toContain('>privadas<')
  expect(mixed).toContain('>compartidas<')
  expect(mixed).toContain('>/\u20094<')
  expect(mixed).toContain('>/\u200910<')
  const shared = render({ ...summary, individualUnits: empty }, 'individual')
  expect(shared).toContain('camas compartidas')
  expect(shared).not.toContain('unidades privadas')
  expect(shared).not.toContain('>privadas<')
  expect(shared).not.toContain('No hay habitaciones')
  const camping = render({ ...summary, individualUnits: empty, sharedBeds: empty })
  expect(camping).not.toContain('unidades privadas')
  expect(camping).not.toContain('camas compartidas')
  expect(camping).not.toContain('>privadas<')
  expect(camping).not.toContain('>compartidas<')
  expect(render(summary, 'camping')).not.toContain('camas compartidas')
})
