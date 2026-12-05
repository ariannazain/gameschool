import React, { useEffect, useRef } from 'react';
import {
  MonitorSmartphone,
  Search,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import {
  DisplayOrientationMode,
  PRIMARY_HOME_FEATURES,
  StudioFeatureId,
  getOrientationShortLabel,
} from '../utils/studioNavigation';
import { soundFX } from '../audio/chiptune';

interface MarioTitleScreenProps {
  muted: boolean;
  isPortrait: boolean;
  orientationMode: DisplayOrientationMode;
  projectCount: number;
  worldCount: number;
  onSelectFeature: (id: StudioFeatureId) => void;
  onOpenSearch: () => void;
  onCycleOrientation: () => void;
  onToggleMute: () => void;
}

export function MarioTitleScreen({
  muted,
  isPortrait,
  orientationMode,
  projectCount,
  worldCount,
  onSelectFeature,
  onOpenSearch,
  onCycleOrientation,
  onToggleMute,
}: MarioTitleScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const W = 800;
    const H = 360;
    const SCALE = 3;
    const GROUND_Y = 294;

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

          // Sky bands
          const skyBands = ['#7DD3FC', '#BAE6FD', '#E0F2FE', '#FEF3C7'];
          const bandH = Math.ceil(GROUND_Y / skyBands.length);
          skyBands.forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.fillRect(0, i * bandH, W, bandH + 2);
          });

          // Sun
          ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
          ctx.fillRect(654, 24, 58, 58);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(666, 36, 34, 34);
          ctx.fillStyle = '#FFFBEB';
          ctx.fillRect(674, 44, 18, 18);

          // Mount Rinjani Twin Peaks Pixel Silhouette
          ctx.fillStyle = '#93C5FD';
          ctx.fillRect(50, 210, 220, 84);
          ctx.fillRect(92, 175, 136, 36);
          ctx.fillRect(130, 146, 62, 30);
          ctx.fillRect(460, 198, 260, 96);
          ctx.fillRect(505, 160, 170, 40);
          ctx.fillRect(548, 128, 84, 34);
          // Crater Lake glint
          ctx.fillStyle = '#60A5FA';
          ctx.fillRect(566, 132, 48, 10);

          // Drifting Clouds
          for (let i = 0; i < 4; i++) {
            const cx = ((i * 225 + t * 14) % (W + 140)) - 80;
            const cy = 34 + (i % 2) * 28;
            ctx.fillStyle = 'rgba(255,255,255,0.88)';
            ctx.fillRect(Math.round(cx), cy + 6, 76, 14);
            ctx.fillRect(Math.round(cx + 16), cy - 6, 44, 14);
          }

          // Pastel Foothills
          ctx.fillStyle = '#BBF7D0';
          ctx.fillRect(0, 246, 310, 50);
          ctx.fillRect(430, 240, 370, 56);
          ctx.fillStyle = '#86EFAC';
          ctx.fillRect(210, 262, 260, 34);

          // Scenery Props
          drawSpr(ctx, 'lapangan_pohon_sakura', 0, 54, GROUND_Y - 36 * SCALE);
          drawSpr(ctx, 'candi_gapura', 0, 628, GROUND_Y - 32 * SCALE);

          // Interactive Maker Blocks & Star
          const bob = Math.sin(t * 3.4) * 4;
          drawSpr(ctx, 'tile_blok_bata', 0, 326, 166);
          drawSpr(ctx, 'tile_blok_tanya', Math.floor(t * 3), 374, Math.round(166 + bob));
          drawSpr(ctx, 'tile_blok_bata', 0, 422, 166);
          drawSpr(ctx, 'item_bintang_siber', Math.floor(t * 5), 382, Math.round(120 + bob));

          // Mini blueprint grid lines on platform
          ctx.strokeStyle = 'rgba(15, 118, 110, 0.16)';
          ctx.lineWidth = 1;
          for (let gx = 288; gx <= 504; gx += 48) {
            ctx.beginPath();
            ctx.moveTo(gx, 110);
            ctx.lineTo(gx, GROUND_Y);
            ctx.stroke();
          }

          // Ground tiles
          for (let gx = 0; gx < W; gx += 48) {
            drawSpr(ctx, 'tile_tanah_rumput', 0, gx, GROUND_Y);
            ctx.fillStyle = '#4ADE80';
            ctx.fillRect(gx, GROUND_Y + 48, 48, H - (GROUND_Y + 48));
          }

          // Animated Builder Runner & Pet
          const walk = Math.floor(t * 5) % 2;
          const runnerX = ((t * 58) % (W + 120)) - 60;
          const hop = Math.abs(Math.sin(t * 3.6)) * 6;
          drawSpr(ctx, 'char_mochi', walk, runnerX - 48, GROUND_Y - 14 * SCALE - hop * 0.5);
          drawSpr(ctx, 'char_kira', walk === 0 ? 0 : 4, runnerX, GROUND_Y - 24 * SCALE - hop);
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={`w-full mx-auto flex flex-col justify-between gap-2.5 sm:gap-3 ${
        isPortrait
          ? 'max-w-[440px] h-[calc(100dvh-1.5rem)]'
          : 'max-w-5xl h-[calc(100dvh-1.5rem)] max-h-[680px]'
      }`}
    >
      {/* Top Studio Header Bar (Unique Utility Icons) */}
      <header className="pixel-panel rounded-2xl px-3 py-2 sm:px-4 bg-[#FFFDF9] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#0F766E] border-2 border-[#3B2F4A] flex items-center justify-center shrink-0">
            <span className="font-pixel text-sm text-[#FDE047]">R</span>
          </div>
          <div className="min-w-0 leading-none">
            <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#3B2F4A] truncate">
              RinjaniPixel
            </h1>
            <p className="font-pixel text-[9px] text-[#0F766E] tracking-wider mt-0.5 truncate">
              PLATFORMER MAKER
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              soundFX.interact();
              onOpenSearch();
            }}
            className="pixel-btn min-h-[44px] px-2.5 sm:px-3 bg-[#FDE047] hover:bg-[#FACC15] rounded-xl font-pixel text-[10px] flex items-center gap-1.5"
            title="Cari fitur apa saja (/)"
            aria-label="Cari fitur"
          >
            <Search className="w-4 h-4 text-[#3B2F4A]" />
            <span className={isPortrait ? 'hidden xs:inline' : 'inline'}>CARI</span>
          </button>

          <button
            onClick={() => {
              soundFX.interact();
              onCycleOrientation();
            }}
            className="pixel-btn min-h-[44px] px-2.5 bg-[#E0F2FE] hover:bg-[#BAE6FD] rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title={`Mode Layar: ${getOrientationShortLabel(orientationMode)} (klik untuk putar)`}
            aria-label="Ubah orientasi layar"
          >
            <MonitorSmartphone className="w-4 h-4 text-[#0369A1]" />
            <span>{getOrientationShortLabel(orientationMode)}</span>
          </button>

          <button
            onClick={onToggleMute}
            className="pixel-btn min-w-[44px] min-h-[44px] bg-white hover:bg-[#FFF5F8] rounded-xl flex items-center justify-center"
            title={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#DC2626]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#3B2F4A]" />
            )}
          </button>

          <button
            onClick={() => {
              soundFX.interact();
              onSelectFeature('parent_info');
            }}
            className="pixel-btn min-w-[44px] min-h-[44px] bg-[#F3EDF7] hover:bg-[#E7DDF0] rounded-xl flex items-center justify-center"
            title="Info & Pendamping"
            aria-label="Info"
          >
            <ShieldCheck className="w-4 h-4 text-[#49639E]" />
          </button>
        </div>
      </header>

      {/* Center Live Pixel Preview Stage (Flexible height to keep zero-scroll) */}
      <div className="relative flex-1 min-h-0 pixel-panel rounded-3xl overflow-hidden bg-[#BAE6FD] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={800}
          height={360}
          className="w-full h-full object-cover block pixelated"
        />

        {/* Minimal Floating Brand Emblem (Non-intrusive, 1-2 words) */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-[#FFFDF9]/92 border-3 border-[#3B2F4A] shadow-[0_4px_0_#3B2F4A] rounded-2xl px-3.5 py-2 pointer-events-none">
          <p className="font-pixel text-xs sm:text-sm text-[#3B2F4A] tracking-wide">
            RINJANIPIXEL
          </p>
          <p className="font-pixel text-[9px] text-[#0F766E] tabular-nums">
            {projectCount} GAME · {worldCount} DUNIA
          </p>
        </div>
      </div>

      {/* Bottom 6-Symbol Launcher Grid (All Unique Icons, 1-2 Words, Zero Scroll) */}
      <nav
        aria-label="Menu utama studio"
        className={`grid gap-2 sm:gap-2.5 shrink-0 ${
          isPortrait ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-6'
        }`}
      >
        {PRIMARY_HOME_FEATURES.map((feat) => {
          const Icon = feat.icon;
          return (
            <button
              key={feat.id}
              onClick={() => {
                soundFX.interact();
                onSelectFeature(feat.id);
              }}
              title={feat.hint}
              className={`pixel-btn min-h-[68px] sm:min-h-[78px] px-2 py-2.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center ${feat.bgClass}`}
            >
              <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${feat.iconColorClass}`} />
              <span className="font-pixel text-[10px] sm:text-[11px] text-[#3B2F4A] leading-tight whitespace-nowrap">
                {feat.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
