import { Fragment, type ReactNode } from 'react'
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
import { fps, viewport, type Cue, type Take } from './capture-data'
import { Notebook } from './notebook'
import { BrandedClosing, FixedWordmark } from './payments-trial'
import { formatTourMoney, rodrigoCopy } from './rodrigo-copy'
import { color, LocalFonts, serif } from './visuals'

const screen = { x: 8, y: 33, width: 374, height: 557 }
const panel = { left: 98, top: 487, width: 884 }
const scale = panel.width / screen.width
const frames = (seconds: number) => Math.round(seconds * fps)
const motion = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
  easing: Easing.inOut(Easing.cubic),
} as const
const accountAt = 6
const paymentAt = 11
const settledAt = 13
const todayAt = 15
const closingAt = 20
export const rodrigoFrames = frames(24)

function Lines({ lines }: { lines: string[] }) {
  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ))
}

function Headline({ lines }: { lines: string[] }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        right: 96,
        top: 227,
        color: color.ink,
        font: `650 70px/1.1 "${serif}"`,
      }}
    >
      <Lines lines={lines} />
    </div>
  )
}

function ScreenExcerpt({
  children,
  cropTop = screen.y,
  cropHeight = screen.height,
}: {
  children: ReactNode
  cropTop?: number
  cropHeight?: number
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: panel.left,
        top: panel.top,
        width: panel.width,
        height: cropHeight * scale,
        overflow: 'hidden',
        borderRadius: 30,
        boxShadow: '0 20px 65px #253c3021',
        outline: `2px solid ${color.line}`,
        backgroundColor: color.paper,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -screen.x * scale,
          top: -cropTop * scale,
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

const screenshotStyle = { width: '100%', height: '100%', display: 'block' }

function Highlight({ cue }: { cue: Cue }) {
  const frame = useCurrentFrame()
  const intensity = interpolate(frame, [5, 20], [0, 1], motion)
  const { x, y, width, height } = cue.rect
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 3,
        top: y - 1,
        width: width + 6,
        height: height + 2,
        borderRadius: 11,
        background: '#ffedaa',
        mixBlendMode: 'multiply',
        boxShadow: '0 0 11px 1px #efc65372',
        transform: `scale(${1 + intensity * 0.012})`,
        opacity: intensity * 0.85,
        pointerEvents: 'none',
      }}
    />
  )
}

function Paper({ advance }: { advance?: number }) {
  const frame = useCurrentFrame()
  const turn = interpolate(frame / fps, [2.8, 3.65], [0, 1], motion)
  return (
    <>
      <Headline lines={rodrigoCopy.opening} />
      <div
        style={{
          position: 'absolute',
          left: 15,
          top: 560,
          transformOrigin: '79% 33%',
          transform: `translate(${-140 * turn}px, ${55 * turn}px) scale(${1 + 0.34 * turn})`,
        }}
      >
        <Notebook
          correctionsFrom={0}
          story="rodrigo"
          isolated
          rodrigoAdvance={advance}
        />
      </div>
    </>
  )
}

function PaymentMoment({ submit }: { submit: Cue }) {
  const frame = useCurrentFrame()
  const start = Math.max(0, frames(submit.time) - frames(1.4))
  const tapFrame = frames(submit.time) - start
  const pulse = interpolate(
    frame,
    [tapFrame, tapFrame + 5, tapFrame + 13],
    [0, 1, 0],
    motion,
  )
  return (
    <ScreenExcerpt>
      <OffthreadVideo
        src={staticFile('screen.mp4')}
        trimBefore={start}
        muted
        style={screenshotStyle}
      />
      {pulse > 0 && (
        <div
          style={{
            position: 'absolute',
            left: submit.rect.x + submit.rect.width / 2,
            top: submit.rect.y + submit.rect.height / 2,
            width: 27,
            height: 27,
            border: `2px solid ${color.forest}`,
            borderRadius: '50%',
            backgroundColor: color.cream,
            transform: `translate(-50%, -50%) scale(${0.72 + pulse * 0.35})`,
            opacity: pulse * 0.65,
            pointerEvents: 'none',
          }}
        />
      )}
    </ScreenExcerpt>
  )
}

export function RodrigoTour({
  take,
  audio,
}: {
  take?: Take
  audio?: ReactNode
}) {
  const inverse = useCurrentFrame() >= frames(closingAt)
  const story = take?.rodrigo
  return (
    <AbsoluteFill style={{ background: color.sand }}>
      <LocalFonts />
      {audio}
      <Sequence durationInFrames={frames(accountAt)} name="El cuaderno">
        <Paper advance={story?.advanceMinor} />
      </Sequence>
      {take && story && (
        <>
          <Sequence
            from={frames(accountAt)}
            durationInFrames={frames(paymentAt - accountAt)}
            name="La cuenta"
          >
            <Headline
              lines={rodrigoCopy.balance(formatTourMoney(story.amountMinor))}
            />
            <ScreenExcerpt>
              <Img
                src={staticFile('rodrigo-antes.png')}
                style={screenshotStyle}
              />
              <Highlight cue={take.stayBalance} />
            </ScreenExcerpt>
          </Sequence>
          <Sequence
            from={frames(paymentAt)}
            durationInFrames={frames(settledAt - paymentAt)}
            name="El pago"
          >
            <PaymentMoment submit={story.submitPayment} />
          </Sequence>
          <Sequence
            from={frames(settledAt)}
            durationInFrames={frames(todayAt - settledAt)}
            name="Saldo en cero"
          >
            <ScreenExcerpt>
              <Img
                src={staticFile('rodrigo-despues.png')}
                style={screenshotStyle}
              />
            </ScreenExcerpt>
          </Sequence>
          <Sequence
            from={frames(todayAt)}
            durationInFrames={frames(closingAt - todayAt)}
            name="Hoy"
          >
            <Headline lines={rodrigoCopy.today} />
            <ScreenExcerpt
              cropTop={Math.max(0, take.closingTotal.rect.y - 77)}
              cropHeight={
                viewport.height - Math.max(0, take.closingTotal.rect.y - 77)
              }
            >
              <Img
                src={staticFile('rodrigo-hoy.png')}
                style={screenshotStyle}
              />
              <Highlight cue={take.closingTotal} />
            </ScreenExcerpt>
          </Sequence>
        </>
      )}
      <Sequence from={frames(closingAt)} name="Maytu">
        <BrandedClosing
          message={<Lines lines={rodrigoCopy.closing} />}
          descriptor={<Lines lines={rodrigoCopy.descriptor} />}
          website={rodrigoCopy.website}
        />
      </Sequence>
      <FixedWordmark inverse={inverse} />
    </AbsoluteFill>
  )
}
