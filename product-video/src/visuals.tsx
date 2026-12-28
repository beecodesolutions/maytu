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
  // Take just the wordmark from the starter card so the story opens on the problem.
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

export function Outro() {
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
        Menos cuentas.
        <br />
        Más tiempo para tus huéspedes.
      </div>
    </AbsoluteFill>
  )
}

export function Notebook({ correctionsFrom }: { correctionsFrom: number }) {
  const frame = useCurrentFrame() - correctionsFrom
  const reveal = (start: number) =>
    interpolate(frame, [start, start + 12], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  return (
    <svg viewBox="0 0 950 900" width="950" height="900" aria-hidden="true">
      <defs>
        <linearGradient id="leaf" x2="1" y2="1">
          <stop stopColor={color.paper} />
          <stop offset="1" stopColor={color.cream} />
        </linearGradient>
        <linearGradient id="table" x1="0" x2="1" y2="1">
          <stop stopColor={color.cream} />
          <stop offset="1" stopColor="#e8d6b8" />
        </linearGradient>
        <pattern
          id="grain"
          width="13"
          height="17"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="3" cy="11" r=".8" fill={color.ink} opacity=".17" />
          <circle cx="10" cy="4" r=".65" fill={color.ink} opacity=".12" />
        </pattern>
      </defs>
      <rect width="950" height="900" rx="38" fill="url(#table)" />
      <rect width="950" height="900" rx="38" fill="url(#grain)" />
      <path
        d="M0 143Q208 96 514 124T950 98M0 734Q269 767 472 748T950 787"
        fill="none"
        stroke="#a78659"
        strokeWidth="2"
        opacity=".21"
      />
      <g transform="translate(107 177) rotate(-8 355 259)">
        <path
          d="M15 28Q195-29 357 39Q533-23 709 29V545Q527 514 357 575Q188 521 15 557Z"
          fill="#806038"
          opacity=".2"
          transform="translate(10 24)"
        />
        <path
          d="M10 16Q188-37 355 30Q525-30 718 19V551Q527 513 355 568Q192 523 10 560Z"
          fill={color.green}
        />
        <path
          d="M28 3Q212-41 355 29Q516-36 699 5V527Q521 494 355 555Q190 503 28 537Z"
          fill="url(#leaf)"
          stroke="#bca780"
          strokeWidth="2"
        />
        <path
          d="M355 29V555M42 520Q189 491 347 542M364 541Q524 485 683 513"
          fill="none"
          stroke="#bca780"
          strokeWidth="2.5"
        />
        <g stroke="#c4b79d" strokeWidth="2" opacity=".66" fill="none">
          {[170, 228, 286, 344, 402, 460].map((y) => (
            <path key={y} d={`M59 ${y}q141-21 276 12m39 0q146-32 292-18`} />
          ))}
        </g>
        <g fill={color.green} fontFamily={serif} fontStyle="italic">
          <text x="71" y="107" fontSize="45" transform="rotate(-4 90 100)">
            Cobros
          </text>
          <text x="71" y="211" fontSize="29" transform="rotate(-3 90 205)">
            Laura
          </text>
          <text x="76" y="269" fontSize="29">
            Mateo
          </text>
          <text x="69" y="326" fontSize="29" transform="rotate(2 80 315)">
            Elena
          </text>
          <text x="410" y="110" fontSize="40" transform="rotate(-4 411 108)">
            Pendiente
          </text>
          <text x="559" y="218" fontSize="64" transform="rotate(8 559 218)">
            ?
          </text>
        </g>
        <g fill="none" strokeLinecap="round" strokeWidth="4">
          <path
            stroke={color.green}
            d="m252 192 12 12 23-26m-31 71h28m-36 60 13 11 21-24M79 123q48-12 140-4"
          />
          <path
            stroke="#a87539"
            d="M527 196C522 144 624 142 625 191S534 256 527 196Z"
          />
        </g>
      </g>
      <g transform="translate(107 177) rotate(-8 355 259)">
        {frame >= 0 && (
          <g
            fontFamily={serif}
            fontStyle="italic"
            fontSize="30"
            fill={color.ink}
          >
            <g opacity={reveal(10)}>
              <text x="170" y="217" transform="rotate(-6 170 217)">
                $12.000
              </text>
              <text x="177" y="275" transform="rotate(4 177 275)">
                al salir
              </text>
              <text x="169" y="329" transform="rotate(-2 169 329)">
                $18.000
              </text>
              <text x="404" y="282" transform="rotate(-8 404 282)">
                Laura · anticipo
              </text>
            </g>
            <g opacity={reveal(29)}>
              <path
                d="M158 204q67 12 135-9m-136 17 135-18M158 322q58-14 144-8m-145 16 139-20"
                fill="none"
                stroke={color.green}
                strokeWidth="4"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - reveal(29)}
              />
              <text
                x="161"
                y="181"
                fontSize="34"
                transform="rotate(-3 161 181)"
              >
                $8.000?
              </text>
              <text x="432" y="347" transform="rotate(4 432 347)">
                ¿quedó en $10.000?
              </text>
            </g>
            <g opacity={reveal(53)} fill="#806038">
              <text x="77" y="407" transform="rotate(-5 77 407)">
                ¿Quién pagó?
              </text>
              <path
                d="M76 419q88 10 188-9m-5-41q-9 12-34 22m16-1-16 1 6-14M433 361q75-9 199 9"
                fill="none"
                stroke="#806038"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text x="431" y="425" transform="rotate(-10 431 425)">
                revisar al salir
              </text>
            </g>
          </g>
        )}
      </g>
      <g transform="translate(661 770) rotate(-38)">
        <path d="M0 0H225V30H0L-46 15Z" fill={color.forest} />
        <path d="M0 0V30L-46 15Z" fill="#c9a773" />
        <path d="M-31 10V20L-46 15Z" fill={color.ink} />
        <path d="M13 8H215" stroke={color.sage} opacity=".55" strokeWidth="3" />
        <path d="M225 0H253Q267 15 253 30H225" fill={color.gold} />
      </g>
    </svg>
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
