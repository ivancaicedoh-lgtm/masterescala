#!/usr/bin/env bash
# ============================================================
# PASO 1 DEL ANÁLISIS: extraer frames del video de referencia
# ============================================================
# Uso: ./scripts/extraer-frames.sh video-referencia.mp4 salida/
#
# Genera:
#   salida/muestra/     -> 1 frame por segundo (para leer el estilo general)
#   salida/escenas/     -> 1 frame por cada cambio de escena/corte (para medir el ritmo)
#   salida/cortes.txt   -> timestamps de los cortes detectados
#   salida/audio.wav    -> audio para transcribir con Whisper
#
# Requiere: ffmpeg

set -euo pipefail

VIDEO="${1:?Uso: $0 <video> <directorio-salida>}"
OUT="${2:?Uso: $0 <video> <directorio-salida>}"

mkdir -p "$OUT/muestra" "$OUT/escenas"

# 1 frame por segundo — para que Claude lea colores, tipografía y posición de subtítulos
ffmpeg -y -i "$VIDEO" -vf "fps=1,scale=640:-1" "$OUT/muestra/frame-%04d.jpg"

# Detección de cortes (cambios de escena) — para medir la frecuencia de cortes y zooms
ffmpeg -y -i "$VIDEO" \
  -vf "select='gt(scene,0.3)',showinfo,scale=640:-1" \
  -vsync vfr "$OUT/escenas/corte-%04d.jpg" 2> "$OUT/ffmpeg-escenas.log"

grep -o "pts_time:[0-9.]*" "$OUT/ffmpeg-escenas.log" | cut -d: -f2 > "$OUT/cortes.txt" || true

# Audio para transcripción (Whisper)
ffmpeg -y -i "$VIDEO" -vn -ac 1 -ar 16000 "$OUT/audio.wav"

echo "Listo. Frames en $OUT/muestra y $OUT/escenas, cortes en $OUT/cortes.txt, audio en $OUT/audio.wav"
