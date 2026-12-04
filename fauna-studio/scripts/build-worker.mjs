import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { animationOptions, backgroundOptions } from '../dist/engine.mjs'
import { actionOptions } from '../dist/actions.mjs'
import { assetKind, catalog } from '../dist/catalog.mjs'
import { maxParticleLayers, particleOptions } from '../dist/particles.mjs'
import { transitionOptions } from '../dist/transitions.mjs'
import { filterOptions } from '../dist/visual-filters.mjs'
import { weatherOptions } from '../dist/weather.mjs'
import { sourceDownloadPath } from '../worker/index.mjs'

const dist = new URL('../dist/', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('../.openai/hosting.json', import.meta.url), 'utf8'))
if (manifest.static || !manifest.project_id) throw new Error('Hosting requires a registered Worker project manifest.')

const textExtensions = new Set(['.css', '.html', '.js', '.json', '.mjs', '.svg', '.txt'])
const browserAssets = {}

async function collectAssets(directory, prefix = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || (!prefix && entry.name === 'server')) continue
    const path = `${prefix}/${entry.name}`
    const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory)
    if (entry.isDirectory()) {
      await collectAssets(url, path)
    } else if (entry.isFile()) {
      const content = await readFile(url)
      browserAssets[path] = textExtensions.has(extname(entry.name))
        ? { text: content.toString('utf8') }
        : { base64: content.toString('base64') }
    }
  }
}

await collectAssets(dist)
if (!browserAssets['/index.html']) throw new Error('Expected dist/index.html.')

const sourceArchiveFlag = process.argv.indexOf('--source-archive')
if (sourceArchiveFlag !== -1) {
  const filename = process.argv[sourceArchiveFlag + 1]
  if (!filename) throw new Error('Provide a ZIP path after --source-archive.')
  const archive = await readFile(filename)
  browserAssets[sourceDownloadPath] = { base64: archive.toString('base64') }
}

const workerSource = await readFile(new URL('../worker/index.mjs', import.meta.url), 'utf8')
const figureMetadata = catalog.map(asset => ({
  id: asset.id, name: asset.name, kind: assetKind(asset), aliases: asset.aliases,
}))
const optionMetadata = options => options.map(({ id, name }) => ({ id, name }))
const sceneMetadata = {
  actionOptions,
  animationOptions,
  backgroundOptions: backgroundOptions.map(({ id, name, description, placement }) => ({ id, name, description, placement })),
  filterOptions: optionMetadata(filterOptions),
  maxParticleLayers,
  particleOptions: optionMetadata(particleOptions),
  transitionOptions: optionMetadata(transitionOptions),
  weatherOptions: optionMetadata(weatherOptions),
}
const deploymentWorker = `${workerSource}
const packagedAssets = ${JSON.stringify(browserAssets)}
const assets = Object.fromEntries(Object.entries(packagedAssets).map(([path, content]) => [
  path,
  content.text ?? Uint8Array.from(atob(content.base64), (character) => character.charCodeAt(0)),
]))
const catalog = ${JSON.stringify(figureMetadata)}
const sceneOptions = ${JSON.stringify(sceneMetadata)}
export default createWorker({ assets, catalog, sceneOptions })
`

await Promise.all(['server/', '.openai/'].map((path) => mkdir(new URL(path, dist), { recursive: true })))
await Promise.all([
  writeFile(new URL('server/index.js', dist), deploymentWorker),
  writeFile(new URL('.openai/hosting.json', dist), `${JSON.stringify(manifest, null, 2)}\n`),
])
