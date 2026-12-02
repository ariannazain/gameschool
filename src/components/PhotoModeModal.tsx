import React, { useEffect, useRef, useState } from 'react';
import { Camera, Download, Sparkles, X } from 'lucide-react';
import { soundFX } from '../audio/chiptune';

type FilterId = 'asli' | 'wayang_sepia' | 'batik_parang' | 'senja_candi' | 'sakura_frame';

interface PhotoModeModalProps {
  snapshotUrl: string;
  stageTitle: string;
  weatherName: string;
  onClose: () => void;
}

const FILTERS: Array<{ id: FilterId; label: string; desc: string }> = [
  { id: 'asli', label: 'Asli Cerah', desc: 'Warna pixel pastel asli dengan bingkai rapi.' },
  { id: 'wayang_sepia', label: 'Wayang Klasik', desc: 'Nuansa sepia hangat ala arsip budaya Nusantara.' },
  { id: 'batik_parang', label: 'Bingkai Batik', desc: 'Bingkai motif batik geometris cokelat sogan & emas.' },
  { id: 'senja_candi', label: 'Senja Candi', desc: 'Cahaya keemasan matahari terbenam di pelataran candi.' },
  { id: 'sakura_frame', label: 'Sakura Nusantara', desc: 'Bingkai kelopak merah muda lembut & stempel bintang.' },
];

export function PhotoModeModal({
  snapshotUrl,
  stageTitle,
  weatherName,
  onClose,
}: PhotoModeModalProps) {
  const [filter, setFilter] = useState<FilterId>('batik_parang');
  const [showStamp, setShowStamp] = useState(true);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;

      const W = 800;
      const H = 450;
      ctx.clearRect(0, 0, W, H);

      // Base image with optional canvas filter
      ctx.save();
      if (filter === 'wayang_sepia') {
        ctx.filter = 'sepia(78%) contrast(108%) brightness(96%)';
      } else if (filter === 'senja_candi') {
        ctx.filter = 'saturate(130%) hue-rotate(-14deg) brightness(102%)';
      } else if (filter === 'sakura_frame') {
        ctx.filter = 'saturate(115%) brightness(104%)';
      }
      ctx.drawImage(img, 0, 0, W, H);
      ctx.restore();

      // Atmospheric tint overlay
      if (filter === 'senja_candi') {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, 'rgba(251, 146, 60, 0.24)');
        grad.addColorStop(1, 'rgba(168, 85, 247, 0.16)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      }

      // Cultural Borders
      if (filter === 'batik_parang' || filter === 'wayang_sepia') {
        const borderW = 16;
        ctx.fillStyle = '#3B2F4A';
        ctx.fillRect(0, 0, W, borderW);
        ctx.fillRect(0, H - borderW, W, borderW);
        ctx.fillRect(0, 0, borderW, H);
        ctx.fillRect(W - borderW, 0, borderW, H);

        // Pixel batik diamonds along border
        for (let bx = 8; bx < W; bx += 24) {
          ctx.fillStyle = '#F59E0B';
          ctx.fillRect(bx, 5, 6, 6);
          ctx.fillRect(bx, H - 11, 6, 6);
          ctx.fillStyle = '#E8C39E';
          ctx.fillRect(bx + 12, 6, 4, 4);
          ctx.fillRect(bx + 12, H - 10, 4, 4);
        }
        for (let by = 24; by < H - 16; by += 24) {
          ctx.fillStyle = '#F59E0B';
          ctx.fillRect(5, by, 6, 6);
          ctx.fillRect(W - 11, by, 6, 6);
        }
      } else if (filter === 'sakura_frame') {
        ctx.strokeStyle = '#FF6B8B';
        ctx.lineWidth = 12;
        ctx.strokeRect(6, 6, W - 12, H - 12);
        // Corner sakura pixel blossoms
        const corners = [
          [22, 22],
          [W - 34, 22],
          [22, H - 34],
          [W - 34, H - 34],
        ];
        corners.forEach(([cx, cy]) => {
          ctx.fillStyle = '#FF9EB5';
          ctx.fillRect(cx, cy, 12, 12);
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(cx + 4, cy + 4, 4, 4);
        });
      }

      // Caption Stamp
      if (showStamp) {
        ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
        ctx.fillRect(26, H - 52, 370, 28);
        ctx.strokeStyle = '#3B2F4A';
        ctx.lineWidth = 2;
        ctx.strokeRect(26, H - 52, 370, 28);
        ctx.fillStyle = '#3B2F4A';
        ctx.font = 'bold 11px Silkscreen, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`KIRA · ${stageTitle.toUpperCase()} · ${weatherName.toUpperCase()}`, 36, H - 34);
      }
    };
    img.src = snapshotUrl;
  }, [filter, showStamp, snapshotUrl, stageTitle, weatherName]);

  const handleDownload = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    soundFX.stageClear();
    const link = document.createElement('a');
    link.download = `kira_foto_${filter}_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-4">
        <button
          onClick={onClose}
          className="sticky top-0 float-right w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup mode foto"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <p className="font-pixel text-xs text-[#FF6B8B] flex items-center gap-1.5">
            <Camera className="w-4 h-4" />
            MODE FOTO BUDAYA NUSANTARA
          </p>
          <h2 className="font-display text-2xl font-bold mt-1">
            Abadikan Momen Petualangan Kira
          </h2>
        </div>

        <div className="border-3 border-[#3B2F4A] rounded-2xl overflow-hidden bg-[#3B2F4A]">
          <canvas
            ref={previewCanvasRef}
            width={800}
            height={450}
            className="w-full h-auto block pixelated"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                soundFX.interact();
                setFilter(f.id);
              }}
              className={`pixel-btn px-3.5 py-2 rounded-xl font-pixel text-[11px] ${
                filter === f.id ? 'bg-[#FDE047]' : 'bg-white hover:bg-[#F3EDF7]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-[#EFE7F6]">
          <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={showStamp}
              onChange={(e) => setShowStamp(e.target.checked)}
              className="w-4 h-4 accent-[#FF6B8B]"
            />
            <span>Tampilkan Stempel Lokasi & Cuaca</span>
          </label>

          <button
            onClick={handleDownload}
            className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-5 py-3 rounded-2xl font-pixel text-xs flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            SIMPAN FOTO PNG
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
