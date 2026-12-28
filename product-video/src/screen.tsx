import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import { fps, viewport, type Cue, type Take } from './capture-data'
import { color, Editorial } from './visuals'

const stage = { y: 318, height: 1490 }
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }

function focus(time: number, cue: Cue, until: number) {
  return interpolate(
    time,
    [cue.time, cue.time + 0.55, until - 0.45, until],
    [0, 1, 1, 0],
    ease,
  )
}

export function ScreenRecording({ take }: { take: Take }) {
  const frame = useCurrentFrame()
  const time = frame / fps
  const zooms = [
    [take.openingTotal, 4.25],
    [take.stayBalance, 10.55],
    [take.paymentField, 13.2],
    [take.recordedPayment, 17.55],
    [take.closingTotal, take.duration],
  ] as const
  const focused = zooms.find(([cue, until]) => time >= cue.time && time < until)
  const weight = focused ? focus(time, focused[0], focused[1]) : 0
  const rect = focused?.[0].rect
  const scale = (stage.height / viewport.height) * (1 + 0.26 * weight)
  const width = viewport.width * scale
  const center = rect ? rect.y + rect.height / 2 : 0
  const camera = Math.max(
    0,
    Math.min(
      viewport.height * scale - stage.height,
      center * scale - stage.height * 0.48,
    ),
  )
  const y = -camera
  const title =
    time < 5.45
      ? 'Con Maytu, consulta tus cobros pendientes en cualquier momento.'
      : time < 10.55
        ? 'Consulta el saldo de cada estadía.'
        : time < 18.3
          ? 'Registra los pagos que recibes.'
          : 'Tus cuentas, siempre al día.'
  return (
    <AbsoluteFill>
      <Editorial>{title}</Editorial>
      <div
        style={{
          position: 'absolute',
          left: (1080 - width) / 2,
          top: stage.y,
          width,
          height: stage.height,
          borderRadius: 30,
          overflow: 'hidden',
          boxShadow: '0 18px 53px #253c3026',
          outline: `2px solid ${color.line}`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: viewport.width,
            height: viewport.height,
            transformOrigin: '0 0',
            transform: `translateY(${y}px) scale(${scale})`,
          }}
        >
          <OffthreadVideo
            src={staticFile('screen.mp4')}
            muted
            style={{ width: '100%', height: '100%' }}
          />
          {rect && (
            <div
              style={{
                position: 'absolute',
                left: rect.x - 3,
                top: rect.y - 3,
                width: rect.width + 6,
                height: rect.height + 6,
                border: `2px solid ${color.green}`,
                outline: `1px solid ${color.cream}`,
                borderRadius: 12,
                boxSizing: 'border-box',
                opacity: 0.86 * weight,
              }}
            />
          )}
          {take.taps.map((cue, index) => {
            const age = time - cue.time
            if (age < -0.1 || age > 0.42) return null
            const size = interpolate(age, [-0.1, 0.42], [15, 34], clamp)
            return (
              <div
                key={index}
                style={{
                  position: 'absolute',
                  left: cue.rect.x + cue.rect.width / 2 - size / 2,
                  top: cue.rect.y + cue.rect.height / 2 - size / 2,
                  width: size,
                  height: size,
                  boxSizing: 'border-box',
                  border: `2px solid ${color.green}`,
                  outline: `1px solid ${color.cream}`,
                  borderRadius: '50%',
                  opacity: interpolate(
                    age,
                    [-0.1, 0, 0.42],
                    [0, 0.9, 0],
                    clamp,
                  ),
                }}
              />
            )
          })}
        </div>
      </div>
    </AbsoluteFill>
  )
}
