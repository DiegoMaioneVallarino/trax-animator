# Fauna Studio

Editor en español para componer animaciones con ilustración vectorial original. El catálogo incluye 112 recursos, entre ellos 47 animales, flores, personajes, elementos de paisaje, objetos, herramientas, vehículos y diez instrumentos. Las escenas admiten nueve entornos, ocho movimientos, clima variable y catorce efectos de partículas. El navegador guarda el proyecto localmente.

Explora **Personajes** para ver personas y extraterrestres, y **Mundo** para ver árboles, rocas, objetos, herramientas, vehículos e instrumentos. En **Animales**, los filtros **Aves** e **Insectos** permiten explorar especies voladoras. Haz clic en una figura para incorporarla a la escena. Usa **Añadir por nombre** o la tecla **N** para buscar en todo el catálogo por nombre o alias en español.

Puedes ampliar el catálogo con hasta 24 ilustraciones SVG propias. Los archivos deben contener geometría SVG básica y ocupar hasta 80 KB. Al descargar el guion, las figuras importadas se incluyen en `customAnimals` para poder abrir el proyecto en otro navegador.

## Ejecutar

Requiere Node.js 22 o posterior. Sin dependencias que instalar.

```sh
npm run dev
```

El servidor imprime la dirección del editor. Para habilitar la generación puedes iniciar el proceso con la variable de entorno `OPENAI_API_KEY` o introducir una clave de OpenAI en **Generar con IA**. El servidor envía el guion a la API de Responses con salidas JSON estructuradas. La clave introducida en el formulario se utiliza para esa solicitud y se borra del campo. El modelo predeterminado es `gpt-4.1-mini`.

## Entornos

Abre **Entornos** y elige **Fondos** para cambiar el entorno de la escena activa. En **Demostraciones** puedes cargar secuencias de varias escenas con animales y movimientos preparados para cada entorno nuevo. Los efectos de ambiente se calculan a partir de la posición en la línea de tiempo. Así, el fotograma que ves al mover el cabezal corresponde al que se exporta en SVG o WebM.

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

Los guiones anteriores que usan `ocean` se abren con el entorno actualizado **Bajo el agua**.

**Luz del bioma** ajusta cuánto influye la paleta del entorno en los elementos vectoriales de la escena. El valor inicial es 72. Usa 0 para conservar sus colores originales o eleva el valor para intensificar la adaptación al entorno. La intensidad se guarda en el guion y se aplica en la reproducción y las exportaciones de escena.

## Filtros y transiciones

Usa **Filtro** para cambiar el aspecto de la escena completa y ajustar la intensidad de 0 a 100. Los tipos son `none`, `warm`, `cool`, `sepia`, `mono`, `contrast`, `pastel`, `film` y `neon`.

**Transición de salida** controla el paso desde la escena actual hasta la siguiente. Elige corte (`cut`), disolvencia (`dissolve`), barrido (`wipe`), fundido (`fade`), iris (`iris`) o deslizamiento (`slide`). El efecto ocupa el tramo final de la escena y conserva la duración total del proyecto. La última escena termina en su propio fotograma.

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
- `animation` elige el movimiento de la figura. Acepta `idle` (reposo), `walk` (caminar), `bounce` (saltar), `fly` (volar), `swim` (nadar), `float` (flotar), `orbit` (orbitar) y `roll` (rodar).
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
