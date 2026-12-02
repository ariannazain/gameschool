import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Compass,
  Hammer,
  Play,
  ScrollText,
  Star,
  Zap,
} from 'lucide-react';
import { LEVELS, STAGE_ORDER, StageId } from '../game/levels';
import { PlayerRpgState } from '../game/rpgTypes';
import { renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { drawKiraWithEquipment } from '../utils/kiraOverlayRenderer';
import { soundFX } from '../audio/chiptune';

interface MarioWorldMapProps {
  rpgState: PlayerRpgState;
  selectedStage: StageId;
  onSelectStage: (stage: StageId) => void;
  onEnterStage: (stage: StageId) => void;
  onOpenQuests: () => void;
  onOpenFastTravel: () => void;
  onOpenSkills: () => void;
  onOpenWardrobe: () => void;
  onOpenCraft: () => void;
  onOpenLegend: () => void;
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
  onSelectStage,
  onEnterStage,
  onOpenQuests,
  onOpenFastTravel,
  onOpenSkills,
  onOpenWardrobe,
  onOpenCraft,
  onOpenLegend,
  onBackTitle,
}: MarioWorldMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredStage, setHoveredStage] = useState<StageId | null>(null);

  const selectedRef = useRef(selectedStage);
  const rpgRef = useRef(rpgState);
  useEffect(() => {
    selectedRef.current = selectedStage;
  }, [selectedStage]);
  useEffect(() => {
    rpgRef.current = rpgState;
  }, [rpgState]);

  // Keyboard navigation on World Map (Left/Right + Enter/Space)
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

  // Animated 2D Pixel Overworld Map Render
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    let kiraX = NODE_COORDS[selectedRef.current].x;
    let kiraY = NODE_COORDS[selectedRef.current].y;

    const drawSpr = (ctx: CanvasRenderingContext2D, id: string, frame: number, x: number, y: number, scale = 2) => {
      const spr = SPRITE_MAP[id];
      if (!spr) return;
      const c = renderSpriteToCanvas(spr, frame, scale);
      ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height));
    };

    const render = (now: number) => {
      const t = Math.max(0, (now - start) / 1000);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const st = rpgRef.current;
          const target = NODE_COORDS[selectedRef.current];

          // Smoothly walk Kira along the overworld map toward selected node
          const dx = target.x - kiraX;
          const dy = target.y - kiraY;
          const moving = Math.hypot(dx, dy) > 3;
          kiraX += dx * 0.14;
          kiraY += dy * 0.14;

          // Pastel grass & sky overworld backdrop
          ctx.fillStyle = '#DDF2FD';
          ctx.fillRect(0, 0, 800, 96);
          ctx.fillStyle = '#DCFCE7';
          ctx.fillRect(0, 96, 800, 354);

          // Decorative meadow patches & sakura trees
          ctx.fillStyle = '#BBF7D0';
          ctx.fillRect(60, 145, 160, 44);
          ctx.fillRect(360, 285, 190, 48);
          ctx.fillRect(590, 125, 170, 42);
          drawSpr(ctx, 'lapangan_pohon_sakura', 0, 75, 170, 2);
          drawSpr(ctx, 'lapangan_pohon_sakura', 0, 420, 155, 2);
          drawSpr(ctx, 'lapangan_pohon_sakura', 0, 735, 345, 2);
          drawSpr(ctx, 'lapangan_bangku', 0, 225, 345, 2);

          // Mario-style dotted path connecting 4 school nodes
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

          // Draw 4 Stage Nodes
          for (const id of STAGE_ORDER) {
            const node = NODE_COORDS[id];
            const visited = st.visitedStages.includes(id);
            const done = st.completedStages.includes(id);
            const isSelected = selectedRef.current === id;

            // Node Tile Pad
            ctx.fillStyle = done ? '#4ADE80' : visited ? '#FF9EB5' : '#94A3B8';
            ctx.fillRect(node.x - 28, node.y - 12, 56, 24);
            ctx.strokeStyle = isSelected ? '#FDE047' : '#3B2F4A';
            ctx.lineWidth = isSelected ? 4 : 3;
            ctx.strokeRect(node.x - 28, node.y - 12, 56, 24);

            // Mini landmark building sprite above pad
            drawSpr(ctx, node.icon, Math.floor(t * 2), node.x, node.y - 18, 2);

            // Stage Label Plate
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
              drawSpr(ctx, 'item_bintang_siber', Math.floor(t * 4), node.x + 36, node.y - 6, 2);
            }
          }

          // Kira & Mochi standing on the active map node
          const anim = moving ? 1 + (Math.floor(t * 8) % 2) : 0;
          const bob = moving ? 0 : Math.sin(t * 4) * 2;
          drawSpr(ctx, 'char_mochi', moving ? Math.floor(t * 6) % 2 : 0, kiraX - 36, kiraY + 4, 2);
          drawKiraWithEquipment(
            ctx,
            anim,
            kiraX - 20,
            kiraY - 48 + bob,
            2,
            dx < -2,
            {
              makeup: st.equippedMakeup,
              head: st.equippedHead,
              glasses: st.equippedGlasses,
              bag: st.equippedBag,
              adat: st.equippedAdat,
              weapon: st.equippedWeapon,
            }
          );

          // Bouncing "MAIN!" arrow pointer above selected node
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
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 450;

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
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 450;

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

  const activeLevel = LEVELS[selectedStage];
  const isUnlocked = rpgState.visitedStages.includes(selectedStage);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-3">
      {/* Compact Game Bar */}
      <div className="pixel-panel rounded-2xl px-4 py-2.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackTitle}
            className="pixel-btn bg-[#F3EDF7] px-3 py-1.5 rounded-xl font-pixel text-xs flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            JUDUL
          </button>
          <span className="font-pixel text-xs text-[#49639E] tabular-nums">
            LVL {rpgState.level} · <Star className="w-3.5 h-3.5 inline fill-[#FDE047] text-[#3B2F4A]" /> {rpgState.totalStars}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onOpenQuests} className="pixel-btn bg-[#FEF3C7] px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1">
            <ScrollText className="w-3.5 h-3.5" /> MISI
          </button>
          <button onClick={onOpenFastTravel} className="pixel-btn bg-[#DDF2FD] px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" /> FAST TRAVEL
          </button>
          <button onClick={onOpenSkills} className="pixel-btn bg-[#DCFCE7] px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" /> SKILL {rpgState.skillPoints > 0 ? `(${rpgState.skillPoints})` : ''}
          </button>
          <button onClick={onOpenWardrobe} className="pixel-btn bg-[#FFE4EC] px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1">
            <Backpack className="w-3.5 h-3.5" /> ADAT & TAS
          </button>
          <button onClick={onOpenCraft} className="pixel-btn bg-[#FED7AA] px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1">
            <Hammer className="w-3.5 h-3.5" /> TEMPA
          </button>
          <button onClick={onOpenLegend} className="pixel-btn bg-[#E9D5FF] px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> KITAB
          </button>
        </div>
      </div>

      {/* Playable Overworld Map Canvas */}
      <div className="relative pixel-panel rounded-3xl overflow-hidden bg-[#DCFCE7]">
        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          className={`w-full h-auto block pixelated ${hoveredStage ? 'cursor-pointer' : 'cursor-default'}`}
        />

        {/* Bottom Floating Stage Action Strip (Inside Map Viewport like Mario!) */}
        <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 bg-[#FFFDF9]/95 border-3 border-[#3B2F4A] rounded-2xl px-4 py-3">
          <div>
            <p className="font-pixel text-[11px] text-[#FF6B8B]">
              STAGE {activeLevel.stageNumber} · {activeLevel.subtitle.toUpperCase()}
            </p>
            <h2 className="font-display text-lg md:text-xl font-bold leading-tight">
              {activeLevel.title}
            </h2>
          </div>

          <button
            disabled={!isUnlocked}
            onClick={() => onEnterStage(selectedStage)}
            className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] disabled:bg-[#E5E7EB] px-6 py-3 rounded-xl font-pixel text-xs md:text-sm flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            {isUnlocked ? 'MASUK STAGE' : 'TERKUNCI'}
          </button>
        </div>
      </div>
    </div>
  );
}
