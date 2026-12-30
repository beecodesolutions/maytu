import { RodrigoTour, rodrigoFrames } from './rodrigo-tour'
import {
  AbsoluteFill,
  Audio,
  Composition,
  Sequence,
  interpolate,
  registerRoot,
  staticFile,
} from 'remotion'
import {
  closingSeconds,
  demoSeconds,
  fps,
  openingSeconds,
  type Take,
} from './capture-data'
import { PaymentsTrial, paymentsTrialFrames } from './payments-trial'
import { ReservationsTour } from './reservations-tour'
import {
  reservationOpening,
  reservationDemo,
  reservationClosing,
  type ReservationTake,
} from './reservations-data'
import { Notebook } from './notebook'
import { weekendDuration, type WeekendTake } from './weekend-data'
import { WeekendTour } from './weekend-tour'
import { WeekendPhotos, photoDuration } from './weekend-photos'
import { dynamicDuration, WeekendDynamic } from './weekend-dynamic'
import { ScreenRecording } from './screen'
import {
  color,
  Editorial,
  Fade,
  IntroWordmark,
  LocalFonts,
  Outro,
} from './visuals'

type TourProps = { take?: Take; music?: boolean }
const duration = openingSeconds + demoSeconds + closingSeconds

function BackgroundAudio({ seconds = duration }: { seconds?: number }) {
  return (
    <Audio
      src={staticFile('music.wav')}
      loop
      volume={(frame) =>
        interpolate(
          frame,
          [0, 1.4 * fps, (seconds - 2) * fps, seconds * fps],
          [0, 0.45, 0.45, 0],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          },
        )
      }
      loopVolumeCurveBehavior="extend"
    />
  )
}

function Tour({ take, music }: TourProps) {
  return (
    <AbsoluteFill style={{ backgroundColor: color.sand }}>
      <LocalFonts />
      {music && <BackgroundAudio />}
      <Sequence
        durationInFrames={openingSeconds * fps}
        name="Cuaderno de cobros"
      >
        <IntroWordmark />
        <div style={{ position: 'absolute', left: 65, top: 589 }}>
          <Notebook correctionsFrom={4 * fps} />
        </div>
      </Sequence>
      <Sequence durationInFrames={4 * fps} name="La pregunta">
        <Editorial hero>¿Sabes cuánto dinero te falta cobrar?</Editorial>
      </Sequence>
      <Sequence
        from={4 * fps}
        durationInFrames={(openingSeconds - 4) * fps}
        name="Anotaciones de cobro"
      >
        <Fade duration={openingSeconds - 4}>
          <Editorial hero>
            Algunos huéspedes dejan un anticipo.
            <br />
            Otros pagan al irse.
          </Editorial>
        </Fade>
      </Sequence>
      {take && (
        <Sequence
          from={openingSeconds * fps}
          durationInFrames={demoSeconds * fps}
          name="Operación real en Maytu"
        >
          <ScreenRecording take={take} />
        </Sequence>
      )}
      <Sequence
        from={(openingSeconds + demoSeconds) * fps - 8}
        name="Cierre Maytu"
      >
        <Outro />
      </Sequence>
    </AbsoluteFill>
  )
}

const reservationDuration =
  reservationOpening + reservationDemo + reservationClosing
type ReservationProps = { take?: ReservationTake; music?: boolean }

function Reservations({ take, music }: ReservationProps) {
  return (
    <ReservationsTour
      take={take}
      audio={
        music ? <BackgroundAudio seconds={reservationDuration} /> : undefined
      }
    />
  )
}

function Trial({ take, music }: TourProps) {
  return (
    <PaymentsTrial
      take={take}
      audio={
        music ? (
          <BackgroundAudio seconds={paymentsTrialFrames / fps} />
        ) : undefined
      }
    />
  )
}

function Rodrigo({ take, music }: TourProps) {
  return (
    <RodrigoTour
      take={take}
      audio={
        music ? <BackgroundAudio seconds={rodrigoFrames / fps} /> : undefined
      }
    />
  )
}

type WeekendProps = { take?: WeekendTake; music?: boolean }

function Weekend({ take, music }: WeekendProps) {
  return (
    <WeekendTour
      take={take}
      audio={music ? <BackgroundAudio seconds={weekendDuration} /> : undefined}
    />
  )
}

function PhotoWeekend({ take, music }: WeekendProps) {
  return (
    <WeekendPhotos
      take={take}
      audio={music ? <BackgroundAudio seconds={photoDuration} /> : undefined}
    />
  )
}
function DynamicWeekend({ take, music }: WeekendProps) {
  return (
    <WeekendDynamic
      take={take}
      audio={music ? <BackgroundAudio seconds={dynamicDuration} /> : undefined}
    />
  )
}

registerRoot(() => (
  <>
    <Composition
      id="CobrosPendientes"
      component={Tour}
      defaultProps={{} as TourProps}
      width={1080}
      height={1920}
      fps={fps}
      durationInFrames={duration * fps}
    />
    <Composition
      id="CobrosRevision"
      component={Trial}
      defaultProps={{} as TourProps}
      width={1080}
      height={1920}
      fps={fps}
      durationInFrames={paymentsTrialFrames}
    />
    <Composition
      id="CobrosRodrigo"
      component={Rodrigo}
      defaultProps={{} as TourProps}
      width={1080}
      height={1920}
      fps={fps}
      durationInFrames={rodrigoFrames}
    />
    <Composition
      id="Reservas"
      component={Reservations}
      defaultProps={{} as ReservationProps}
      width={1080}
      height={1920}
      fps={fps}
      durationInFrames={reservationDuration * fps}
    />
    <Composition
      id="FinDeSemana"
      component={Weekend}
      defaultProps={{} as WeekendProps}
      width={1080}
      height={1920}
      fps={fps}
      durationInFrames={weekendDuration * fps}
    />
    <Composition
      id="FinDeSemanaDinamico"
      component={DynamicWeekend}
      defaultProps={{} as WeekendProps}
      width={1080}
      height={1920}
      fps={fps}
      durationInFrames={dynamicDuration * fps}
    />
    <Composition
      id="FinDeSemanaFotos"
      component={PhotoWeekend}
      defaultProps={{} as WeekendProps}
      width={1080}
      height={1920}
      fps={fps}
      durationInFrames={photoDuration * fps}
    />
  </>
))
