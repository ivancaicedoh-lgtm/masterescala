import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {Caption, StyleProfile, Word} from '../lib/types';

/**
 * Subtítulos dirigidos 100% por el StyleProfile:
 * posición, tamaño, animación de entrada y resaltado karaoke
 * de la palabra activa. El contenido (texto + timestamps)
 * viene de la línea de tiempo.
 */

const groupIntoPages = (caption: Caption, maxWords: number): Word[][] => {
  const words: Word[] =
    caption.words && caption.words.length > 0
      ? caption.words
      : [{text: caption.text, startMs: caption.startMs, endMs: caption.endMs}];
  const pages: Word[][] = [];
  for (let i = 0; i < words.length; i += maxWords) {
    pages.push(words.slice(i, i + maxWords));
  }
  return pages;
};

const CaptionPage: React.FC<{
  page: Word[];
  style: StyleProfile;
}> = ({page, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nowMs = (frame / fps) * 1000;
  const c = style.captions;

  const pageStartMs = page[0].startMs;
  const framesSinceStart = ((nowMs - pageStartMs) / 1000) * fps;

  let scale = 1;
  let opacity = 1;
  let translateY = 0;
  if (c.enterAnimation === 'pop') {
    scale = spring({
      frame: framesSinceStart,
      fps,
      config: {damping: 12, stiffness: 200},
      durationInFrames: 8,
    });
  } else if (c.enterAnimation === 'fade') {
    opacity = interpolate(framesSinceStart, [0, 5], [0, 1], {
      extrapolateRight: 'clamp',
    });
  } else if (c.enterAnimation === 'slide-up') {
    translateY = interpolate(framesSinceStart, [0, 6], [30, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    opacity = interpolate(framesSinceStart, [0, 6], [0, 1], {
      extrapolateRight: 'clamp',
    });
  }

  const justify =
    c.position === 'bottom'
      ? 'flex-end'
      : c.position === 'top'
        ? 'flex-start'
        : 'center';

  return (
    <AbsoluteFill
      style={{
        justifyContent: justify,
        alignItems: 'center',
        padding: '12% 6%',
      }}
    >
      <div
        style={{
          transform: `scale(${scale}) translateY(${translateY}px)`,
          opacity,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: `${style.captions.fontSize * 0.35}px`,
          rowGap: `${style.captions.fontSize * 0.15}px`,
          maxWidth: '90%',
        }}
      >
        {page.map((word, i) => {
          const active =
            c.highlight.enabled && nowMs >= word.startMs && nowMs < word.endMs;
          const useBox = c.highlight.mode === 'box';
          return (
            <span
              key={`${word.startMs}-${i}`}
              style={{
                fontFamily: style.brand.fontFamily,
                fontSize: c.fontSize,
                fontWeight: c.fontWeight,
                color:
                  active && !useBox ? c.highlight.color : style.brand.textColor,
                backgroundColor:
                  active && useBox ? c.highlight.color : 'transparent',
                borderRadius: useBox ? 12 : 0,
                padding: useBox ? '0.05em 0.2em' : 0,
                textTransform: c.uppercase ? 'uppercase' : 'none',
                WebkitTextStroke:
                  c.strokeWidth > 0
                    ? `${c.strokeWidth}px ${c.strokeColor}`
                    : undefined,
                paintOrder: 'stroke fill',
                lineHeight: 1.2,
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<{
  captions: Caption[];
  style: StyleProfile;
}> = ({captions, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nowMs = (frame / fps) * 1000;

  const activeCaption = captions.find(
    (cap) => nowMs >= cap.startMs && nowMs < cap.endMs,
  );
  if (!activeCaption) {
    return null;
  }

  const pages = groupIntoPages(activeCaption, style.captions.maxWordsPerPage);
  const activePage = pages.find((page) => {
    const start = page[0].startMs;
    const end = page[page.length - 1].endMs;
    return nowMs >= start && nowMs < end;
  });
  if (!activePage) {
    return null;
  }

  return <CaptionPage page={activePage} style={style} />;
};
