import type { ReactNode } from 'react'
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion'
import { fps } from './capture-data'
import {
  reservationDemo,
  reservationOpening,
  type ReservationTake,
} from './reservations-data'
import { Notebook } from './notebook'
import { RecordedScreen } from './screen'
import {
  color,
  Editorial,
  IntroWordmark,
  LocalFonts,
  Outro,
  sans,
} from './visuals'

function GuestMessage() {
  const frame = useCurrentFrame()
  const progress = interpolate(frame, [2, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        right: 96,
        top: 538,
        background: color.cream,
        borderRadius: 40,
        overflow: 'hidden',
        border: `2px solid ${color.line}`,
        boxShadow: '0 18px 55px #253c301a',
        fontFamily: sans,
      }}
    >
      <div
        style={{
          background: color.forest,
          color: color.cream,
          padding: '34px 45px',
          display: 'flex',
          alignItems: 'center',
          gap: 25,
          fontSize: 49,
          fontWeight: 650,
        }}
      >
        <span
          style={{
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            width: 77,
            height: 77,
            color: color.forest,
            background: color.sage,
            fontSize: 40,
          }}
        >
          C
        </span>
        Camila
      </div>
      <div style={{ padding: '67px 52px 91px' }}>
        <div
          style={{
            color: color.ink,
            background: color.paper,
            borderRadius: '8px 30px 30px 30px',
            width: '88%',
            padding: '34px 39px',
            fontSize: 57,
            lineHeight: 1.17,
            opacity: progress,
            transform: `translateY(${(1 - progress) * 16}px)`,
            boxShadow: '0 5px 12px #253c3012',
          }}
        >
          Hola, somos dos. ¿Tienes lugar para este fin de semana?
        </div>
      </div>
    </div>
  )
}

function ReservationRecording({ take }: { take: ReservationTake }) {
  const time = useCurrentFrame() / fps
  const title =
    time < take.offers.time
      ? 'Busca por fechas y número de huéspedes.'
      : time < 14.4
        ? 'Consulta qué opciones tienes y cuánto cuestan.'
        : time < take.overview.time
          ? 'Registra la reserva.'
          : time < 26.65
            ? 'Consulta la ocupación por día.'
            : 'Revisa las reservas de cada unidad.'
  return (
    <RecordedScreen
      title={title}
      taps={take.taps}
      zooms={[
        [
          take.confirmation,
          Math.min(take.overview.time, take.confirmation.time + 1.6),
        ],
        [take.unit, take.duration],
      ]}
    />
  )
}

export function ReservationsTour({
  take,
  audio,
}: {
  take?: ReservationTake
  audio?: ReactNode
}) {
  return (
    <AbsoluteFill style={{ backgroundColor: color.sand }}>
      <LocalFonts />
      {audio}
      <Sequence durationInFrames={reservationOpening * fps}>
        <IntroWordmark />
      </Sequence>
      <Sequence durationInFrames={5 * fps} name="Consulta de Camila">
        <GuestMessage />
      </Sequence>
      <Sequence
        from={5 * fps}
        durationInFrames={5 * fps}
        name="Revisar el cuaderno"
      >
        <Editorial hero>¿Ana sale el sábado o el domingo?</Editorial>
        <div style={{ position: 'absolute', left: 65, top: 589 }}>
          <Notebook correctionsFrom={0} story="reservas" />
        </div>
      </Sequence>
      {take && (
        <Sequence
          from={reservationOpening * fps}
          durationInFrames={reservationDemo * fps}
          name="Reserva y calendarios reales"
        >
          <ReservationRecording take={take} />
        </Sequence>
      )}
      <Sequence
        from={(reservationOpening + reservationDemo) * fps - 8}
        name="Cierre Maytu"
      >
        <Outro
          message={['Menos anotaciones.', 'Más tiempo para tus huéspedes.']}
        />
      </Sequence>
    </AbsoluteFill>
  )
}
