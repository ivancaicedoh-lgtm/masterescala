import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {StyleProfile, TitleCardItem} from '../lib/types';

/**
 * Tarjeta de título (intro o separador de capítulos) con la
 * identidad visual del StyleProfile.
 */
export const TitleCard: React.FC<{
  item: TitleCardItem;
  style: StyleProfile;
}> = ({item, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = style.titleCards;

  const progress = spring({
    frame,
    fps,
    config: {damping: 14, stiffness: 120},
    durationInFrames: 20,
  });

  let transform = 'none';
  let opacity = 1;
  if (t.animation === 'scale-in') {
    transform = `scale(${interpolate(progress, [0, 1], [0.7, 1])})`;
    opacity = progress;
  } else if (t.animation === 'slide-up') {
    transform = `translateY(${interpolate(progress, [0, 1], [80, 0])}px)`;
    opacity = progress;
  } else {
    opacity = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: style.brand.secondaryColor,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          transform,
          opacity,
          backgroundColor: style.brand.cardBackground,
          borderRadius: t.borderRadius,
          padding: '48px 64px',
          maxWidth: '85%',
          textAlign: 'center',
          boxShadow: `0 24px 64px rgba(0,0,0,0.25)`,
          borderBottom: `10px solid ${style.brand.primaryColor}`,
        }}
      >
        <h1
          style={{
            fontFamily: style.brand.fontFamily,
            fontSize: t.fontSize,
            fontWeight: 800,
            color: style.brand.textColor,
            margin: 0,
            lineHeight: 1.15,
          }}
        >
          {item.text}
        </h1>
        {item.subtext ? (
          <p
            style={{
              fontFamily: style.brand.fontFamily,
              fontSize: t.fontSize * 0.45,
              fontWeight: 500,
              color: style.brand.primaryColor,
              margin: '16px 0 0',
            }}
          >
            {item.subtext}
          </p>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
