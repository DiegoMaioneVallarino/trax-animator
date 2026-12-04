import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const source = new URL('../dist/', import.meta.url)
const bundles = new Map()
const localImport = /((?:from|import)\s*['"])\.\/([a-z-]+\.mjs)(['"])/g

const inlineAsset = (type, content) => 'data:' + type + ';base64,' + Buffer.from(content).toString('base64')

async function inlineModule(filename) {
  if (bundles.has(filename)) return bundles.get(filename)

  const original = await readFile(new URL(filename, source), 'utf8')
  for (const [, , dependency] of original.matchAll(localImport)) {
    await inlineModule(dependency)
  }
  const bundled = original.replace(localImport, (_, prefix, dependency, suffix) => (
    prefix + bundles.get(dependency) + suffix
  ))
  const url = inlineAsset('text/javascript', bundled)
  bundles.set(filename, url)
  return url
}

const [html, css, icon, app] = await Promise.all([
  readFile(new URL('index.html', source), 'utf8'),
  readFile(new URL('styles.css', source), 'utf8'),
  readFile(new URL('icon.svg', source)),
  inlineModule('app.mjs'),
])

const standalone = html
  .replaceAll('/icon.svg', inlineAsset('image/svg+xml', icon))
  .replace('<link rel="stylesheet" href="/styles.css">', '<style>\n' + css + '\n</style>')
  .replace('<script type="module" src="/app.mjs"></script>', "<script type=\"module\">import '" + app + "';</script>")

const output = resolve(process.argv[2] ?? 'out/fauna-studio.html')
await mkdir(dirname(output), { recursive: true })
await writeFile(output, standalone)
process.stdout.write(output + '\n')
