import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Gamepad2,
  Hammer,
  MonitorSmartphone,
  PackageCheck,
  PackageOpen,
  Play,
  RotateCcw,
  Search,
  Trophy,
  Wand2,
} from 'lucide-react';
import {
  ArcadeRecordStore,
  COVER_THEMES,
  GameProjectEntry,
  formatSpeedrunTime,
} from '../game/gameProjects';
import { CustomWorldEntry } from '../game/customLevels';
import {
  DisplayOrientationMode,
  getOrientationShortLabel,
} from '../utils/studioNavigation';
import { soundFX } from '../audio/chiptune';

interface ArcadeHubScreenProps {
  projects: GameProjectEntry[];
  customWorlds: CustomWorldEntry[];
  arcadeRecords: ArcadeRecordStore;
  isPortrait?: boolean;
  isDeveloperMode?: boolean;
  orientationMode?: DisplayOrientationMode;
  onCycleOrientation?: () => void;
  onPlayProject: (project: GameProjectEntry) => void;
  onOpenProjectCover: (project: GameProjectEntry) => void;
  onEditProject: (project: GameProjectEntry) => void;
  onExportProjectCartridge: (project: GameProjectEntry) => void;
  onOpenImportCartridge: () => void;
  onCreateNewGame: () => void;
  onReseedDemos: () => void;
  onBack: () => void;
}

type ArcadeFilter = 'all' | 'demo' | 'custom';

export function ArcadeHubScreen({
  projects,
  customWorlds,
  arcadeRecords,
  isPortrait = false,
  isDeveloperMode = false,
  orientationMode = 'auto',
  onCycleOrientation,
  onPlayProject,
  onOpenProjectCover,
  onEditProject,
  onExportProjectCartridge,
  onOpenImportCartridge,
  onCreateNewGame,
  onReseedDemos,
  onBack,
}: ArcadeHubScreenProps) {
  const [filter, setFilter] = useState<ArcadeFilter>('all');
  const [query, setQuery] = useState('');

  const worldIdSet = useMemo(() => new Set(customWorlds.map((w) => w.id)), [customWorlds]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((proj) => {
      if (filter === 'demo' && !proj.isDemo) return false;
      if (filter === 'custom' && proj.isDemo) return false;
      if (!q) return true;
      return (
        proj.title.toLowerCase().includes(q) ||
        proj.author.toLowerCase().includes(q) ||
        (proj.category || '').toLowerCase().includes(q) ||
        proj.tagline.toLowerCase().includes(q)
      );
    });
  }, [filter, projects, query]);

  return (
    <div className="w-full space-y-3">
      {/* Top Bar (Unique Icons, Short 1-2 Word Labels) */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => {
              soundFX.interact();
              onBack();
            }}
            className="pixel-btn min-h-[44px] bg-[#F3EDF7] hover:bg-[#E9DDF2] px-3 py-2 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BERANDA</span>
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <Gamepad2 className="w-5 h-5 text-[#7C3AED] shrink-0" />
            <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#3B2F4A] truncate">
              Etalase Game
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDeveloperMode && (
            <>
              <button
                onClick={() => {
                  soundFX.interact();
                  onOpenImportCartridge();
                }}
                className="pixel-btn min-h-[44px] bg-[#BAE6FD] hover:bg-[#7DD3FC] text-[#3B2F4A] px-3 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="Impor Kartrid Game"
              >
                <PackageOpen className="w-4 h-4 text-[#0369A1]" />
                <span>IMPOR</span>
              </button>
              <button
                onClick={() => {
                  soundFX.interact();
                  onReseedDemos();
                }}
                className="pixel-btn min-h-[44px] bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#3B2F4A] px-3 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="Muat Ulang Demo Bawaan"
              >
                <RotateCcw className="w-4 h-4 text-[#B45309]" />
                <span>DEMO</span>
              </button>
              <button
                onClick={() => {
                  soundFX.interact();
                  onCreateNewGame();
                }}
                className="pixel-btn min-h-[44px] bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#3B2F4A] px-3.5 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="Buat Game Baru"
              >
                <Wand2 className="w-4 h-4 text-[#0F766E]" />
                <span>BUAT BARU</span>
              </button>
            </>
          )}
          {onCycleOrientation && (
            <button
              onClick={onCycleOrientation}
              className="pixel-btn min-h-[44px] bg-[#E0F2FE] hover:bg-[#BAE6FD] px-2.5 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1 shrink-0"
              title={`Mode Layar: ${getOrientationShortLabel(orientationMode)}`}
            >
              <MonitorSmartphone className="w-4 h-4 text-[#0369A1]" />
              <span>{getOrientationShortLabel(orientationMode)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Semua (${projects.length})` },
              { id: 'demo', label: `Demo (${projects.filter((p) => p.isDemo).length})` },
              { id: 'custom', label: `Karya (${projects.filter((p) => !p.isDemo).length})` },
            ] as Array<{ id: ArcadeFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                soundFX.interact();
                setFilter(tab.id);
              }}
              className={`pixel-btn min-h-[40px] px-3 py-1.5 rounded-xl font-pixel text-[10px] whitespace-nowrap shrink-0 ${
                filter === tab.id ? 'bg-[#3B2F4A] text-white' : 'bg-white text-[#3B2F4A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul game..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
          />
        </label>
      </div>

      {/* Arcade Grid */}
      {filteredProjects.length === 0 ? (
        <div className="pixel-panel rounded-3xl p-8 bg-[#FFFDF9] text-center space-y-4">
          <Gamepad2 className="w-10 h-10 mx-auto text-[#7C3AED]" />
          <h2 className="font-display text-lg font-bold text-[#3B2F4A]">Belum Ada Game</h2>
          {isDeveloperMode && (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={onCreateNewGame}
                className="pixel-btn min-h-[44px] bg-[#CCFBF1] hover:bg-[#99F6E4] px-5 py-2.5 rounded-xl font-pixel text-xs inline-flex items-center gap-1.5"
              >
                <Wand2 className="w-4 h-4 text-[#0F766E]" />
                <span>BUAT BARU</span>
              </button>
              <button
                onClick={onReseedDemos}
                className="pixel-btn min-h-[44px] bg-[#FEF3C7] hover:bg-[#FDE68A] px-5 py-2.5 rounded-xl font-pixel text-xs inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4 text-[#B45309]" />
                <span>MUAT DEMO</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          className={`grid gap-3.5 ${
            isPortrait ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}
        >
          {filteredProjects.map((proj) => {
            const theme =
              COVER_THEMES.find((t) => t.id === proj.coverThemeId) ?? COVER_THEMES[0];
            const validStages = proj.stages.filter((s) => worldIdSet.has(s.worldId));
            const record = arcadeRecords[proj.id];

            return (
              <div
                key={proj.id}
                className="pixel-panel rounded-2xl overflow-hidden bg-[#FFFDF9] flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`bg-gradient-to-br ${theme.gradientClass} px-4 py-3 border-b-3 border-[#3B2F4A]`}
                  >
                    <p className="font-pixel text-[9px] text-[#49639E] truncate">
                      {proj.isDemo ? 'DEMO' : 'KARYA'} · {proj.category || 'Petualangan'}
                    </p>
                    <h2 className="font-display text-lg font-extrabold text-[#3B2F4A] leading-snug truncate mt-0.5">
                      {proj.title}
                    </h2>
                    <p className="text-xs font-bold text-[#5C4B6E] truncate">
                      {proj.author || 'Kreator'} · {validStages.length} Stage
                    </p>
                  </div>

                  <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-[11px] font-bold text-[#3B2F4A] tabular-nums">
                    <span className="flex items-center gap-1 text-[#B45309]">
                      <Trophy className="w-3.5 h-3.5 text-[#F59E0B]" />
                      {record?.bestTimeMs
                        ? formatSpeedrunTime(record.bestTimeMs)
                        : record?.bestScore
                          ? `Skor ${record.bestScore}`
                          : 'Belum main'}
                    </span>
                    {record?.bestScore ? (
                      <span className="font-pixel text-[10px] text-[#49639E]">
                        {record.bestScore} ★
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Action Footer (Every button has a unique icon) */}
                <div className="px-3.5 pb-3.5 pt-1 flex items-center gap-2">
                  <button
                    disabled={validStages.length === 0}
                    onClick={() => {
                      soundFX.interact();
                      onPlayProject(proj);
                    }}
                    className="pixel-btn min-h-[44px] flex-1 bg-[#FDE047] hover:bg-[#FACC15] disabled:bg-[#E5E7EB] disabled:text-[#6B7280] text-[#3B2F4A] px-3 py-2 rounded-xl font-pixel text-[10px] flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>MAIN</span>
                  </button>
                  <button
                    onClick={() => {
                      soundFX.interact();
                      onOpenProjectCover(proj);
                    }}
                    className="pixel-btn min-h-[44px] bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#3B2F4A] px-3 py-2 rounded-xl font-pixel text-[10px] flex items-center justify-center gap-1"
                    title="Lihat sampul & stage"
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>SAMPUL</span>
                  </button>
                  {isDeveloperMode && (
                    <>
                      <button
                        onClick={() => {
                          soundFX.interact();
                          onEditProject(proj);
                        }}
                        className="pixel-btn min-w-[44px] min-h-[44px] bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#3B2F4A] rounded-xl flex items-center justify-center"
                        title="Edit di Studio"
                        aria-label="Edit Game"
                      >
                        <Hammer className="w-4 h-4 text-[#0F766E]" />
                      </button>
                      <button
                        onClick={() => {
                          soundFX.interact();
                          onExportProjectCartridge(proj);
                        }}
                        className="pixel-btn min-w-[44px] min-h-[44px] bg-[#BAE6FD] hover:bg-[#7DD3FC] text-[#3B2F4A] rounded-xl flex items-center justify-center"
                        title="Ekspor Kartrid Game"
                        aria-label="Ekspor Kartrid"
                      >
                        <PackageCheck className="w-4 h-4 text-[#0369A1]" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
