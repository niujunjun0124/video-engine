import React from 'react';
import { Composition } from 'remotion';
import { EpicVectorVideo } from './compositions/EpicVectorVideo';
import type { Storyboard } from './types/storyboard';
import defaultStory from '../stories/idv-hermit-prisoner-bgm.json';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="EpicVectorVideo"
      component={EpicVectorVideo}
      defaultProps={{ story: defaultStory as Storyboard }}
      calculateMetadata={({ props }) => {
        const raw = props as unknown as Storyboard & { story?: Storyboard };
        const s = raw.scenes ? raw : (raw.story ?? (defaultStory as Storyboard));
        const maxFrame = s.scenes.reduce((acc, sc) => Math.max(acc, sc.endFrame), 0);
        return {
          durationInFrames: maxFrame + 1,
          fps: s.fps || 30,
          width: s.width || 1920,
          height: s.height || 1080,
        };
      }}
    />
  );
};
