import React from 'react';
import { Lock, MapPin, Navigation, CheckCircle2, X } from 'lucide-react';
import { LEVELS, STAGE_ORDER, StageId } from '../game/levels';
import { PlayerRpgState, STAGE_WAYPOINTS } from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface FastTravelMapModalProps {
  rpgState: PlayerRpgState;
  currentStage: StageId;
  onFastTravel: (stageId: StageId, targetX: number, waypointName: string) => void;
  onClose: () => void;
}

export function FastTravelMapModal({
  rpgState,
  currentStage,
  onFastTravel,
  onClose,
}: FastTravelMapModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-6">
        <button
          onClick={onClose}
          className="sticky top-0 float-right w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup peta fast travel"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <p className="font-pixel text-xs text-[#6384C6] flex items-center gap-1.5">
            <Navigation className="w-4 h-4" />
            PETA SEKOLAH & FAST TRAVEL
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">
            Pindah Cepat ke Tempat yang Pernah Dikunjungi
          </h2>
          <p className="text-sm text-[#5C4B6E] mt-1">
            Klik pos lokasi di ruangan yang sudah kamu kunjungi untuk langsung berpindah ke sana bersama Mochi!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STAGE_ORDER.map((stageId) => {
            const lvl = LEVELS[stageId];
            const visited = rpgState.visitedStages.includes(stageId);
            const completed = rpgState.completedStages.includes(stageId);
            const isCurrent = currentStage === stageId;
            const waypoints = STAGE_WAYPOINTS.filter((w) => w.stageId === stageId);

            const thumbId =
              stageId === 'kelas'
                ? 'kelas_papan_tulis'
                : stageId === 'lapangan'
                  ? 'lapangan_gerbang'
                  : stageId === 'kantin'
                    ? 'kantin_konter'
                    : 'lab_monitor_pc';

            return (
              <div
                key={stageId}
                className={`border-3 border-[#3B2F4A] rounded-2xl p-4 space-y-3 ${
                  visited ? 'bg-white' : 'bg-[#F3F4F6] opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-16 h-14 rounded-xl border-2 border-[#3B2F4A]/20 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: lvl.skyColor }}
                    >
                      <PixelSpritePreview sprite={SPRITE_MAP[thumbId]} scale={1} />
                    </div>
                    <div>
                      <p className="font-pixel text-[11px] text-[#FF6B8B]">
                        AREA {lvl.stageNumber} {isCurrent ? '· POSISIMU SEKARANG' : ''}
                      </p>
                      <h3 className="font-display text-lg font-bold">{lvl.title}</h3>
                      <p className="text-xs text-[#5C4B6E]">{lvl.subtitle}</p>
                    </div>
                  </div>

                  {!visited ? (
                    <span className="font-pixel text-[10px] text-[#64748B] flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> TERKUNCI
                    </span>
                  ) : completed ? (
                    <span className="font-pixel text-[10px] text-[#16A34A] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> SELESAI
                    </span>
                  ) : null}
                </div>

                {visited ? (
                  <div className="space-y-1.5 pt-2 border-t border-[#EFE7F6]">
                    <p className="font-pixel text-[10px] text-[#5C4B6E]">POS FAST TRAVEL:</p>
                    <div className="grid grid-cols-1 gap-1.5">
                      {waypoints.map((wp) => {
                        const discovered =
                          rpgState.discoveredWaypoints.includes(wp.id) || wp.id.endsWith('-awal');
                        return (
                          <button
                            key={wp.id}
                            disabled={!discovered}
                            onClick={() => {
                              soundFX.stageClear();
                              onFastTravel(stageId, wp.x, wp.name);
                              onClose();
                            }}
                            className={`pixel-btn px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between ${
                              discovered
                                ? 'bg-[#DDF2FD] hover:bg-[#BAE6FD] text-[#3B2F4A]'
                                : 'bg-[#E5E7EB] text-[#64748B] opacity-70'
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
                              {wp.name}
                            </span>
                            <span className="font-pixel text-[10px]">
                              {discovered ? 'FAST TRAVEL' : 'BELUM DILEWATI'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#64748B] italic pt-2 border-t border-[#E5E7EB]">
                    Selesaikan misi ruangan sebelumnya untuk membuka fast travel ke {lvl.title}.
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
