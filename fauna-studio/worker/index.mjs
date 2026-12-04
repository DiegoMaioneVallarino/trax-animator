const kindLabels = {
  animal: 'animal',
  flower: 'flor',
  alien: 'extraterrestre',
  person: 'persona',
  tree: 'árbol',
  rock: 'roca',
  prop: 'objeto',
  tool: 'herramienta',
  vehicle: 'vehículo',
  instrument: 'instrumento',
}
const defaultModel = 'gpt-4.1-mini'
const maxRequestBytes = 40_000
export const sourceDownloadPath = '/descargas/fauna-studio-src.zip'

const mimeTypes = {
  avif: 'image/avif',
  css: 'text/css; charset=utf-8',
  gif: 'image/gif',
  html: 'text/html; charset=utf-8',
  ico: 'image/x-icon',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  png: 'image/png',
  svg: 'image/svg+xml; charset=utf-8',
  webp: 'image/webp',
  woff2: 'font/woff2',
  zip: 'application/zip',
}

function schemaObject(properties) {
  return { type: 'object', properties, required: Object.keys(properties), additionalProperties: false }
}

function actionSchema(catalog, options) {
  const variant = (types, asset) => schemaObject({ type: { type: 'string', enum: types }, asset })
  const assetKinds = ['tool', 'vehicle', 'instrument']
  const needsAsset = ({ kind }) => assetKinds.includes(kind)
  const variants = [variant(options.filter(option => !needsAsset(option)).map(({ id }) => id), { type: 'null' })]
  for (const kind of assetKinds) {
    const ids = catalog.filter(figure => figure.kind === kind).map(({ id }) => id)
    const types = options.filter(option => option.kind === kind).map(({ id }) => id)
    if (ids.length && types.length) variants.push(variant(types, { type: 'string', enum: ids }))
  }
  return { anyOf: variants }
}

function projectSchema(catalog, { actionOptions, animationOptions, backgroundOptions, filterOptions, transitionOptions, weatherOptions, particleOptions, maxParticleLayers }) {
  const cue = (types, fields = {}) => schemaObject({
    type: { type:'string', enum:types }, start:{type:'number',minimum:0}, length:{type:'number',minimum:0.001}, ...fields,
  })
  const figure = schemaObject({
    actorId:{type:'string'},
    actions:{type:'array',maxItems:64,items:{anyOf:[
      cue(['wait','turn','hide','show']),cue(['approach','behind'],{target:{type:'string'}}),
      cue(['move'],{x:{type:'number',minimum:0,maximum:960},y:{type:'number',minimum:0,maximum:540}}),
    ]}},
    id: { type: 'string', enum: catalog.map(({ id }) => id) },
    x: { type: 'number', minimum: 0, maximum: 960 },
    y: { type: 'number', minimum: 0, maximum: 540 },
    scale: { type: 'number', minimum: 0.15, maximum: 3 },
    animation: { type: 'string', enum: animationOptions.map(({ id }) => id) },
    flip: { type: 'boolean' },
    action: actionSchema(catalog, actionOptions),
  })
  const particle = schemaObject({
    type: { type: 'string', enum: particleOptions.map(({ id }) => id) },
    density: { type: 'integer', minimum: 1, maximum: 100 },
  })
  const conditions = { type: 'string', enum: weatherOptions.map(({ id }) => id) }
  const weather = schemaObject({
    start: conditions,
    end: conditions,
    intensity: { type: 'integer', minimum: 1, maximum: 100 },
    transition: { type: 'integer', minimum: 0, maximum: 100 },
  })
  const filter = schemaObject({
    type: { type: 'string', enum: filterOptions.map(({ id }) => id) },
    strength: { type: 'integer', minimum: 0, maximum: 100 },
  })
  const transition = schemaObject({
    type: { type: 'string', enum: transitionOptions.map(({ id }) => id) },
    duration: { type: 'number', minimum: 0.25, maximum: 3 },
  })
  const scene = schemaObject({
    camera:schemaObject({mode:{type:'string',enum:['fixed','push','follow']},zoom:{type:'number',minimum:1,maximum:4},target:{type:['string','null']}}),
    sounds:{type:'array',maxItems:64,items:schemaObject({type:{type:'string',enum:['thunder','bell','water']},at:{type:'number',minimum:0}})},
    sceneId:{type:'string'}, narration:{type:'string'}, castingNote:{type:'string'},
    name: { type: 'string' },
    duration: { type: 'number', minimum: 0.5, maximum: 60 },
    background: { type: 'string', enum: backgroundOptions.map(({ id }) => id) },
    lighting: { type: 'integer', minimum: 0, maximum: 100 },
    weather,
    filter,
    transition,
    animals: { type: 'array', items: figure, maxItems: 48 },
    particles: { type: 'array', items: particle, maxItems: maxParticleLayers },
  })
  return schemaObject({
    title: { type: 'string' },
    scenes: { type: 'array', items: scene, minItems: 1, maxItems: 48 },
  })
}

function instructionsFor(catalog, { actionOptions, animationOptions, backgroundOptions, filterOptions, transitionOptions, weatherOptions, particleOptions, maxParticleLayers }) {
  const figures = catalog.map(({ id, name, kind, aliases }) => ({
    id,
    name,
    kind: Object.hasOwn(kindLabels, kind) ? kindLabels[kind] : 'animal',
    ...(aliases?.length ? { aliases } : {}),
  }))
  const optionsText = options => options.map(({ id, name }) => `${id} (${name})`).join(', ')
  return `Eres guionista de Fauna Studio, un editor de animaciones vectoriales 2D de animales, personajes, plantas, paisajes, herramientas, vehículos e instrumentos. Convierte el guion del usuario en un proyecto completo y coherente para el reproductor. Escribe sus títulos en el mismo idioma del usuario. Respeta la cantidad de escenas que pide y, si no indica cantidad, usa entre 2 y 4 escenas. La duración está en segundos.

Dirige la cámara con fixed (zoom 1 para plano general), push o follow. Si eliges follow, target es el actorId seguido, en los demás modos usa null. Coloca solo los efectos sonoros pertinentes (thunder, bell, water) en segundos locales dentro de la duración. También puedes usar sounds vacío. Devuelve un sceneId único y el fragmento de narración de cada toma en narration. Usa castingNote para indicar toda sustitución de un recurso solicitado o una cadena vacía. Cada aparición tiene actorId: conserva el mismo actorId para el mismo individuo y el mismo recurso en todas las tomas. Usa identificadores ASCII que comiencen con letra. actions es una pista ordenada de eventos sin solapamientos en segundos locales (start y length positivos, start admite cero). Su final debe caber en la duración. Usa move hasta x,y; approach hasta la posición inicial de target; behind para pasar detrás de target; wait, turn, hide o show. target es otro actorId de la misma toma. Con pista, el desplazamiento sigue exclusivamente los eventos. Con actions vacío se usa animation. Interpreta las acciones en la secuencia de la narración.

El lienzo mide 960 por 540 píxeles. x e y representan el centro inferior de cada figura y el origen queda arriba a la izquierda. El tamaño base es 200 por 160 píxeles. scale=1 es tamaño base. Distribuye las figuras para que sus siluetas se distingan. flip=true refleja horizontalmente una figura. El campo animals contiene todos los elementos vectoriales de la escena, incluidos personajes, plantas, rocas y objetos. Coloca primero los elementos del fondo y después los protagonistas y el primer plano.

Elige el fondo según el guion. Estos son todos los fondos disponibles:
${backgroundOptions.map(({ id, name, description, placement }) => `- ${id} (${name}): ${description} Posición de referencia: y=${placement.y}; movimiento sugerido: ${placement.animation}.`).join('\n')}

Para algunos entornos aplica además lo siguiente:
- ocean (Bajo el agua) para arrecifes y aguas iluminadas. Usa swim para nadar y float para deriva suave. Coloca las figuras entre y=245 e y=390.
- abyss (Abismo marino) para aguas profundas y bioluminiscencia. Usa swim o float con las figuras entre y=245 e y=390.
- cosmos (Cosmos) para el espacio, con float para ingravidez u orbit para trayectorias elípticas. Coloca las figuras entre y=220 e y=360. Cuando el guion sea educativo, trata a los animales en el espacio como figuras de una visualización.
- arctic (Polar) para hielo y auroras y volcanic (Volcánico) para paisajes de lava. Sitúa a los animales terrestres entre y=400 e y=475 y a los voladores entre y=220 e y=350.
- savanna (Sabana), forest (Bosque), desert (Desierto) y night (Noche) para escenas terrestres. Usa y entre 410 y 485 para figuras en el suelo.

Deja un margen horizontal para el movimiento. Para una figura que nade, vuele u orbite, prefiere x entre 240 y 720 y scale entre 0.7 y 1.45. Los movimientos válidos son ${optionsText(animationOptions)}.

Coloca árboles, rocas, flores terrestres y objetos fijos junto al suelo con idle, generalmente entre y=425 e y=495. El nenúfar puede aparecer sobre el agua con idle o float. Si el guion pide polinización, sitúa los insectos voladores a la altura de las flores sin taparlas. Usa walk para personajes que se desplacen por tierra, float para personajes en ingravidez y fly u orbit para naves en vuelo.

Incluye action con type y asset en cada elemento. Usa {"type":"none","asset":null} cuando no haga falta una acción. Flap anima las alas de las aves y lleva asset:null. Para hold, swing, dig y water, asset es el id de una herramienta apropiada del catálogo. Para music, asset es el id de un instrumento del catálogo y el personaje hace el gesto de tocarlo. Para ride, asset es el id de un vehículo. Con ride, usa roll para desplazamientos en tierra y elige fly o swim si el guion pide un trayecto aéreo o submarino. Las herramientas, los vehículos y los instrumentos asignados a action se dibujan con el personaje. Inclúyelos por separado solo si deben verse como elementos independientes. Tipos de acción: ${optionsText(actionOptions)}.

Incluye lighting en cada escena. Es un entero de 0 a 100 que ajusta la influencia de la luz del bioma en las figuras. Usa 72 salvo que el guion pida otro grado de iluminación cromática. Usa 0 si pide conservar los colores originales.

Incluye filter con type y strength para el tratamiento visual de la escena completa. strength es un entero de 0 a 100. Usa {"type":"none","strength":0} cuando el guion no pida un tratamiento visual específico. Si hace falta un filtro, elige una intensidad que conserve la legibilidad de las figuras. Tipos de filtro: ${optionsText(filterOptions)}.

Incluye weather con start, end, intensity y transition. Usa start y end con el mismo modo para mantener el clima constante y ambos en clear si el guion no necesita efectos climáticos. Combina modos distintos si el clima debe cambiar dentro de la escena. transition es el punto medio de ese cambio, como un porcentaje entero entre 0 y 100 de la duración. Usa 50 por defecto. intensity es un entero entre 1 y 100. Modos de clima: ${optionsText(weatherOptions)}.

Incluye transition con type y duration para indicar cómo esta escena da paso a la siguiente. El efecto ocupa el tramo final de esta escena y conserva la duración del proyecto. duration se expresa en segundos, entre 0.25 y 3. Usa {"type":"cut","duration":0.8} para un cambio directo o en la última escena. Usa una duración corta cuando la escena sea breve. Tipos de transición: ${optionsText(transitionOptions)}.

Incluye particles en cada escena. Si no hay un efecto pertinente, devuelve []. Añade hasta ${maxParticleLayers} efectos distintos cuando representen algo del guion o ayuden a describir el entorno. Cada efecto tiene type y density, un entero entre 1 y 100. Usa densidades moderadas para mantener las figuras visibles. Cuando weather ya produce lluvia o nieve, evita un efecto de partículas del mismo tipo. Los tipos válidos son ${optionsText(particleOptions)}.

Representa las figuras del guion con recursos del catálogo. Los nombres y alias identifican sus figuras. Escribe siempre el id del catálogo en la salida. Si falta una figura, usa el recurso más cercano y conserva claramente la intención del guion en el nombre de la escena.

Catálogo disponible: ${JSON.stringify(figures)}.`
}

function jsonResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}

async function readRequest(request) {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('Falta el cuerpo de la solicitud.')

  const decoder = new TextDecoder()
  let bytes = 0
  let body = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.byteLength
    if (bytes > maxRequestBytes) {
      await reader.cancel()
      throw new RangeError('El guion supera el tamaño permitido.')
    }
    body += decoder.decode(value, { stream: true })
  }
  const data = JSON.parse(body + decoder.decode())
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Se esperaba un objeto JSON.')
  }
  return data
}

function outputProject(result) {
  if (result.status === 'incomplete') {
    return jsonResponse({ error: 'El proyecto quedó incompleto. Prueba con un guion más breve.' }, 422)
  }

  const output = result.output?.flatMap((item) => item.content ?? []) ?? []
  const serialized = output.filter((item) => item.type === 'output_text').map((item) => item.text).join('')
  if (!serialized) {
    return jsonResponse({ error: 'OpenAI no devolvió un proyecto. Ajusta el guion e inténtalo de nuevo.' }, 422)
  }
  try {
    return jsonResponse({ project: JSON.parse(serialized) })
  } catch {
    return jsonResponse({ error: 'OpenAI devolvió un proyecto JSON que no se pudo leer.' }, 502)
  }
}

function extendedCatalog(catalog, additions) {
  if (additions === undefined) return catalog
  if (!Array.isArray(additions) || additions.length > 24) {
    throw new Error('El catálogo admite hasta 24 elementos SVG personalizados.')
  }
  const unique = new Map(catalog.map(animal => [animal.id, animal]))
  for (const addition of additions) {
    const { id, name, kind } = addition ?? {}
    if (typeof id !== 'string' || !/^custom-[a-z0-9-]{1,55}$/.test(id) ||
      typeof name !== 'string' || !name.trim() || name.length > 60 || /[\u0000-\u001f\u007f]/.test(name) || unique.has(id)) {
      throw new Error('El guion contiene un elemento personalizado con un nombre o identificador inválido.')
    }
    const supportedKind = typeof kind === 'string' && Object.hasOwn(kindLabels, kind)
    unique.set(id, { id, name, kind: supportedKind ? kind : 'animal' })
  }
  return [...unique.values()]
}

const providerErrors = new Map([
  [400, ['El modelo no aceptó el formato de animación. Prueba con gpt-4.1-mini.', 400]],
  [401, ['OpenAI rechazó la clave API. Verifica que sea válida y esté activa.', 401]],
  [403, ['La clave API no tiene permiso para acceder al modelo solicitado.', 403]],
  [404, ['El modelo solicitado no está disponible para esta cuenta de OpenAI.', 400]],
  [429, ['OpenAI alcanzó un límite de uso. Revisa la facturación o inténtalo de nuevo en unos segundos.', 429]],
])

async function generate(request, env, catalog, sceneOptions) {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
    return jsonResponse({ error: 'Envía el guion como JSON.' }, 415)
  }

  let data
  try {
    data = await readRequest(request)
  } catch (error) {
    return error instanceof RangeError
      ? jsonResponse({ error: error.message }, 413)
      : jsonResponse({ error: 'El cuerpo de la solicitud no contiene un objeto JSON válido.' }, 400)
  }

  const script = typeof data.script === 'string' ? data.script.trim() : ''
  if (!script || script.length > 12_000) {
    return jsonResponse({ error: 'Escribe un guion de entre 1 y 12.000 caracteres.' }, 400)
  }
  const key = env.OPENAI_API_KEY?.trim() || (typeof data.apiKey === 'string' ? data.apiKey.trim() : '')
  if (!key) return jsonResponse({ error: 'Introduce una clave API de OpenAI para generar la animación.' }, 401)
  if (!/^sk-[A-Za-z0-9_-]{8,504}$/.test(key)) {
    return jsonResponse({ error: 'Introduce una clave API de OpenAI válida.' }, 400)
  }
  const model = typeof data.model === 'string' ? data.model.trim() || defaultModel : defaultModel
  if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(model)) {
    return jsonResponse({ error: 'El identificador del modelo de OpenAI es inválido.' }, 400)
  }
  let availableFigures
  try {
    availableFigures = extendedCatalog(catalog, data.customAnimals)
  } catch (error) {
    return jsonResponse({ error: error.message }, 400)
  }

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(50_000),
      body: JSON.stringify({
        model,
        store: false,
        instructions: instructionsFor(availableFigures, sceneOptions),
        input: script,
        max_output_tokens: 12_000,
        text: { format: { type: 'json_schema', name: 'fauna_animation', strict: true, schema: projectSchema(availableFigures, sceneOptions) } },
      }),
    })
    if (!response.ok) {
      const [error, status] = providerErrors.get(response.status) ?? ['OpenAI no pudo completar la solicitud. Inténtalo de nuevo.', 502]
      return jsonResponse({ error }, status)
    }
    return outputProject(await response.json())
  } catch (error) {
    if (error.name === 'TimeoutError') {
      return jsonResponse({ error: 'OpenAI tardó demasiado en responder. Prueba con un guion más breve.' }, 504)
    }
    return jsonResponse({ error: 'El servidor no pudo comunicarse con OpenAI.' }, 502)
  }
}

function assetResponse(path, method, assets) {
  const filename = path === '/' ? '/index.html' : path
  if (!Object.hasOwn(assets, filename)) return new Response('Archivo no encontrado', { status: 404 })
  const headers = {
    'Content-Type': mimeTypes[filename.split('.').pop()] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  }
  if (filename.endsWith('.html')) {
    headers['Content-Security-Policy'] = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'self'"
    headers['Referrer-Policy'] = 'same-origin'
  }
  if (filename === sourceDownloadPath) {
    headers['Content-Disposition'] = 'attachment; filename="fauna-studio-src.zip"'
    headers['Cache-Control'] = 'private, no-store'
  }
  return new Response(method === 'HEAD' ? null : assets[filename], { headers })
}

export function createWorker({ assets, catalog, sceneOptions }) {
  return {
    async fetch(request, env = {}) {
      const { pathname } = new URL(request.url)
      const method = request.method
      if (pathname === '/api/generate' && method === 'POST') return generate(request, env, catalog, sceneOptions)
      if (pathname === '/api/status' && method === 'GET') {
        return jsonResponse({ configured: Boolean(env.OPENAI_API_KEY?.trim()), defaultModel })
      }
      if (pathname.startsWith('/api/')) return jsonResponse({ error: 'Ruta o método no disponible.' }, 404)
      if (method !== 'GET' && method !== 'HEAD') {
        return new Response('Método no disponible', { status: 405, headers: { Allow: 'GET, HEAD' } })
      }
      return assetResponse(pathname, method, assets)
    },
  }
}
