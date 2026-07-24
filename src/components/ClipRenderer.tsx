import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {ClipItem, StyleProfile} from '../lib/types';

/**
 * Renderiza un clip de video aplicando el ritmo definido en el
 * StyleProfile: Ken Burns (zoom lento constante) y zoom punch
 * (micro-acercamiento) en los marcadores de énfasis del clip.
 */
export const ClipRenderer: React.FC<{
  clip: ClipItem;
  style: StyleProfile;
}> = ({clip, style}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  let scale = 1;

  if (style.pacing.kenBurns.enabled) {
    scale *= interpolate(
      frame,
      [0, durationInFrames],
      [1, style.pacing.kenBurns.endScale],
      {extrapolateRight: 'clamp'},
    );
  }

  if (style.pacing.zoomPunch.enabled && clip.emphasisAtSec) {
    const {intensity, durationInFrames: punchFrames} = style.pacing.zoomPunch;
    for (const atSec of clip.emphasisAtSec) {
      const punchStart = Math.round(atSec * fps);
      const punch = interpolate(
        frame,
        [punchStart, punchStart + 3, punchStart + punchFrames],
        [1, intensity, 1],
        {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
      );
      scale *= punch;
    }
  }

  const src = clip.src.startsWith('http') ? clip.src : staticFile(clip.src);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${scale})`}}>
        <OffthreadVideo
          src={src}
          startFrom={Math.round(clip.trimStartSec * fps)}
          endAt={Math.round(clip.trimEndSec * fps)}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
