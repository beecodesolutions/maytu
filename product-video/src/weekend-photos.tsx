import type { ReactNode } from 'react'
import {
  AbsoluteFill,
  Freeze,
  OffthreadVideo,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import { fps } from './capture-data'
import { color, LocalFonts, serif, sans } from './visuals'
import { photoCopy as copy, weekendCopy, weekendStory } from './weekend-copy'
import type { WeekendScene, WeekendTake } from './weekend-data'
import type images from '../assets/unsplash.json'

export const photoDuration = 120
const { sand, forest, cream } = color
const mint = '#dce7dc'
const ease = (v: number) => 1 - (1 - Math.min(1, Math.max(0, v))) ** 3
type Box = [number, number, number, number]
type Photo = keyof typeof images
function Panel({ bg, children }: { bg: string; children: ReactNode }) {
  const time = useCurrentFrame() / fps
  return (
    <AbsoluteFill style={{ background: bg, opacity: ease(time / 0.55) }}>
      {children}
    </AbsoluteFill>
  )
}

function Place({
  top,
  left = 24,
  w = 312,
  delay = 0,
  children,
}: {
  top: number
  left?: number
  w?: number
  delay?: number
  children: ReactNode
}) {
  const p = ease((useCurrentFrame() / fps - delay) / 0.54)
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: w,
        opacity: p,
        transform: `translateY(${(1 - p) * 12}px)`,
      }}
    >
      {children}
    </div>
  )
}

function Heading({
  y = 48,
  delay = 0,
  size = 31,
  light = false,
  children,
}: {
  y?: number
  delay?: number
  size?: number
  light?: boolean
  children: ReactNode
}) {
  return (
    <Place top={y} left={10} w={340} delay={delay}>
      <div
        style={{
          fontFamily: '"' + serif + '", serif',
          fontWeight: 650,
          fontSize: size,
          letterSpacing: '-.03em',
          lineHeight: 1.12,
          textAlign: 'center',
          whiteSpace: 'pre-line',
          color: light ? cream : forest,
        }}
      >
        {children}
      </div>
    </Place>
  )
}

function Background({ photo }: { photo: Photo }) {
  const t = useCurrentFrame() / fps
  const uncaptioned = photo === 'bosque' || photo === 'fogata'
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img
        src={staticFile(photo + '.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: photo === 'bosque' ? '79.8% 50%' : 'center',
          transform: `scale(${1 + t * (uncaptioned ? 0.012 : 0.006)})`,
        }}
      />
      {!uncaptioned && (
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg,rgba(10,32,24,.84),rgba(10,32,24,.55) 27%,transparent 66%)',
          }}
        />
      )}
    </AbsoluteFill>
  )
}

const avatarColors = [color.green, '#945135', '#73516b', '#356174']

function GuestMessage({
  name,
  text,
  accent = color.green,
  notification = false,
}: {
  name: string
  text: string
  accent?: string
  notification?: boolean
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '10px 12px 11px',
        background: cream,
        borderRadius: notification ? 15 : '15px 15px 15px 3px',
        boxShadow: '0 4px 20px #10271d22',
      }}
    >
      <div
        style={{
          width: 31,
          flexShrink: 0,
          borderRadius: '50%',
          textAlign: 'center',
          lineHeight: '31px',
          background: accent,
          color: '#fff',
          fontSize: 18,
          fontWeight: 600,
        }}
      >
        {name[0]}
      </div>
      <div>
        <div
          style={{
            fontWeight: 700,
            fontSize: 16,
            lineHeight: '19px',
            color: accent,
            marginBottom: 2,
          }}
        >
          {name}
        </div>
        <div style={{ fontSize: 20, lineHeight: 1.15, textWrap: 'pretty' }}>
          {text}
        </div>
      </div>
    </div>
  )
}

function OpeningMessages({ open }: { open: number }) {
  const time = useCurrentFrame() / fps
  return (
    <div
      style={{
        position: 'absolute',
        top: 197,
        left: 20,
        right: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      {copy.questions.map(({ name, text }, i) => {
        const p = ease((time - i * 1.13) / 0.5)
        const selected = name === weekendStory.firstName
        return (
          <div
            key={name}
            style={{
              opacity: p * (1 - open),
              transform: selected
                ? `translateY(${(1 - p) * 9 - open * 65}px)`
                : `translateY(${(1 - p) * 9 + open * 23}px)`,
            }}
          >
            <GuestMessage
              notification
              name={name}
              text={text}
              accent={avatarColors[i % avatarColors.length]}
            />
          </div>
        )
      })}
    </div>
  )
}

function ChatBubble({
  children,
  reply = false,
}: {
  children: ReactNode
  reply?: boolean
}) {
  const background = reply ? mint : cream
  return (
    <div
      style={{
        position: 'relative',
        background,
        padding: '12px 15px',
        borderRadius: reply ? '15px 3px 15px 15px' : '3px 15px 15px 15px',
        fontSize: 20,
        lineHeight: 1.15,
        boxShadow: '0 4px 20px #10271d22',
        textWrap: 'pretty',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          ...(reply ? { right: -7 } : { left: -7 }),
          width: 12,
          height: 14,
          background,
          clipPath: reply
            ? 'polygon(0 0,100% 0,0 100%)'
            : 'polygon(0 0,100% 0,100% 100%)',
        }}
      />
      {children}
    </div>
  )
}

function TypingDots() {
  const frame = useCurrentFrame()
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', height: 17 }}>
      {[0, 1, 2].map((i) => {
        const lift = Math.max(0, Math.sin(((frame - 3 * i) * Math.PI) / 10))
        return (
          <div
            key={i}
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: forest,
              opacity: 0.54 + 0.46 * lift,
              transform: `translateY(${-4 * lift}px)`,
            }}
          />
        )
      })}
    </div>
  )
}

function Conversation() {
  const t = useCurrentFrame() / fps
  const open = ease((t - 9.14) / 0.72)
  // Keep frame zero usable as a poster. Clear the brand before the chat.
  const exit = Math.min(1, Math.max(0, (t - 2.2) / 0.75))
  const cover = 1 - exit * exit * (3 - 2 * exit)
  return (
    <>
      <Background photo="camping" />
      <div
        style={{
          position: 'absolute',
          top: 56,
          width: 184,
          left: 88,
          opacity: cover,
        }}
      >
        <Logo dark />
      </div>
      <AbsoluteFill
        style={{ opacity: 1 - open, transform: `translateY(${cover * 48}px)` }}
      >
        <Heading light y={80} size={36} delay={-1}>
          {copy.opening}
        </Heading>
      </AbsoluteFill>
      <Sequence from={3 * fps} layout="none">
        <OpeningMessages open={open} />
      </Sequence>
      <Sequence from={8 * fps} layout="none">
        <Sequence from={24} layout="none">
          <Tap left={280} top={211} />
        </Sequence>
        <AbsoluteFill
          style={{
            opacity: open,
            transform: `translateY(${(1 - open) * 50}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '83px 12px',
              borderRadius: 22,
              overflow: 'hidden',
              background: 'rgba(23, 56, 43, .53)',
              border: '1px solid rgba(255, 253, 250, .3)',
              boxShadow: '0 14px 32px rgba(14, 34, 25, .22)',
              backdropFilter: 'blur(5px)',
            }}
          >
            <div
              style={{
                height: 68,
                background: 'rgba(17, 49, 36, .58)',
                borderBottom: '1px solid rgba(255,253,250,.16)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '12px 13px',
                background: 'rgba(17,49,36,.52)',
                borderTop: '1px solid rgba(255,253,250,.16)',
              }}
            >
              <div
                style={{
                  flex: 1,
                  borderRadius: 22,
                  background: color.paper,
                  color: '#65736a',
                  fontSize: 17,
                  lineHeight: '42px',
                  paddingLeft: 16,
                }}
              >
                {copy.chat.placeholder}
              </div>
              <div
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  background: mint,
                  color: forest,
                }}
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M3 3.4Q2 3 2.3 4.2L4.2 11 15 12 4.2 13 2.3 19.8Q2 21 3 20.6L22 12.7Q23 12 22 11.3Z" />
                </svg>
              </div>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              top: 98,
              left: 29,
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              color: cream,
              fontSize: 23,
              fontWeight: 650,
            }}
          >
            <svg width="20" height="24" viewBox="0 0 20 24">
              <path
                d="M18 12H2m9-9-9 9 9 9"
                stroke="currentColor"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div
              style={{
                borderRadius: '50%',
                width: 40,
                lineHeight: '40px',
                background: avatarColors[0],
                textAlign: 'center',
                color: 'white',
              }}
            >
              {weekendStory.firstName[0]}
            </div>
            {weekendStory.firstName}
          </div>
          <div style={{ position: 'absolute', left: 32, top: 176, width: 265 }}>
            <ChatBubble>{copy.questions[0].text}</ChatBubble>
          </div>
        </AbsoluteFill>
        <Place top={244} left={50} w={278} delay={1.83}>
          <ChatBubble reply>{copy.chat.reply}</ChatBubble>
        </Place>
        <Sequence from={115} durationInFrames={29} layout="none">
          <Place top={358} left={32} w={69}>
            <ChatBubble>
              <TypingDots />
            </ChatBubble>
          </Place>
        </Sequence>
        <Place top={358} left={32} w={280} delay={4.78}>
          <ChatBubble>{copy.chat.followUp}</ChatBubble>
        </Place>
      </Sequence>
    </>
  )
}

const raisedShadow =
  '0 0 0 1px #244c3a22, 0 3px 5px #10271d13, 0 11px 19px -5px #10271d38'

// Keep the selected dates, guest counts and action from the same capture.
function SearchSummary({ clips }: { clips: WeekendTake['clips'] }) {
  const frame = useCurrentFrame()
  const [, arrival, departure, adults, children] = clips.search.taps
  const submit = clips.options.taps[0]
  const actions = [[departure], [adults, children], [submit]]
  // Keep the three crops on the same source frame. Hold the completed form
  // while the tap on Search fades, before cutting to the actual results.
  // Skip the default one-night range. Let the arrival selection settle before showing the calendar.
  const start = (arrival.time + departure.time) / 2
  const playbackRate = (submit.time - start) / 7.5
  const source = Math.min(
    submit.time - 0.05,
    start + Math.max(0, frame / fps - 0.7) * playbackRate,
  )

  const rows: Box[] = [
    [8, 84, 374, 246],
    [16, 553, 286, 69],
    [11, 769, 192, 73],
  ]
  const scale = 320 / 374
  return (
    <Place top={171} left={20} w={320}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '10px 0 7px',
          gap: 10,
          background: '#fdfbf7',
          overflow: 'hidden',
          borderRadius: 14,
          boxShadow: raisedShadow,
        }}
      >
        {rows.map(([x, y, w, h], index) => (
          <div
            key={y}
            style={{
              position: 'relative',
              overflow: 'hidden',
              width: w * scale,
              height: h * scale,
            }}
          >
            <Freeze frame={Math.round(source * fps)}>
              <OffthreadVideo
                muted
                src={staticFile('screen.mp4')}
                style={{
                  position: 'absolute',
                  left: -x * scale,
                  top: -y * scale,
                  width: 390 * scale,
                  height: 844 * scale,
                }}
              />
            </Freeze>
            {actions[index].map(({ time, rect }) => (
              <Sequence
                key={time}
                layout="none"
                from={
                  Math.round((0.7 + (time - start) / playbackRate) * fps) - 4
                }
                durationInFrames={17}
              >
                <Tap
                  left={(rect.x + rect.width / 2 - x) * scale - 19}
                  top={(rect.y + rect.height / 2 - y) * scale - 19}
                />
              </Sequence>
            ))}
          </div>
        ))}
      </div>
    </Place>
  )
}

// End after the guest and status, before the floating scroll control.
const confirmedGuest: Box = [5, 593, 380, 112]

// Coordinates refer to the original 390 × 844 Playwright capture.
function Card({
  shot,
  box,
  top,
  left,
  width = 312,
  delay = 0,
  highlight,
  raised = false,
}: {
  shot: WeekendScene | 'reserved'
  box: Box
  top: number
  left?: number
  width?: number
  delay?: number
  raised?: boolean
  highlight?: Box
}) {
  const [x, y, w, h] = box
  const k = width / w
  const p = ease((useCurrentFrame() / fps - delay - 1) / 0.65)
  return (
    <Place top={top} left={left ?? (360 - width) / 2} w={width} delay={delay}>
      <div
        style={{
          overflow: 'hidden',
          height: h * k,
          boxSizing: 'content-box',
          borderBottom:
            box === confirmedGuest ? '8px solid #f5efe8' : undefined,
          borderRadius: 11,
          position: 'relative',
          boxShadow: raised ? raisedShadow : '0 5px 15px #10271d12',
          transform: `scale(${1 + (highlight ? 0.018 * p : 0)})`,
        }}
      >
        <Img
          src={staticFile(`weekend-${shot}-end.png`)}
          style={{
            position: 'absolute',
            width: 390 * k,
            height: 844 * k,
            left: -x * k,
            top: -y * k,
          }}
        />
        {highlight && (
          <div
            style={{
              position: 'absolute',
              left: (highlight[0] - x) * k,
              top: (highlight[1] - y) * k,
              width: highlight[2] * k,
              height: highlight[3] * k,
              background: '#ffe77e',
              borderRadius: 7,
              mixBlendMode: 'multiply',
              boxShadow: '0 0 12px #ffe77e',
              opacity: p * 0.66,
            }}
          />
        )}
      </div>
    </Place>
  )
}

function Tap({ left = 245, top = 566 }: { left?: number; top?: number }) {
  const p = ease(useCurrentFrame() / 16)
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: 38,
        height: 38,
        background: '#f3c56e99',
        border: '2px solid #deb363',
        borderRadius: '50%',
        transform: `scale(${p * 1.45})`,
        opacity: 1 - p * p,
      }}
    />
  )
}

function Book({ departure = false }: { departure?: boolean }) {
  const t = useCurrentFrame() / fps
  const move = (start: number, duration: number) => {
    const p = Math.min(1, Math.max(0, (t - start) / duration))
    return p * p * (3 - 2 * p)
  }
  // Compare both nights, then return to the lines used in the checkout shot.
  const friday = move(1.05, 1.35)
  const saturday = move(2.95, 1.38)
  const entry = move(4.88, 1.5)
  const camera = departure
    ? `scale(${1 + move(1.55, 1.82) * 0.94})`
    : `translate(${-288 * (saturday - entry)}px, ${-155 * friday - 153 * entry}px) scale(${1 + 0.8 * friday})`
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img
        src={staticFile(
          departure ? 'cuaderno-salida.png' : 'cuaderno-disponibilidad.png',
        )}
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: departure ? 'left bottom' : 'left top',
          transform: camera,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: departure
            ? 1 - ease((t - 1.5) / 0.5)
            : 1 - ease((t - 4.75) / 0.55),
        }}
      >
        <Heading light y={87} size={30}>
          {departure ? copy.doubt : copy.availability}
        </Heading>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Img
      style={{ width: '100%' }}
      src={staticFile(`horizontal-${dark ? 'dark' : 'light'}-outlined.svg`)}
    />
  )
}

// Two adjoining crops of the real reservation detail, omitting the reference
// and the expanded pricing controls between the guest counts and total.
function ReservationSummary() {
  const scale = 320 / 374
  return (
    <Place top={164} left={20} w={320} delay={3.2}>
      <div
        style={{
          overflow: 'hidden',
          borderRadius: 15,
          boxShadow: raisedShadow,
          background: '#fdfbf7',
        }}
      >
        {[
          [170, 165],
          [551, 130],
        ].map(([y, h]) => (
          <div
            key={y}
            style={{
              position: 'relative',
              overflow: 'hidden',
              height: h * scale,
            }}
          >
            <Img
              src={staticFile('weekend-booking-end.png')}
              style={{
                position: 'absolute',
                width: 390 * scale,
                height: 844 * scale,
                left: -8 * scale,
                top: -y * scale,
              }}
            />
          </div>
        ))}
      </div>
    </Place>
  )
}

function Offers({ rows }: { rows: WeekendTake['offerRows'] }) {
  const offers: [keyof typeof rows, string][] = [
    ['parcela', '83%'],
    ['habitacion', '50%'],
    ['cabana', '67%'],
  ]
  return (
    <>
      {offers.map(([photo, pos], i) => {
        // Use the measured row even when Maytu reorders offers by price.
        // Inset past the original outline so only the outer card is rounded.
        const row = rows[photo]
        const inset = 7
        const scale = 294 / (row.width - 2 * inset)
        return (
          <Place key={photo} top={95 + i * 169} delay={0.35 + i * 0.72}>
            <div
              style={{
                borderRadius: 12,
                overflow: 'hidden',
                background: '#fdfbf7',
                boxShadow: raisedShadow,
              }}
            >
              <Img
                src={staticFile(photo + '.jpg')}
                style={{
                  display: 'block',
                  width: 312,
                  height: 85,
                  objectFit: 'cover',
                  objectPosition: '50% ' + pos,
                }}
              />
              <div
                style={{
                  overflow: 'hidden',
                  position: 'relative',
                  margin: '9px',
                  height: (row.height - 2 * inset) * scale,
                  borderRadius: 4,
                }}
              >
                <Img
                  src={staticFile('weekend-options-end.png')}
                  style={{
                    position: 'absolute',
                    left: -(row.x + inset) * scale,
                    top: -(row.y + inset) * scale,
                    width: 390 * scale,
                    height: 844 * scale,
                  }}
                />
              </div>
            </div>
          </Place>
        )
      })}
    </>
  )
}

// These are complete Playwright element captures from the same checkout.
function Widget({
  name,
  top,
  delay = 0,
  width = 302,
  left,
  children,
}: {
  name:
    | 'checkout'
    | 'closed'
    | 'occupancy'
    | 'arrivals'
    | 'departures'
    | 'overdue'
    | 'pending'
  top: number
  left?: number
  delay?: number
  width?: number
  children?: ReactNode
}) {
  return (
    <Place top={top} left={left ?? (360 - width) / 2} w={width} delay={delay}>
      <div
        style={{
          position: 'relative',
          borderRadius: name === 'checkout' ? 9 : 13,
          overflow: 'hidden',
          boxShadow: raisedShadow,
        }}
      >
        <Img
          src={staticFile(name + '.png')}
          style={{ display: 'block', width: '100%' }}
        />
        {children}
      </div>
    </Place>
  )
}

function Checkout({ clip }: { clip: WeekendTake['clips']['payment'] }) {
  const t = useCurrentFrame() / fps
  const submit = clip.taps.at(-1)!.rect
  // The mobile dialog is centered in the 390 × 844 recording.
  const scale = 326 / 374
  const done = ease((t - 5.8) / 0.48)
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - done }}>
        <Heading y={49} size={30}>
          {copy.balance}
        </Heading>
        <Widget name="checkout" top={151} width={326} delay={0.4}>
          <Sequence from={Math.round(5.32 * fps)} layout="none">
            <Tap
              left={(submit.x + submit.width / 2 - 8) * scale - 19}
              top={(submit.y + submit.height / 2 - 188) * scale - 19}
            />
          </Sequence>
        </Widget>
      </AbsoluteFill>
      <Heading y={202} size={34} delay={6}>
        {copy.paid}
      </Heading>
      <Widget name="closed" top={289} width={324} delay={6.28} />
    </>
  )
}

function TodaySummary() {
  const t = useCurrentFrame() / fps
  const change = ease((t - 6.15) / 0.55)
  return (
    <>
      <Heading y={36} size={28}>
        {copy.today}
      </Heading>
      <Widget name="occupancy" top={122} delay={0.5} />
      <AbsoluteFill
        style={{
          opacity: 1 - change,
          transform: `translateY(${-12 * change}px)`,
        }}
      >
        <Widget name="arrivals" top={303} delay={1.65} />
        <Widget name="departures" top={395} delay={2.8} />
      </AbsoluteFill>
      <Widget name="overdue" top={303} delay={6.55} />
      <Widget name="pending" top={452} delay={9.2} />
    </>
  )
}

function CalendarAndBooking() {
  const time = useCurrentFrame() / fps
  const move = Math.max(0, Math.min(1, (time - 4.75) / 0.85))
  const shift = move * move * (3 - 2 * move)
  return (
    <>
      <AbsoluteFill style={{ opacity: 1 - ease((time - 4.7) / 0.42) }}>
        <Heading y={64} size={29}>
          {copy.calendar}
        </Heading>
      </AbsoluteFill>
      <Heading y={45} size={29} delay={5.12}>
        {copy.confirmed}
      </Heading>
      <Card
        raised
        shot="overview"
        top={167 - 61 * shift}
        width={320}
        box={[14, 228, 362, 423]}
      />
      <Card
        raised
        shot="reserved"
        top={500}
        width={320}
        box={confirmedGuest}
        delay={5.48}
      />
    </>
  )
}

export function WeekendPhotos({
  take,
  audio,
}: {
  take?: WeekendTake
  audio?: ReactNode
}) {
  const scenes: [number, string, ReactNode][] = [
    [0, forest, <Conversation />],
    [16, forest, <Book />],
    [
      23,
      mint,
      <>
        <Widget name="occupancy" width={225} left={23} top={38} />
        <Card
          raised
          shot="reserved"
          box={confirmedGuest}
          left={72}
          width={265}
          top={175}
          delay={0.9}
        />
        <Widget name="pending" width={246} left={23} top={279} delay={1.8} />
        <Heading y={442} size={26} delay={2.85}>
          {copy.intro}
        </Heading>
        <Place top={474} left={74} w={212} delay={3.65}>
          <Logo />
        </Place>
      </>,
    ],
    [
      29,
      sand,
      <>
        <Heading>{copy.dates}</Heading>
        {take && <SearchSummary clips={take.clips} />}
      </>,
    ],
    [
      38,
      forest,
      <>
        <Heading light size={27} y={33}>
          {weekendCopy.dynamic.options}
        </Heading>
        {take && <Offers rows={take.offerRows} />}
      </>,
    ],
    [
      45,
      forest,
      <>
        <Background photo="parcela" />
        <Place top={56} left={20} w={320} delay={0.32}>
          <GuestMessage
            name={weekendStory.firstName}
            text={weekendCopy.choice}
          />
        </Place>
        <ReservationSummary />
      </>,
    ],
    [53, sand, <CalendarAndBooking />],
    [
      63,
      forest,
      <>
        <Background photo="llegada" />
        <Heading light y={57}>
          {copy.friday}
        </Heading>
        <Card shot="arrival" top={142} box={[18, 92, 354, 55]} delay={1.15} />
        <Card shot="balance" top={482} box={[34, 642, 323, 113]} delay={4} />
      </>,
    ],
    [71, forest, <Background photo="bosque" />],
    [73.5, forest, <Background photo="fogata" />],
    [
      76,
      forest,
      <>
        <Background photo="cafe" />
        <Heading light y={60}>
          {copy.sunday}
        </Heading>
      </>,
    ],
    [
      78.5,
      forest,
      <>
        <Background photo="salida" />
        <Heading light y={60}>
          {copy.returnHome}
        </Heading>
      </>,
    ],
    [82, forest, <Book departure />],
    [87, sand, take && <Checkout clip={take.clips.payment} />],
    [97, mint, <TodaySummary />],
    [
      111,
      forest,
      <>
        <Background photo="atardecer" />
        <Heading light y={65} size={32}>
          {weekendCopy.closing.join('\n')}
        </Heading>
      </>,
    ],
    [
      116,
      forest,
      <>
        <Place top={210} left={70} w={220}>
          <Logo dark />
        </Place>
        <Place top={315}>
          <div
            style={{
              fontSize: 23,
              textAlign: 'center',
              whiteSpace: 'pre-line',
              color: cream,
            }}
          >
            {weekendCopy.descriptor.join('\n')}
          </div>
        </Place>
        <Place top={509}>
          <div
            style={{
              textAlign: 'center',
              fontSize: 29,
              color: '#f2c47f',
              fontWeight: 600,
            }}
          >
            {weekendCopy.website}
          </div>
        </Place>
      </>,
    ],
  ]
  return (
    <AbsoluteFill style={{ background: forest }}>
      <LocalFonts />
      <div
        style={{
          position: 'relative',
          width: 360,
          height: 640,
          transform: 'scale(3)',
          transformOrigin: 'top left',
          fontFamily: '"' + sans + '", sans-serif',
          color: forest,
        }}
      >
        {scenes.map(([start, bg, body], i) => (
          <Sequence
            layout="none"
            key={start}
            from={start * fps}
            durationInFrames={Math.ceil(
              ((scenes[i + 1]?.[0] ?? photoDuration) - start + 0.6) * fps,
            )}
          >
            {start === 0 ? body : <Panel bg={bg}>{body}</Panel>}
          </Sequence>
        ))}
      </div>
      {audio}
    </AbsoluteFill>
  )
}
