// Run explicitly. Keep any local replacements.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const folder = '.work/unsplash'
const sources: Record<string, { pic: string }> = JSON.parse(
  await readFile('assets/unsplash.json', 'utf8'),
)
await mkdir(folder, { recursive: true })
for (const [name, { pic }] of Object.entries(sources)) {
  const file = join(folder, name + '.jpg')
  if (existsSync(file)) continue
  const response = await fetch(pic + '?w=2800&q=90&fit=max&fm=jpg')
  if (
    !response.ok ||
    !response.headers.get('content-type')?.startsWith('image/jpeg')
  )
    throw new Error(`No se pudo descargar ${name} (HTTP ${response.status})`)
  await writeFile(file, new Uint8Array(await response.arrayBuffer()), {
    flag: 'wx',
  })
}
