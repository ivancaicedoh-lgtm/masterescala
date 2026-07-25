import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {StyleProfile} from '../lib/types';

/** Barra de progreso y marca de agua, controladas por el StyleProfile. */
export const Overlays: React.FC<{style: StyleProfile}> = ({style}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {progressBar, watermark} = style.overlays;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {progressBar.enabled ? (
        <div
          style={{
            position: 'absolute',
            [progressBar.position]: 0,
            left: 0,
            height: progressBar.height,
            width: `${(frame / durationInFrames) * 100}%`,
            backgroundColor: style.brand.primaryColor,
          }}
        />
      ) : null}
      {watermark.enabled ? (
        <div
          style={{
            position: 'absolute',
            top: 40,
            right: 48,
            fontFamily: style.brand.fontFamily,
            fontSize: 32,
            fontWeight: 600,
            color: style.brand.textColor,
            opacity: watermark.opacity,
            textShadow: '0 2px 8px rgba(0,0,0,0.5)',
          }}
        >
          {watermark.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
