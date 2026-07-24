# Prompt para extraer el StyleProfile de un video de referencia

Después de correr `scripts/extraer-frames.sh`, sube a Claude los frames de
`salida/muestra/` (o pídele a Claude Code que los lea con la herramienta Read)
junto con `salida/cortes.txt`, y usa este prompt:

---

Analiza estos frames extraídos de un video de referencia (1 frame por segundo)
y la lista de timestamps de cortes. Quiero que extraigas el "ADN de edición"
del video y lo devuelvas EXACTAMENTE en el formato JSON del esquema
`StyleProfile` definido en `src/lib/types.ts` de este repositorio.

Observa y determina:

1. **Identidad visual**: colores dominantes de acentos/gráficos (primario y
   secundario), color del texto de subtítulos, tipografía aproximada
   (¿redondeada como Poppins? ¿condensada? ¿serif?).
2. **Subtítulos**: posición en pantalla (arriba/centro/abajo), tamaño relativo,
   ¿van en mayúsculas?, ¿cuántas palabras se muestran a la vez?, ¿hay palabra
   resaltada en otro color o con caja de fondo? ¿qué color?, ¿tienen contorno
   negro?, ¿cómo entran (pop, fade, deslizamiento)?
3. **Ritmo**: usando `cortes.txt`, calcula la duración promedio entre cortes.
   ¿Hay zoom punch (acercamientos bruscos) comparando frames consecutivos?
   ¿Hay zoom lento constante (Ken Burns)?
4. **Transiciones**: entre cortes, ¿hay fundido, deslizamiento, barrido, o
   corte seco?
5. **Overlays**: ¿hay barra de progreso? ¿marca de agua? ¿dónde?
6. **Tarjetas de título**: si hay intro o separadores, describe su animación,
   tamaño y forma (esquinas redondeadas, etc.).

Devuelve SOLO el JSON del StyleProfile, listo para guardar en
`styles/<nombre-del-estilo>.json`.
