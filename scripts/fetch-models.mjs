#!/usr/bin/env node
/**
 * Downloads real food GLB assets into public/models/ before build.
 * Licences documented in public/models/ATTRIBUTION.md
 */
import { mkdir, writeFile, access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '..', 'public', 'models')

const MODELS = [
  // Higher-detail CC BY 4.0 — vinish.dev
  {
    file: 'burger.glb',
    url: 'https://models.vinish.dev/food/burger.glb',
    license: 'CC BY 4.0',
    credit: 'vinish.dev',
  },
  {
    file: 'pizza.glb',
    url: 'https://models.vinish.dev/food/pizza.glb',
    license: 'CC BY 4.0',
    credit: 'vinish.dev',
  },
  {
    file: 'fries.glb',
    url: 'https://models.vinish.dev/food/fries.glb',
    license: 'CC BY 4.0',
    credit: 'vinish.dev',
  },
  {
    file: 'donut.glb',
    url: 'https://models.vinish.dev/food/donuts.glb',
    license: 'CC BY 4.0',
    credit: 'vinish.dev',
  },
  {
    file: 'cake.glb',
    url: 'https://models.vinish.dev/food/layer-cake.glb',
    license: 'CC BY 4.0',
    credit: 'vinish.dev',
  },
  // Kenney Food Kit via models.codelove.in — CC0
  {
    file: 'curry.glb',
    url: 'https://models.codelove.in/library/food-kit/bowl-broth.glb',
    license: 'CC0 1.0',
    credit: 'Kenney Food Kit (models.codelove.in)',
  },
  {
    file: 'rice.glb',
    url: 'https://models.codelove.in/library/food-kit/rice-ball.glb',
    license: 'CC0 1.0',
    credit: 'Kenney Food Kit (models.codelove.in)',
  },
]

async function exists(p) {
  try {
    await access(p, constants.F_OK)
    return true
  } catch {
    return false
  }
}

async function download(url, dest) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length < 12 || buf.toString('utf8', 0, 4) !== 'glTF') {
    throw new Error(`Not a valid GLB: ${url}`)
  }
  await writeFile(dest, buf)
  return buf.length
}

await mkdir(outDir, { recursive: true })

const attribution = [
  '# 3D model attribution — DineAR Bistro',
  '',
  'Models are fetched at build time into `public/models/`.',
  '',
]

for (const m of MODELS) {
  const dest = join(outDir, m.file)
  try {
    if (await exists(dest)) {
      console.log(`skip (exists) ${m.file}`)
    } else {
      const n = await download(m.url, dest)
      console.log(`ok ${m.file} (${n} bytes)`)
    }
    attribution.push(`- **${m.file}** — ${m.license} — ${m.credit}`)
  } catch (e) {
    console.error(`FAIL ${m.file}:`, e.message)
    // Fallback CDN path still works via modelSrc absolute URL in menu if local missing
  }
}

attribution.push(
  '',
  'CC BY 4.0 models: credit vinish.dev in project documentation.',
  'CC0 models: public domain (Kenney / models.codelove.in).'
)
await writeFile(join(outDir, 'ATTRIBUTION.md'), attribution.join('\n') + '\n')
console.log('Done.')
