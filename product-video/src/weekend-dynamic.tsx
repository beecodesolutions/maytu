import type { ReactNode } from 'react'
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import { fps, viewport, type Rect } from './capture-data'
import { BrandedClosing, FixedWordmark } from './payments-trial'
import { LocalFonts, color, sans, serif } from './visuals'
import { Chat, Ledger } from './weekend-tour'
import { weekendCopy } from './weekend-copy'
import type { WeekendClip, WeekendScene, WeekendTake } from './weekend-data'

export const dynamicDuration = 102
const frames = (seconds: number) => Math.round(seconds * fps)
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const screenFile = (name: WeekendScene, edge: 'start' | 'end' = 'end') =>
  staticFile(`weekend-${name}-${edge}.png`)

function Photo({
  image,
  dark = false,
}: {
  image: 'camper' | 'cabin' | 'sunday' | 'site'
  dark?: boolean
}) {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img
        src={staticFile(`weekend-photo-${image}.jpg`)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${interpolate(frame, [0, 120], [1, 1.055], clamp)})`,
        }}
      />
      {dark && <AbsoluteFill style={{ backgroundColor: '#18382bbd' }} />}
    </AbsoluteFill>
  )
}

function View({
  area,
  width,
  children,
  radius = 0,
}: {
  area: Rect
  width: number
  children: ReactNode
  radius?: number
}) {
  const scale = width / area.width
  return (
    <div
      style={{
        width,
        height: area.height * scale,
        overflow: 'hidden',
        position: 'relative',
        borderRadius: radius,
        background: color.paper,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -area.x * scale,
          top: -area.y * scale,
          width: viewport.width,
          height: viewport.height,
          transformOrigin: 'top left',
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  )
}

const screenStyle = { display: 'block', width: '100%', height: '100%' }
const calendarArea = { x: 0, y: 66, width: 390, height: 694 }
const appArea = { x: 0, y: 0, ...viewport }

function Still({
  name,
  area,
  width,
  radius = 0,
}: {
  name: WeekendScene
  area: Rect
  width: number
  radius?: number
}) {
  return (
    <View area={area} width={width} radius={radius}>
      <Img src={screenFile(name)} style={screenStyle} />
    </View>
  )
}

function Motion({
  name,
  clip,
  speed,
  finish,
}: {
  name: WeekendScene
  clip: WeekendClip
  speed: number
  finish?: ReactNode
}) {
  const frame = useCurrentFrame()
  const start = frames(0.35)
  const sourceOffset = ((frame - start) / fps) * speed
  if (sourceOffset >= clip.end - clip.start && finish) return finish
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View area={appArea} width={887} radius={23}>
        {frame < start ? (
          <Img src={screenFile(name, 'start')} style={screenStyle} />
        ) : sourceOffset >= clip.end - clip.start ? (
          <Img src={screenFile(name)} style={screenStyle} />
        ) : (
          <Sequence from={start} layout="none">
            <OffthreadVideo
              src={staticFile('screen.mp4')}
              trimBefore={frames(clip.start)}
              playbackRate={speed}
              muted
              style={screenStyle}
            />
          </Sequence>
        )}
      </View>
    </AbsoluteFill>
  )
}

function Options() {
  const frame = useCurrentFrame()
  const showChoice = interpolate(frame, [frames(6.5), frames(7)], [0, 1], clamp)
  return (
    <AbsoluteFill>
      <Photo image="site" dark />
      <div
        style={{
          position: 'absolute',
          left: 104,
          right: 104,
          top: 502,
          display: 'grid',
          gap: 33,
          justifyItems: 'start',
        }}
      >
        <div
          style={{
            color: color.cream,
            font: `650 79px/1.10 "${serif}"`,
            marginBottom: 20,
          }}
        >
          {weekendCopy.dynamic.options}
        </div>
        <Still
          name="options"
          area={{ x: 23, y: 354, width: 344, height: 81 }}
          width={872}
          radius={29}
        />
        <Still
          name="options"
          area={{ x: 23, y: 435, width: 344, height: 80 }}
          width={872}
          radius={29}
        />
        <div
          style={{
            opacity: showChoice,
            justifySelf: 'end',
            marginTop: 36,
            padding: '29px 37px',
            borderRadius: 30,
            background: '#E4EBD8',
            color: color.ink,
            font: `650 48px/1.15 "${sans}"`,
            transform: `translateY(${(1 - showChoice) * 18}px)`,
          }}
        >
          {weekendCopy.choice}
        </div>
      </div>
    </AbsoluteFill>
  )
}

function Account() {
  return (
    <AbsoluteFill
      style={{ padding: '228px 96px 90px', boxSizing: 'border-box', gap: 34 }}
    >
      <div
        style={{
          font: `650 93px/1.08 "${serif}"`,
          color: color.ink,
          marginBottom: 62,
        }}
      >
        {weekendCopy.dynamic.balance}
      </div>
      <Still
        name="balance"
        area={{ x: 25, y: 43, width: 340, height: 86 }}
        width={888}
        radius={26}
      />
      <Still
        name="balance"
        area={{ x: 37, y: 315, width: 319, height: 312 }}
        width={888}
        radius={26}
      />
    </AbsoluteFill>
  )
}

function Zero() {
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        gap: 56,
        background: color.forest,
      }}
    >
      <Still
        name="payment"
        area={{ x: 28, y: 52, width: 334, height: 51 }}
        width={884}
        radius={24}
      />
      <Still
        name="payment"
        area={{ x: 35, y: 429, width: 321, height: 70 }}
        width={884}
        radius={24}
      />
    </AbsoluteFill>
  )
}

function Today({ area }: { area: Rect }) {
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: '0 96px',
        boxSizing: 'border-box',
        gap: 35,
        background: '#E5EADD',
      }}
    >
      <div style={{ font: `650 128px/1.04 "${serif}"`, color: color.forest }}>
        {weekendCopy.dynamic.today}
      </div>
      <Still name="today" area={area} width={888} radius={32} />
    </AbsoluteFill>
  )
}

export function WeekendDynamic({
  take,
  audio,
}: {
  take?: WeekendTake
  audio?: ReactNode
}) {
  const clips = take?.clips
  const calendar = (name: 'overview' | 'unit') => (
    <Still name={name} area={calendarArea} width={1080} />
  )
  const parts: [number, number, string, ReactNode][] = [
    [
      0,
      6,
      'Chat',
      <>
        <Chat />
        <FixedWordmark inverse={false} />
      </>,
    ],
    [6, 8, 'Casa rodante', <Photo image="camper" />],
    [8, 10, 'Cabaña', <Photo image="cabin" />],
    [10, 13, 'Cuaderno', <Ledger showTitle={false} />],
    [
      13,
      17,
      'Fechas de búsqueda',
      clips && <Motion name="search" clip={clips.search} speed={0.67} />,
    ],
    [17, 28, 'Opciones', <Options />],
    [28, 37, 'Calendario general', clips && calendar('overview')],
    [37, 45, 'Ceiba 2', clips && calendar('unit')],
    [
      45,
      55,
      'Reserva confirmada',
      clips && <Motion name="booking" clip={clips.booking} speed={0.7} />,
    ],
    [
      55,
      62,
      'Ingreso registrado',
      clips && <Motion name="arrival" clip={clips.arrival} speed={0.55} />,
    ],
    [62, 66, 'Domingo en el camping', <Photo image="sunday" />],
    [
      66,
      69,
      'Anticipo en el cuaderno',
      <Ledger departure showTitle={false} advance={take?.advance} />,
    ],
    [69, 78, 'Cuenta de Alejandra', clips && <Account />],
    [
      78,
      89,
      'Pago y saldo cero',
      clips && (
        <Motion
          name="payment"
          clip={clips.payment}
          speed={0.7}
          finish={<Zero />}
        />
      ),
    ],
    [89, 98, 'Hoy', clips?.today.focus && <Today area={clips.today.focus} />],
    [
      98,
      dynamicDuration,
      'Maytu',
      <>
        <BrandedClosing
          message={
            <span style={{ whiteSpace: 'pre-line' }}>
              {weekendCopy.closing.join('\n')}
            </span>
          }
          descriptor={
            <span style={{ whiteSpace: 'pre-line' }}>
              {weekendCopy.descriptor.join('\n')}
            </span>
          }
          website={weekendCopy.website}
        />
        <FixedWordmark inverse />
      </>,
    ],
  ]
  return (
    <AbsoluteFill style={{ backgroundColor: color.sand }}>
      <LocalFonts />
      {audio}
      {parts.map(([start, end, name, shot]) => (
        <Sequence
          key={name}
          name={name}
          from={frames(start)}
          durationInFrames={frames(end - start)}
        >
          {shot}
        </Sequence>
      ))}
    </AbsoluteFill>
  )
}
