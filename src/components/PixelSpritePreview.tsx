import React, { useEffect, useState } from 'react';
import { PixelSpriteDef, spriteToDataUrl, getSpriteDimensions } from '../assets/pixelPalette';

interface PixelSpritePreviewProps {
  sprite: PixelSpriteDef;
  scale?: number;
  animate?: boolean;
  frameOverride?: number;
  className?: string;
}

export function PixelSpritePreview({
  sprite,
  scale = 4,
  animate = true,
  frameOverride,
  className = '',
}: PixelSpritePreviewProps) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (frameOverride !== undefined || !animate || sprite.frames.length <= 1) return;
    const timer = setInterval(() => {
      setFrame((f) => (f + 1) % sprite.frames.length);
    }, 320);
    return () => clearInterval(timer);
  }, [animate, frameOverride, sprite.frames.length]);

  const activeFrame = frameOverride !== undefined ? frameOverride % sprite.frames.length : frame;
  const dims = getSpriteDimensions(sprite.frames[activeFrame]);
  const src = spriteToDataUrl(sprite, activeFrame, 1);

  const isLiveAnimated = animate && frameOverride === undefined;

  return (
    <img
      src={src}
      alt={sprite.name}
      width={dims.width * scale}
      height={dims.height * scale}
      className={`pixelated select-none ${isLiveAnimated ? 'pixel-motion-live' : ''} ${className}`}
      style={{
        width: dims.width * scale,
        height: dims.height * scale,
      }}
    />
  );
}
