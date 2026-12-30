import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import type { ReactNode } from 'react'
import tokens from '../../brand/tokens.json'
import { fps } from './capture-data'

const palette = tokens.palette.light
export const color = {
  sand: palette.background.default,
  paper: palette.background.paper,
  ink: palette.text.primary,
  forest: palette.navigation.main,
  green: palette.primary.main,
  cream: palette.navigation.contrastText,
  gold: palette.secondary.main,
  line: palette.divider,
  sage: palette.primary.light,
}
export const serif = tokens.typography.editorial.family
export const sans = tokens.typography.operational.family

export function LocalFonts() {
  return (
    <style>{`
    @font-face { font-family: "${serif}"; src: url("${staticFile('source-serif-4-latin-variable.woff2')}"); font-weight: 200 900; }
    @font-face { font-family: "Caveat"; src: url("${staticFile('caveat-regular.woff2')}"); font-weight: 400; }
    @font-face { font-family: "${sans}"; src: url("${staticFile('source-sans-3-latin-variable.woff2')}"); font-weight: 200 900; }
  `}</style>
  )
}

export function Editorial({
  children,
  hero = false,
}: {
  children: ReactNode
  hero?: boolean
}) {
  return (
    <div
      style={{
        position: 'absolute',
        top: hero ? 225 : 112,
        left: 96,
        right: 96,
        color: color.ink,
        fontFamily: serif,
        fontWeight: 650,
        fontSize: hero ? 82 : 60,
        lineHeight: 1.07,
        textWrap: 'balance',
        textAlign: hero ? 'left' : 'center',
      }}
    >
      {children}
    </div>
  )
}

export function BrandCard({ variant }: { variant: 'intro' | 'outro' }) {
  return (
    <Img
      src={staticFile(`tour-${variant}-vertical.png`)}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
}

export function IntroWordmark() {
  // Keep the wordmark from the vertical card aligned above the opening copy.
  return (
    <div
      style={{
        position: 'absolute',
        top: 123,
        left: 96,
        width: 205,
        height: 54,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 337.5,
          height: 600,
          left: -68,
          top: -215,
        }}
      >
        <BrandCard variant="intro" />
      </div>
    </div>
  )
}

export function Outro({
  message = ['Menos cuentas.', 'Más tiempo para tus huéspedes.'],
}: {
  message?: readonly [string, string]
} = {}) {
  const opacity = interpolate(useCurrentFrame(), [0, 8], [0, 1], {
    extrapolateRight: 'clamp',
  })
  return (
    <AbsoluteFill style={{ backgroundColor: color.forest, opacity }}>
      <BrandCard variant="outro" />
      <div
        style={{
          position: 'absolute',
          top: 300,
          left: 96,
          right: 96,
          textAlign: 'center',
          color: color.cream,
          font: `600 65px/1.11 "${serif}"`,
        }}
      >
        {message[0]}
        <br />
        {message[1]}
      </div>
    </AbsoluteFill>
  )
}

export function Fade({
  children,
  duration,
}: {
  children: ReactNode
  duration: number
}) {
  const frame = useCurrentFrame()
  const end = Math.round(duration * fps) - 1
  const opacity = interpolate(frame, [0, 8, end - 8, end], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>
}
