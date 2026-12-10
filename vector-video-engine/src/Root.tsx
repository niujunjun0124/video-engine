import React from 'react';
import { Composition } from 'remotion';
import { EpicVectorVideo } from './compositions/EpicVectorVideo';
import { PosterCover, type PosterCoverProps } from './compositions/PosterCover';
import type { Storyboard } from './types/storyboard';
import defaultStory from '../stories/idv-hullabaloo-circus-bgm.json';

const DEFAULT_COVER_PROPS: PosterCoverProps = {
  badge: '第五人格',
  title: '隐士·囚徒',
  quote: '「公式能推演宇宙，却推演不出人情。」',
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
      <Composition
        id="Cover4x3"
        component={PosterCover}
        width={1440}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={DEFAULT_COVER_PROPS}
      />
      <Composition
        id="Cover3x4"
        component={PosterCover}
        width={1080}
        height={1440}
        fps={30}
        durationInFrames={1}
        defaultProps={DEFAULT_COVER_PROPS}
      />
    </>
  );
};
