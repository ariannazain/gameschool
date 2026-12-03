import React, { useEffect, useRef } from 'react';
import { Play, Images, Shield, Volume2, VolumeX, Paintbrush } from 'lucide-react';
import { renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { drawKiraWithEquipment, KiraEquipmentVisuals } from '../utils/kiraOverlayRenderer';

interface MarioTitleScreenProps {
  kiraName?: string;
  equipment: KiraEquipmentVisuals;
  muted: boolean;
  hasProgress: boolean;
  onPlay: () => void;
  onOpenWorldCreator: () => void;
  onOpenGallery: () => void;
  onOpenParent: () => void;
  onToggleMute: () => void;
}

export function MarioTitleScreen({
  kiraName,
  equipment,
  muted,
  hasProgress,
  onPlay,
  onOpenWorldCreator,
  onOpenGallery,
  onOpenParent,
  onToggleMute,
}: MarioTitleScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const eqRef = useRef(equipment);
  useEffect(() => {
    eqRef.current = equipment;
  }, [equipment]);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const W = 800;
    const H = 450;
    const SCALE = 3;
    const GROUND_Y = 366;

    const drawSpr = (
      ctx: CanvasRenderingContext2D,
      id: string,
      frame: number,
      x: number,
      y: number
    ) => {
      const spr = SPRITE_MAP[id];
      if (!spr) return;
      const c = renderSpriteToCanvas(spr, frame, SCALE);
      ctx.drawImage(c, Math.round(x), Math.round(y));
    };

    const render = (now: number) => {
      const t = Math.max(0, (now - start) / 1000);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;

          // Stepped Pixel Sky Bands
          const skyBands = ['#93C5FD', '#BAE6FD', '#DDF2FD', '#E0F7FE', '#FEF3C7'];
          const bandH = Math.ceil(GROUND_Y / skyBands.length);
          skyBands.forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.fillRect(0, i * bandH, W, bandH + 2);
          });

          // Radiant Pixel Sun & Soft Sunbeams
          ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
          ctx.fillRect(632, 34, 64, 64);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(646, 48, 36, 36);
          ctx.fillStyle = '#FFFBEB';
          ctx.fillRect(654, 56, 20, 20);

          ctx.fillStyle = 'rgba(253, 224, 71, 0.11)';
          for (let sx = 90; sx < W; sx += 240) {
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.lineTo(sx + 70, 0);
            ctx.lineTo(sx + 165, GROUND_Y);
            ctx.lineTo(sx + 40, GROUND_Y);
            ctx.closePath();
            ctx.fill();
          }

          // Distant Mountain & Candi Silhouette
          ctx.fillStyle = '#B8D4F5';
          ctx.fillRect(30, 254, 170, 112);
          ctx.fillRect(60, 228, 110, 28);
          ctx.fillRect(92, 206, 46, 24);
          ctx.fillRect(280, 272, 82, 94);
          ctx.fillRect(298, 250, 46, 24);
          ctx.fillRect(310, 232, 22, 20);
          ctx.fillRect(510, 248, 180, 118);
          ctx.fillRect(546, 220, 108, 30);

          // 2-Layer Fluffy Pixel Clouds
          for (let i = 0; i < 4; i++) {
            const cx = ((i * 230 + t * 12) % (W + 140)) - 90;
            const cy = 44 + (i % 2) * 32;
            ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
            ctx.fillRect(Math.round(cx + 4), cy + 16, 74, 8);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(Math.round(cx), cy + 6, 78, 14);
            ctx.fillRect(Math.round(cx + 14), cy - 8, 46, 16);
          }

          // Multi-tone Pastel Hills & Sakura Bushes
          ctx.fillStyle = '#C7F2D9';
          ctx.fillRect(20, 290, 260, 80);
          ctx.fillRect(72, 265, 150, 30);
          ctx.fillRect(480, 280, 290, 90);
          ctx.fillRect(540, 250, 165, 35);
          ctx.fillStyle = '#A7F3D0';
          ctx.fillRect(230, 314, 240, 56);
          ctx.fillRect(275, 294, 150, 24);

          // Picket Fence along horizon
          ctx.fillStyle = 'rgba(255, 253, 249, 0.78)';
          ctx.fillRect(0, GROUND_Y - 14, W, 3);
          ctx.fillRect(0, GROUND_Y - 6, W, 3);
          for (let fx = 12; fx < W; fx += 24) {
            ctx.fillRect(fx, GROUND_Y - 20, 6, 20);
          }

          // Tiny Pixel Birds
          ctx.fillStyle = '#49639E';
          for (let b = 0; b < 3; b++) {
            const bx = Math.round(((b * 230 + t * 26) % (W + 60)) - 30);
            const by = 82 + b * 22 + Math.round(Math.sin(t * 5 + b) * 3);
            const wing = Math.sin(t * 9 + b) > 0 ? -2 : 2;
            ctx.fillRect(bx, by, 4, 2);
            ctx.fillRect(bx - 4, by + wing, 4, 2);
            ctx.fillRect(bx + 4, by + wing, 4, 2);
          }

          // School scenery props
          drawSpr(ctx, 'lapangan_pohon_sakura', 0, 56, GROUND_Y - 36 * SCALE);
          drawSpr(ctx, 'lapangan_gerbang', 0, 175, GROUND_Y - 30 * SCALE);
          drawSpr(ctx, 'lapangan_perosotan', 0, 575, GROUND_Y - 24 * SCALE);
          drawSpr(ctx, 'lapangan_pohon_sakura', 0, 675, GROUND_Y - 36 * SCALE);

          // Floating Mario blocks
          const bobBlock = Math.sin(t * 3) * 3;
          drawSpr(ctx, 'tile_blok_bata', 0, 345, 226);
          drawSpr(ctx, 'tile_blok_tanya', Math.floor(t * 3), 393, Math.round(226 + bobBlock));
          drawSpr(ctx, 'tile_blok_bata', 0, 441, 226);
          drawSpr(ctx, 'item_bintang_siber', Math.floor(t * 4), 400, Math.round(182 + bobBlock));

          // Ground tiles
          for (let gx = 0; gx < W; gx += 48) {
            drawSpr(ctx, 'tile_tanah_rumput', 0, gx, GROUND_Y);
            ctx.fillStyle = '#86EFAC';
            ctx.fillRect(gx, GROUND_Y + 48, 48, H - (GROUND_Y + 48));
          }

          // Animated Kira, Mochi & Ren
          const walkCycle = Math.floor(t * 4) % 2;
          const hop = Math.abs(Math.sin(t * 3.2)) * 8;
          drawSpr(ctx, 'char_mochi', walkCycle, 312, GROUND_Y - 14 * SCALE - hop * 0.5);
          drawKiraWithEquipment(
            ctx,
            walkCycle === 0 ? 0 : 4,
            372,
            GROUND_Y - 24 * SCALE - hop,
            SCALE,
            false,
            eqRef.current
          );
          drawSpr(ctx, 'char_ren', walkCycle, 444, GROUND_Y - 24 * SCALE);
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="relative pixel-panel rounded-3xl overflow-hidden bg-[#DDF2FD]">
        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          className="w-full h-auto block pixelated"
        />

        {/* Top-Right Compact Utility Icons */}
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <button
            onClick={onOpenParent}
            className="pixel-btn bg-white/95 hover:bg-[#EEF8FF] px-3 py-2 rounded-xl font-pixel text-[11px] flex items-center gap-1.5"
            title="Portal Orang Tua"
          >
            <Shield className="w-4 h-4 text-[#49639E]" />
            <span className="hidden sm:inline">ORANG TUA</span>
          </button>
          <button
            onClick={onToggleMute}
            className="pixel-btn bg-white/95 hover:bg-[#FFF5F8] p-2 rounded-xl"
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Centered Retro Mario-style Title Plaque & Buttons */}
        <div className="absolute inset-x-0 top-7 md:top-10 flex flex-col items-center text-center px-4 pointer-events-none">
          <div className="bg-[#FFFDF9]/95 border-4 border-[#3B2F4A] shadow-[0_6px_0_#3B2F4A] rounded-2xl px-7 py-3.5 md:px-10 md:py-4 pointer-events-auto">
            <h1 className="font-pixel text-3xl sm:text-5xl text-[#FF6B8B] tracking-wider drop-shadow-[2px_2px_0_#3B2F4A]">
              {(kiraName || 'KIRA').toUpperCase()}
            </h1>
            <p className="font-pixel text-[11px] sm:text-xs text-[#49639E] mt-1 tracking-widest">
              PENJELAJAH SIBER · SEKOLAH SAKURA
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
            <button
              onClick={onPlay}
              className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] text-[#3B2F4A] px-7 py-3.5 rounded-2xl font-pixel text-sm md:text-base flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <Play className="w-5 h-5 fill-current" />
              {hasProgress ? 'LANJUT MAIN' : 'MULAI MAIN'}
            </button>

            <button
              onClick={onOpenWorldCreator}
              className="pixel-btn bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#3B2F4A] px-5 py-3.5 rounded-2xl font-pixel text-xs md:text-sm flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Paintbrush className="w-4 h-4 text-[#0F766E]" />
              BUAT DUNIA
            </button>

            <button
              onClick={onOpenGallery}
              className="pixel-btn bg-white/95 hover:bg-[#FFF0F5] text-[#3B2F4A] px-5 py-3.5 rounded-2xl font-pixel text-xs md:text-sm flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Images className="w-4 h-4" />
              GALERI ASET
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
