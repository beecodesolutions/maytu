import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { bundle } from '@remotion/bundler'
import { renderMedia, selectComposition } from '@remotion/renderer'
import type { Take } from '../src/capture-data.ts'

const take: Take = JSON.parse(await readFile('.work/take.json', 'utf8'))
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
    '.work/screen.webm',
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
  const music = process.env.MAYTU_TOUR_MUSIC
  const outputName = music
    ? 'maytu-cobros-pendientes-con-musica.mp4'
    : 'maytu-cobros-pendientes.mp4'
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
      id: 'CobrosPendientes',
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
      concurrency: 3,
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
