import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Genera un video fuente de prueba (degradado animado + contador de
 * segundos) para probar el sistema sin subir un video real:
 *
 *   npx remotion render TestSource public/videos/fuente.mp4
 */
export const TestSource: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  const hue = interpolate(frame % 300, [0, 300], [160, 280]);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, hsl(${hue}, 60%, 30%), hsl(${hue + 60}, 60%, 15%))`,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          fontFamily: 'Arial, sans-serif',
          fontSize: 120,
          fontWeight: 700,
          color: 'rgba(255,255,255,0.85)',
        }}
      >
        {sec.toFixed(1)}s
      </div>
    </AbsoluteFill>
  );
};
