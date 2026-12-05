import React from 'react';
import {
  ArrowLeft,
  Flag,
  Gamepad2,
  Hammer,
  Heart,
  Layers,
  MonitorSmartphone,
  PackageCheck,
  Play,
  Star,
  Swords,
  Timer,
  Trophy,
  User,
} from 'lucide-react';
import {
  ArcadeRecordEntry,
  COVER_THEMES,
  GameProjectEntry,
  formatSpeedrunTime,
} from '../game/gameProjects';
import { CustomWorldEntry } from '../game/customLevels';
import { WinConditionType } from '../game/levels';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { KiraEquippedPreview } from './KiraEquippedPreview';
import { PixelSpritePreview } from './PixelSpritePreview';
import {
  DisplayOrientationMode,
  getOrientationShortLabel,
} from '../utils/studioNavigation';
import { soundFX } from '../audio/chiptune';

interface GameCoverScreenProps {
  project: GameProjectEntry;
  customWorlds: CustomWorldEntry[];
  arcadeRecord?: ArcadeRecordEntry;
  isPortrait?: boolean;
  isDeveloperMode?: boolean;
  orientationMode?: DisplayOrientationMode;
  onCycleOrientation?: () => void;
  onPlayStageIndex: (idx: number) => void;
  onEditProject: () => void;
  onExportCartridge?: (project: GameProjectEntry) => void;
  onBack: () => void;
}

const WIN_CONDITION_LABELS: Record<WinConditionType, { label: string; icon: React.ReactNode }> = {
  reach_flag: { label: 'Bendera Akhir', icon: <Flag className="w-3.5 h-3.5 text-[#16A34A]" /> },
  collect_all_stars: { label: 'Semua Bintang', icon: <Star className="w-3.5 h-3.5 text-[#D97706]" /> },
  defeat_all_bosses: { label: 'Kalahkan Boss', icon: <Swords className="w-3.5 h-3.5 text-[#DC2626]" /> },
  survival: { label: 'Bertahan Hidup', icon: <Timer className="w-3.5 h-3.5 text-[#0284C7]" /> },
};

export function GameCoverScreen({
  project,
  customWorlds,
  arcadeRecord,
  isPortrait = false,
  isDeveloperMode = false,
  orientationMode = 'auto',
  onCycleOrientation,
  onPlayStageIndex,
  onEditProject,
  onExportCartridge,
  onBack,
}: GameCoverScreenProps) {
  const theme = COVER_THEMES.find((t) => t.id === project.coverThemeId) ?? COVER_THEMES[0];

  const resolvedStages = project.stages.map((stageRef, idx) => {
    const world = customWorlds.find((w) => w.id === stageRef.worldId) || null;
    return {
      idx,
      stageRef,
      world,
      title: stageRef.titleOverride?.trim() || world?.name || '(Stage Terhapus)',
    };
  });

  const validStages = resolvedStages.filter((s) => Boolean(s.world));
  const validStageCount = validStages.length;
  const firstValidIdx = validStages[0]?.idx ?? 0;

  return (
    <div className="w-full space-y-3.5">
      {/* Top Action Bar */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            soundFX.interact();
            onBack();
          }}
          className="pixel-btn min-h-[44px] bg-[#F3EDF7] hover:bg-[#E9DDF2] px-3.5 py-2 rounded-xl font-pixel text-xs flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>KEMBALI</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {isDeveloperMode && onExportCartridge && (
            <button
              onClick={() => {
                soundFX.interact();
                onExportCartridge(project);
              }}
              className="pixel-btn min-h-[44px] bg-[#BAE6FD] hover:bg-[#7DD3FC] text-[#3B2F4A] px-3 py-2 rounded-xl font-pixel text-[11px] flex items-center gap-1.5"
              title="Ekspor Kartrid Game"
            >
              <PackageCheck className="w-4 h-4 text-[#0369A1]" />
              <span>EKSPOR</span>
            </button>
          )}
          {isDeveloperMode && (
            <button
              onClick={() => {
                soundFX.interact();
                onEditProject();
              }}
              className="pixel-btn min-h-[44px] bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#3B2F4A] px-3.5 py-2 rounded-xl font-pixel text-[11px] flex items-center gap-1.5"
              title="Edit di Studio"
            >
              <Hammer className="w-4 h-4 text-[#0F766E]" />
              <span>EDIT</span>
            </button>
          )}
          {onCycleOrientation && (
            <button
              onClick={onCycleOrientation}
              className="pixel-btn min-h-[44px] bg-[#E0F2FE] hover:bg-[#BAE6FD] px-2.5 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1"
              title={`Layar: ${getOrientationShortLabel(orientationMode)}`}
            >
              <MonitorSmartphone className="w-4 h-4 text-[#0369A1]" />
              <span>{getOrientationShortLabel(orientationMode)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Standalone Game Cover Hero */}
      <div
        className={`pixel-panel rounded-3xl overflow-hidden bg-gradient-to-br ${theme.gradientClass} p-5 sm:p-6`}
      >
        <div
          className={`grid gap-5 items-center ${
            isPortrait ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
          }`}
        >
          <div className={isPortrait ? 'space-y-3' : 'md:col-span-7 space-y-3.5'}>
            <p className="font-pixel text-[10px] text-[#49639E] flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
              <span>
                {project.isDemo ? 'DEMO' : 'KARYA'} · {validStageCount} STAGE
              </span>
            </p>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#3B2F4A] leading-tight">
                {project.title}
              </h1>
              <p className="font-pixel text-[10px] mt-1 flex flex-wrap items-center gap-3 text-[#49639E] tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  {project.author || 'Kreator'}
                </span>
                {arcadeRecord && (
                  <span className="inline-flex items-center gap-1 text-[#B45309]">
                    <Trophy className="w-3.5 h-3.5 text-[#F59E0B]" />
                    {formatSpeedrunTime(arcadeRecord.bestTimeMs)} · {arcadeRecord.bestScore} ★
                  </span>
                )}
              </p>
            </div>

            {project.tagline && (
              <p className="text-xs sm:text-sm text-[#3B2F4A]/90 bg-white/80 border-2 border-[#3B2F4A]/20 rounded-2xl p-3 line-clamp-2">
                {project.tagline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                disabled={validStageCount === 0}
                onClick={() => {
                  soundFX.interact();
                  onPlayStageIndex(firstValidIdx);
                }}
                className="pixel-btn min-h-[48px] bg-[#FDE047] hover:bg-[#FACC15] disabled:bg-[#E5E7EB] disabled:text-[#6B7280] text-[#3B2F4A] px-6 py-3 rounded-2xl font-pixel text-sm flex items-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>MULAI MAIN</span>
              </button>
            </div>
          </div>

          {/* Hero & Companion Showcase Box */}
          <div className={isPortrait ? '' : 'md:col-span-5'}>
            <div className="bg-[#FFFDF9]/95 border-3 border-[#3B2F4A] rounded-3xl p-4 shadow-[0_5px_0_#3B2F4A] text-center space-y-2.5">
              <div className="flex items-end justify-center gap-4 py-2 bg-[#EEF8FF]/70 border-2 border-[#3B2F4A]/20 rounded-2xl">
                <KiraEquippedPreview
                  equipment={{
                    makeup: 'none',
                    head: project.hero.head || 'sakura_clip',
                    glasses: 'none',
                    bag: 'none',
                    adat: project.hero.adat || 'seragam_sakura',
                    weapon: 'none',
                  }}
                  heroTint={
                    project.hero.outfitTintHex
                      ? { outfitColor: project.hero.outfitTintHex }
                      : undefined
                  }
                  scale={3}
                />
                {SPRITE_MAP['char_mochi'] && (
                  <PixelSpritePreview sprite={SPRITE_MAP['char_mochi']} scale={2.5} />
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <div className="bg-white border-2 border-[#3B2F4A] rounded-xl px-2.5 py-1.5">
                  <p className="font-pixel text-[9px] text-[#6384C6]">HERO</p>
                  <p className="font-display font-bold text-xs truncate">
                    {project.hero.heroName || 'Hero'}
                  </p>
                </div>
                <div className="bg-white border-2 border-[#3B2F4A] rounded-xl px-2.5 py-1.5">
                  <p className="font-pixel text-[9px] text-[#16A34A]">PENDAMPING</p>
                  <p className="font-display font-bold text-xs truncate">
                    {project.hero.petName || 'Mochi'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ordered Multi-Level Stage List */}
      <div className="pixel-panel rounded-3xl p-4 sm:p-5 bg-[#FFFDF9] space-y-3">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#EFE7F6] pb-2.5">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4" style={{ color: theme.accentHex }} />
            <h2 className="font-pixel text-xs text-[#3B2F4A]">
              STAGE ({resolvedStages.length})
            </h2>
          </div>
        </div>

        {resolvedStages.length === 0 ? (
          <div className="bg-[#FFF8ED] border-2 border-dashed border-[#3B2F4A]/30 rounded-2xl p-5 text-center space-y-3">
            <p className="text-xs font-bold text-[#4B3F5A]">Belum ada stage.</p>
            {isDeveloperMode && (
              <button
                onClick={onEditProject}
                className="pixel-btn min-h-[44px] bg-[#CCFBF1] hover:bg-[#99F6E4] px-5 py-2 rounded-xl font-pixel text-xs inline-flex items-center gap-2"
              >
                <Hammer className="w-4 h-4 text-[#0F766E]" />
                <span>ATUR STAGE</span>
              </button>
            )}
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              isPortrait ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {resolvedStages.map(({ idx, world, title }) => {
              const winType: WinConditionType = world?.level.rules?.winCondition || 'reach_flag';
              const winMeta = WIN_CONDITION_LABELS[winType];
              const hearts = world?.level.rules?.startingHearts ?? 5;

              return (
                <div
                  key={`${idx}-${title}`}
                  className={`border-3 border-[#3B2F4A] rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 ${
                    world
                      ? 'bg-white shadow-[0_3px_0_#3B2F4A]'
                      : 'bg-[#F3F4F6] opacity-75'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel text-[10px] px-2 py-0.5 rounded-lg border-2 border-[#3B2F4A] bg-[#FEF3C7] text-[#3B2F4A] tabular-nums">
                        STAGE {idx + 1}
                      </span>
                      {world && (
                        <span
                          className="w-4 h-4 rounded-md border-2 border-[#3B2F4A] shrink-0"
                          style={{ backgroundColor: world.level.skyColor }}
                        />
                      )}
                    </div>

                    <h3 className="font-display font-bold text-sm text-[#3B2F4A] truncate">
                      {title}
                    </h3>

                    {world && (
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#4B3F5A] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          {winMeta.icon}
                          <span>{winMeta.label}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Heart className="w-3 h-3 fill-[#EF4444] text-[#EF4444]" />
                          {hearts}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    disabled={!world}
                    onClick={() => {
                      soundFX.interact();
                      onPlayStageIndex(idx);
                    }}
                    className="pixel-btn min-h-[44px] w-full bg-[#FDE047] hover:bg-[#FACC15] disabled:bg-[#E5E7EB] disabled:text-[#6B7280] text-[#3B2F4A] px-3 py-2 rounded-xl font-pixel text-[11px] flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{world ? 'MAIN' : 'KOSONG'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
