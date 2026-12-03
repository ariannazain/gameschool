import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Heart,
  Layers,
  Lock,
  Search,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { StageId } from '../game/levels';
import { DEFAULT_STAGE_CARDS, MissionCardItem } from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface MiniChallengeModalProps {
  stageId: StageId;
  cards?: MissionCardItem[];
  onSuccess: (bonusScore: number) => void;
  onClose: () => void;
}

export function MiniChallengeModal({
  stageId,
  cards,
  onSuccess,
  onClose,
}: MiniChallengeModalProps) {
  const activeCards = useMemo(
    () => (cards && cards.length > 0 ? cards : DEFAULT_STAGE_CARDS[stageId]),
    [cards, stageId]
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-2xl rounded-3xl p-5 md:p-7 relative bg-[#FFFDF9] text-[#3B2F4A]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup tantangan"
        >
          <X className="w-5 h-5" />
        </button>

        {stageId === 'kelas' && (
          <DrawSortPrivacyDeck cards={activeCards} onSuccess={() => onSuccess(150)} />
        )}
        {stageId === 'lapangan' && (
          <DrawShieldPasswordDeck cards={activeCards} onSuccess={() => onSuccess(200)} />
        )}
        {stageId === 'kantin' && (
          <DrawScannerPhishingDeck cards={activeCards} onSuccess={() => onSuccess(250)} />
        )}
        {stageId === 'lab' && (
          <DrawKindnessTransformDeck cards={activeCards} onSuccess={() => onSuccess(300)} />
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* STAGE 1: DRAW CARD & SORT (RAHASIA vs BAGIKAN)                             */
/* -------------------------------------------------------------------------- */
function DrawSortPrivacyDeck({
  cards,
  onSuccess,
}: {
  cards: MissionCardItem[];
  onSuccess: () => void;
}) {
  const [deckIdx, setDeckIdx] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);
  const [feedback, setFeedback] = useState('Ketuk Tumpukan Kartu untuk mengambil kartu!');
  const [isError, setIsError] = useState(false);
  const [dragHover, setDragHover] = useState<'PRIVATE' | 'PUBLIC' | null>(null);

  const current = cards[deckIdx];
  const remaining = cards.length - solvedCount;

  const drawNextCard = () => {
    if (drawn || solvedCount >= cards.length) return;
    soundFX.interact();
    setDrawn(true);
    setIsError(false);
    setFeedback('Geser atau ketuk kotak tujuan untuk kartu ini!');
  };

  const handleSort = (choice: 'PRIVATE' | 'PUBLIC') => {
    if (!drawn || !current) return;
    const expected = current.category === 'PUBLIC' ? 'PUBLIC' : 'PRIVATE';
    if (expected === choice) {
      soundFX.correct();
      setIsError(false);
      setFeedback(`Hebat! ${current.hint}`);
      const nextSolved = solvedCount + 1;
      setSolvedCount(nextSolved);
      setDrawn(false);
      setTimeout(() => {
        if (nextSolved >= cards.length) {
          onSuccess();
        } else {
          setDeckIdx((i) => Math.min(cards.length - 1, i + 1));
          setFeedback('Ambil kartu berikutnya dari tumpukan!');
        }
      }, 850);
    } else {
      soundFX.wrong();
      setIsError(true);
      setFeedback(
        expected === 'PRIVATE'
          ? 'Ups! Gambar ini RAHASIA, masukkan ke Peti Gembok!'
          : 'Tidak apa-apa kok, gambar ini aman untuk Kotak Teman!'
      );
    }
  };

  return (
    <div className="space-y-4 text-center">
      {/* Icon-based Header */}
      <div className="flex items-center justify-center gap-3 pr-8">
        <PixelSpritePreview sprite={SPRITE_MAP['kelas_kotak_rahasia']} scale={3} />
        <div className="text-left">
          <div className="flex items-center gap-2 text-xs font-pixel text-[#6384C6]">
            <Layers className="w-4 h-4" />
            <span>KARTU {Math.min(solvedCount + 1, cards.length)}/{cards.length}</span>
          </div>
          <h3 className="font-display text-xl md:text-2xl font-bold">Pilih & Pilah Kartu</h3>
        </div>
      </div>

      {/* Draw Deck + Active Card Table */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#F5F9FF] border-3 border-[#3B2F4A] rounded-2xl p-4">
        {/* Left: Draw Deck */}
        <div className="sm:col-span-5 flex flex-col items-center gap-2">
          <button
            onClick={drawNextCard}
            disabled={drawn || remaining <= 0}
            className={`relative w-32 h-40 rounded-2xl border-3 border-[#3B2F4A] transition-transform duration-200 flex flex-col items-center justify-center gap-2 ${
              drawn
                ? 'bg-[#E2E8F0] opacity-55 cursor-default'
                : 'bg-gradient-to-b from-[#FF9EB5] to-[#FF6B8B] text-white shadow-[0_6px_0_#3B2F4A] hover:-translate-y-1 active:translate-y-0.5 cursor-pointer'
            }`}
          >
            <Layers className="w-9 h-9" />
            <span className="font-pixel text-xs">{drawn ? 'TERBUKA' : 'AMBIL KARTU'}</span>
            <span className="font-mono text-[11px] font-bold">Sisa: {remaining}</span>
          </button>
        </div>

        {/* Right: Active Drawn Card (Draggable!) */}
        <div className="sm:col-span-7 flex flex-col items-center justify-center min-h-[168px]">
          {drawn && current ? (
            <div
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', current.id)}
              className="w-full max-w-[230px] bg-white border-3 border-[#3B2F4A] rounded-2xl p-4 shadow-[0_6px_0_#3B2F4A] cursor-grab active:cursor-grabbing transition-transform duration-200 scale-100 hover:scale-[1.03]"
            >
              <div className="text-5xl mb-2 select-none">{current.emoji}</div>
              <p className="font-display text-xl font-bold text-[#3B2F4A]">{current.label}</p>
              <p className="text-[11px] font-bold text-[#64748B] mt-1">
                Seret atau ketuk kotak di bawah
              </p>
            </div>
          ) : (
            <div className="w-full max-w-[230px] h-40 rounded-2xl border-3 border-dashed border-[#94A3B8] flex flex-col items-center justify-center text-[#64748B] gap-1">
              <Sparkles className="w-7 h-7" />
              <span className="font-pixel text-[11px]">KETUK DEK KARTU</span>
            </div>
          )}
        </div>
      </div>

      {/* Drop / Tap Target Zones */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => handleSort('PRIVATE')}
          onDragOver={(e) => {
            e.preventDefault();
            setDragHover('PRIVATE');
          }}
          onDragLeave={() => setDragHover(null)}
          onDrop={(e) => {
            e.preventDefault();
            setDragHover(null);
            handleSort('PRIVATE');
          }}
          disabled={!drawn}
          className={`pixel-btn rounded-2xl py-4 px-4 flex flex-col items-center gap-1.5 min-h-[96px] transition-transform ${
            dragHover === 'PRIVATE' ? 'scale-105 ring-4 ring-[#FDE047]' : ''
          } ${drawn ? 'bg-[#6384C6] hover:bg-[#5374B8] text-white' : 'bg-[#CBD5E1] text-[#64748B] opacity-70'}`}
        >
          <Lock className="w-8 h-8" />
          <span className="font-pixel text-sm">RAHASIA</span>
        </button>

        <button
          onClick={() => handleSort('PUBLIC')}
          onDragOver={(e) => {
            e.preventDefault();
            setDragHover('PUBLIC');
          }}
          onDragLeave={() => setDragHover(null)}
          onDrop={(e) => {
            e.preventDefault();
            setDragHover(null);
            handleSort('PUBLIC');
          }}
          disabled={!drawn}
          className={`pixel-btn rounded-2xl py-4 px-4 flex flex-col items-center gap-1.5 min-h-[96px] transition-transform ${
            dragHover === 'PUBLIC' ? 'scale-105 ring-4 ring-[#FDE047]' : ''
          } ${drawn ? 'bg-[#4ADE80] hover:bg-[#38C96D] text-[#3B2F4A]' : 'bg-[#CBD5E1] text-[#64748B] opacity-70'}`}
        >
          <Users className="w-8 h-8" />
          <span className="font-pixel text-sm">BAGIKAN</span>
        </button>
      </div>

      <p
        className={`text-sm font-bold px-4 py-2 rounded-xl border-2 ${
          isError
            ? 'bg-[#FFE4E6] border-[#F87171] text-[#B91C1C]'
            : 'bg-[#F0FDF4] border-[#86EFAC] text-[#166534]'
        }`}
      >
        {feedback}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* STAGE 2: DRAW CARD KATA SANDI & RAKIT PERISAI                              */
/* -------------------------------------------------------------------------- */
function DrawShieldPasswordDeck({
  cards,
  onSuccess,
}: {
  cards: MissionCardItem[];
  onSuccess: () => void;
}) {
  const [hand, setHand] = useState<MissionCardItem[]>([]);
  const [slots, setSlots] = useState<MissionCardItem[]>([]);
  const [deckIdx, setDeckIdx] = useState(0);

  const drawFromDeck = () => {
    if (hand.length >= 4 || deckIdx >= cards.length) return;
    soundFX.interact();
    const card = cards[deckIdx];
    setHand((prev) => [...prev, card]);
    setDeckIdx((i) => i + 1);
  };

  const playCardToSlot = (card: MissionCardItem) => {
    if (slots.length >= 3 && slots.some((s) => s.id === card.id)) return;
    if (slots.length >= 4) return;
    soundFX.coin();
    setHand((prev) => prev.filter((c) => c.id !== card.id));
    setSlots((prev) => [...prev, card]);
  };

  const strength = Math.min(100, Math.round((slots.length / Math.min(3, cards.length)) * 100));

  return (
    <div className="space-y-4 text-center">
      <div className="flex items-center justify-center gap-3 pr-8">
        <PixelSpritePreview sprite={SPRITE_MAP['lapangan_perisai_terminal']} scale={3} />
        <div className="text-left">
          <p className="font-pixel text-xs text-[#0284C7]">PERISAI KARTU SANDI</p>
          <h3 className="font-display text-xl md:text-2xl font-bold">Ambil & Pasang 3 Kartu Kunci</h3>
        </div>
      </div>

      {/* Shield Meter */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs font-pixel">
          <span className="flex items-center gap-1">
            <Shield className="w-4 h-4 text-[#0284C7]" /> DAYA PERISAI
          </span>
          <span className="tabular-nums">{strength}%</span>
        </div>
        <div className="h-5 bg-[#E5E7EB] border-2 border-[#3B2F4A] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              strength === 100 ? 'bg-[#4ADE80]' : strength >= 60 ? 'bg-[#FDE047]' : 'bg-[#7DD3FC]'
            }`}
            style={{ width: `${strength}%` }}
          />
        </div>
      </div>

      {/* Shield Drop Slots */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const cid = e.dataTransfer.getData('text/plain');
          const found = hand.find((c) => c.id === cid);
          if (found) playCardToSlot(found);
        }}
        className="grid grid-cols-3 gap-3 bg-[#F4F0FA] border-3 border-[#3B2F4A] p-3.5 rounded-2xl"
      >
        {[0, 1, 2].map((idx) => {
          const item = slots[idx];
          return (
            <div
              key={idx}
              className={`h-24 rounded-xl border-2 flex flex-col items-center justify-center p-2 transition-all ${
                item
                  ? 'bg-[#DCFCE7] border-[#3B2F4A] shadow-[0_3px_0_#3B2F4A]'
                  : 'border-dashed border-[#3B2F4A]/45 bg-white/80 text-[#94A3B8]'
              }`}
            >
              {item ? (
                <>
                  <span className="text-3xl">{item.emoji}</span>
                  <span className="text-[11px] font-bold text-[#166534] leading-tight mt-1">
                    {item.label}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  <span className="font-pixel text-[10px] mt-1">SLOT {idx + 1}</span>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Draw Pile + Player Hand */}
      <div className="flex flex-wrap items-center justify-center gap-3 bg-[#EEF8FF] border-2 border-[#3B2F4A] rounded-2xl p-3">
        <button
          onClick={drawFromDeck}
          disabled={deckIdx >= cards.length || hand.length >= 4}
          className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] disabled:bg-[#CBD5E1] px-4 py-3 rounded-xl font-pixel text-xs flex flex-col items-center gap-1 min-w-[110px]"
        >
          <Layers className="w-6 h-6" />
          <span>AMBIL KARTU</span>
          <span className="text-[10px] font-mono">Sisa: {Math.max(0, cards.length - deckIdx)}</span>
        </button>

        {hand.length === 0 ? (
          <p className="text-xs font-bold text-[#49639E] px-2">
            Ketuk "AMBIL KARTU", lalu ketuk atau seret kartunya ke slot di atas!
          </p>
        ) : (
          hand.map((card) => (
            <button
              key={card.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', card.id)}
              onClick={() => playCardToSlot(card)}
              className="pixel-btn bg-white hover:bg-[#FEF3C7] px-3 py-2.5 rounded-xl flex flex-col items-center gap-1 min-w-[96px]"
            >
              <span className="text-3xl">{card.emoji}</span>
              <span className="text-[11px] font-bold leading-tight">{card.label}</span>
            </button>
          ))
        )}
      </div>

      {strength === 100 && (
        <button
          onClick={() => {
            soundFX.correct();
            onSuccess();
          }}
          className="pixel-btn w-full bg-[#4ADE80] hover:bg-[#38C96D] text-[#3B2F4A] rounded-2xl py-3.5 font-pixel text-sm flex items-center justify-center gap-2"
        >
          <Shield className="w-5 h-5" />
          KUNCI & AKTIFKAN PERISAI!
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* STAGE 3: DRAW CARD & SCAN WITH CYBER LENS (PHISHING)                       */
/* -------------------------------------------------------------------------- */
function DrawScannerPhishingDeck({
  cards,
  onSuccess,
}: {
  cards: MissionCardItem[];
  onSuccess: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [feedback, setFeedback] = useState('Ambil kartu hadiah lalu periksa memakai Lensa Siber!');
  const [isError, setIsError] = useState(false);

  const current = cards[idx];
  const isTrap = current?.category === 'TRAP' || current?.category === 'PRIVATE';

  const handleDraw = () => {
    if (drawn) return;
    soundFX.interact();
    setDrawn(true);
    setScanned(false);
    setIsError(false);
    setFeedback('Ketuk tombol Lensa Siber untuk memeriksa kartu ini!');
  };

  const handleScan = () => {
    if (!drawn || scanned) return;
    soundFX.coin();
    setScanned(true);
    setIsError(false);
    setFeedback(
      isTrap ? `Awas! Lensa melihat jebakan: ${current.hint}` : `Lensa Aman: ${current.hint}`
    );
  };

  const handleDecide = (choice: 'SAFE' | 'TRAP') => {
    if (!scanned) return;
    const expected = isTrap ? 'TRAP' : 'SAFE';
    if (choice === expected) {
      soundFX.correct();
      setIsError(false);
      if (idx + 1 >= cards.length) {
        setFeedback('Semua kartu hadiah berhasil diperiksa!');
        setTimeout(onSuccess, 750);
      } else {
        setFeedback('Benar! Ambil kartu berikutnya.');
        setTimeout(() => {
          setIdx((i) => i + 1);
          setDrawn(false);
          setScanned(false);
        }, 750);
      }
    } else {
      soundFX.wrong();
      setIsError(true);
      setFeedback(
        expected === 'TRAP'
          ? 'Hati-hati! Hasil Lensa menunjukkan ini JEBAKAN—harus ditolak!'
          : 'Kartu ini resmi dan aman dari Kantin kok!'
      );
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex items-center justify-center gap-3 pr-8">
        <PixelSpritePreview sprite={SPRITE_MAP['kantin_kios_phishing']} scale={3} />
        <div className="text-left">
          <p className="font-pixel text-xs text-[#EA580C]">
            KARTU {idx + 1}/{cards.length}
          </p>
          <h3 className="font-display text-xl md:text-2xl font-bold">Scan Kartu Hadiah</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#FFF8ED] border-3 border-[#3B2F4A] rounded-2xl p-4">
        <div className="sm:col-span-4 flex justify-center">
          <button
            onClick={handleDraw}
            disabled={drawn}
            className={`w-28 h-36 rounded-2xl border-3 border-[#3B2F4A] flex flex-col items-center justify-center gap-1.5 ${
              drawn
                ? 'bg-[#E2E8F0] opacity-55'
                : 'bg-[#FDBA74] hover:bg-[#FB923C] shadow-[0_5px_0_#3B2F4A] cursor-pointer'
            }`}
          >
            <Layers className="w-8 h-8" />
            <span className="font-pixel text-[11px]">{drawn ? 'TERBUKA' : 'AMBIL'}</span>
          </button>
        </div>

        <div className="sm:col-span-8 flex justify-center">
          {drawn && current ? (
            <div
              className={`w-full rounded-2xl border-3 border-[#3B2F4A] p-4 transition-colors ${
                !scanned ? 'bg-[#FEF3C7]' : isTrap ? 'bg-[#FFE4E6]' : 'bg-[#DCFCE7]'
              }`}
            >
              <div className="text-4xl mb-1">{current.emoji}</div>
              <p className="font-display text-lg font-bold">{current.label}</p>
              {scanned ? (
                <div className="mt-2 flex items-center justify-center gap-1.5 font-pixel text-xs">
                  {isTrap ? (
                    <span className="text-[#DC2626] flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4" /> TERDETEKSI JEBAKAN!
                    </span>
                  ) : (
                    <span className="text-[#16A34A] flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> AMAN TERVERIFIKASI
                    </span>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleScan}
                  className="pixel-btn mt-3 bg-[#7DD3FC] hover:bg-[#38BDF8] px-4 py-2 rounded-xl font-pixel text-xs inline-flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" /> SCAN LENSA
                </button>
              )}
            </div>
          ) : (
            <div className="w-full h-36 rounded-2xl border-3 border-dashed border-[#CBD5E1] flex items-center justify-center font-pixel text-xs text-[#64748B]">
              KETUK TOMBOL AMBIL
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          disabled={!scanned}
          onClick={() => handleDecide('TRAP')}
          className="pixel-btn bg-[#FF6B8B] hover:bg-[#F43F5E] disabled:bg-[#CBD5E1] text-white py-3.5 rounded-2xl font-pixel text-xs flex items-center justify-center gap-2"
        >
          <Lock className="w-5 h-5" /> TOLAK JEBAKAN
        </button>
        <button
          disabled={!scanned}
          onClick={() => handleDecide('SAFE')}
          className="pixel-btn bg-[#4ADE80] hover:bg-[#22C55E] disabled:bg-[#CBD5E1] text-[#3B2F4A] py-3.5 rounded-2xl font-pixel text-xs flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5" /> TERIMA AMAN
        </button>
      </div>

      <p
        className={`text-sm font-bold px-4 py-2 rounded-xl border-2 ${
          isError
            ? 'bg-[#FFE4E6] border-[#F87171] text-[#B91C1C]'
            : 'bg-[#F0FDF4] border-[#86EFAC] text-[#166534]'
        }`}
      >
        {feedback}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* STAGE 4: DRAW BAD-WORD CARD & PLAY KINDNESS SPELL CARD                     */
/* -------------------------------------------------------------------------- */
function DrawKindnessTransformDeck({
  cards,
  onSuccess,
}: {
  cards: MissionCardItem[];
  onSuccess: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [purified, setPurified] = useState(false);

  const kindnessHand = [
    { id: 'heart', emoji: '❤️', label: 'Hati Ramah' },
    { id: 'star', emoji: '⭐', label: 'Semangat!' },
    { id: 'hug', emoji: '🤗', label: 'Sapaan Baik' },
  ];

  const current = cards[idx];

  const drawCloudCard = () => {
    if (drawn) return;
    soundFX.interact();
    setDrawn(true);
    setPurified(false);
  };

  const castKindness = () => {
    if (!drawn || purified) return;
    soundFX.correct();
    setPurified(true);
    setTimeout(() => {
      if (idx + 1 >= cards.length) {
        onSuccess();
      } else {
        setIdx((i) => i + 1);
        setDrawn(false);
        setPurified(false);
      }
    }, 900);
  };

  return (
    <div className="space-y-4 text-center">
      <div className="flex items-center justify-center gap-3 pr-8">
        <PixelSpritePreview sprite={SPRITE_MAP['lab_stasiun_hati']} scale={3} />
        <div className="text-left">
          <p className="font-pixel text-xs text-[#FF6B8B]">
            KARTU {idx + 1}/{cards.length}
          </p>
          <h3 className="font-display text-xl md:text-2xl font-bold">Ubah Kartu Kata Kasar</h3>
        </div>
      </div>

      {/* Table: Cloud Card */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 bg-[#FAF5FF] border-3 border-[#3B2F4A] rounded-2xl p-4">
        <button
          onClick={drawCloudCard}
          disabled={drawn}
          className={`w-28 h-36 rounded-2xl border-3 border-[#3B2F4A] flex flex-col items-center justify-center gap-1.5 ${
            drawn ? 'bg-[#E2E8F0] opacity-50' : 'bg-[#D8B4FE] hover:bg-[#C084FC] shadow-[0_5px_0_#3B2F4A]'
          }`}
        >
          <Layers className="w-8 h-8" />
          <span className="font-pixel text-[11px]">{drawn ? 'TERBUKA' : 'AMBIL'}</span>
        </button>

        {drawn && current ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              castKindness();
            }}
            className={`flex-1 max-w-xs border-3 border-[#3B2F4A] rounded-2xl p-4 transition-all duration-200 ${
              purified ? 'bg-[#DCFCE7] scale-105' : 'bg-[#F3E8FF]'
            }`}
          >
            <div className="text-4xl mb-1">{purified ? '🌸' : current.emoji}</div>
            <p className="font-display text-xl font-bold text-[#3B2F4A]">
              {purified ? current.goodWord || 'Kamu Hebat!' : current.label}
            </p>
            <p className="text-xs font-bold text-[#5C4B6E] mt-1">
              {purified ? 'Berhasil diubah menjadi kata baik!' : 'Ketuk/seret Kartu Kebaikan di bawah!'}
            </p>
          </div>
        ) : (
          <div className="flex-1 max-w-xs h-36 rounded-2xl border-3 border-dashed border-[#CBD5E1] flex items-center justify-center font-pixel text-xs text-[#64748B]">
            AMBIL KARTU AWAN
          </div>
        )}
      </div>

      {/* Bottom Hand: Kindness Cards */}
      <div className="grid grid-cols-3 gap-3">
        {kindnessHand.map((kc) => (
          <button
            key={kc.id}
            draggable={drawn && !purified}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', kc.id)}
            disabled={!drawn || purified}
            onClick={castKindness}
            className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] disabled:opacity-45 rounded-2xl py-3 px-2 flex flex-col items-center gap-1"
          >
            <span className="text-3xl">{kc.emoji}</span>
            <span className="font-pixel text-[11px] flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 fill-[#FF6B8B] text-[#FF6B8B]" />
              {kc.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
