import React, { useEffect, useRef } from 'react';
import { Play, Images, Shield, Volume2, VolumeX } from 'lucide-react';
import { renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { drawKiraWithEquipment, KiraEquipmentVisuals } from '../utils/kiraOverlayRenderer';

interface MarioTitleScreenProps {
  equipment: KiraEquipmentVisuals;
  muted: boolean;
  hasProgress: boolean;
  onPlay: () => void;
  onOpenGallery: () => void;
  onOpenParent: () => void;
  onToggleMute: () => void;
}

export function MarioTitleScreen({
  equipment,
  muted,
  hasProgress,
  onPlay,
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

          // Sky
          ctx.fillStyle = '#DDF2FD';
          ctx.fillRect(0, 0, W, H);

          // Clouds
          ctx.fillStyle = '#FFFFFF';
          for (let i = 0; i < 4; i++) {
            const cx = ((i * 230 + t * 14) % (W + 140)) - 90;
            const cy = 48 + (i % 2) * 34;
            ctx.fillRect(Math.round(cx), cy, 78, 22);
            ctx.fillRect(Math.round(cx + 16), cy - 14, 44, 16);
          }

          // Distant pastel hills
          ctx.fillStyle = '#C7F2D9';
          ctx.fillRect(40, 290, 240, 80);
          ctx.fillRect(90, 265, 140, 30);
          ctx.fillRect(490, 280, 270, 90);
          ctx.fillRect(550, 250, 150, 35);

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
              KIRA
            </h1>
            <p className="font-pixel text-[11px] sm:text-xs text-[#49639E] mt-1 tracking-widest">
              PENJELAJAH SIBER · SEKOLAH SAKURA
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
            <button
              onClick={onPlay}
              className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] text-[#3B2F4A] px-7 py-3.5 rounded-2xl font-pixel text-sm md:text-base flex items-center gap-2.5"
            >
              <Play className="w-5 h-5 fill-current" />
              {hasProgress ? 'LANJUT MAIN' : 'MULAI MAIN'}
            </button>

            <button
              onClick={onOpenGallery}
              className="pixel-btn bg-white/95 hover:bg-[#FFF0F5] text-[#3B2F4A] px-5 py-3.5 rounded-2xl font-pixel text-xs md:text-sm flex items-center gap-2"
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
