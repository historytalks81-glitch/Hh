import React, { useEffect, useRef } from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { renderFrame } from './engine';

export type IronManSnapProps = {
  includeMusic: boolean;
  fps: number;
  scale: number;
}

export const IronManSnap: React.FC<IronManSnapProps> = ({
  includeMusic = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const t = frame / fps;
  const renderScale = width / 1080;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    renderFrame(ctx, t);
    ctx.restore();
  }, [t, renderScale]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
      <Audio src={staticFile('voiceover.mp3')} volume={1.0} />
      {includeMusic && <Audio src={staticFile('bgm_sfx.wav')} volume={0.85} />}
    </AbsoluteFill>
  );
};
