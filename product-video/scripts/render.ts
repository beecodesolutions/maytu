import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { bundle } from '@remotion/bundler'
import { renderMedia, selectComposition } from '@remotion/renderer'
import type { Take } from '../src/capture-data.ts'
import type { ReservationTake } from '../src/reservations-data.ts'
import type { WeekendTake } from '../src/weekend-data.ts'

const reservations = process.env.MAYTU_TOUR === 'reservas'
const trial = process.env.MAYTU_TOUR === 'cobros-revision'
const rodrigo = process.env.MAYTU_TOUR === 'cobros-rodrigo'
const photos = process.env.MAYTU_TOUR === 'fin-de-semana-fotos'
const dynamic = process.env.MAYTU_TOUR === 'fin-de-semana-dinamico'
const weekend = process.env.MAYTU_TOUR === 'fin-de-semana' || dynamic || photos
const work = photos
  ? '.work/fin-de-semana-fotos'
  : weekend
    ? '.work/fin-de-semana'
    : reservations
      ? '.work/reservas'
      : rodrigo
        ? '.work/rodrigo'
        : '.work'
const take: Take | ReservationTake | WeekendTake = JSON.parse(
  await readFile(join(work, 'take.json'), 'utf8'),
)
if (rodrigo && (!('openingTotal' in take) || !take.rodrigo?.submitPayment)) {
  throw new Error(
    'Repite la captura de Rodrigo para incluir el anticipo y el pago.',
  )
}
await mkdir('out', { recursive: true })
const publicDir = await mkdtemp(resolve('.work/assets-'))
const browserExecutable = process.env.TOUR_CHROMIUM
const ffmpeg = (args: string[]) =>
  execFileSync(
    'ffmpeg',
    ['-hide_banner', '-loglevel', 'error', '-y', ...args],
    { stdio: 'inherit' },
  )

try {
  for (const card of ['tour-intro-vertical.png', 'tour-outro-vertical.png']) {
    await copyFile(join('../brand/assets/video', card), join(publicDir, card))
  }
  for (const font of [
    'source-serif-4-latin-variable.woff2',
    'source-sans-3-latin-variable.woff2',
  ]) {
    await copyFile(join('../ui/public/fonts', font), join(publicDir, font))
  }
  await copyFile(
    'assets/caveat-regular.woff2',
    join(publicDir, 'caveat-regular.woff2'),
  )
  ffmpeg([
    '-i',
    join(work, 'screen.webm'),
    '-t',
    String(take.duration),
    '-vf',
    'fps=30',
    '-an',
    '-c:v',
    'libx264',
    '-crf',
    '14',
    '-pix_fmt',
    'yuv420p',
    join(publicDir, 'screen.mp4'),
  ])
  if (trial || rodrigo || weekend) {
    for (const variant of ['light', 'dark']) {
      const logo = `horizontal-${variant}-outlined.svg`
      await copyFile(join('../brand/assets/logo', logo), join(publicDir, logo))
    }
  }
  const saveStill = (name: string, time: number) =>
    ffmpeg([
      '-ss',
      String(time),
      '-i',
      join(publicDir, 'screen.mp4'),
      '-frames:v',
      '1',
      join(publicDir, `${name}.png`),
    ])
  if (weekend && 'clips' in take) {
    for (const [name, clip] of Object.entries(take.clips)) {
      saveStill(`weekend-${name}-start`, clip.start)
      saveStill(`weekend-${name}-end`, clip.end - 0.1)
    }
  }
  if (photos && 'clips' in take) {
    if (
      !take.offerRows ||
      take.clips.search.taps.length !== 5 ||
      !take.clips.options.taps.length
    ) {
      throw new Error(
        'Repite la captura del fin de semana para incluir la selección de fechas, huéspedes y opciones.',
      )
    }
    saveStill(
      'weekend-reserved-end',
      take.clips.booking.taps.at(-1)!.time - 0.35,
    )
    for (const name of [
      'checkout',
      'closed',
      'occupancy',
      'overdue',
      'arrivals',
      'departures',
      'pending',
    ]) {
      await copyFile(join(work, name + '.png'), join(publicDir, name + '.png'))
    }
    for (const file of ['cuaderno-disponibilidad.png', 'cuaderno-salida.png'])
      await copyFile(join('assets', file), join(publicDir, file))
    const images = JSON.parse(await readFile('assets/unsplash.json', 'utf8'))
    for (const key of Object.keys(images)) {
      ffmpeg([
        '-i',
        join('.work/unsplash', key + '.jpg'),
        '-vf',
        key === 'bosque'
          ? 'scale=-2:1920'
          : 'scale=1920:2048:force_original_aspect_ratio=decrease',
        '-frames:v',
        '1',
        '-q:v',
        '2',
        join(publicDir, key + '.jpg'),
      ])
    }
  }
  if (dynamic) {
    const photos =
      process.env.MAYTU_WEEKEND_PHOTOS ?? '.work/storyboard-dinamico'
    for (const [name, source, crop] of [
      ['camper', 'camping-referencia.png', 'crop=556:988:26:20'],
      ['cabin', 'camping-referencia.png', 'crop=556:988:968:22'],
      ['site', 'camping-referencia.png', 'crop=576:1024'],
      ['sunday', 'domingo-referencia.png', 'crop=ih*9/16:ih'],
    ]) {
      ffmpeg([
        '-i',
        join(photos, source),
        '-vf',
        crop,
        '-frames:v',
        '1',
        '-q:v',
        '2',
        join(publicDir, `weekend-photo-${name}.jpg`),
      ])
    }
  }
  if ((trial || rodrigo) && 'openingTotal' in take) {
    const stills =
      rodrigo && take.rodrigo
        ? ([
            ['rodrigo-antes', take.stayBalance.time + 0.55],
            ['rodrigo-despues', take.rodrigo.updatedBalance.time + 0.55],
            ['rodrigo-hoy', take.closingTotal.time + 0.55],
          ] as const)
        : ([
            ['saldo-inicial', take.openingTotal.time + 1],
            ['saldo-actualizado', take.closingTotal.time + 1],
          ] as const)
    for (const [name, time] of stills) {
      saveStill(name, time)
    }
  }
  const music = process.env.MAYTU_TOUR_MUSIC
  const outputName = `maytu-${photos ? 'fin-de-semana-fotos' : dynamic ? 'fin-de-semana-dinamico' : weekend ? 'fin-de-semana' : reservations ? 'reservas' : rodrigo ? 'cobros-rodrigo' : trial ? 'cobros-pendientes-revision' : 'cobros-pendientes'}${music ? '-con-musica' : ''}.mp4`
  if (music)
    ffmpeg([
      '-i',
      resolve(music),
      '-vn',
      '-af',
      'loudnorm=I=-16:TP=-2:LRA=7',
      '-ar',
      '48000',
      '-ac',
      '2',
      join(publicDir, 'music.wav'),
    ])

  const serveUrl = await bundle({
    entryPoint: resolve('src/index.tsx'),
    publicDir,
    onProgress: (progress) => {
      if (progress === 100) console.log('Composición preparada')
    },
  })
  const inputProps = { take, music: Boolean(music) }
  try {
    const composition = await selectComposition({
      serveUrl,
      id: photos
        ? 'FinDeSemanaFotos'
        : dynamic
          ? 'FinDeSemanaDinamico'
          : weekend
            ? 'FinDeSemana'
            : reservations
              ? 'Reservas'
              : rodrigo
                ? 'CobrosRodrigo'
                : trial
                  ? 'CobrosRevision'
                  : 'CobrosPendientes',
      inputProps,
      browserExecutable,
    })
    let lastProgress = -10
    await renderMedia({
      composition,
      serveUrl,
      inputProps,
      browserExecutable,
      outputLocation: resolve('out', outputName),
      codec: 'h264',
      pixelFormat: 'yuv420p',
      colorSpace: 'bt709',
      crf: 18,
      x264Preset: 'fast',
      audioCodec: 'aac',
      muted: !music,
      concurrency: weekend ? 5 : 3,
      ffmpegOverride: ({ args, type }) =>
        type === 'stitcher'
          ? [...args.slice(0, -1), '-movflags', '+faststart', args.at(-1)!]
          : args,
      onProgress: ({ progress }) => {
        const percent = Math.floor(progress * 100)
        if (percent >= lastProgress + 10 || percent === 100) {
          console.log(`Render: ${percent}%`)
          lastProgress = percent
        }
      },
    })
  } finally {
    await rm(serveUrl, { recursive: true, force: true })
  }
} finally {
  await rm(publicDir, { recursive: true, force: true })
}
