import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {
  TransitionSeries,
  linearTiming,
  type TransitionPresentation,
} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import type {UniversalEditProps} from '../lib/types';
import {ClipRenderer} from '../components/ClipRenderer';
import {TitleCard} from '../components/TitleCard';
import {Captions} from '../components/Captions';
import {Overlays} from '../components/Overlays';

const presentationFor = (
  type: 'fade' | 'slide' | 'wipe' | 'none',
): TransitionPresentation<Record<string, unknown>> => {
  switch (type) {
    case 'slide':
      return slide() as TransitionPresentation<Record<string, unknown>>;
    case 'wipe':
      return wipe() as TransitionPresentation<Record<string, unknown>>;
    default:
      return fade() as TransitionPresentation<Record<string, unknown>>;
  }
};

/**
 * Composición universal: recibe un StyleProfile (el CÓMO) y un
 * Timeline (el QUÉ) y produce el video editado. Cambiar de
 * temática = cambiar solo el Timeline. Cambiar de estilo =
 * cambiar solo el StyleProfile.
 */
export const UniversalEdit: React.FC<UniversalEditProps> = ({
  style,
  timeline,
}) => {
  const {fps} = useVideoConfig();
  const useTransitions = style.transitions.type !== 'none';
  const transitionFrames = style.transitions.durationInFrames;

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <TransitionSeries>
        {timeline.items.map((item, i) => {
          const durationInFrames =
            item.type === 'clip'
              ? Math.round((item.trimEndSec - item.trimStartSec) * fps)
              : Math.round(item.durationSec * fps);
          const sequence = (
            <TransitionSeries.Sequence
              key={`item-${i}`}
              durationInFrames={durationInFrames}
            >
              {item.type === 'clip' ? (
                <ClipRenderer clip={item} style={style} />
              ) : (
                <TitleCard item={item} style={style} />
              )}
            </TransitionSeries.Sequence>
          );
          if (useTransitions && i < timeline.items.length - 1) {
            return [
              sequence,
              <TransitionSeries.Transition
                key={`transition-${i}`}
                presentation={presentationFor(style.transitions.type)}
                timing={linearTiming({durationInFrames: transitionFrames})}
              />,
            ];
          }
          return sequence;
        })}
      </TransitionSeries>

      <Captions captions={timeline.captions} style={style} />
      <Overlays style={style} />
    </AbsoluteFill>
  );
};
