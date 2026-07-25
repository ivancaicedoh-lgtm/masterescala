# Prompt para generar el Timeline de un video nuevo

Para editar un video NUEVO (de cualquier temática) con un estilo ya extraído:

1. Extrae el audio y transcríbelo con timestamps por palabra:

   ```bash
   ffmpeg -y -i video-nuevo.mp4 -vn -ac 1 -ar 16000 audio.wav
   whisper audio.wav --model medium --language es --word_timestamps True --output_format json
   ```

   (o cualquier servicio de transcripción que dé timestamps por palabra)

2. Dale a Claude la transcripción JSON de Whisper junto con este prompt:

---

Aquí está la transcripción con timestamps por palabra de un video nuevo.
Genera un archivo `Timeline` EXACTAMENTE con el esquema de `src/lib/types.ts`
para guardar en `timelines/<nombre>.json`. Reglas:

1. **Cortes**: elimina silencios largos (>0.7s), muletillas y repeticiones,
   creando un item `clip` por cada tramo que se conserva (`trimStartSec` /
   `trimEndSec` sobre el video fuente `videos/<archivo>.mp4`).
2. **Énfasis**: marca en `emphasisAtSec` (segundos relativos al inicio de cada
   clip ya recortado) las palabras clave con carga emocional o datos numéricos,
   para el zoom punch.
3. **Subtítulos**: genera `captions` con `words` por palabra. IMPORTANTE: los
   timestamps de los captions van sobre el video FINAL (después de los cortes),
   no sobre el video fuente — recalcula restando el tiempo eliminado.
4. **Tarjetas**: si el guion tiene un gancho inicial o capítulos claros, agrega
   items `titleCard` con el texto del gancho/capítulo.
5. Formato vertical 1080x1920 a 30 fps salvo que se indique lo contrario.

Devuelve SOLO el JSON del Timeline.

---

3. Renderiza:

   ```bash
   npx remotion render UniversalEdit out/video.mp4 \
     --props='{"style": <contenido de styles/X.json>, "timeline": <contenido de timelines/Y.json>}'
   ```

   O más cómodo: crea un archivo `props.json` con `{"style": ..., "timeline": ...}` y usa
   `npx remotion render UniversalEdit out/video.mp4 --props=props.json`.
