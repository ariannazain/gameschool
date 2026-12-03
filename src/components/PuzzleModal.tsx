import React, { useState } from 'react';
import { CheckCircle2, LockOpen, Sparkles, Star, X } from 'lucide-react';
import { PuzzlePlacement } from '../game/levels';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface PuzzleModalProps {
  puzzle: PuzzlePlacement;
  alreadySolved: boolean;
  onSolve: (puzzle: PuzzlePlacement) => void;
  onClose: () => void;
}

const DEFAULT_QUESTION = 'Jika menemukan tautan hadiah misterius di internet, apa yang harus Kira lakukan?';
const DEFAULT_CHOICES = [
  'Langsung klik sebelum kehabisan',
  'Tanya Ibu, Ayah, atau Guru terlebih dahulu',
  'Bagikan ke semua teman sekelas',
];

export function PuzzleModal({ puzzle, alreadySolved, onSolve, onClose }: PuzzleModalProps) {
  const question = puzzle.question?.trim() || DEFAULT_QUESTION;
  const choices =
    puzzle.choices && puzzle.choices.length >= 2 ? puzzle.choices : DEFAULT_CHOICES;
  const correctIdx =
    typeof puzzle.correctIndex === 'number' &&
    puzzle.correctIndex >= 0 &&
    puzzle.correctIndex < choices.length
      ? puzzle.correctIndex
      : 1;
  const rewardStars = puzzle.rewardStars ?? 50;

  const [pickedIdx, setPickedIdx] = useState<number | null>(alreadySolved ? correctIdx : null);
  const [solvedNow, setSolvedNow] = useState(alreadySolved);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);

  const handleChoose = (idx: number) => {
    if (solvedNow) return;
    setPickedIdx(idx);
    if (idx === correctIdx) {
      soundFX.stageClear();
      setWrongMsg(null);
      setSolvedNow(true);
      onSolve(puzzle);
    } else {
      soundFX.wrong();
      setWrongMsg('Belum tepat nih! Yuk pikirkan lagi pilihan yang paling aman.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-lg rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup teka-teki"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 pr-8">
          <div className="checkerboard-bg border-2 border-[#3B2F4A]/20 rounded-2xl p-2 shrink-0">
            {SPRITE_MAP[puzzle.spriteId] ? (
              <PixelSpritePreview sprite={SPRITE_MAP[puzzle.spriteId]} scale={2} />
            ) : (
              <Sparkles className="w-8 h-8 text-[#F59E0B]" />
            )}
          </div>
          <div>
            <p className="font-pixel text-[10px] text-[#6384C6]">TEKA-TEKI TUGU SAKURA</p>
            <h2 className="font-display text-xl font-bold leading-snug">
              Pecahkan Teka-Teki Gerbang
            </h2>
          </div>
        </div>

        <div className="bg-[#EEF8FF] border-3 border-[#3B2F4A] rounded-2xl p-4">
          <p className="font-display font-bold text-base leading-relaxed text-[#3B2F4A]">
            {question}
          </p>
        </div>

        <div className="space-y-2.5">
          {choices.map((choiceText, idx) => {
            const isPicked = pickedIdx === idx;
            const isRight = solvedNow && idx === correctIdx;
            const isWrong = isPicked && !solvedNow && idx !== correctIdx;
            return (
              <button
                key={idx}
                onClick={() => handleChoose(idx)}
                disabled={solvedNow}
                className={`w-full text-left px-4 py-3 rounded-2xl border-3 border-[#3B2F4A] font-bold text-sm flex items-center gap-3 transition-transform active:translate-y-0.5 ${
                  isRight
                    ? 'bg-[#DCFCE7] text-[#166534]'
                    : isWrong
                      ? 'bg-[#FEE2E2] text-[#991B1B]'
                      : 'bg-white hover:bg-[#FEF3C7] text-[#3B2F4A]'
                }`}
              >
                <span className="w-7 h-7 rounded-lg border-2 border-[#3B2F4A] bg-[#FFFDF9] font-pixel text-[11px] flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1 leading-snug">{choiceText}</span>
                {isRight && <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />}
              </button>
            );
          })}
        </div>

        {wrongMsg && (
          <p className="text-xs font-bold text-[#DC2626] bg-[#FEE2E2] border-2 border-[#DC2626] rounded-xl px-3 py-2 text-center">
            {wrongMsg}
          </p>
        )}

        <div
          className={`border-3 border-[#3B2F4A] rounded-2xl p-3.5 flex items-center justify-between gap-3 ${
            solvedNow ? 'bg-[#DCFCE7]' : 'bg-[#FFF9F0]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {solvedNow ? (
              <LockOpen className="w-6 h-6 text-[#16A34A] shrink-0" />
            ) : (
              <Star className="w-6 h-6 fill-[#FDE047] text-[#3B2F4A] shrink-0" />
            )}
            <div>
              <p className="font-pixel text-[10px] text-[#B45309]">
                {solvedNow ? 'GERBANG TERBUKA!' : 'HADIAH TEKA-TEKI'}
              </p>
              <p className="font-bold text-xs text-[#3B2F4A]">
                +{rewardStars} Bintang {puzzle.unlocksGateId ? '& Membuka Gerbang' : ''}
              </p>
            </div>
          </div>
          {solvedNow && (
            <button
              onClick={onClose}
              className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-4 py-2 rounded-xl font-pixel text-[11px] shrink-0"
            >
              LANJUT
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
