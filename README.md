# Sistema de Edición Universal de Video

Un sistema para extraer el **estilo de edición** de un video de referencia una
sola vez, y aplicarlo automáticamente a **cualquier video de cualquier
temática** usando [Remotion](https://remotion.dev) (video programático con
React).

## La idea central

La edición de un video se separa en dos piezas independientes:

| Pieza | Qué describe | Archivo | Se genera... |
|---|---|---|---|
| **StyleProfile** (el CÓMO) | Colores, tipografía, estilo de subtítulos, zoom punch, transiciones, overlays | `styles/*.json` | 1 vez por estilo, analizando el video de referencia |
| **Timeline** (el QUÉ) | Cortes, subtítulos con timestamps, marcadores de énfasis, tarjetas | `timelines/*.json` | 1 vez por cada video nuevo, desde su transcripción |

La composición `UniversalEdit` de Remotion recibe ambos JSON y renderiza el
video final. **Mismo estilo + timeline distinto = video nuevo con la misma
identidad.** Eso es el "estilo universal".

## Flujo completo

### Fase 1 — Extraer el estilo (una sola vez por referencia)

1. Sube o coloca el video de referencia en el proyecto.
2. Extrae frames, cortes y audio:
   ```bash
   ./scripts/extraer-frames.sh referencia.mp4 analisis/
   ```
3. Dale a Claude los frames de `analisis/muestra/` + `analisis/cortes.txt` con
   el prompt de `scripts/prompt-analisis-estilo.md`. Claude lee los frames
   (colores, posición y animación de subtítulos, ritmo de cortes, zooms) y
   devuelve un `StyleProfile` JSON.
4. Guárdalo en `styles/mi-estilo.json`.

Ya incluido como ejemplo: `styles/master-escala-v1.json` (teal `#2ABFBF`,
Poppins, subtítulos karaoke en mayúsculas, zoom punch, barra de progreso).

### Fase 2 — Editar cualquier video nuevo

1. Coloca el video fuente en `public/videos/`.
2. Transcríbelo con timestamps por palabra (Whisper u otro servicio).
3. Dale la transcripción a Claude con el prompt de
   `scripts/prompt-generar-timeline.md`. Claude decide los cortes (elimina
   silencios y muletillas), marca los énfasis para el zoom punch y genera los
   subtítulos → `timelines/mi-video.json`.
4. Renderiza:
   ```bash
   npm install
   npx remotion render UniversalEdit out/video.mp4 --props=props.json
   ```
   donde `props.json` = `{"style": <styles/X.json>, "timeline": <timelines/Y.json>}`.

Para previsualizar y ajustar en vivo: `npm run studio`.

### Probar sin subir ningún video

El proyecto incluye una composición `TestSource` que genera un video fuente
sintético (degradado + contador de segundos):

```bash
npx remotion render TestSource public/videos/fuente.mp4
npx remotion render UniversalEdit out/video.mp4
```

Eso renderiza el timeline de ejemplo (`timelines/ejemplo.json`) con el estilo
`master-escala-v1` sobre el video de prueba.

## Qué controla el StyleProfile

- **Subtítulos**: posición, tamaño, mayúsculas, palabras por página, animación
  de entrada (pop/fade/slide), resaltado karaoke de la palabra activa (color o
  caja), contorno para legibilidad.
- **Ritmo**: zoom punch (micro-acercamiento en palabras clave) y Ken Burns
  (zoom lento constante).
- **Transiciones**: fade, slide, wipe o corte seco entre clips.
- **Overlays**: barra de progreso y marca de agua.
- **Tarjetas de título**: intro y separadores de capítulos con la identidad de
  marca.

Todo está tipado en `src/lib/types.ts` — ese archivo es el contrato entre el
análisis (Claude) y el render (Remotion).

## Estructura

```
├── src/
│   ├── lib/types.ts              # Esquemas StyleProfile y Timeline (el contrato)
│   ├── compositions/UniversalEdit.tsx  # Composición principal
│   └── components/               # Captions, ClipRenderer, TitleCard, Overlays
├── styles/                       # Perfiles de estilo extraídos (uno por referencia)
├── timelines/                    # Líneas de tiempo (una por video a editar)
├── scripts/
│   ├── extraer-frames.sh         # ffmpeg: frames + detección de cortes + audio
│   ├── prompt-analisis-estilo.md # Prompt para que Claude extraiga el StyleProfile
│   └── prompt-generar-timeline.md# Prompt para que Claude genere el Timeline
└── public/videos/                # Videos fuente (no se versionan)
```

## Requisitos

- Node.js 18+ y `npm install`
- `ffmpeg` (análisis de referencia y extracción de audio)
- Whisper o similar para transcripción con timestamps por palabra
- Fuente Poppins instalada (o cambia `brand.fontFamily` en el estilo)
