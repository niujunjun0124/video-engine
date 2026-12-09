import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import type { Storyboard } from '../types/storyboard';
import { renderFrame } from '../engine/renderFrame';

export const EpicVectorVideo: React.FC<{ story: Storyboard }> = (props) => {
  const raw = props as unknown as Storyboard & { story?: Storyboard };
  const story: Storyboard = raw.scenes ? raw : (raw.story as Storyboard);
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderFrame(ctx, story, frame);
  }, [story, frame]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#05080f' }}>
      <canvas
        ref={canvasRef}
        width={story.width}
        height={story.height}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
      {story.audio?.bgmPath ? (
        <Audio
          src={staticFile(story.audio.bgmPath)}
          loop={story.audio.loop ?? true}
          volume={(f) => {
            const base = story.audio?.volume ?? 0.85;
            const silences = story.audio?.silenceRanges ?? [];
            for (const [sStart, sEnd] of silences) {
              if (f >= sStart && f <= sEnd) {
                return 0;
              }
            }
            return base;
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
