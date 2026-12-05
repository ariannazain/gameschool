import React, { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Eraser,
  PaintBucket,
  Paintbrush,
  Pipette,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  CUSTOM_SPRITE_ROLE_LABELS,
  CustomSpriteDef,
  CustomSpriteRole,
  PIXEL_EDITOR_SWATCHES,
  createBlankCustomSprite,
  createEmptyGrid16,
  invalidateCustomSpriteCache,
  renderCustomSpriteToCanvas,
} from '../game/customSprites';
import { soundFX } from '../audio/chiptune';

interface PixelArtEditorModalProps {
  sprites: CustomSpriteDef[];
  initialSpriteId?: string | null;
  onSaveSprite: (sprite: CustomSpriteDef) => void;
  onDeleteSprite: (spriteId: string) => void;
  onClose: () => void;
}

type PixelTool = 'brush' | 'eraser' | 'fill' | 'eyedropper';

const GRID_DIM = 16;
const CELL_PX = 20;
const EDITOR_PX = GRID_DIM * CELL_PX; // 320x320

function cloneFrames(frames: string[][][]): string[][][] {
  return frames.map((grid) =>
    Array.from({ length: GRID_DIM }, (_, r) =>
      Array.from({ length: GRID_DIM }, (_, c) => grid[r]?.[c] || '')
    )
  );
}

export function PixelArtEditorModal({
  sprites,
  initialSpriteId = null,
  onSaveSprite,
  onDeleteSprite,
  onClose,
}: PixelArtEditorModalProps) {
  const starterSprite =
    (initialSpriteId && sprites.find((s) => s.id === initialSpriteId)) ||
    sprites[0] ||
    createBlankCustomSprite('Karya Pixel Baruku', 'solid_block');

  const [selectedId, setSelectedId] = useState<string>(starterSprite.id);
  const [name, setName] = useState<string>(starterSprite.name);
  const [role, setRole] = useState<CustomSpriteRole>(starterSprite.role);
  const [frames, setFrames] = useState<string[][][]>(() => cloneFrames(starterSprite.frames));
  const [activeFrameIdx, setActiveFrameIdx] = useState<number>(0);
  const [tool, setTool] = useState<PixelTool>('brush');
  const [colorHex, setColorHex] = useState<string>(PIXEL_EDITOR_SWATCHES[0].hex);
  const [savedNotice, setSavedNotice] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const paintingRef = useRef(false);

  const loadSpriteIntoEditor = (sp: CustomSpriteDef) => {
    setSelectedId(sp.id);
    setName(sp.name);
    setRole(sp.role);
    setFrames(cloneFrames(sp.frames));
    setActiveFrameIdx(0);
    setSavedNotice(false);
  };

  // Render 16x16 editor canvas with checkerboard transparency & crisp grid lines
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grid = frames[activeFrameIdx] || createEmptyGrid16();
    ctx.clearRect(0, 0, EDITOR_PX, EDITOR_PX);

    for (let r = 0; r < GRID_DIM; r++) {
      for (let c = 0; c < GRID_DIM; c++) {
        const px = c * CELL_PX;
        const py = r * CELL_PX;
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFFFF' : '#F3EDF7';
        ctx.fillRect(px, py, CELL_PX, CELL_PX);
        const cellColor = grid[r]?.[c];
        if (cellColor) {
          ctx.fillStyle = cellColor;
          ctx.fillRect(px, py, CELL_PX, CELL_PX);
        }
      }
    }

    ctx.strokeStyle = 'rgba(59, 47, 74, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_DIM; i++) {
      const pos = i * CELL_PX + 0.5;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, EDITOR_PX);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(EDITOR_PX, pos);
      ctx.stroke();
    }
  }, [activeFrameIdx, frames]);

  // Live animated 3x preview (48x48)
  useEffect(() => {
    let timer = 0;
    let frameTick = 0;
    const drawPrev = () => {
      const prev = previewRef.current;
      if (!prev) return;
      const ctx = prev.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 64, 64);

      const tempDef: CustomSpriteDef = {
        id: `${selectedId}-live`,
        name,
        role,
        frames,
        updatedAt: Date.now(),
      };
      const rendered = renderCustomSpriteToCanvas(tempDef, frameTick % frames.length, 3);
      ctx.drawImage(rendered, 8, 8);
    };
    drawPrev();
    timer = window.setInterval(() => {
      frameTick += 1;
      drawPrev();
    }, 320);
    return () => window.clearInterval(timer);
  }, [frames, name, role, selectedId]);

  const applyCellAction = (row: number, col: number, isInitialClick: boolean) => {
    if (row < 0 || row >= GRID_DIM || col < 0 || col >= GRID_DIM) return;
    const curGrid = frames[activeFrameIdx] || createEmptyGrid16();

    if (tool === 'eyedropper') {
      const picked = curGrid[row]?.[col];
      if (picked) {
        setColorHex(picked);
        setTool('brush');
      }
      return;
    }

    if (tool === 'fill') {
      if (!isInitialClick) return;
      const targetColor = curGrid[row]?.[col] || '';
      const replacement = colorHex;
      if (targetColor === replacement) return;
      const nextGrid = curGrid.map((r) => [...r]);
      const stack: Array<[number, number]> = [[row, col]];
      const visited = new Set<string>();
      while (stack.length > 0) {
        const [cr, cc] = stack.pop()!;
        const key = `${cr},${cc}`;
        if (visited.has(key)) continue;
        visited.add(key);
        if (cr < 0 || cr >= GRID_DIM || cc < 0 || cc >= GRID_DIM) continue;
        if ((nextGrid[cr]?.[cc] || '') !== targetColor) continue;
        nextGrid[cr][cc] = replacement;
        stack.push([cr - 1, cc], [cr + 1, cc], [cr, cc - 1], [cr, cc + 1]);
      }
      setFrames((prev) => prev.map((g, i) => (i === activeFrameIdx ? nextGrid : g)));
      soundFX.interact();
      return;
    }

    const nextVal = tool === 'eraser' ? '' : colorHex;
    if ((curGrid[row]?.[col] || '') === nextVal) return;
    setFrames((prev) =>
      prev.map((g, idx) => {
        if (idx !== activeFrameIdx) return g;
        return g.map((rArr, rIdx) =>
          rIdx === row ? rArr.map((cell, cIdx) => (cIdx === col ? nextVal : cell)) : rArr
        );
      })
    );
  };

  const getCellFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    return {
      col: Math.floor(x / CELL_PX),
      row: Math.floor(y / CELL_PX),
    };
  };

  const handleCreateNew = () => {
    const blank = createBlankCustomSprite(`Sprite Kustom ${sprites.length + 1}`, 'solid_block');
    loadSpriteIntoEditor(blank);
  };

  const handleToggleFrame2 = () => {
    if (frames.length < 2) {
      const f1Copy = frames[0].map((r) => [...r]);
      setFrames([frames[0], f1Copy]);
      setActiveFrameIdx(1);
    } else {
      setFrames([frames[0]]);
      setActiveFrameIdx(0);
    }
  };

  const handleSave = () => {
    const cleaned: CustomSpriteDef = {
      id: selectedId,
      name: name.trim() || 'Sprite Kustom',
      role,
      frames: cloneFrames(frames),
      updatedAt: Date.now(),
    };
    invalidateCustomSpriteCache(cleaned.id);
    onSaveSprite(cleaned);
    soundFX.correct();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 flex items-center justify-center p-3 overflow-y-auto">
      <div className="pixel-panel bg-[#FFFDF9] rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b-3 border-[#3B2F4A] bg-[#FFE4EC]">
          <div className="min-w-0">
            <h2 className="font-pixel text-xs md:text-sm text-[#3B2F4A] truncate">
              EDITOR PIXEL ART 16×16
            </h2>
            <p className="text-xs font-bold text-[#64748B] truncate">
              Gambar blok, dekorasi, koin, atau musuh kustom untuk levelmu
            </p>
          </div>
          <button
            onClick={onClose}
            className="pixel-btn bg-white hover:bg-[#FFF0F5] w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            aria-label="Tutup Editor Pixel Art"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-[210px_1fr_240px] gap-4">
          {/* Left: Sprite Library */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel text-[10px] text-[#49639E]">KOLEKSI SPRITE</span>
              <button
                onClick={handleCreateNew}
                className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-2.5 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 whitespace-nowrap min-h-[36px]"
              >
                <Plus className="w-3.5 h-3.5" /> BARU
              </button>
            </div>
            <div className="flex flex-col gap-1.5 max-h-[340px] overflow-y-auto pr-1">
              {sprites.map((sp) => {
                const isSel = sp.id === selectedId;
                return (
                  <button
                    key={sp.id}
                    onClick={() => loadSpriteIntoEditor(sp)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl border-2 border-[#3B2F4A] flex items-center justify-between gap-2 transition-colors min-h-[42px] ${
                      isSel ? 'bg-[#FEF3C7]' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-[#3B2F4A] truncate">{sp.name}</p>
                      <p className="text-[10px] text-[#64748B] truncate">
                        {CUSTOM_SPRITE_ROLE_LABELS[sp.role]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            {sprites.some((s) => s.id === selectedId) && (
              <button
                onClick={() => {
                  onDeleteSprite(selectedId);
                  const next = sprites.find((s) => s.id !== selectedId);
                  if (next) loadSpriteIntoEditor(next);
                  else handleCreateNew();
                }}
                className="pixel-btn bg-[#FEE2E2] hover:bg-[#FECACA] px-3 py-2 rounded-xl font-pixel text-[9px] text-[#B91C1C] flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[40px]"
              >
                <Trash2 className="w-3.5 h-3.5" /> HAPUS SPRITE INI
              </button>
            )}
          </div>

          {/* Center: 16x16 Pixel Canvas + Frame Controls */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {(
                [
                  { id: 'brush', label: 'Kuas', Icon: Paintbrush },
                  { id: 'eraser', label: 'Hapus', Icon: Eraser },
                  { id: 'fill', label: 'Cat Ember', Icon: PaintBucket },
                  { id: 'eyedropper', label: 'Ambil Warna', Icon: Pipette },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTool(item.id)}
                  className={`pixel-btn px-2.5 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 whitespace-nowrap min-h-[38px] ${
                    tool === item.id ? 'bg-[#FDE047] text-[#3B2F4A]' : 'bg-white text-[#5B4D6B]'
                  }`}
                >
                  <item.Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              ))}
            </div>

            <div className="border-3 border-[#3B2F4A] rounded-xl overflow-hidden shadow-[0_4px_0_#3B2F4A] bg-white">
              <canvas
                ref={canvasRef}
                width={EDITOR_PX}
                height={EDITOR_PX}
                onPointerDown={(e) => {
                  paintingRef.current = true;
                  const cell = getCellFromPointer(e);
                  if (cell) applyCellAction(cell.row, cell.col, true);
                }}
                onPointerMove={(e) => {
                  if (!paintingRef.current) return;
                  const cell = getCellFromPointer(e);
                  if (cell) applyCellAction(cell.row, cell.col, false);
                }}
                onPointerUp={() => {
                  paintingRef.current = false;
                }}
                onPointerLeave={() => {
                  paintingRef.current = false;
                }}
                className="w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] block cursor-crosshair touch-none pixelated"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {frames.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveFrameIdx(idx)}
                  className={`pixel-btn px-3 py-1.5 rounded-xl font-pixel text-[9px] whitespace-nowrap min-h-[38px] ${
                    activeFrameIdx === idx ? 'bg-[#DDF2FD] text-[#0369A1]' : 'bg-white text-[#5B4D6B]'
                  }`}
                >
                  FRAME {idx + 1}
                </button>
              ))}
              <button
                onClick={handleToggleFrame2}
                className="pixel-btn bg-[#F3E8FF] hover:bg-[#E9D5FF] px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 whitespace-nowrap min-h-[38px]"
              >
                <Copy className="w-3.5 h-3.5" />
                {frames.length < 2 ? '+ FRAME ANIMASI 2' : 'HAPUS FRAME 2'}
              </button>
              <button
                onClick={() =>
                  setFrames((prev) =>
                    prev.map((g, i) => (i === activeFrameIdx ? createEmptyGrid16() : g))
                  )
                }
                className="pixel-btn bg-white hover:bg-[#FEE2E2] px-3 py-1.5 rounded-xl font-pixel text-[9px] whitespace-nowrap min-h-[38px]"
              >
                BERSIHKAN
              </button>
            </div>
          </div>

          {/* Right: Palette, Properties, Live Preview & Save */}
          <div className="flex flex-col gap-3">
            <div className="border-2 border-[#3B2F4A] rounded-xl p-2.5 bg-[#FFF8ED] flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl border-2 border-[#3B2F4A] bg-white flex items-center justify-center shrink-0">
                <canvas ref={previewRef} width={64} height={64} className="w-16 h-16 pixelated" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-pixel text-[9px] text-[#49639E]">PRATINJAU LANGSUNG</p>
                <p className="text-xs font-bold text-[#3B2F4A] truncate">{name || 'Sprite'}</p>
                <p className="text-[11px] font-bold text-[#64748B]">
                  16×16 px · {frames.length} frame
                </p>
              </div>
            </div>

            <div>
              <label className="block font-pixel text-[9px] text-[#49639E] mb-1">NAMA SPRITE</label>
              <input
                type="text"
                value={name}
                maxLength={28}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
              />
            </div>

            <div>
              <label className="block font-pixel text-[9px] text-[#49639E] mb-1">
                PERAN DI GAMEPLAY
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as CustomSpriteRole)}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
              >
                {(Object.keys(CUSTOM_SPRITE_ROLE_LABELS) as CustomSpriteRole[]).map((rk) => (
                  <option key={rk} value={rk}>
                    {CUSTOM_SPRITE_ROLE_LABELS[rk]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-pixel text-[9px] text-[#49639E]">PALET WARNA</span>
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#3B2F4A] cursor-pointer">
                  <span>Kustom</span>
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => {
                      setColorHex(e.target.value);
                      if (tool === 'eraser') setTool('brush');
                    }}
                    className="w-7 h-6 rounded border border-[#3B2F4A] cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {PIXEL_EDITOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.name}
                    onClick={() => {
                      setColorHex(sw.hex);
                      if (tool === 'eraser') setTool('brush');
                    }}
                    className={`h-7 rounded-lg border-2 transition-transform ${
                      colorHex.toLowerCase() === sw.hex.toLowerCase() && tool !== 'eraser'
                        ? 'border-[#3B2F4A] scale-105 ring-2 ring-[#FDE047]'
                        : 'border-[#3B2F4A]/40'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={handleSave}
              className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-4 py-2.5 rounded-xl font-pixel text-[11px] flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px] mt-auto"
            >
              <Save className="w-4 h-4" />
              {savedNotice ? 'TERSIMPAN!' : 'SIMPAN SPRITE'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
