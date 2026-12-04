import { narrate } from './voice.mjs'
import { bodyOf,json } from './cinema-api.mjs'
import { projectService } from './projects.mjs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'
import { animationOptions, backgroundOptions } from '../dist/engine.mjs'
import { actionOptions } from '../dist/actions.mjs'
import { assetKind, catalog } from '../dist/catalog.mjs'
import { maxParticleLayers, particleOptions } from '../dist/particles.mjs'
import { transitionOptions } from '../dist/transitions.mjs'
import { filterOptions } from '../dist/visual-filters.mjs'
import { weatherOptions } from '../dist/weather.mjs'
import { createWorker } from '../worker/index.mjs'

const directory = fileURLToPath(new URL('../dist', import.meta.url))
const figureMetadata = catalog.map(asset => ({
  id: asset.id, name: asset.name, kind: assetKind(asset), aliases: asset.aliases,
}))
const sceneOptions = {
  actionOptions,
  animationOptions, backgroundOptions, filterOptions, maxParticleLayers, particleOptions, transitionOptions, weatherOptions,
}
const portIndex = process.argv.indexOf('--port')
const port = Number(portIndex >= 0 ? process.argv[portIndex + 1] : process.env.PORT ?? 3000)

const projects = projectService(process.env.FAUNA_DATA_DIR ?? resolve(directory,'../.fauna-data'),catalog)

createServer(async (incoming, outgoing) => {
  try {
    const url = new URL(incoming.url, `http://${incoming.headers.host}`)
    const method = incoming.method
    const body = method === 'GET' || method === 'HEAD' ? undefined : Readable.toWeb(incoming)
    const request = new Request(url, { method, headers: incoming.headers, body, duplex: 'half' })
    const assets = {}
    const path = url.pathname === '/' ? '/index.html' : url.pathname
    const filename = resolve(directory, `.${decodeURIComponent(path)}`)
    const relativeParts = filename.slice(directory.length + 1).split(sep)
    if (filename.startsWith(`${directory}${sep}`) && !relativeParts.some((part) => part.startsWith('.')) && relativeParts[0] !== 'server' && relativeParts[0] !== 'api') {
      try {
        assets[path] = await readFile(filename)
      } catch (error) {
        if (!['ENOENT', 'EISDIR'].includes(error.code)) throw error
      }
    }
    const worker = createWorker({ assets, catalog: figureMetadata, sceneOptions })
    const external = path.startsWith('/api/v1/projects')
    const editorEnv = process.env.FAUNA_API_TOKEN ? { ...process.env, OPENAI_API_KEY:'' } : process.env
    async function voice(){
      try{
        const params=await bodyOf(request,16000);
        return json(await narrate(params.text,params.apiKey||editorEnv.OPENAI_API_KEY));
      }catch(e){return json({error:e.message},422);}
    }
    const response = path==='/api/voice' && method==='POST' ? await voice() : external
      ? await projects(request, process.env, internal => worker.fetch(internal, process.env))
      : await worker.fetch(request, editorEnv)
    outgoing.writeHead(response.status, Object.fromEntries(response.headers))
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing)
    else outgoing.end()
  } catch (error) {
    outgoing.writeHead(error instanceof URIError ? 400 : 500)
    outgoing.end('No se pudo atender la solicitud.')
  }
}).listen(port, '0.0.0.0', () => {
  process.stdout.write(`Fauna Studio, puerto ${port}\n`)
})
