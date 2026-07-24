/**
 * ============================================================
 * PERFIL DE ESTILO (StyleProfile)
 * ============================================================
 * Es el "ADN de edición" extraído de un video de referencia.
 * Se analiza UNA vez (frame a frame + transcripción) y luego
 * se reutiliza para editar cualquier video de cualquier temática.
 */

export type StyleProfile = {
  /** Nombre del estilo, ej: "master-escala-v1" */
  name: string;

  /** Identidad visual */
  brand: {
    /** Color primario (acentos, palabra activa en subtítulos, barra de progreso) */
    primaryColor: string;
    /** Color secundario (fondos de tarjetas, sombras de acento) */
    secondaryColor: string;
    /** Color de texto principal */
    textColor: string;
    /** Fondo de las tarjetas de título */
    cardBackground: string;
    /** Familia tipográfica (debe estar instalada o cargada) */
    fontFamily: string;
  };

  /** Estilo de subtítulos */
  captions: {
    /** Posición vertical: 'bottom' | 'center' | 'top' */
    position: 'bottom' | 'center' | 'top';
    /** Tamaño de fuente en px (sobre lienzo 1080x1920 o 1920x1080) */
    fontSize: number;
    /** Peso de la fuente */
    fontWeight: number;
    /** Mayúsculas forzadas (estilo TikTok/Reels) */
    uppercase: boolean;
    /** Cuántas palabras se muestran por página de subtítulo */
    maxWordsPerPage: number;
    /** Resaltado de la palabra activa (karaoke) */
    highlight: {
      enabled: boolean;
      /** 'color' cambia el color del texto; 'box' dibuja una caja detrás */
      mode: 'color' | 'box';
      color: string;
    };
    /** Animación de entrada de cada página: 'pop' | 'fade' | 'slide-up' | 'none' */
    enterAnimation: 'pop' | 'fade' | 'slide-up' | 'none';
    /** Borde/contorno del texto para legibilidad */
    strokeWidth: number;
    strokeColor: string;
  };

  /** Ritmo de edición */
  pacing: {
    /**
     * Zoom punch: micro-acercamiento en momentos clave.
     * La intensidad es la escala máxima (1.08 = 8% de zoom).
     */
    zoomPunch: {
      enabled: boolean;
      intensity: number;
      durationInFrames: number;
    };
    /** Movimiento Ken Burns constante (zoom lento) sobre cada clip */
    kenBurns: {
      enabled: boolean;
      /** Escala final al terminar el clip (ej: 1.05) */
      endScale: number;
    };
  };

  /** Transición entre clips */
  transitions: {
    type: 'fade' | 'slide' | 'wipe' | 'none';
    durationInFrames: number;
  };

  /** Elementos superpuestos permanentes */
  overlays: {
    progressBar: {
      enabled: boolean;
      height: number;
      position: 'top' | 'bottom';
    };
    watermark: {
      enabled: boolean;
      /** Texto de la marca de agua, ej: "@masterescala" */
      text: string;
      opacity: number;
    };
  };

  /** Tarjetas de título (intro / capítulos) */
  titleCards: {
    /** Animación: 'scale-in' | 'slide-up' | 'fade' */
    animation: 'scale-in' | 'slide-up' | 'fade';
    fontSize: number;
    /** Radio de las esquinas de la tarjeta */
    borderRadius: number;
  };
};

/**
 * ============================================================
 * LÍNEA DE TIEMPO (Timeline / EDL)
 * ============================================================
 * Describe QUÉ se edita en un video concreto. Se genera por
 * video (cortes, subtítulos, marcadores). El estilo describe
 * el CÓMO; la línea de tiempo, el QUÉ.
 */

export type Word = {
  text: string;
  /** Milisegundos desde el inicio del video FINAL (post-cortes) */
  startMs: number;
  endMs: number;
};

export type Caption = {
  text: string;
  startMs: number;
  endMs: number;
  /** Timestamps por palabra para el efecto karaoke (opcional) */
  words?: Word[];
};

export type Clip = {
  /** Ruta del video fuente (relativa a public/ o URL) */
  src: string;
  /** Segundo de inicio dentro del video fuente */
  trimStartSec: number;
  /** Segundo de fin dentro del video fuente */
  trimEndSec: number;
  /**
   * Marcadores de énfasis (en segundos relativos al inicio del clip
   * ya recortado) donde se aplica el zoom punch.
   */
  emphasisAtSec?: number[];
};

export type TitleCardItem = {
  type: 'titleCard';
  text: string;
  subtext?: string;
  durationSec: number;
};

export type ClipItem = Clip & {type: 'clip'};

export type TimelineItem = ClipItem | TitleCardItem;

export type Timeline = {
  /** fps del render final */
  fps: number;
  width: number;
  height: number;
  items: TimelineItem[];
  captions: Caption[];
};

export type UniversalEditProps = {
  style: StyleProfile;
  timeline: Timeline;
};

/** Duración total en frames de la línea de tiempo (con transiciones descontadas) */
export const timelineDurationInFrames = (
  timeline: Timeline,
  transitionFrames: number,
): number => {
  const itemFrames = timeline.items.map((item) =>
    item.type === 'clip'
      ? Math.round((item.trimEndSec - item.trimStartSec) * timeline.fps)
      : Math.round(item.durationSec * timeline.fps),
  );
  const total = itemFrames.reduce((a, b) => a + b, 0);
  // Cada transición superpone `transitionFrames` entre dos items
  const overlaps = Math.max(0, timeline.items.length - 1) * transitionFrames;
  return Math.max(1, total - overlaps);
};
