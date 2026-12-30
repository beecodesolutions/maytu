import { operationalFont, typography } from './theme/typography'
import { describe, expect, it } from 'vitest'
import { decomposeColor, getContrastRatio } from '@mui/material/styles'
import {
  availabilityTone,
  checkoutActionStyles,
  darkTheme,
  editorialFont,
  lightTheme,
} from './theme'

describe.each([lightTheme, darkTheme])('Maytu $palette.mode theme', (theme) => {
  it('keeps readable text, actions, statuses and rose accents', () => {
    const { palette } = theme
    for (const background of [
      palette.background.default,
      palette.background.paper,
    ]) {
      for (const foreground of [
        palette.text.primary,
        palette.text.secondary,
        palette.accent.main,
        palette.success.main,
        palette.warning.main,
        palette.error.main,
        palette.info.main,
      ]) {
        expect(getContrastRatio(foreground, background)).toBeGreaterThanOrEqual(
          4.5,
        )
      }
    }
    for (const color of [palette.primary, palette.secondary, palette.info]) {
      expect(
        getContrastRatio(color.main, color.contrastText),
      ).toBeGreaterThanOrEqual(4.5)
    }
    expect(
      getContrastRatio(
        palette.navigation.main,
        palette.navigation.contrastText,
      ),
    ).toBeGreaterThanOrEqual(4.5)
    expect(palette.accent.main).not.toBe(palette.error.main)
  })

  it('maps availability colors and keeps the salvia selection readable in navigation', () => {
    const { palette } = theme
    expect(availabilityTone('free', theme).color).toBe(palette.success.main)
    expect(availabilityTone('partial', theme).color).toBe(palette.warning.main)
    expect(availabilityTone('none', theme).color).toBe(palette.error.main)
    expect(
      getContrastRatio(palette.selection.onNavigation, palette.navigation.main),
    ).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps day numbers and the selection outline readable over availability tints', () => {
    const { palette } = theme
    const paper = decomposeColor(palette.background.paper).values
    for (const tone of ['free', 'partial', 'none'] as const) {
      const { color, backgroundColor, hoverBackgroundColor } = availabilityTone(
        tone,
        theme,
      )
      for (const tint of [backgroundColor, hoverBackgroundColor]) {
        const {
          values: [red, green, blue, opacity = 1],
        } = decomposeColor(tint)
        const blended = [red, green, blue].map((channel, index) =>
          Math.round(channel * opacity + paper[index] * (1 - opacity)),
        )
        const surface = `rgb(${blended.join(', ')})`
        expect(getContrastRatio(color, surface)).toBeGreaterThanOrEqual(4.5)
        expect(
          getContrastRatio(palette.selection.main, surface),
        ).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('limits serif typography to editorial headings', () => {
    expect(theme.typography.h4.fontFamily).toBe(editorialFont)
    expect(theme.typography.h6.fontFamily).not.toBe(editorialFont)
    expect(theme.typography.button.fontFamily).not.toBe(editorialFont)
    expect(theme.shape.borderRadius).toBe(8)
  })
})

it('defines a family and size for every typography variant', () => {
  for (const [name, definition] of Object.entries(typography)) {
    if (name === 'fontFamily') continue
    expect(definition).toHaveProperty('fontFamily')
    expect(definition).toHaveProperty('fontSize')
  }
  for (const theme of [lightTheme, darkTheme]) {
    for (const variant of [
      'metric',
      'metricLarge',
      'metricSmall',
      'metricSecondary',
    ] as const) {
      expect(theme.typography[variant].fontFamily).toBe(operationalFont)
      expect(theme.typography[variant].fontVariantNumeric).toBe('tabular-nums')
    }
  }
})

it.each([lightTheme, darkTheme])(
  'keeps checkout icons readable in $palette.mode mode, including hover',
  (theme) => {
    const styles = checkoutActionStyles(theme)
    expect(
      getContrastRatio(styles.color, styles.bgcolor),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      getContrastRatio(styles['&:hover'].color, styles['&:hover'].bgcolor),
    ).toBeGreaterThanOrEqual(4.5)
  },
)

it('keeps light input outlines and green focus above 3:1 on both form surfaces', () => {
  const { palette } = lightTheme
  for (const background of [
    palette.background.default,
    palette.background.paper,
  ]) {
    expect(
      getContrastRatio(palette.controlOutline, background),
    ).toBeGreaterThanOrEqual(3)
    expect(
      getContrastRatio(palette.primary.main, background),
    ).toBeGreaterThanOrEqual(3)
  }
})
