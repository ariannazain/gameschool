import React, { useEffect, useRef } from 'react';
import { drawKiraWithEquipment, KiraEquipmentVisuals } from '../utils/kiraOverlayRenderer';

interface KiraEquippedPreviewProps {
  equipment: KiraEquipmentVisuals;
  scale?: number;
  animate?: boolean;
  heroTint?: { outfitColor?: string; accentColor?: string };
}

export function KiraEquippedPreview({
  equipment,
  scale = 5,
  animate = true,
  heroTint,
}: KiraEquippedPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const frameIdx = animate ? (frame % 2 === 0 ? 0 : 4) : 0;
      drawKiraWithEquipment(
        ctx,
        frameIdx,
        scale * 2,
        scale * 3,
        scale,
        false,
        equipment,
        false,
        false,
        false,
        0,
        heroTint
      );
    };

    draw();
    if (!animate) return;
    const timer = setInterval(() => {
      frame += 1;
      draw();
    }, 650);
    return () => clearInterval(timer);
  }, [animate, equipment, heroTint, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={28 * scale}
      height={28 * scale}
      className="pixelated mx-auto block"
      style={{ width: 28 * scale, height: 28 * scale }}
    />
  );
}
