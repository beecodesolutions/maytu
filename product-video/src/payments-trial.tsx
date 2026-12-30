import type { ReactNode } from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import {
  closingSeconds,
  demoSeconds,
  fps,
  openingSeconds,
  viewport,
  type Cue,
  type Take,
} from './capture-data'
import { Notebook } from './notebook'
import { LocalFonts, color, sans, serif } from './visuals'

const width = 1080
const stage = { top: 388, height: 1420 }
const screenScale = stage.height / viewport.height
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const headlineEase = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const introFrames = Math.round(openingSeconds * fps)
const playbackFrames = Math.round(demoSeconds * fps)
const outroStart = introFrames + playbackFrames
export const paymentsTrialFrames = outroStart + Math.round(closingSeconds * fps)

export function FixedWordmark({ inverse }: { inverse: boolean }) {
  return (
    <Img
      src={staticFile(`horizontal-${inverse ? 'dark' : 'light'}-outlined.svg`)}
      style={{
        position: 'absolute',
        left: 85,
        top: 107,
        width: 227,
        height: 73,
      }}
    />
  )
}

type Caption = { time: number; title: ReactNode }

function Captions({
  items,
  opening = false,
}: {
  items: Caption[]
  opening?: boolean
}) {
  const time = useCurrentFrame() / fps
  const active = items.findLast((item) => time >= item.time) ?? items[0]!
  const progress =
    active.time === 0
      ? 1
      : interpolate(
          time,
          [active.time, active.time + 0.24],
          [0, 1],
          headlineEase,
        )
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        right: 96,
        top: 206,
        fontFamily: serif,
        fontWeight: 650,
        color: color.ink,
        fontSize: opening ? 72 : 63,
        lineHeight: 1.1,
        textAlign: 'left',
        opacity: progress,
        transform: `translateY(${(1 - progress) * 8}px)`,
      }}
    >
      {active.title}
    </div>
  )
}

function BalanceGlow({
  cue,
  picture,
  strength,
}: {
  cue: Cue
  picture: string
  strength: number
}) {
  const { x, y, width, height } = cue.rect
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        borderRadius: 12,
        overflow: 'hidden',
        opacity: strength,
        boxShadow: '0 0 12px 2px #efc65380, inset 0 0 0 1px #d9b767',
        transform: `scale(${1 + 0.055 * strength})`,
      }}
    >
      <Img
        src={staticFile(`${picture}.png`)}
        style={{
          position: 'absolute',
          left: -x,
          top: -y,
          width: viewport.width,
          height: viewport.height,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#fff0ac',
          mixBlendMode: 'multiply',
        }}
      />
    </div>
  )
}

function Footage({ take }: { take: Take }) {
  const time = useCurrentFrame() / fps
  const captions = [
    { time: 0, title: 'Consulta cuánto falta cobrar.' },
    {
      time: Math.max(0, (take.taps[0]?.time ?? 5.6) - 1.85),
      title: 'Registra un pago.',
    },
    {
      time: Math.max(0, (take.taps.at(-1)?.time ?? 17.6) - 0.8),
      title: 'El saldo se actualiza al instante.',
    },
  ]
  const balances = [
    {
      cue: take.openingTotal,
      start: take.openingTotal.time + 0.95,
      picture: 'saldo-inicial',
    },
    {
      cue: take.closingTotal,
      start: take.closingTotal.time + 0.48,
      picture: 'saldo-actualizado',
    },
  ]
  const glow = balances.find(({ start }) => time >= start && time < start + 2.5)
  const strength = glow
    ? interpolate(
        time,
        [glow.start, glow.start + 0.35, glow.start + 2.1, glow.start + 2.5],
        [0, 1, 1, 0],
        headlineEase,
      )
    : 0
  const screenWidth = viewport.width * screenScale
  return (
    <>
      <Captions items={captions} />
      <div
        style={{
          position: 'absolute',
          left: (width - screenWidth) / 2,
          top: stage.top,
          width: screenWidth,
          height: stage.height,
          overflow: 'hidden',
          borderRadius: 26,
          outline: `2px solid ${color.line}`,
          boxShadow: '0 16px 48px #253c3026',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: viewport.width,
            height: viewport.height,
            transformOrigin: 'top left',
            transform: `scale(${screenScale})`,
          }}
        >
          <OffthreadVideo
            src={staticFile('screen.mp4')}
            muted
            style={{ display: 'block', width: '100%', height: '100%' }}
          />
          {glow && strength > 0 && (
            <BalanceGlow
              picture={glow.picture}
              cue={glow.cue}
              strength={strength}
            />
          )}
          {take.taps.map(({ time: tapTime, rect }, index) => {
            const age = time - tapTime
            if (age < -0.06 || age > 0.36) return null
            const radius = interpolate(age, [-0.06, 0.36], [8, 18], clamp)
            return (
              <div
                key={index}
                style={{
                  position: 'absolute',
                  left: rect.x + rect.width / 2 - radius,
                  top: rect.y + rect.height / 2 - radius,
                  width: radius * 2,
                  height: radius * 2,
                  border: `2px solid ${color.green}`,
                  borderRadius: '50%',
                  boxSizing: 'border-box',
                  opacity: interpolate(
                    age,
                    [-0.06, 0, 0.36],
                    [0, 0.82, 0],
                    clamp,
                  ),
                }}
              />
            )
          })}
        </div>
      </div>
    </>
  )
}

function PaperOpening() {
  return (
    <>
      <Captions
        opening
        items={[
          { time: 0, title: '¿Sabes cuánto dinero te falta cobrar?' },
          {
            time: 4,
            title: (
              <>
                Algunos huéspedes dejan un anticipo.
                <br />
                Otros pagan al irse.
              </>
            ),
          },
        ]}
      />
      <div style={{ position: 'absolute', left: 15, top: 490 }}>
        <Notebook correctionsFrom={4 * fps} isolated />
      </div>
    </>
  )
}

export function BrandedClosing({
  message = (
    <>
      Menos cuentas.
      <br />
      Más tiempo para tus huéspedes.
    </>
  ),
  descriptor = (
    <>
      Gestión de campings
      <br />y pequeños alojamientos
    </>
  ),
  website = 'maytu.app',
}: { message?: ReactNode; descriptor?: ReactNode; website?: string } = {}) {
  return (
    <AbsoluteFill
      style={{
        background: color.forest,
        color: color.cream,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 96,
      }}
    >
      <div style={{ font: `650 79px/1.12 "${serif}"` }}>{message}</div>
      <div
        style={{
          width: 68,
          height: 3,
          background: color.gold,
          margin: '82px 0 58px',
        }}
      />
      <div style={{ font: `400 51px/1.2 "${sans}"` }}>{descriptor}</div>
      <div style={{ font: `650 50px/1.2 "${sans}"`, marginTop: 98 }}>
        {website}
      </div>
    </AbsoluteFill>
  )
}

export function PaymentsTrial({
  take,
  audio,
}: {
  take?: Take
  audio?: ReactNode
}) {
  const inverse = useCurrentFrame() >= outroStart
  return (
    <AbsoluteFill style={{ background: color.sand }}>
      <LocalFonts />
      {audio}
      <Sequence durationInFrames={introFrames} name="Cuaderno de cobros">
        <PaperOpening />
      </Sequence>
      {take && (
        <Sequence
          from={introFrames}
          durationInFrames={playbackFrames}
          name="Maytu en una sola toma"
        >
          <Footage take={take} />
        </Sequence>
      )}
      <Sequence from={outroStart} name="Cierre Maytu">
        <BrandedClosing />
      </Sequence>
      <FixedWordmark inverse={inverse} />
    </AbsoluteFill>
  )
}
