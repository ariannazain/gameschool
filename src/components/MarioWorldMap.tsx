import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Compass,
  Hammer,
  MonitorSmartphone,
  Play,
  ScrollText,
  Star,
  Wrench,
  Zap,
} from 'lucide-react';
import { LEVELS, LevelConfig, STAGE_ORDER, StageId } from '../game/levels';
import { getResolvedMainQuest, PlayerRpgState } from '../game/rpgTypes';
import { renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { drawKiraWithEquipment } from '../utils/kiraOverlayRenderer';
import { drawLivingSprite } from '../utils/seasonMotion';
import {
  DisplayOrientationMode,
  getOrientationShortLabel,
} from '../utils/studioNavigation';
import { soundFX } from '../audio/chiptune';

interface MarioWorldMapProps {
  rpgState: PlayerRpgState;
  selectedStage: StageId;
  customLevels?: Partial<Record<StageId, LevelConfig>>;
  isPortrait?: boolean;
  isDeveloperMode?: boolean;
  orientationMode?: DisplayOrientationMode;
  onCycleOrientation?: () => void;
  onSelectStage: (stage: StageId) => void;
  onEnterStage: (stage: StageId) => void;
  onOpenQuests: () => void;
  onOpenFastTravel: () => void;
  onOpenSkills: () => void;
  onOpenWardrobe: () => void;
  onOpenCraft: () => void;
  onOpenLegend: () => void;
  onOpenEditor: () => void;
  onBackTitle: () => void;
}

const NODE_COORDS: Record<StageId, { x: number; y: number; icon: string; label: string }> = {
  kelas: { x: 135, y: 270, icon: 'kelas_papan_tulis', label: '1. KELAS' },
  lapangan: { x: 315, y: 175, icon: 'lapangan_gerbang', label: '2. LAPANGAN' },
  kantin: { x: 495, y: 275, icon: 'kantin_konter', label: '3. KANTIN' },
  lab: { x: 665, y: 175, icon: 'lab_monitor_pc', label: '4. LAB TIK' },
};

export function MarioWorldMap({
  rpgState,
  selectedStage,
  customLevels,
  isPortrait = false,
  isDeveloperMode = false,
  orientationMode = 'auto',
  onCycleOrientation,
  onSelectStage,
  onEnterStage,
  onOpenQuests,
  onOpenFastTravel,
  onOpenSkills,
  onOpenWardrobe,
  onOpenCraft,
  onOpenLegend,
  onOpenEditor,
  onBackTitle,
}: MarioWorldMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapBoxRef = useRef<HTMLDivElement | null>(null);
  const viewMetricsRef = useRef<{ w: number; h: number; padX: number; padY: number }>({
    w: 800,
    h: 450,
    padX: 0,
    padY: 0,
  });
  const [hoveredStage, setHoveredStage] = useState<StageId | null>(null);

  const selectedRef = useRef(selectedStage);
  const rpgRef = useRef(rpgState);
  useEffect(() => {
    selectedRef.current = selectedStage;
  }, [selectedStage]);
  useEffect(() => {
    rpgRef.current = rpgState;
  }, [rpgState]);

  useEffect(() => {
    const box = mapBoxRef.current;
    if (!box) return;
    const syncSize = () => {
      const rect = box.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const scale = Math.min(rect.width / 800, rect.height / 450);
      const cw = Math.max(800, Math.round(rect.width / scale));
      const ch = Math.max(450, Math.round(rect.height / scale));
      viewMetricsRef.current = {
        w: cw,
        h: ch,
        padX: Math.round((cw - 800) / 2),
        padY: Math.round((ch - 450) / 2),
      };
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
    const onKey = (e: KeyboardEvent) => {
      const idx = STAGE_ORDER.indexOf(selectedRef.current);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        const next = STAGE_ORDER[Math.min(STAGE_ORDER.length - 1, idx + 1)];
        if (rpgRef.current.visitedStages.includes(next)) {
          soundFX.interact();
          onSelectStage(next);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        const prev = STAGE_ORDER[Math.max(0, idx - 1)];
        soundFX.interact();
        onSelectStage(prev);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (rpgRef.current.visitedStages.includes(selectedRef.current)) {
          onEnterStage(selectedRef.current);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onEnterStage, onSelectStage]);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    let kiraX = NODE_COORDS[selectedRef.current].x;
    let kiraY = NODE_COORDS[selectedRef.current].y;

    const drawSprCentered = (
      ctx: CanvasRenderingContext2D,
      id: string,
      frame: number,
      x: number,
      y: number,
      scale = 2,
      t = 0
    ) => {
      const spr = SPRITE_MAP[id];
      if (!spr) return;
      const c = renderSpriteToCanvas(spr, frame, scale);
      drawLivingSprite(ctx, id, frame, x - c.width / 2, y - c.height, { scale, time: t });
    };

    const render = (now: number) => {
      const t = Math.max(0, (now - start) / 1000);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const W = canvas.width || 800;
          const H = canvas.height || 450;
          const padX = Math.round((W - 800) / 2);
          const padY = Math.round((H - 450) / 2);

          const st = rpgRef.current;
          const target = NODE_COORDS[selectedRef.current];

          const dx = target.x - kiraX;
          const dy = target.y - kiraY;
          const moving = Math.hypot(dx, dy) > 3;
          kiraX += dx * 0.14;
          kiraY += dy * 0.14;

          const horizonY = Math.max(104, 104 + Math.round(padY * 0.55));
          const mapSky = ['#93C5FD', '#BAE6FD', '#DDF2FD', '#FEF3C7'];
          const bandH = Math.ceil(horizonY / mapSky.length);
          mapSky.forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.fillRect(0, i * bandH, W, bandH + 2);
          });
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(W - 90, 16, 30, 30);
          ctx.fillStyle = '#FFFFFF';
          const cloudCount = Math.ceil(W / 220) + 1;
          for (let i = 0; i < cloudCount; i++) {
            const cx = ((i * 220 + t * 10) % (W + 80)) - 60;
            const cy = 22 + (i % 2) * 20;
            ctx.fillRect(Math.round(cx), cy + 6, 56, 12);
            ctx.fillRect(Math.round(cx + 12), cy - 4, 32, 12);
          }

          ctx.fillStyle = '#A7F3D0';
          ctx.fillRect(0, horizonY - 22, W, 24);
          ctx.fillRect(padX + 40, horizonY - 34, 140, 14);
          ctx.fillRect(padX + 320, horizonY - 38, 180, 18);
          ctx.fillRect(padX + 600, horizonY - 32, 150, 12);

          ctx.fillStyle = '#DCFCE7';
          ctx.fillRect(0, horizonY, W, Math.max(0, H - horizonY));

          // Centered world elements inside padX / padY
          ctx.save();
          ctx.translate(padX, padY);

          ctx.fillStyle = '#BAE6FD';
          ctx.fillRect(285, 315, 110, 34);
          ctx.fillStyle = '#7DD3FC';
          ctx.fillRect(295, 322, 90, 20);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(306 + Math.round(Math.sin(t * 3) * 6), 328, 18, 3);

          ctx.fillStyle = '#BBF7D0';
          ctx.fillRect(55, 145, 165, 46);
          ctx.fillRect(435, 292, 185, 48);
          ctx.fillRect(585, 125, 175, 44);
          const sprFrame = Math.floor(t * 2.5);
          drawSprCentered(ctx, 'lapangan_pohon_sakura', sprFrame, 75, 170, 2, t);
          drawSprCentered(ctx, 'lapangan_pohon_sakura', sprFrame, 420, 155, 2, t);
          drawSprCentered(ctx, 'lapangan_pohon_sakura', sprFrame, 735, 345, 2, t);
          drawSprCentered(ctx, 'lapangan_bangku', sprFrame, 225, 345, 2, t);

          for (let i = 0; i < STAGE_ORDER.length - 1; i++) {
            const a = NODE_COORDS[STAGE_ORDER[i]];
            const b = NODE_COORDS[STAGE_ORDER[i + 1]];
            const unlocked = st.visitedStages.includes(STAGE_ORDER[i + 1]);
            const steps = 8;
            for (let s = 1; s < steps; s++) {
              const px = a.x + ((b.x - a.x) * s) / steps;
              const py = a.y + ((b.y - a.y) * s) / steps;
              ctx.fillStyle = unlocked ? '#FDE047' : '#CBD5E1';
              ctx.fillRect(Math.round(px - 5), Math.round(py - 5), 10, 10);
              ctx.strokeStyle = '#3B2F4A';
              ctx.lineWidth = 2;
              ctx.strokeRect(Math.round(px - 5), Math.round(py - 5), 10, 10);
            }
          }

          for (const id of STAGE_ORDER) {
            const node = NODE_COORDS[id];
            const visited = st.visitedStages.includes(id);
            const done = st.completedStages.includes(id);
            const isSelected = selectedRef.current === id;

            ctx.fillStyle = done ? '#4ADE80' : visited ? '#FF9EB5' : '#94A3B8';
            ctx.fillRect(node.x - 28, node.y - 12, 56, 24);
            ctx.strokeStyle = isSelected ? '#FDE047' : '#3B2F4A';
            ctx.lineWidth = isSelected ? 4 : 3;
            ctx.strokeRect(node.x - 28, node.y - 12, 56, 24);

            drawSprCentered(ctx, node.icon, Math.floor(t * 2.5), node.x, node.y - 18, 2, t);

            ctx.fillStyle = isSelected ? '#FDE047' : '#FFFDF9';
            ctx.fillRect(node.x - 56, node.y + 18, 112, 22);
            ctx.strokeStyle = '#3B2F4A';
            ctx.lineWidth = 2;
            ctx.strokeRect(node.x - 56, node.y + 18, 112, 22);
            ctx.fillStyle = '#3B2F4A';
            ctx.font = 'bold 11px Silkscreen, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(node.label, node.x, node.y + 33);

            if (done) {
              drawSprCentered(ctx, 'item_bintang_siber', Math.floor(t * 4), node.x + 36, node.y - 6, 2, t);
            }
          }

          const anim = moving ? 1 + (Math.floor(t * 8) % 2) : 0;
          const bob = moving ? 0 : Math.sin(t * 4) * 2;
          drawSprCentered(
            ctx,
            'char_mochi',
            moving ? Math.floor(t * 6) % 2 : 0,
            kiraX - 36,
            kiraY + 4,
            2,
            t
          );
          drawKiraWithEquipment(ctx, anim, kiraX - 20, kiraY - 48 + bob, 2, dx < -2, {
            makeup: st.equippedMakeup,
            head: st.equippedHead,
            glasses: st.equippedGlasses,
            bag: st.equippedBag,
            adat: st.equippedAdat,
            weapon: st.equippedWeapon,
          });

          const arrowBob = Math.sin(t * 6) * 4;
          ctx.fillStyle = '#FF6B8B';
          ctx.fillRect(target.x - 28, target.y - 98 + arrowBob, 56, 20);
          ctx.strokeStyle = '#3B2F4A';
          ctx.lineWidth = 2;
          ctx.strokeRect(target.x - 28, target.y - 98 + arrowBob, 56, 20);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px Silkscreen, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('MASUK', target.x, target.y - 84 + arrowBob);

          ctx.restore();
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  const toWorldPoint = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const m = viewMetricsRef.current;
    return {
      x: ((e.clientX - rect.left) / rect.width) * m.w - m.padX,
      y: ((e.clientY - rect.top) / rect.height) * m.h - m.padY,
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = toWorldPoint(e);

    for (const id of STAGE_ORDER) {
      const n = NODE_COORDS[id];
      if (Math.abs(x - n.x) < 62 && Math.abs(y - (n.y - 10)) < 68) {
        if (!rpgState.visitedStages.includes(id)) {
          soundFX.wrong();
          return;
        }
        if (selectedStage === id) {
          onEnterStage(id);
        } else {
          soundFX.interact();
          onSelectStage(id);
        }
        return;
      }
    }
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = toWorldPoint(e);

    let hit: StageId | null = null;
    for (const id of STAGE_ORDER) {
      const n = NODE_COORDS[id];
      if (Math.abs(x - n.x) < 62 && Math.abs(y - (n.y - 10)) < 68) {
        hit = id;
        break;
      }
    }
    setHoveredStage(hit);
  };

  const activeLevel = customLevels?.[selectedStage] ?? LEVELS[selectedStage];
  const activeQuest = getResolvedMainQuest(selectedStage, rpgState);
  const isUnlocked = rpgState.visitedStages.includes(selectedStage);

  return (
    <div className="w-full h-full flex flex-col gap-2">
      {/* Compact Demo Top Bar (All Unique Icons) */}
      <div className="pixel-panel rounded-2xl px-3 py-2 bg-[#FFFDF9] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onBackTitle}
            className="pixel-btn min-h-[42px] bg-[#F3EDF7] px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Kembali ke Beranda"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BERANDA</span>
          </button>
          <span className="font-pixel text-[10px] text-[#49639E] tabular-nums whitespace-nowrap">
            DEMO · <Star className="w-3.5 h-3.5 inline fill-[#FDE047] text-[#3B2F4A]" /> {rpgState.totalStars}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={onOpenQuests}
            title="Misi"
            className="pixel-btn min-w-[40px] min-h-[40px] bg-[#FEF3C7] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
          >
            <ScrollText className="w-3.5 h-3.5" />
            {!isPortrait && <span className="hidden md:inline">MISI</span>}
          </button>
          <button
            onClick={onOpenFastTravel}
            title="Peta Cepat"
            className="pixel-btn min-w-[40px] min-h-[40px] bg-[#DDF2FD] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
          >
            <Compass className="w-3.5 h-3.5" />
            {!isPortrait && <span className="hidden md:inline">PETA</span>}
          </button>
          <button
            onClick={onOpenSkills}
            title="Skill"
            className="pixel-btn min-w-[40px] min-h-[40px] bg-[#DCFCE7] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
          >
            <Zap className="w-3.5 h-3.5" />
            {!isPortrait && (
              <span className="hidden md:inline">
                SKILL{rpgState.skillPoints > 0 ? ` (${rpgState.skillPoints})` : ''}
              </span>
            )}
          </button>
          <button
            onClick={onOpenWardrobe}
            title="Tas & Adat"
            className="pixel-btn min-w-[40px] min-h-[40px] bg-[#FFE4EC] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
          >
            <Backpack className="w-3.5 h-3.5" />
            {!isPortrait && <span className="hidden md:inline">TAS</span>}
          </button>
          <button
            onClick={onOpenCraft}
            title="Tempa Pusaka"
            className="pixel-btn min-w-[40px] min-h-[40px] bg-[#FED7AA] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
          >
            <Wrench className="w-3.5 h-3.5" />
            {!isPortrait && <span className="hidden md:inline">TEMPA</span>}
          </button>
          <button
            onClick={onOpenLegend}
            title="Kitab Legenda"
            className="pixel-btn min-w-[40px] min-h-[40px] bg-[#E9D5FF] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {!isPortrait && <span className="hidden md:inline">KITAB</span>}
          </button>
          {onCycleOrientation && (
            <button
              onClick={onCycleOrientation}
              title={`Layar: ${getOrientationShortLabel(orientationMode)}`}
              className="pixel-btn min-w-[40px] min-h-[40px] bg-[#E0F2FE] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
            >
              <MonitorSmartphone className="w-3.5 h-3.5 text-[#0369A1]" />
            </button>
          )}
        </div>
      </div>

      {/* Zero-Scroll Full-Bleed Overworld Map Canvas */}
      <div
        ref={mapBoxRef}
        className="relative flex-1 min-h-0 pixel-panel rounded-3xl overflow-hidden bg-[#DCFCE7] flex items-center justify-center"
      >
        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          className={`w-full h-full block pixelated ${
            hoveredStage ? 'cursor-pointer' : 'cursor-default'
          }`}
        />
      </div>

      {/* Bottom Stage Action Strip */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="min-w-0">
          <p className="font-pixel text-[10px] text-[#BE185D] truncate">
            STAGE {activeLevel.stageNumber} · {activeQuest.targetName.toUpperCase()}
          </p>
          <h2 className="font-display text-base sm:text-lg font-bold leading-tight truncate">
            {activeLevel.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPortrait && (
            <div className="flex items-center gap-1">
              {STAGE_ORDER.map((sid, i) => (
                <button
                  key={sid}
                  onClick={() => onSelectStage(sid)}
                  className={`w-9 h-9 rounded-xl border-2 border-[#3B2F4A] font-pixel text-[10px] ${
                    selectedStage === sid ? 'bg-[#FF9EB5]' : 'bg-white'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
          {isDeveloperMode && (
            <button
              onClick={onOpenEditor}
              className="pixel-btn min-h-[44px] bg-[#CCFBF1] hover:bg-[#99F6E4] px-3.5 py-2 rounded-xl font-pixel text-[11px] flex items-center gap-1.5"
              title="Edit stage di Studio"
            >
              <Hammer className="w-4 h-4 text-[#0F766E]" />
              <span>EDIT</span>
            </button>
          )}
          <button
            disabled={!isUnlocked}
            onClick={() => onEnterStage(selectedStage)}
            className="pixel-btn min-h-[44px] bg-[#FDE047] hover:bg-[#FACC15] disabled:bg-[#E5E7EB] px-5 py-2 rounded-xl font-pixel text-xs flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isUnlocked ? 'MAIN' : 'TERKUNCI'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

