import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  STUDIO_FEATURES,
  StudioFeatureId,
} from '../utils/studioNavigation';
import { soundFX } from '../audio/chiptune';

interface FeatureSearchModalProps {
  isDeveloperMode?: boolean;
  onSelectFeature: (id: StudioFeatureId) => void;
  onClose: () => void;
}

export function FeatureSearchModal({
  isDeveloperMode = false,
  onSelectFeature,
  onClose,
}: FeatureSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const results = useMemo(() => {
    const allowed = isDeveloperMode
      ? STUDIO_FEATURES
      : STUDIO_FEATURES.filter((item) => !item.developerOnly);
    const q = query.trim().toLowerCase();
    if (!q) return allowed;
    return allowed.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.includes(q))
    );
  }, [isDeveloperMode, query]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3B2F4A]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl pixel-panel rounded-3xl bg-[#FFFDF9] p-4 sm:p-5 flex flex-col gap-3 max-h-[86dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#FDE047] border-2 border-[#3B2F4A] flex items-center justify-center">
              <Search className="w-4 h-4 text-[#3B2F4A]" />
            </div>
            <h2 className="font-pixel text-xs sm:text-sm text-[#3B2F4A]">
              CARI FITUR
            </h2>
          </div>
          <button
            onClick={() => {
              soundFX.interact();
              onClose();
            }}
            className="pixel-btn min-w-[44px] min-h-[44px] bg-[#FFE4EC] hover:bg-[#FFCDD9] rounded-xl flex items-center justify-center"
            aria-label="Tutup pencarian"
          >
            <X className="w-4 h-4 text-[#3B2F4A]" />
          </button>
        </div>

        <label className="relative block">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik: pixel, aturan, BGM, impor..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-3 border-[#3B2F4A] bg-white text-sm font-bold text-[#3B2F4A] focus:outline-none"
          />
        </label>

        <div className="overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-1">
          {results.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  soundFX.interact();
                  onSelectFeature(item.id);
                  onClose();
                }}
                title={item.hint}
                className={`pixel-btn min-h-[76px] p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center ${item.bgClass}`}
              >
                <Icon className={`w-6 h-6 ${item.iconColorClass}`} />
                <span className="font-pixel text-[11px] text-[#3B2F4A] leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
          {results.length === 0 && (
            <div className="col-span-full py-8 text-center">
              <p className="font-pixel text-xs text-[#64748B]">TIDAK DITEMUKAN</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
