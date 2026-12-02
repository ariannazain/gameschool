import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import { StageId } from '../game/levels';
import { MATERIALS_INFO, RELIEF_PUZZLES, ReliefPuzzleDef } from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface ReliefPuzzleModalProps {
  stageId: StageId;
  alreadySolved: boolean;
  onSolve: (puzzle: ReliefPuzzleDef) => void;
  onClose: () => void;
}

export function ReliefPuzzleModal({
  stageId,
  alreadySolved,
  onSolve,
  onClose,
}: ReliefPuzzleModalProps) {
  const puzzle = RELIEF_PUZZLES[stageId];
  const [selectedOrder, setSelectedOrder] = useState<string[]>(
    alreadySolved ? puzzle.correctOrder : []
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [solvedNow, setSolvedNow] = useState(alreadySolved);

  const matInfo = MATERIALS_INFO[puzzle.rewardMaterial.id];

  const handlePickSymbol = (symbolId: string) => {
    if (solvedNow) return;
    if (selectedOrder.includes(symbolId)) return;
    soundFX.interact();
    const next = [...selectedOrder, symbolId];
    setSelectedOrder(next);
    setErrorMsg(null);

    if (next.length === puzzle.correctOrder.length) {
      const isMatch = puzzle.correctOrder.every((id, idx) => id === next[idx]);
      if (isMatch) {
        soundFX.stageClear();
        setSolvedNow(true);
        onSolve(puzzle);
      } else {
        soundFX.wrong();
        setErrorMsg('Urutan ukiran belum selaras. Baca petunjuk prasasti dan coba lagi!');
      }
    }
  };

  const handleReset = () => {
    if (solvedNow) return;
    soundFX.bump();
    setSelectedOrder([]);
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-xl rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup teka-teki relief"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 pr-8">
          <div className="checkerboard-bg border-2 border-[#3B2F4A]/20 rounded-2xl p-2 shrink-0">
            <PixelSpritePreview sprite={SPRITE_MAP['env_relief_candi']} scale={2} />
          </div>
          <div>
            <p className="font-pixel text-[11px] text-[#6384C6]">EKSPLORASI RELIEF CANDI</p>
            <h2 className="font-display text-xl md:text-2xl font-bold">{puzzle.title}</h2>
          </div>
        </div>

        {/* Stone Clue */}
        <div className="bg-[#F8FAFC] border-3 border-[#3B2F4A] rounded-2xl p-4 space-y-2">
          <p className="font-pixel text-[10px] text-[#64748B]">PETUNJUK PRASASTI KUNO</p>
          <p className="text-sm font-semibold leading-relaxed text-[#3B2F4A]">{puzzle.storyClue}</p>
        </div>

        {/* 3 Carved Sequence Slots */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="font-pixel text-[11px] text-[#49639E]">URUTAN UKIRAN (1 → 2 → 3)</p>
            {!solvedNow && (
              <button
                onClick={handleReset}
                className="text-xs font-bold text-[#64748B] hover:text-[#3B2F4A] flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Ulangi
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((slotIdx) => {
              const symId = selectedOrder[slotIdx];
              const sym = puzzle.symbols.find((s) => s.id === symId);
              return (
                <div
                  key={slotIdx}
                  className={`h-20 rounded-2xl border-3 border-[#3B2F4A] flex flex-col items-center justify-center p-2 transition-colors ${
                    solvedNow
                      ? 'bg-[#DCFCE7]'
                      : sym
                        ? 'bg-[#FEF3C7]'
                        : 'bg-[#F1F5F9] border-dashed'
                  }`}
                >
                  {sym ? (
                    <>
                      <span className="text-2xl">{sym.emoji}</span>
                      <span className="font-bold text-xs mt-1 text-center leading-tight">
                        {sym.label}
                      </span>
                    </>
                  ) : (
                    <span className="font-pixel text-xs text-[#94A3B8]">#{slotIdx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Clickable Symbol Stones */}
        {!solvedNow && (
          <div className="grid grid-cols-3 gap-3">
            {puzzle.symbols.map((sym) => {
              const used = selectedOrder.includes(sym.id);
              return (
                <button
                  key={sym.id}
                  disabled={used}
                  onClick={() => handlePickSymbol(sym.id)}
                  className="pixel-btn bg-white hover:bg-[#EEF8FF] disabled:opacity-45 rounded-2xl p-3 text-center space-y-1"
                >
                  <div className="text-2xl">{sym.emoji}</div>
                  <div className="font-display font-bold text-xs">{sym.label}</div>
                </button>
              );
            })}
          </div>
        )}

        {errorMsg && (
          <p className="text-xs font-bold text-[#DC2626] bg-[#FEE2E2] border-2 border-[#DC2626] rounded-xl px-3 py-2 text-center">
            {errorMsg}
          </p>
        )}

        {/* Reward Panel */}
        <div
          className={`border-3 border-[#3B2F4A] rounded-2xl p-4 flex items-center justify-between gap-3 ${
            solvedNow ? 'bg-[#DCFCE7]' : 'bg-[#FFF9F0]'
          }`}
        >
          <div className="flex items-center gap-3">
            <PixelSpritePreview sprite={SPRITE_MAP[matInfo.spriteId]} scale={3} />
            <div>
              <p className="font-pixel text-[10px] text-[#B45309]">
                {solvedNow ? 'HADIAH DITERIMA!' : 'HADIAH PEMECAHAN RELIEF'}
              </p>
              <p className="font-display font-bold text-sm">
                +{puzzle.rewardMaterial.qty} {matInfo.name} · +{puzzle.rewardMedExp} Meditasi EXP
              </p>
            </div>
          </div>
          {solvedNow ? (
            <span className="font-pixel text-xs text-[#166534] flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-4 h-4" /> SELESAI
            </span>
          ) : (
            <Sparkles className="w-5 h-5 text-[#F59E0B] shrink-0" />
          )}
        </div>
      </div>
    </div>
  );
}
