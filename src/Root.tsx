import React from 'react';
import { Composition } from 'remotion';
import { IronManSnap, IronManSnapProps } from './IronManSnap';
import { DURATION_SECONDS } from './engine';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="IronManSnap"
      component={IronManSnap}
      durationInFrames={Math.ceil(DURATION_SECONDS * 60)}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{
        includeMusic: true,
        fps: 60,
        scale: 1,
      }}
      calculateMetadata={({ props }: { props: IronManSnapProps }) => {
        const targetFps = props.fps === 30 ? 30 : 60;
        const targetScale = props.scale === 2 ? 2 : 1;
        return {
          fps: targetFps,
          durationInFrames: Math.ceil(DURATION_SECONDS * targetFps),
          width: 1080 * targetScale,
          height: 1920 * targetScale,
        };
      }}
    />
  );
};
