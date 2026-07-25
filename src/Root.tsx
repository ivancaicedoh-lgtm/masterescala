import React from 'react';
import {Composition} from 'remotion';
import {UniversalEdit} from './compositions/UniversalEdit';
import {TestSource} from './compositions/TestSource';
import {timelineDurationInFrames} from './lib/types';
import type {UniversalEditProps} from './lib/types';
import defaultStyle from '../styles/master-escala-v1.json';
import exampleTimeline from '../timelines/ejemplo.json';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="TestSource"
        component={TestSource}
        durationInFrames={35 * 30}
        fps={30}
        width={540}
        height={960}
      />
      <Composition
        id="UniversalEdit"
        component={UniversalEdit}
        defaultProps={
          {
            style: defaultStyle,
            timeline: exampleTimeline,
          } as UniversalEditProps
        }
        calculateMetadata={({props}) => {
          const {timeline, style} = props as UniversalEditProps;
          const transitionFrames =
            style.transitions.type === 'none'
              ? 0
              : style.transitions.durationInFrames;
          return {
            fps: timeline.fps,
            width: timeline.width,
            height: timeline.height,
            durationInFrames: timelineDurationInFrames(
              timeline,
              transitionFrames,
            ),
          };
        }}
        // Valores placeholder: calculateMetadata los reemplaza según el timeline
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
