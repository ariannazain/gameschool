import React from 'react';
import { BookOpen, CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import { LEVELS, StageId } from '../game/levels';
import { LOCAL_LEGENDS, MATERIALS_INFO, PlayerRpgState } from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface LegendGuideModalProps {
  rpgState: PlayerRpgState;
  currentStage: StageId;
  onReadLegend: (legendId: string) => void;
  onClose: () => void;
}

export function LegendGuideModal({
  rpgState,
  currentStage,
  onReadLegend,
  onClose,
}: LegendGuideModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-5">
        <button
          onClick={onClose}
          className="sticky top-0 float-right w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup kitab legenda"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <p className="font-pixel text-xs text-[#7C3AED] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            KITAB LEGENDA LOKAL SAKURA
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">
            Cerita Rakyat & Rahasia Tersembunyi
          </h2>
        </div>

        <div className="space-y-4">
          {LOCAL_LEGENDS.map((leg) => {
            const isRead = rpgState.readLegends.includes(leg.id);
            const isSolved = rpgState.discoveredSecrets.includes(leg.id);
            const isHere = leg.stageId === currentStage;
            const mat = MATERIALS_INFO[leg.rewardMaterial.id];

            return (
              <div
                key={leg.id}
                className={`border-3 border-[#3B2F4A] rounded-2xl p-4 space-y-3 ${
                  isSolved
                    ? 'bg-[#DCFCE7]'
                    : isHere
                      ? 'bg-[#FEF9C3]'
                      : 'bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-pixel text-[10px] text-[#49639E]">
                      {LEVELS[leg.stageId].title.toUpperCase()} {isHere ? '· LOKASI SAAT INI' : ''}
                    </p>
                    <h3 className="font-display font-bold text-lg">{leg.title}</h3>
                  </div>

                  {isSolved ? (
                    <span className="font-pixel text-[11px] text-[#166534] flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> RAHASIA TERBUKA
                    </span>
                  ) : isRead ? (
                    <span className="font-pixel text-[11px] text-[#92400E] flex items-center gap-1">
                      <Compass className="w-4 h-4" /> PETUNJUK AKTIF
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        soundFX.interact();
                        onReadLegend(leg.id);
                      }}
                      className="pixel-btn bg-[#D8B4FE] hover:bg-[#C084FC] px-3 py-1.5 rounded-xl font-pixel text-[11px]"
                    >
                      BACA & BUKA PETUNJUK
                    </button>
                  )}
                </div>

                <p className="text-sm text-[#3B2F4A] leading-relaxed">{leg.folkloreText}</p>

                {isRead ? (
                  <div className="bg-white border-2 border-[#3B2F4A] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="font-pixel text-[10px] text-[#FF6B8B]">
                        LOKASI RAHASIA: {leg.secretLocationLabel.toUpperCase()}
                      </p>
                      <p className="text-xs font-bold text-[#3B2F4A]">{leg.secretClue}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 bg-[#FFF9F0] px-2.5 py-1.5 rounded-lg border border-[#3B2F4A]/20">
                      <PixelSpritePreview sprite={SPRITE_MAP[mat.spriteId]} scale={2} />
                      <span className="text-xs font-bold">
                        +{leg.rewardMaterial.qty} {mat.name}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-[#64748B] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Baca kisah di atas untuk membuka tanda lokasi rahasia di dalam stage!
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
