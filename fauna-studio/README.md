# Fauna Studio

Editor en español para componer animaciones con ilustración vectorial original. El catálogo incluye 254 recursos, entre ellos 102 animales y 35 personas, además de flores, extraterrestres, árboles, rocas, objetos, herramientas, vehículos e instrumentos. El editor tiene 28 fondos, 17 demostraciones, 21 opciones de filtro, 30 efectos de partículas, 12 estados de clima, 14 movimientos y 10 transiciones. El navegador guarda el proyecto localmente.

Explora **Personajes** para ver personas y extraterrestres, y **Mundo** para ver árboles, rocas, objetos, herramientas, vehículos e instrumentos. En **Animales**, los filtros **Aves** e **Insectos** permiten explorar especies voladoras. Haz clic en una figura para incorporarla a la escena. Usa **Añadir por nombre** o la tecla **N** para buscar en todo el catálogo por nombre o alias en español.

Puedes ampliar el catálogo con hasta 24 ilustraciones SVG propias. Los archivos deben contener geometría SVG básica y ocupar hasta 80 KB. Al descargar el guion, las figuras importadas se incluyen en `customAnimals` para poder abrir el proyecto en otro navegador.

## Ejecutar

Requiere Node.js 22.13 o posterior. Sin dependencias que instalar.

```sh
npm run dev
```

El servidor imprime la dirección del editor. Para habilitar la generación puedes iniciar el proceso con la variable de entorno `OPENAI_API_KEY` o introducir una clave de OpenAI en **Generar con IA**. El servidor envía el guion a la API de Responses con salidas JSON estructuradas. La clave introducida en el formulario se utiliza para esa solicitud y se borra del campo. El modelo predeterminado es `gpt-4.1-mini`.

## Entornos

Abre **Entornos** y elige **Fondos** para cambiar el entorno de la escena activa. El buscador filtra por nombre, identificador y descripción tanto los fondos como las demostraciones. En **Demostraciones** puedes cargar secuencias de varias escenas con animales y movimientos preparados para cada entorno nuevo. Prueba **Luces de ciudad** para ver la lluvia de neón, **Viaje de la costa al arrecife** para explorar el bosque de kelp o **Del taller a la Luna** para combinar vehículos, herramientas y transiciones. Los efectos de ambiente se calculan a partir de la posición en la línea de tiempo. Así, el fotograma que ves al mover el cabezal corresponde al que se exporta en SVG o WebM.

| Entorno | Valor de `background` | Ambiente |
| --- | --- | --- |
| Bajo el agua | `ocean` | Arrecife, luz submarina y burbujas |
| Abismo marino | `abyss` | Profundidades y bioluminiscencia |
| Cosmos | `cosmos` | Planetas, nebulosa y estrellas |
| Polar | `arctic` | Montañas heladas, nieve y auroras |
| Volcánico | `volcanic` | Montañas de lava y partículas de ceniza |
| Sabana | `savanna` | Llanura con acacias |
| Bosque | `forest` | Montañas y coníferas |
| Desierto | `desert` | Dunas y cactus |
| Noche | `night` | Llanura bajo la luna |
| Selva tropical | `rainforest` | Dosel denso, lianas y humedad entre los árboles. |
| Pantano | `swamp` | Agua quieta, juncos e islas de barro. |
| Costa tropical | `beach` | Palmeras, arena clara y espuma sobre la orilla. |
| Valle alpino | `alpine` | Picos nevados, pradera y un lago de montaña. |
| Bosque otoñal | `autumn` | Robles cobrizos y un sendero cubierto de hojas. |
| Jardín de cerezos | `cherry-garden` | Cerezos en flor, un estanque y un puente rojo. |
| Pradera florida | `prairie` | Hierba abierta con flores bajas y colinas suaves. |
| Cañón rojo | `canyon` | Estratos rojizos y un río entre paredes de roca. |
| Acantilados costeros | `coastal-cliffs` | Paredes de piedra, mar abierto y un faro. |
| Granja | `farm` | Granero, cercas y surcos de cultivo. |
| Pueblo de piedra | `village` | Casas de tejado, chimeneas y una plaza de adoquines. |
| Ciudad | `city` | Avenida frente a un horizonte de edificios. |
| Ciudad neón | `neon-city` | Rascacielos nocturnos y reflejos de colores en la avenida. |
| Gruta de cuarzo | `cave` | Cuarzos iluminados entre estalactitas y roca púrpura. |
| Bosque de hongos | `mushroom-grove` | Un sotobosque fantástico con sombreros gigantes. |
| Superficie lunar | `lunar` | Cráteres, relieve gris y un planeta en el horizonte. |
| Bosque de kelp | `kelp-forest` | Columnas de algas altas y haces de luz submarina. |
| Taller | `workshop` | Ventanal, banco de trabajo y panel para herramientas. |
| Puerto | `harbor` | Muelles, almacenes y agua alrededor de un embarcadero. |

Los guiones anteriores que usan `ocean` se abren con el entorno actualizado **Bajo el agua**.

**Luz del bioma** ajusta cuánto influye la paleta del entorno en los elementos vectoriales de la escena. El valor inicial es 72. Usa 0 para conservar sus colores originales o eleva el valor para intensificar la adaptación al entorno. La intensidad se guarda en el guion y se aplica en la reproducción y las exportaciones de escena.

## Filtros y transiciones

Usa **Filtro** para cambiar el aspecto de la escena completa y ajustar la intensidad de 0 a 100. Los tipos son `none`, `warm`, `cool`, `sepia`, `mono`, `contrast`, `pastel`, `film`, `neon`, `golden-hour`, `moonlight`, `teal-orange`, `rose`, `forest-green`, `arctic-blue`, `ink`, `high-key`, `low-key`, `infrared`, `comic`, `copper`.

**Transición de salida** controla el paso desde la escena actual hasta la siguiente. Los tipos son `cut`, `dissolve`, `wipe`, `fade`, `iris`, `wipe-up`, `split`, `diagonal`, `flash`, `slide`. El efecto ocupa el tramo final de la escena y conserva la duración total del proyecto. La última escena termina en su propio fotograma.

## Clima y acciones

En el inspector de escena, abre **Clima** para elegir un estado inicial y uno final. Usa el mismo modo en ambos para que las condiciones se mantengan. Si son distintos, **Transición** sitúa el punto medio del cambio como porcentaje de la duración de la escena. Por ejemplo, al 50 % de una escena de ocho segundos la transición se centra en el segundo cuatro. La intensidad se aplica a ambos estados.

| Clima | Valores de `start` y `end` |
| --- | --- |
| Despejado | `clear` |
| Lluvia | `rain` |
| Tormenta | `storm` |
| Niebla | `fog` |
| Viento | `wind` |
| Nevada | `snow` |
| Calor | `heat` |
| Tormenta de arena | `sandstorm` |
| Llovizna | `drizzle` |
| Granizada | `hail` |
| Caída de ceniza | `ashfall` |
| Neblina marina | `sea-mist` |

Selecciona una figura y usa **Acción**. Puedes sostener una herramienta, hacer un gesto de golpe, cavar, regar, conducir un vehículo, tocar un instrumento o animar el aleteo de un ave. Elige el recurso asociado en el selector de la acción. Para desplazar un vehículo por tierra, usa **Rodar** en el selector de movimiento. El movimiento de la figura y su acción se reproducen al mismo tiempo.

## Partículas

En el inspector de la escena, abre **Partículas** para combinar hasta ocho efectos y ajustar la densidad de cada uno. Los efectos se reproducen cuando mueves el cabezal y se incluyen en los fotogramas SVG y los vídeos WebM. El interruptor **Atmósfera animada** controla la animación integrada del entorno. Las partículas de la escena tienen sus propios controles.

| Efecto | Valor de `type` |
| --- | --- |
| Pétalos | `petals` |
| Polen | `pollen` |
| Burbujas | `bubbles` |
| Luciérnagas | `fireflies` |
| Polvo estelar | `stardust` |
| Nieve | `snow` |
| Brasas | `embers` |
| Gotas de lluvia | `rain` |
| Hojas | `leaves` |
| Polvo | `dust` |
| Salpicaduras | `splash` |
| Humo | `smoke` |
| Confeti | `confetti` |
| Destellos | `sparkles` |
| Bruma rasante | `mist` |
| Rocío marino | `sea-spray` |
| Nubes ligeras | `cloud-whisps` |
| Hojas de arce | `maple-leaves` |
| Semillas al viento | `seed-fluff` |
| Humo de chimeneas | `chimney-smoke` |
| Lluvia de neón | `neon-rain` |
| Motas de cristal | `crystal-motes` |
| Esporas | `spores` |
| Meteoros | `meteors` |
| Plancton | `plankton` |
| Motas a contraluz | `dust-shafts` |
| Notas musicales | `music-notes` |
| Corazones | `hearts` |
| Granizo | `hail` |
| Plumas | `falling-feathers` |

## Guion

Abre **Guion JSON** y pega o importa un archivo con esta estructura.

```json
{
  "title": "Mariposas en el claro",
  "scenes": [
    {
      "name": "Un vuelo entre el polen",
      "duration": 4,
      "background": "forest",
      "lighting": 72,
      "filter": { "type": "pastel", "strength": 30 },
      "transition": { "type": "cut", "duration": 0.8 },
      "weather": { "start": "clear", "end": "wind", "intensity": 35, "transition": 65 },
      "animals": [
        { "id": "flower-daisy", "x": 448, "y": 476, "scale": 1.35, "animation": "idle", "flip": false },
        { "id": "butterfly", "x": 480, "y": 340, "scale": 1.05, "animation": "fly", "flip": false }
      ],
      "particles": [
        { "type": "pollen", "density": 35 }
      ]
    }
  ]
}
```

- `duration` está en segundos y admite valores de 0.5 a 60.
- `x` e `y` sitúan el centro inferior de la figura en un lienzo de 960 × 540. `scale` va de 0.15 a 3.
- `background` es el identificador del entorno que ocupa el lienzo.
- `lighting` es opcional en el editor y acepta un entero de 0 a 100. Cuando se omite, la escena usa 72.
- `filter` es opcional y utiliza un `type` de la lista de filtros y un entero `strength` de 0 a 100.
- `transition` es opcional. `type` elige el efecto de salida y `duration` indica su duración solicitada en segundos, de 0.25 a 3.
- `weather` es opcional. `start` y `end` usan los valores de la tabla de clima. `intensity` acepta enteros de 1 a 100 y `transition` acepta enteros de 0 a 100.
- `atmosphere` es opcional y controla los efectos del entorno animado. Usa `false` para desactivarlos. En los guiones anteriores y las escenas generadas con IA se activan por defecto.
- `animals` contiene todos los elementos vectoriales de la escena, incluidos personajes, plantas, rocas, herramientas, vehículos e instrumentos. Consulta el catálogo integrado en `dist/catalog.mjs`. El editor también acepta los nombres y alias en español.
- `animation` elige el movimiento de la figura. Acepta `idle` (reposo), `walk` (caminar), `bounce` (saltar), `fly` (volar), `swim` (nadar), `float` (flotar), `orbit` (orbitar), `roll` (rodar), `run` (correr), `sway` (balancearse), `flutter` (revolotear), `drift` (ir a la deriva), `dance` (bailar), `spin` (girar).
- `action` es opcional en cada figura y se guarda como `{ "type": "...", "asset": "..." }`. Usa `none` o `flap` con `asset: null`. Con `hold`, `swing`, `dig` y `water`, indica el identificador de una herramienta. Con `ride`, indica el de un vehículo. Con `music`, indica el de un instrumento.
- `particles` es opcional en el editor. Cada efecto usa un `type` de la tabla y una `density` entera de 1 a 100. La generación con IA devuelve una lista vacía si la escena no necesita partículas.
- Cada proyecto admite hasta 48 escenas, con hasta 48 figuras por escena.

**Exportar** descarga un fotograma SVG, el guion JSON editable o la animación completa en WebM. La exportación de vídeo usa MediaRecorder y se realiza en tiempo real.

## Compilar

```sh
npm run build
```

El comando genera el Worker de Sites en `dist/server/index.js` con todas las ilustraciones y el editor. El manifiesto de origen está en `.openai/hosting.json`.

`npm run build:offline` genera `out/fauna-studio.html` para usar el editor en el navegador sin servidor. Para acceder a **Generar con IA**, usa `npm run dev` y abre `http://localhost:3000`.

## Dirección y storyboard

En **Entornos → Demostraciones → Luma y la tormenta**, reproduce la toma de siete segundos. Abre **Storyboard**, elige la figura `luma` y pulsa un tramo de su pista. Puedes mover el cabezal, cambiar el inicio y la duración, añadir o quitar acciones, seleccionar la figura de destino o arrastrar sobre la vista previa para fijar el destino de un desplazamiento. **Aplicar al editor** confirma la edición y **Deshacer** permite recuperarla. Para probar el guion por separado, importa `examples/luma.json`.

El formato v2 añade `sceneId`, `narration`, `assetId` y `actorId`. Se conserva `id` como alias de recurso para proyectos anteriores. Reutiliza el mismo `actorId` para el mismo personaje en tomas distintas. Las figuras con pista siguen sus posiciones temporizadas. Una pista vacía conserva el movimiento cíclico del editor. Los tiempos son segundos locales de la toma. Ordena los tramos sin solapamientos. Los efectos discretos comienzan en `start` y persisten hasta otra orden.

| Acción | Datos además de start y length | Efecto |
|---|---|---|
| move | x, y | Interpola hasta el punto del lienzo. |
| approach | target | Llega al punto inicial de otro actor de la toma. |
| wait | | Mantiene la posición. |
| turn | | Invierte la orientación horizontal. |
| behind | target | Pasa a la capa inmediatamente anterior al índice de composición del destino. |
| hide / show | | Oculta o vuelve a mostrar la figura. |

## API de proyectos en Node

El servidor de `npm run dev` guarda los proyectos creados por API en SQLite dentro de `.fauna-data`. Puedes elegir otra carpeta con `FAUNA_DATA_DIR`. La API persistente requiere el servidor Node. El Worker estático compilado conserva el generador del editor. El HTML autónomo permite abrir, editar y exportar guiones locales.

Desde PowerShell en la carpeta que contiene `package.json`:

```powershell
$env:OPENAI_API_KEY = 'TU_CLAVE_DE_OPENAI'
$env:FAUNA_API_TOKEN = 'TU_TOKEN_PRIVADO_DE_INTEGRACION'
npm run dev
```

Desde una segunda ventana PowerShell, asigna a `FAUNA_API_TOKEN` el mismo valor y envía la narración:

```powershell
$headers = @{ Authorization = "Bearer $env:FAUNA_API_TOKEN"; 'Idempotency-Key' = 'cuento-luma-001' }
$body = @{ narration = 'Luma es un ajolote. Cruza el pantano. Otro ajolote la sigue. Luma espera y se esconde detrás de una roca.' } | ConvertTo-Json
$r = Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/v1/projects' -Headers $headers -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body))
Start-Process $r.editorUrl
```

La respuesta incluye `projectId`, `editorUrl` y `project`. El enlace abre el storyboard con una credencial de lectura específica del proyecto en el fragmento de la URL. Quien lo recibe puede leer esa versión. Aplicarla al editor guarda una copia editable en ese navegador. También puedes consultar `GET /api/v1/projects/{projectId}` con el token de integración. Repetir la misma narración y clave devuelve el mismo proyecto. Reutilizar la clave con otra narración devuelve 409. El servidor devuelve 422 si el proyecto generado incumple el formato.

Con `FAUNA_API_TOKEN` configurado, la clave OpenAI del servidor se reserva para la ruta autenticada. El formulario **Generar con IA** admite una clave por solicitud. Ejecuta `npm test` para verificar migración, reproducción, validación, persistencia e idempotencia.

## Segunda entrega · Cine

Abre **Entornos → Demostraciones → Luma y la tormenta → Storyboard**. En **Cámara, voz y subtítulos** puedes ajustar el acercamiento, seguir una figura, cargar una grabación y colocar un trueno, una campana o una gota en el cabezal. **Reproducir toma** permite escuchar y revisar el borrador. **Aplicar al editor** confirma los cambios.

Cada toma admite hasta 60 segundos. La voz importada se convierte a PCM mono de 24 kHz. La duración de la grabación reajusta proporcionalmente los tiempos de las acciones y sonidos. En una grabación importada, las marcas de subtítulos iniciales se estiman por longitud del texto y son editables. **Generar voz con IA** usa OpenAI, sintetiza por fragmentos y fija los subtítulos con la duración real de cada fragmento. La clave por solicitud se utiliza en el servidor Node. El HTML autónomo permite trabajar con grabaciones locales. Los proyectos con voz pueden superar la cuota de almacenamiento del navegador; **Exportar → Guion JSON** incluye el audio.

**Revisar la toma con IA** permite cambiar toda la escena o solo la figura seleccionada. Compara la versión original y la propuesta con el cabezal, acepta o descarta y aplica al editor. Si cambia la narración, la propuesta retira la locución anterior y prepara subtítulos para volver a grabarla.

### Renderizado en Node

Para crear MP4 instala FFmpeg con el decodificador **librsvg** y los codificadores **libx264** y **aac**. Comprueba la instalación en Windows con `ffmpeg -decoders | findstr librsvg` y `ffmpeg -encoders | findstr "libx264 aac"`. Si el ejecutable está fuera del PATH, configura `FAUNA_FFMPEG` con su ruta. Ejecuta el servidor y configura `FAUNA_API_TOKEN` como en la sección anterior. El editor servido por Node ofrece **Exportar → MP4 en el servidor**. Los proyectos del catálogo integrado se renderizan a 960 × 540 y 24 fps. El estado y el MP4 final se guardan en `.fauna-data/renders`. Si se reinicia el servidor durante una exportación, el trabajo se marca como interrumpido y puede solicitarse de nuevo.

| Petición | Uso |
|---|---|
| POST /api/v1/projects | Envía `narration` o un `project` completo. El campo opcional `voice: true` añade voz sintetizada a las tomas narradas que carecen de ella. |
| POST /api/v1/projects/{id}/revisions | Envía `sceneId`, `instruction` y opcionalmente `actorId`. Devuelve un nuevo proyecto y enlace para revisión. El proyecto original conserva su propia URL. |
| POST /api/v1/projects/{id}/renders | Devuelve 202 con `statusUrl`. Admite `{}`, o los opcionales `voice`, `captions` y `project` para exportar una copia editada. |
| GET {statusUrl} | Devuelve `queued`, `rendering`, `ready` o `failed`. Cuando termina incluye `downloadUrl`. |
| GET {downloadUrl} | Descarga el MP4 con audio AAC y subtítulos dibujados sobre la imagen. |

Las escrituras requieren el token de integración. Para consultar estado o descargar basta el token de integración o la credencial de lectura específica del proyecto. Las URLs de trabajo son relativas al servidor.

Ejemplo PowerShell para exportar una historia ya creada usando `$r.projectId` y `$headers` del ejemplo anterior:

```powershell
$base = 'http://localhost:3000'
$job = Invoke-RestMethod -Method Post -Uri "$base/api/v1/projects/$($r.projectId)/renders" -Headers $headers -ContentType 'application/json' -Body '{"voice":true,"captions":true}'
do {
  Start-Sleep -Seconds 2
  $status = Invoke-RestMethod -Uri ($base + $job.statusUrl) -Headers $headers
} while ($status.status -in 'queued','rendering')
if ($status.status -ne 'ready') { throw $status.error }
Invoke-WebRequest -Uri ($base + $status.downloadUrl) -Headers $headers -OutFile 'historia.mp4'
```

La demostración incluida combina una pista de efectos, cámara y subtítulos. Puedes incorporar tu propia voz antes de exportar.

## Historias ramificadas

Abre **Entornos → Demostraciones → Luma ante la tormenta** y pulsa **Probar historia**. Reproduce la primera toma y decide si Luma busca refugio o sigue los destellos. Puedes volver a la decisión anterior, reiniciar y descargar un guion lineal con las tomas recorridas. Importa ese guion en el editor para exportarlo como video.

Para crear tu historia, añade las tomas en la línea de tiempo. En **Storyboard → Decisiones y desenlaces**, selecciona una toma, elige qué debe ocurrir al terminar y vincula cada decisión con otra toma. Puedes permitir que una ruta vuelva a una toma anterior. **Aplicar al editor** guarda los cambios.

En JSON, `choices` admite hasta cuatro pares `{ "label": "...", "target": "sceneId" }`. Con `ending: true` la toma termina la historia. Las tomas sin esos campos continúan en el orden del proyecto. En el reproductor interactivo, cada toma comienza al aceptar la decisión. El editor y el servidor exportan la línea de tiempo en su orden habitual. Para renderizar un recorrido concreto, utiliza el JSON que descarga el reproductor.
