import React, { useEffect, useRef } from 'react';
import {
  KeyRound,
  LogOut,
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
  GAMER_HOME_FEATURES,
  PRIMARY_HOME_FEATURES,
  StudioFeatureId,
  getOrientationShortLabel,
} from '../utils/studioNavigation';
import { drawLivingSprite } from '../utils/seasonMotion';
import { soundFX } from '../audio/chiptune';

interface MarioTitleScreenProps {
  muted: boolean;
  isPortrait: boolean;
  orientationMode: DisplayOrientationMode;
  isDeveloperMode: boolean;
  projectCount: number;
  worldCount: number;
  onSelectFeature: (id: StudioFeatureId) => void;
  onOpenSearch: () => void;
  onOpenDeveloperGate: () => void;
  onSwitchToGamer: () => void;
  onCycleOrientation: () => void;
  onToggleMute: () => void;
}

export function MarioTitleScreen({
  muted,
  isPortrait,
  orientationMode,
  isDeveloperMode,
  projectCount,
  worldCount,
  onSelectFeature,
  onOpenSearch,
  onOpenDeveloperGate,
  onSwitchToGamer,
  onCycleOrientation,
  onToggleMute,
}: MarioTitleScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const dimsRef = useRef<{ w: number; h: number }>({ w: 800, h: 360 });

  useEffect(() => {
    const box = stageBoxRef.current;
    if (!box) return;
    const syncSize = () => {
      const rect = box.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const scale = Math.min(rect.width / 800, rect.height / 360);
      const cw = Math.max(800, Math.round(rect.width / scale));
      const ch = Math.max(360, Math.round(rect.height / scale));
      dimsRef.current = { w: cw, h: ch };
      const c = canvasRef.current;
      if (c && (c.width !== cw || c.height !== ch)) {
        c.width = cw;
        c.height = ch;
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const BASE_W = 800;
    const BASE_H = 360;
    const SCALE = 3;
    const BASE_GROUND_Y = 294;

    const render = (now: number) => {
      const t = Math.max(0, (now - start) / 1000);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const W = canvas.width || BASE_W;
          const H = canvas.height || BASE_H;
          const padX = Math.round((W - BASE_W) / 2);
          const padY = Math.round((H - BASE_H) / 2);
          const groundY = BASE_GROUND_Y + padY;

          // Sky bands across full edge-to-edge canvas
          const skyBands = ['#7DD3FC', '#BAE6FD', '#E0F2FE', '#FEF3C7'];
          const bandH = Math.ceil(Math.max(groundY, 120) / skyBands.length);
          skyBands.forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.fillRect(0, i * bandH, W, bandH + 2);
          });

          // Sun
          const sunX = Math.max(W - 146, 654 + padX);
          const sunY = Math.max(18, 24 + Math.round(padY * 0.4));
          ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
          ctx.fillRect(sunX, sunY, 58, 58);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(sunX + 12, sunY + 12, 34, 34);
          ctx.fillStyle = '#FFFBEB';
          ctx.fillRect(sunX + 20, sunY + 20, 18, 18);

          // Mount Rinjani Twin Peaks Pixel Silhouette (aligned to groundY)
          ctx.fillStyle = '#93C5FD';
          ctx.fillRect(padX + 50, groundY - 84, 220, 84);
          ctx.fillRect(padX + 92, groundY - 119, 136, 36);
          ctx.fillRect(padX + 130, groundY - 148, 62, 30);
          ctx.fillRect(padX + 460, groundY - 96, 260, 96);
          ctx.fillRect(padX + 505, groundY - 134, 170, 40);
          ctx.fillRect(padX + 548, groundY - 166, 84, 34);
          ctx.fillStyle = '#60A5FA';
          ctx.fillRect(padX + 566, groundY - 162, 48, 10);

          // Drifting Clouds across full width
          const cloudCount = Math.ceil(W / 225) + 1;
          for (let i = 0; i < cloudCount; i++) {
            const cx = ((i * 225 + t * 14) % (W + 140)) - 80;
            const cy = 34 + Math.round(padY * 0.35) + (i % 2) * 28;
            ctx.fillStyle = 'rgba(255,255,255,0.88)';
            ctx.fillRect(Math.round(cx), cy + 6, 76, 14);
            ctx.fillRect(Math.round(cx + 16), cy - 6, 44, 14);
          }

          // Pastel Foothills across full width
          ctx.fillStyle = '#BBF7D0';
          ctx.fillRect(0, groundY - 48, Math.max(310, padX + 310), 50);
          ctx.fillRect(padX + 430, groundY - 54, W - (padX + 430), 56);
          ctx.fillStyle = '#86EFAC';
          ctx.fillRect(padX + 210, groundY - 32, 260, 34);

          // Living Animated Scenery Props
          const frameStep = Math.floor(t * 2.5);
          drawLivingSprite(ctx, 'lapangan_pohon_sakura', frameStep, padX + 54, groundY - 36 * SCALE, {
            scale: SCALE,
            time: t,
          });
          drawLivingSprite(ctx, 'candi_gapura', frameStep, padX + 628, groundY - 32 * SCALE, {
            scale: SCALE,
            time: t,
          });

          // Interactive Maker Blocks & Star
          const bob = Math.sin(t * 3.4) * 4;
          drawLivingSprite(ctx, 'tile_blok_bata', frameStep, padX + 326, groundY - 128, {
            scale: SCALE,
            time: t,
          });
          drawLivingSprite(ctx, 'tile_blok_tanya', Math.floor(t * 3), padX + 374, Math.round(groundY - 128 + bob), {
            scale: SCALE,
            time: t,
          });
          drawLivingSprite(ctx, 'tile_blok_bata', frameStep, padX + 422, groundY - 128, {
            scale: SCALE,
            time: t,
          });
          drawLivingSprite(ctx, 'item_bintang_siber', Math.floor(t * 5), padX + 382, Math.round(groundY - 174 + bob), {
            scale: SCALE,
            time: t,
          });

          if (isDeveloperMode) {
            // Subtle blueprint grid lines visible only in Developer Workspace
            ctx.strokeStyle = 'rgba(15, 118, 110, 0.18)';
            ctx.lineWidth = 1;
            for (let gx = padX + 288; gx <= padX + 504; gx += 48) {
              ctx.beginPath();
              ctx.moveTo(gx, groundY - 184);
              ctx.lineTo(gx, groundY);
              ctx.stroke();
            }
          }

          // Animated Ground tiles covering full edge-to-edge width & bottom
          const groundSpr = SPRITE_MAP['tile_tanah_rumput'];
          const groundCanvas = groundSpr
            ? renderSpriteToCanvas(groundSpr, frameStep % groundSpr.frames.length, SCALE)
            : null;
          for (let gx = 0; gx < W + 48; gx += 48) {
            if (groundCanvas) {
              ctx.drawImage(groundCanvas, gx, groundY);
            }
            ctx.fillStyle = '#4ADE80';
            ctx.fillRect(gx, groundY + 48, 48, Math.max(0, H - (groundY + 48)));
          }

          // Animated Runner & Pet across full width
          const walk = Math.floor(t * 5) % 2;
          const runnerX = ((t * 58) % (W + 120)) - 60;
          const hop = Math.abs(Math.sin(t * 3.6)) * 6;
          drawLivingSprite(ctx, 'char_mochi', walk, runnerX - 48, groundY - 14 * SCALE - hop * 0.5, {
            scale: SCALE,
            time: t,
          });
          drawLivingSprite(ctx, 'char_kira', walk === 0 ? 0 : 4, runnerX, groundY - 24 * SCALE - hop, {
            scale: SCALE,
            time: t,
          });
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [isDeveloperMode]);

  const homeFeatures = isDeveloperMode ? PRIMARY_HOME_FEATURES : GAMER_HOME_FEATURES;

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 sm:gap-2.5">
      {/* Top Header Bar (Unique Utility Icons, Strict Workspace Separation) */}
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
              {isDeveloperMode ? 'STUDIO DEVELOPER' : 'ARCADE & GAME'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              soundFX.interact();
              onOpenSearch();
            }}
            className="pixel-btn min-h-[42px] px-2.5 sm:px-3 bg-[#FDE047] hover:bg-[#FACC15] rounded-xl font-pixel text-[10px] flex items-center gap-1.5"
            title={isDeveloperMode ? 'Cari fitur studio (/)' : 'Cari game (/)'}
            aria-label="Cari"
          >
            <Search className="w-4 h-4 text-[#3B2F4A]" />
            {!isPortrait && <span>CARI</span>}
          </button>

          <button
            onClick={() => {
              soundFX.interact();
              onCycleOrientation();
            }}
            className="pixel-btn min-h-[42px] px-2.5 bg-[#E0F2FE] hover:bg-[#BAE6FD] rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title={`Mode Layar: ${getOrientationShortLabel(orientationMode)}`}
            aria-label="Ubah orientasi layar"
          >
            <MonitorSmartphone className="w-4 h-4 text-[#0369A1]" />
            <span>{getOrientationShortLabel(orientationMode)}</span>
          </button>

          <button
            onClick={onToggleMute}
            className="pixel-btn min-w-[42px] min-h-[42px] bg-white hover:bg-[#FFF5F8] rounded-xl flex items-center justify-center"
            title={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#DC2626]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#3B2F4A]" />
            )}
          </button>

          {isDeveloperMode && (
            <button
              onClick={() => {
                soundFX.interact();
                onSelectFeature('parent_info');
              }}
              className="pixel-btn min-w-[42px] min-h-[42px] bg-[#F3EDF7] hover:bg-[#E7DDF0] rounded-xl flex items-center justify-center"
              title="Info & Pendamping"
              aria-label="Info"
            >
              <ShieldCheck className="w-4 h-4 text-[#49639E]" />
            </button>
          )}

          {isDeveloperMode ? (
            <button
              onClick={() => {
                soundFX.interact();
                onSwitchToGamer();
              }}
              className="pixel-btn min-h-[42px] px-2.5 bg-[#FFE4EC] hover:bg-[#FFCDD9] rounded-xl font-pixel text-[10px] flex items-center gap-1.5 text-[#BE185D]"
              title="Kembali ke Mode Gamer (kunci alat developer)"
            >
              <LogOut className="w-4 h-4" />
              {!isPortrait && <span>GAMER</span>}
            </button>
          ) : (
            <button
              onClick={() => {
                soundFX.interact();
                onOpenDeveloperGate();
              }}
              className="pixel-btn min-w-[42px] min-h-[42px] px-2.5 bg-[#CCFBF1] hover:bg-[#99F6E4] rounded-xl font-pixel text-[10px] flex items-center justify-center gap-1 text-[#0F766E]"
              title="Buka Workspace Developer (PIN)"
              aria-label="Workspace Developer"
            >
              <KeyRound className="w-4 h-4" />
              {!isPortrait && <span>STUDIO</span>}
            </button>
          )}
        </div>
      </header>

      {/* Center Live Pixel Preview Stage (Edge-to-Edge Full-Bleed) */}
      <div
        ref={stageBoxRef}
        className="relative flex-1 min-h-0 pixel-panel rounded-3xl overflow-hidden bg-[#BAE6FD] flex items-center justify-center"
      >
        <canvas
          ref={canvasRef}
          width={800}
          height={360}
          className="w-full h-full block pixelated"
        />

        {/* Minimal Floating Emblem */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-[#FFFDF9]/92 border-3 border-[#3B2F4A] shadow-[0_4px_0_#3B2F4A] rounded-2xl px-3.5 py-2 pointer-events-none">
          <p className="font-pixel text-xs sm:text-sm text-[#3B2F4A] tracking-wide">
            RINJANIPIXEL
          </p>
          <p className="font-pixel text-[9px] text-[#0F766E] tabular-nums">
            {isDeveloperMode ? `${projectCount} GAME · ${worldCount} DUNIA` : `${projectCount} GAME SIAP MAIN`}
          </p>
        </div>
      </div>

      {/* Bottom Launcher Grid: Gamer sees Play + Demo ONLY; Developer sees full 6 Studio Tools */}
      <nav
        aria-label={isDeveloperMode ? 'Menu utama studio' : 'Menu utama game'}
        className={`grid gap-2 sm:gap-2.5 shrink-0 ${
          isDeveloperMode
            ? isPortrait
              ? 'grid-cols-3'
              : 'grid-cols-3 sm:grid-cols-6'
            : 'grid-cols-2'
        }`}
      >
        {homeFeatures.map((feat) => {
          const Icon = feat.icon;
          return (
            <button
              key={feat.id}
              onClick={() => {
                soundFX.interact();
                onSelectFeature(feat.id);
              }}
              title={feat.hint}
              className={`pixel-btn min-h-[68px] sm:min-h-[76px] px-3 py-2.5 rounded-2xl flex ${
                isDeveloperMode ? 'flex-col' : 'flex-row sm:flex-col'
              } items-center justify-center gap-2 text-center ${feat.bgClass}`}
            >
              <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${feat.iconColorClass}`} />
              <span className="font-pixel text-[11px] sm:text-xs text-[#3B2F4A] leading-tight whitespace-nowrap">
                {feat.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

