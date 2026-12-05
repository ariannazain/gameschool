import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileJson,
  Gamepad2,
  Upload,
  X,
} from 'lucide-react';
import {
  GameCartridgeBundle,
  buildCartridgeBundle,
  decodeCartridgeInput,
  downloadCartridgeJson,
  encodeCartridgeCode,
  prepareCartridgeImport,
} from '../game/cartridge';
import { CustomWorldEntry } from '../game/customLevels';
import { CustomSpriteDef } from '../game/customSprites';
import { GameProjectEntry } from '../game/gameProjects';
import { soundFX } from '../audio/chiptune';

interface CartridgeModalProps {
  mode: 'export' | 'import';
  project?: GameProjectEntry;
  customWorlds: CustomWorldEntry[];
  customSprites: CustomSpriteDef[];
  onImportCartridge: (
    importedProject: GameProjectEntry,
    importedWorlds: CustomWorldEntry[],
    importedSprites: CustomSpriteDef[]
  ) => void;
  onClose: () => void;
}

export function CartridgeModal({
  mode,
  project,
  customWorlds,
  customSprites,
  onImportCartridge,
  onClose,
}: CartridgeModalProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const exportBundle: GameCartridgeBundle | null = useMemo(() => {
    if (mode !== 'export' || !project) return null;
    return buildCartridgeBundle(project, customWorlds, customSprites);
  }, [customSprites, customWorlds, mode, project]);

  const exportCode = useMemo(() => {
    if (!exportBundle) return '';
    return encodeCartridgeCode(exportBundle);
  }, [exportBundle]);

  const decodedPreview: GameCartridgeBundle | null = useMemo(() => {
    if (mode !== 'import' || !rawInput.trim()) return null;
    try {
      return decodeCartridgeInput(rawInput);
    } catch {
      return null;
    }
  }, [mode, rawInput]);

  const handleCopyCode = async () => {
    if (!exportCode) return;
    try {
      await navigator.clipboard.writeText(exportCode);
      soundFX.correct();
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      soundFX.interact();
      setCopiedCode(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawInput(text);
      try {
        decodeCartridgeInput(text);
        soundFX.correct();
        setImportError(null);
      } catch (err) {
        soundFX.wrong();
        setImportError(err instanceof Error ? err.message : 'File kartrid tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    try {
      const bundle = decodeCartridgeInput(rawInput);
      const { importedProject, importedWorlds, importedSprites } = prepareCartridgeImport(bundle);
      soundFX.stageClear();
      onImportCartridge(importedProject, importedWorlds, importedSprites);
      onClose();
    } catch (err) {
      soundFX.wrong();
      setImportError(err instanceof Error ? err.message : 'Gagal mengimpor kartrid.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="pixel-panel w-full max-w-xl rounded-3xl bg-[#FFFDF9] text-[#3B2F4A] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b-3 border-[#3B2F4A] bg-[#DDF2FD]">
          <div className="flex items-center gap-2 min-w-0">
            <Gamepad2 className="w-5 h-5 text-[#0369A1] shrink-0" />
            <h2 className="font-pixel text-xs md:text-sm truncate">
              {mode === 'export' ? 'EKSPOR KARTRID GAME' : 'IMPOR KARTRID GAME'}
            </h2>
          </div>
          <button
            onClick={() => {
              soundFX.interact();
              onClose();
            }}
            className="pixel-btn bg-white hover:bg-[#FFE4EC] w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            aria-label="Tutup modal kartrid"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {mode === 'export' && exportBundle ? (
          <div className="p-5 space-y-4">
            <div className="bg-[#FFF8ED] border-2 border-[#3B2F4A] rounded-2xl p-4 space-y-1.5">
              <p className="font-pixel text-[10px] text-[#0369A1]">RINGKASAN KARTRID SIAP BAGI</p>
              <h3 className="font-display text-xl font-extrabold text-[#3B2F4A]">
                {exportBundle.project.title}
              </h3>
              <p className="text-xs font-bold text-[#5C4B6E] tabular-nums">
                Kreator: {exportBundle.project.author} · {exportBundle.worlds.length} Dunia Stage ·{' '}
                {exportBundle.customSprites.length} Sprite Pixel Art
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  soundFX.stageClear();
                  downloadCartridgeJson(exportBundle);
                }}
                className="pixel-btn min-h-[46px] bg-[#86EFAC] hover:bg-[#4ADE80] px-4 py-2.5 rounded-xl font-pixel text-[10px] flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                UNDUH .KIRA-GAME.JSON
              </button>
              <button
                onClick={handleCopyCode}
                className="pixel-btn min-h-[46px] bg-[#FDE047] hover:bg-[#FACC15] px-4 py-2.5 rounded-xl font-pixel text-[10px] flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedCode ? 'KODE TERSALIN!' : 'SALIN KODE KIRA1:'}
              </button>
            </div>

            <div>
              <label className="block font-pixel text-[9px] text-[#49639E] mb-1">
                KODE TEKS KARTRID (Bisa disalin & dikirim lewat chat)
              </label>
              <textarea
                readOnly
                rows={4}
                value={exportCode}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-[#F8FAFC] font-mono text-[11px] select-all"
              />
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="bg-[#EEF8FF] border-2 border-dashed border-[#0284C7] rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#0369A1] flex items-center gap-1.5">
                <FileJson className="w-4 h-4" /> Pilih file `.kira-game.json` atau tempel kode `KIRA1:...`
              </p>
              <input
                type="file"
                accept=".json,.kira-game.json,application/json"
                onChange={handleFileUpload}
                className="block w-full text-xs font-bold file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-2 file:border-[#3B2F4A] file:bg-white file:font-pixel file:text-[10px] file:cursor-pointer"
              />
            </div>

            <div>
              <label className="block font-pixel text-[9px] text-[#49639E] mb-1">
                TEMPEL KODE KARTRID ATAU JSON
              </label>
              <textarea
                rows={4}
                value={rawInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setRawInput(val);
                  if (!val.trim()) {
                    setImportError(null);
                    return;
                  }
                  try {
                    decodeCartridgeInput(val);
                    setImportError(null);
                  } catch (err) {
                    setImportError(err instanceof Error ? err.message : 'Format belum valid.');
                  }
                }}
                placeholder="Tempel kode KIRA1:... atau isi file JSON di sini..."
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white font-mono text-[11px]"
              />
            </div>

            {importError && rawInput.trim() && (
              <div className="bg-[#FEE2E2] border-2 border-[#EF4444] rounded-xl px-3 py-2 text-xs font-bold text-[#991B1B] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{importError}</span>
              </div>
            )}

            {decodedPreview && (
              <div className="bg-[#DCFCE7] border-2 border-[#16A34A] rounded-2xl p-3.5 space-y-1">
                <p className="font-pixel text-[9px] text-[#166534]">KARTRID TERBACA SIAP IMPOR</p>
                <p className="font-display text-base font-extrabold text-[#3B2F4A]">
                  {decodedPreview.project.title}
                </p>
                <p className="text-xs font-bold text-[#166534] tabular-nums">
                  Kreator: {decodedPreview.project.author} · {decodedPreview.worlds.length} Stage ·{' '}
                  {decodedPreview.customSprites.length} Sprite Kustom
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={onClose}
                className="pixel-btn min-h-[44px] bg-[#F3EDF7] px-4 py-2 rounded-xl font-pixel text-xs"
              >
                BATAL
              </button>
              <button
                disabled={!decodedPreview}
                onClick={handleConfirmImport}
                className="pixel-btn min-h-[44px] bg-[#86EFAC] hover:bg-[#4ADE80] disabled:bg-[#E5E7EB] disabled:text-[#6B7280] px-5 py-2 rounded-xl font-pixel text-xs flex items-center gap-2 whitespace-nowrap"
              >
                <Upload className="w-4 h-4" />
                IMPOR KE KOLEKSIKU
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
