import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, Lock, Unlock, X } from 'lucide-react';
import { DEFAULT_DEV_PIN, verifyDeveloperPin } from '../utils/studioNavigation';
import { soundFX } from '../audio/chiptune';

interface DeveloperGateModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export function DeveloperGateModal({ onSuccess, onClose }: DeveloperGateModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyDeveloperPin(pin)) {
      soundFX.correct();
      onSuccess();
    } else {
      soundFX.wrong();
      setError(true);
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3B2F4A]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm pixel-panel rounded-3xl bg-[#FFFDF9] p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#0F766E] border-2 border-[#3B2F4A] flex items-center justify-center">
              <KeyRound className="w-4 h-4 text-[#FDE047]" />
            </div>
            <div>
              <h2 className="font-pixel text-xs text-[#3B2F4A]">WORKSPACE DEVELOPER</h2>
              <p className="text-[11px] text-[#5C4B6E] font-medium">
                Khusus pembuat game & editor level
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFX.interact();
              onClose();
            }}
            className="pixel-btn min-w-[40px] min-h-[40px] bg-[#FFE4EC] hover:bg-[#FFCDD9] rounded-xl flex items-center justify-center"
            aria-label="Tutup"
          >
            <X className="w-4 h-4 text-[#3B2F4A]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="bg-[#F4EFF9] border-2 border-[#3B2F4A]/20 rounded-2xl p-3.5 text-center space-y-2">
            <Lock className="w-5 h-5 mx-auto text-[#0F766E]" />
            <p className="text-xs font-bold text-[#3B2F4A]">
              Masukkan PIN Developer untuk membuka alat Studio
            </p>
            <input
              ref={inputRef}
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError(false);
              }}
              placeholder="••••"
              className="w-full text-center font-pixel text-xl tracking-[0.35em] py-2.5 px-4 rounded-xl border-3 border-[#3B2F4A] bg-white focus:outline-none tabular-nums"
            />
            {error ? (
              <p className="font-pixel text-[10px] text-[#DC2626]">PIN salah, coba lagi</p>
            ) : (
              <p className="font-mono text-[11px] text-[#64748B]">
                PIN standar: {DEFAULT_DEV_PIN}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundFX.interact();
                onClose();
              }}
              className="pixel-btn min-h-[44px] flex-1 bg-[#F3EDF7] hover:bg-[#E7DDF0] rounded-xl font-pixel text-[11px]"
            >
              BATAL
            </button>
            <button
              type="submit"
              className="pixel-btn min-h-[44px] flex-1 bg-[#CCFBF1] hover:bg-[#99F6E4] text-[#0F766E] rounded-xl font-pixel text-[11px] flex items-center justify-center gap-1.5"
            >
              <Unlock className="w-4 h-4" />
              <span>MASUK STUDIO</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
