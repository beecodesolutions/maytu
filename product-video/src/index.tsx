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
import { Notebook } from './notebook'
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

function BackgroundAudio() {
  return (
    <Audio
      src={staticFile('music.wav')}
      loop
      volume={(frame) =>
        interpolate(
          frame,
          [0, 1.4 * fps, (duration - 2) * fps, duration * fps],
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

registerRoot(() => (
  <Composition
    id="CobrosPendientes"
    component={Tour}
    defaultProps={{} as TourProps}
    width={1080}
    height={1920}
    fps={fps}
    durationInFrames={duration * fps}
  />
))
