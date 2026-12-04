import { afterEach, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from '@mui/material'
import { darkTheme, lightTheme } from '../app/theme'
import CampingIllustration from './CampingIllustration'

afterEach(() => vi.restoreAllMocks())

it('pliega la carpa de techo de día y la despliega de noche', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.25)
  const render = (theme: typeof lightTheme) =>
    renderToStaticMarkup(
      <ThemeProvider theme={theme}>
        <CampingIllustration />
      </ThemeProvider>,
    )
  const day = render(lightTheme)
  const night = render(darkTheme)
  // Roof case is a shallow rectangle; deployed canvas is a wedge.
  expect(day).toContain('width="79" height="6"')
  expect(day).not.toContain('d="M87 99 111 56 177 99Z"')
  expect(night).not.toContain('width="79" height="6"')
  expect(night).toContain('d="M87 99 111 56 177 99Z"')
})

it('también puede elegir la carpa de suelo', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.75)
  const markup = renderToStaticMarkup(
    <ThemeProvider theme={lightTheme}>
      <CampingIllustration />
    </ThemeProvider>,
  )
  expect(markup).toContain('d="M62 130 90 86h21l30 42-38 3Z"')
  expect(markup).not.toContain('cx="108" cy="147" r="12"')
})

it('cambia el paisaje según la hora con un tema elegido manualmente', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.75)
  const render = (period: 'morning' | 'afternoon' | 'night') =>
    renderToStaticMarkup(
      <ThemeProvider theme={darkTheme}>
        <CampingIllustration period={period} />
      </ThemeProvider>,
    )

  expect(render('morning')).toContain('cx="220" cy="35"')
  expect(render('afternoon')).toContain('cx="220" cy="62"')
  expect(render('night')).toContain(
    'd="M228 17a18 18 0 1 0 11 29 17 17 0 0 1-11-29Z"',
  )
})
