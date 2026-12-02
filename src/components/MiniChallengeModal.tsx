import React, { useState, useEffect } from 'react';
import { Lock, User, Shield, Search, Heart, Sparkles, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { StageId } from '../game/levels';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface MiniChallengeModalProps {
  stageId: StageId;
  onSuccess: (bonusScore: number) => void;
  onClose: () => void;
}

export function MiniChallengeModal({ stageId, onSuccess, onClose }: MiniChallengeModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-xl rounded-2xl p-6 md:p-8 relative bg-[#FFFDF9] text-[#3B2F4A]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup tantangan"
        >
          <X className="w-5 h-5" />
        </button>

        {stageId === 'kelas' && <PrivacyMission onSuccess={() => onSuccess(150)} />}
        {stageId === 'lapangan' && <PasswordMission onSuccess={() => onSuccess(200)} />}
        {stageId === 'kantin' && <PhishingMission onSuccess={() => onSuccess(250)} />}
        {stageId === 'lab' && <EmpathyMission onSuccess={() => onSuccess(300)} />}
      </div>
    </div>
  );
}

function PrivacyMission({ onSuccess }: { onSuccess: () => void }) {
  const items = [
    { id: '1', label: 'Alamat Rumah', type: 'PRIVATE' as const, hint: 'Rumahmu harus tetap rahasia!' },
    { id: '2', label: 'Nama Sekolah', type: 'PRIVATE' as const, hint: 'Jangan sebut lokasi sekolah ke orang asing.' },
    { id: '3', label: 'Hobi Menggambar', type: 'PUBLIC' as const, hint: 'Boleh diceritakan ke teman baru.' },
    { id: '4', label: 'Warna Favorit', type: 'PUBLIC' as const, hint: 'Aman dibagikan untuk mencari teman!' },
  ];

  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState('Bantu Kira memilah kartu ke kotak yang benar!');
  const [isError, setIsError] = useState(false);

  const handlePick = (choice: 'PRIVATE' | 'PUBLIC') => {
    const current = items[idx];
    if (current.type === choice) {
      soundFX.correct();
      setIsError(false);
      setFeedback(`Hebat! ${current.hint}`);
      setTimeout(() => {
        if (idx < items.length - 1) {
          setIdx((i) => i + 1);
          setFeedback('Kartu berikutnya! Mana kotak yang tepat?');
        } else {
          onSuccess();
        }
      }, 950);
    } else {
      soundFX.wrong();
      setIsError(true);
      setFeedback(
        current.type === 'PRIVATE'
          ? 'Ups! Itu data pribadi, masukkan ke kotak RAHASIA.'
          : 'Tidak apa-apa kok, hobi atau warna favorit aman untuk BAGIKAN!'
      );
    }
  };

  return (
    <div className="space-y-5 text-center">
      <div className="flex items-center justify-center gap-4">
        <PixelSpritePreview sprite={SPRITE_MAP['kelas_kotak_rahasia']} scale={4} />
        <div className="text-left">
          <p className="font-pixel text-xs text-[#6384C6]">MISI KELAS · {idx + 1}/{items.length}</p>
          <h3 className="font-display text-2xl font-bold">Kotak Rahasia Privasi</h3>
        </div>
      </div>

      <div className="bg-[#EEF8FF] border-3 border-[#3B2F4A] rounded-2xl p-5">
        <p className="text-xs font-bold text-[#5C4B6E] mb-1">KARTU DATA:</p>
        <p className="font-display text-2xl md:text-3xl font-bold text-[#3B2F4A]">{items[idx].label}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => handlePick('PRIVATE')}
          className="pixel-btn bg-[#6384C6] hover:bg-[#5374B8] text-white rounded-2xl py-5 px-4 flex flex-col items-center gap-2 min-h-[92px]"
        >
          <Lock className="w-7 h-7" />
          <span className="font-pixel text-sm">RAHASIA</span>
        </button>
        <button
          onClick={() => handlePick('PUBLIC')}
          className="pixel-btn bg-[#4ADE80] hover:bg-[#38C96D] text-[#3B2F4A] rounded-2xl py-5 px-4 flex flex-col items-center gap-2 min-h-[92px]"
        >
          <User className="w-7 h-7" />
          <span className="font-pixel text-sm">BAGIKAN</span>
        </button>
      </div>

      <p
        className={`text-sm font-bold px-4 py-2.5 rounded-xl border-2 ${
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

function PasswordMission({ onSuccess }: { onSuccess: () => void }) {
  const [blocks, setBlocks] = useState<string[]>([]);
  const options = [
    { val: 'ABC', label: 'Huruf', bg: 'bg-[#FF9EB5]' },
    { val: '123', label: 'Angka', bg: 'bg-[#FDE047]' },
    { val: '#!$', label: 'Simbol', bg: 'bg-[#D8B4FE]' },
  ];

  const uniqueCount = new Set(blocks).size;
  const strength = blocks.length === 0 ? 0 : uniqueCount === 1 ? 30 : uniqueCount === 2 ? 65 : 100;

  const addBlock = (val: string) => {
    if (blocks.length >= 4) return;
    soundFX.interact();
    setBlocks((prev) => [...prev, val]);
  };

  return (
    <div className="space-y-5 text-center">
      <div className="flex items-center justify-center gap-4">
        <PixelSpritePreview sprite={SPRITE_MAP['lapangan_perisai_terminal']} scale={3} />
        <div className="text-left">
          <p className="font-pixel text-xs text-[#38BDF8]">MISI LAPANGAN</p>
          <h3 className="font-display text-2xl font-bold">Rakit Perisai Kata Sandi</h3>
        </div>
      </div>

      <p className="text-sm font-semibold text-[#5C4B6E]">
        Gabungkan <strong>Huruf</strong>, <strong>Angka</strong>, dan <strong>Simbol</strong> agar perisai mencapai 100%!
      </p>

      <div className="grid grid-cols-4 gap-3 bg-[#F4F0FA] border-3 border-[#3B2F4A] p-4 rounded-2xl">
        {[0, 1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="h-14 rounded-xl border-2 border-dashed border-[#3B2F4A]/50 bg-white flex items-center justify-center font-pixel text-lg"
          >
            {blocks[slot] || '?'}
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-pixel">
          <span>KEKUATAN PERISAI</span>
          <span>{strength}%</span>
        </div>
        <div className="h-5 bg-[#E5E7EB] border-2 border-[#3B2F4A] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              strength === 100 ? 'bg-[#4ADE80]' : strength >= 60 ? 'bg-[#FDE047]' : 'bg-[#F87171]'
            }`}
            style={{ width: `${strength}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {options.map((opt) => (
          <button
            key={opt.val}
            disabled={blocks.length >= 4}
            onClick={() => addBlock(opt.val)}
            className={`pixel-btn ${opt.bg} text-[#3B2F4A] rounded-xl py-3 px-2 flex flex-col items-center disabled:opacity-50`}
          >
            <span className="font-pixel text-base">{opt.val}</span>
            <span className="text-xs font-bold">{opt.label}</span>
          </button>
        ))}
      </div>

      {blocks.length > 0 && (
        <div className="flex gap-3">
          <button
            onClick={() => {
              soundFX.bump();
              setBlocks([]);
            }}
            className="pixel-btn bg-[#F3F4F6] text-[#3B2F4A] rounded-xl py-3 px-5 font-bold flex-1"
          >
            Ulangi
          </button>
          {strength === 100 && (
            <button
              onClick={() => {
                soundFX.correct();
                onSuccess();
              }}
              className="pixel-btn bg-[#7DD3FC] text-[#3B2F4A] rounded-xl py-3 px-5 font-pixel text-sm flex-[2] flex items-center justify-center gap-2"
            >
              <Shield className="w-5 h-5" />
              AKTIFKAN PERISAI!
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function PhishingMission({ onSuccess }: { onSuccess: () => void }) {
  const [inspected, setInspected] = useState(false);

  return (
    <div className="space-y-5 text-center">
      <div className="flex items-center justify-center gap-4">
        <PixelSpritePreview sprite={SPRITE_MAP['kantin_kios_phishing']} scale={3} />
        <div className="text-left">
          <p className="font-pixel text-xs text-[#FB923C]">MISI KANTIN</p>
          <h3 className="font-display text-2xl font-bold">Lensa Anti-Phishing</h3>
        </div>
      </div>

      <div
        className={`border-3 border-[#3B2F4A] rounded-2xl p-6 transition-colors ${
          inspected ? 'bg-[#FFE4E6]' : 'bg-[#FEF3C7]'
        }`}
      >
        {!inspected ? (
          <div className="space-y-2">
            <p className="font-pixel text-base text-[#B45309]">SELAMAT! KAMU MENANG!</p>
            <p className="font-display text-2xl font-bold">999.000 KOIN GRATIS!</p>
            <p className="text-sm font-semibold text-[#5C4B6E]">
              "Klik tombol ini dan masukkan alamat rumahmu!" — Phish Bot
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex justify-center">
              <AlertTriangle className="w-10 h-10 text-[#DC2626]" />
            </div>
            <p className="font-pixel text-base text-[#DC2626]">TERBONGKAR! INI JEBAKAN!</p>
            <p className="text-sm font-bold text-[#7F1D1D]">
              Lensa Siber melihat kail pencuri data di balik hadiah palsu ini!
            </p>
          </div>
        )}
      </div>

      {!inspected ? (
        <button
          onClick={() => {
            soundFX.interact();
            setInspected(true);
          }}
          className="pixel-btn w-full bg-[#7DD3FC] text-[#3B2F4A] rounded-2xl py-4 px-6 font-pixel text-sm flex items-center justify-center gap-3 min-h-[60px]"
        >
          <Search className="w-5 h-5" />
          PERIKSA DENGAN LENSA SIBER
        </button>
      ) : (
        <button
          onClick={() => {
            soundFX.correct();
            onSuccess();
          }}
          className="pixel-btn w-full bg-[#FF6B8B] text-white rounded-2xl py-4 px-6 font-pixel text-sm flex items-center justify-center gap-3 min-h-[60px]"
        >
          <Lock className="w-5 h-5" />
          TOLAK & TUTUP HADIAH PALSU!
        </button>
      )}
    </div>
  );
}

function EmpathyMission({ onSuccess }: { onSuccess: () => void }) {
  const [bubbles, setBubbles] = useState([
    { id: 1, bad: 'Kamu lambat!', good: 'Semangat terus!' },
    { id: 2, bad: 'Gak bisa main!', good: 'Ayo main bareng!' },
    { id: 3, bad: 'Cupu ah!', good: 'Kamu hebat!' },
  ]);
  const [clearedIds, setClearedIds] = useState<number[]>([]);

  useEffect(() => {
    if (clearedIds.length === bubbles.length) {
      const t = setTimeout(onSuccess, 900);
      return () => clearTimeout(t);
    }
  }, [clearedIds, bubbles.length, onSuccess]);

  const transformBubble = (id: number) => {
    if (clearedIds.includes(id)) return;
    soundFX.correct();
    setClearedIds((prev) => [...prev, id]);
  };

  return (
    <div className="space-y-5 text-center">
      <div className="flex items-center justify-center gap-4">
        <PixelSpritePreview sprite={SPRITE_MAP['lab_stasiun_hati']} scale={3} />
        <div className="text-left">
          <p className="font-pixel text-xs text-[#FF6B8B]">MISI LAB KOMPUTER</p>
          <h3 className="font-display text-2xl font-bold">Benteng Kebaikan</h3>
        </div>
      </div>

      <p className="text-sm font-semibold text-[#5C4B6E]">
        Klik semua gelembung kata kasar Awan Trollum untuk mengubahnya menjadi kata baik!
      </p>

      <div className="space-y-3">
        {bubbles.map((b) => {
          const done = clearedIds.includes(b.id);
          return (
            <button
              key={b.id}
              onClick={() => transformBubble(b.id)}
              className={`pixel-btn w-full rounded-2xl py-4 px-5 flex items-center justify-between transition-colors ${
                done ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#3B2F4A]'
              }`}
            >
              <span className="font-display text-lg font-bold flex items-center gap-2">
                {done ? <CheckCircle2 className="w-5 h-5 text-[#16A34A]" /> : <Sparkles className="w-5 h-5 text-[#A855F7]" />}
                {done ? b.good : b.bad}
              </span>
              <span className="font-pixel text-xs flex items-center gap-1">
                <Heart className={`w-4 h-4 ${done ? 'fill-[#FF6B8B] text-[#FF6B8B]' : 'text-[#3B2F4A]'}`} />
                {done ? 'BAIK' : 'UBAH'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
