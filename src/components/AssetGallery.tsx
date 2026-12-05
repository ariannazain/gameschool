import React, { useState } from 'react';
import { ArrowLeft, Download, Grid, Layers, MonitorSmartphone, Play, Pause, Search } from 'lucide-react';
import { ALL_SPRITES } from '../assets/schoolSprites';
import {
  PixelSpriteDef,
  SpriteCategory,
  downloadCategorySheetPng,
  downloadSpritePng,
  getSpriteDimensions,
} from '../assets/pixelPalette';
import { PixelSpritePreview } from './PixelSpritePreview';
import {
  DisplayOrientationMode,
  getOrientationShortLabel,
} from '../utils/studioNavigation';
import { soundFX } from '../audio/chiptune';

const CATEGORIES: Array<'Semua' | SpriteCategory> = [
  'Semua',
  'Karakter',
  'Kelas',
  'Lapangan',
  'Kantin',
  'Lab',
  'Candi',
  'Kerajinan',
  'Platformer',
];

export function AssetGallery({
  onBack,
  isPortrait = false,
  orientationMode = 'auto',
  onCycleOrientation,
}: {
  onBack?: () => void;
  isPortrait?: boolean;
  orientationMode?: DisplayOrientationMode;
  onCycleOrientation?: () => void;
}) {
  const [category, setCategory] = useState<'Semua' | SpriteCategory>('Semua');
  const [exportScale, setExportScale] = useState<1 | 4 | 8>(8);
  const [searchQuery, setSearchQuery] = useState('');
  const [animateSprites, setAnimateSprites] = useState(true);
  const [selectedFrames, setSelectedFrames] = useState<Record<string, number>>({});

  const filtered = ALL_SPRITES.filter((s) => {
    const matchCat = category === 'Semua' || s.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const handleDownloadOne = (sprite: PixelSpriteDef) => {
    soundFX.coin();
    const frameIdx = selectedFrames[sprite.id] ?? 0;
    downloadSpritePng(sprite, frameIdx, exportScale);
  };

  const handleDownloadSheet = () => {
    soundFX.stageClear();
    downloadCategorySheetPng(category, filtered, Math.min(4, exportScale) as 1 | 4);
  };

  return (
    <div className={`w-full mx-auto space-y-4 pb-10 ${isPortrait ? 'max-w-[440px]' : 'max-w-6xl'}`}>
      {/* Gallery Header & Controls */}
      <div className="pixel-panel rounded-2xl p-4 sm:p-5 bg-[#FFFDF9] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="pixel-btn min-h-[42px] bg-[#F3EDF7] hover:bg-[#E7DDF0] px-3 py-2 rounded-xl font-pixel text-xs flex items-center gap-1.5 shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>BERANDA</span>
              </button>
            )}
            <div>
              <p className="font-pixel text-[10px] text-[#B45309]">GALERI ASET</p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#3B2F4A]">
                Sprite Pixel Art PNG
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onCycleOrientation && (
              <button
                onClick={onCycleOrientation}
                className="pixel-btn min-h-[42px] bg-[#E0F2FE] hover:bg-[#BAE6FD] px-2.5 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
                title={`Mode Layar: ${getOrientationShortLabel(orientationMode)}`}
              >
                <MonitorSmartphone className="w-4 h-4 text-[#0369A1]" />
                <span>{getOrientationShortLabel(orientationMode)}</span>
              </button>
            )}
            <button
              onClick={handleDownloadSheet}
              disabled={filtered.length === 0}
              className="pixel-btn min-h-[42px] bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#3B2F4A] px-4 py-2 rounded-xl font-pixel text-xs flex items-center gap-2 shrink-0 disabled:opacity-50"
            >
              <Layers className="w-4 h-4" />
              <span>SHEET ({filtered.length})</span>
            </button>
          </div>
        </div>

        {/* Filter Bar + Search + Export Scale */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-3 border-t-2 border-[#EFE7F6]">
          <div className="flex flex-wrap items-center gap-1.5 bg-[#F4EFF9] p-1.5 rounded-xl border-2 border-[#3B2F4A]/15">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  soundFX.interact();
                  setCategory(cat);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-[#3B2F4A] text-white'
                    : 'text-[#5C4B6E] hover:bg-white/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#5C4B6E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aset..."
                className="pl-9 pr-3 py-2 rounded-xl border-2 border-[#3B2F4A]/30 bg-white text-sm font-medium focus:outline-none focus:border-[#3B2F4A] w-44"
              />
            </div>

            <div className="flex items-center gap-1 bg-[#F4EFF9] p-1 rounded-xl border-2 border-[#3B2F4A]/15">
              <span className="text-[11px] font-bold text-[#5C4B6E] px-2">Skala PNG:</span>
              {([1, 4, 8] as const).map((sc) => (
                <button
                  key={sc}
                  onClick={() => setExportScale(sc)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold ${
                    exportScale === sc
                      ? 'bg-[#FF9EB5] text-[#3B2F4A] border border-[#3B2F4A]'
                      : 'text-[#5C4B6E] hover:bg-white'
                  }`}
                >
                  {sc}x
                </button>
              ))}
            </div>

            <button
              onClick={() => setAnimateSprites((a) => !a)}
              className="px-3 py-2 rounded-xl border-2 border-[#3B2F4A]/30 bg-white hover:bg-[#F9F5FF] text-xs font-bold flex items-center gap-1.5"
            >
              {animateSprites ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {animateSprites ? 'Animasi Aktif' : 'Animasi Jeda'}
            </button>
          </div>
        </div>
      </div>

      {/* Asset Cards Grid */}
      {filtered.length === 0 ? (
        <div className="pixel-panel rounded-2xl p-12 text-center bg-[#FFFDF9]">
          <Grid className="w-10 h-10 mx-auto text-[#94A3B8] mb-2" />
          <p className="font-display text-lg font-bold">Tidak ada aset yang cocok</p>
          <p className="text-sm text-[#5C4B6E]">Coba pilih kategori lain atau hapus kata kunci pencarian.</p>
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            isPortrait
              ? 'grid-cols-1'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}
        >
          {filtered.map((sprite) => {
            const dims = getSpriteDimensions(sprite.frames[0]);
            const manualFrame = selectedFrames[sprite.id];
            const previewScale = dims.width > 30 || dims.height > 30 ? 3 : 4;

            return (
              <div
                key={sprite.id}
                className="pixel-panel rounded-2xl p-4 bg-[#FFFDF9] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Metadata (Clean unboxed typography per design guidelines) */}
                  <div className="flex items-center justify-between text-xs text-[#5C4B6E] font-mono tabular-nums">
                    <span>{sprite.category}</span>
                    <span>
                      {dims.width}×{dims.height} px · {sprite.frames.length}f
                    </span>
                  </div>

                  {/* Transparent Checkerboard Sprite Preview */}
                  <div className="checkerboard-bg border-2 border-[#3B2F4A]/20 rounded-xl h-36 flex items-center justify-center p-2 overflow-hidden">
                    <PixelSpritePreview
                      sprite={sprite}
                      scale={previewScale}
                      animate={animateSprites && manualFrame === undefined}
                      frameOverride={manualFrame}
                    />
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-[#3B2F4A] leading-snug">
                      {sprite.name}
                    </h3>
                    <p className="text-xs text-[#5C4B6E] mt-0.5 leading-relaxed">{sprite.role}</p>
                    {sprite.interactiveHint && (
                      <p className="text-[11px] font-semibold text-[#49639E] mt-1.5">
                        Interaksi: {sprite.interactiveHint}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#EFE7F6]">
                  {/* Frame Selector for Multi-Frame Sprites */}
                  {sprite.frames.length > 1 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        onClick={() =>
                          setSelectedFrames((prev) => {
                            const next = { ...prev };
                            delete next[sprite.id];
                            return next;
                          })
                        }
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          manualFrame === undefined
                            ? 'bg-[#7DD3FC] text-[#3B2F4A]'
                            : 'bg-[#F4EFF9] text-[#5C4B6E]'
                        }`}
                      >
                        Auto
                      </button>
                      {sprite.frames.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() =>
                            setSelectedFrames((prev) => ({ ...prev, [sprite.id]: idx }))
                          }
                          className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
                            manualFrame === idx
                              ? 'bg-[#3B2F4A] text-white'
                              : 'bg-[#F4EFF9] text-[#5C4B6E] hover:bg-[#E7DDF0]'
                          }`}
                        >
                          F{idx + 1}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={() => handleDownloadOne(sprite)}
                    className="pixel-btn w-full bg-[#FDE047] hover:bg-[#FACC15] text-[#3B2F4A] py-2.5 px-3 rounded-xl font-pixel text-xs flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    UNDUH PNG ({exportScale}x)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
