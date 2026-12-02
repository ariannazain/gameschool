import React from 'react';
import { CheckCircle2, Compass, ScrollText, Sparkles, X } from 'lucide-react';
import { StageId } from '../game/levels';
import {
  CONSUMABLE_ITEMS,
  MAIN_QUEST_STEPS,
  PlayerRpgState,
  SIDE_QUESTS,
  SideQuestDef,
} from '../game/rpgTypes';

interface QuestLogModalProps {
  rpgState: PlayerRpgState;
  currentStage: StageId;
  onNavigateStage: (stageId: StageId) => void;
  onClaimSideQuest: (quest: SideQuestDef) => void;
  onClose: () => void;
}

export function QuestLogModal({
  rpgState,
  currentStage,
  onNavigateStage,
  onClaimSideQuest,
  onClose,
}: QuestLogModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-6">
        <button
          onClick={onClose}
          className="sticky top-0 float-right w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup buku misi"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <p className="font-pixel text-xs text-[#6384C6] flex items-center gap-1.5">
            <ScrollText className="w-4 h-4" />
            BUKU MISI TERATUR & TERARAH
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">
            Daftar Misi Utama & Misi Sampingan
          </h2>
        </div>

        {/* Main Story Questline */}
        <section className="space-y-3">
          <h3 className="font-pixel text-xs text-[#FF6B8B]">ALUR MISI UTAMA (4 BAB)</h3>
          <div className="space-y-2.5">
            {MAIN_QUEST_STEPS.map((mq) => {
              const done = rpgState.completedStages.includes(mq.stageId);
              const unlocked = rpgState.visitedStages.includes(mq.stageId);
              const isHere = currentStage === mq.stageId;

              return (
                <div
                  key={mq.id}
                  className={`border-3 border-[#3B2F4A] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    done ? 'bg-[#F0FDF4]' : isHere ? 'bg-[#EEF8FF]' : 'bg-white'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-pixel text-xs">
                      <span className="text-[#49639E]">BAB {mq.chapter}</span>
                      {done && (
                        <span className="text-[#16A34A] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> SELESAI
                        </span>
                      )}
                      {!done && isHere && <span className="text-[#FF6B8B]">· SEDANG DIJALANKAN</span>}
                    </div>
                    <h4 className="font-display text-lg font-bold">{mq.title}</h4>
                    <p className="text-xs md:text-sm text-[#5C4B6E]">{mq.objective}</p>
                    <p className="text-xs font-bold text-[#B45309]">
                      Hadiah: +{mq.rewardExp} EXP · +{mq.rewardStars} Bintang
                    </p>
                  </div>

                  {unlocked && !isHere && (
                    <button
                      onClick={() => {
                        onNavigateStage(mq.stageId);
                        onClose();
                      }}
                      className="pixel-btn shrink-0 bg-[#7DD3FC] px-4 py-2 rounded-xl font-pixel text-xs flex items-center gap-1.5"
                    >
                      <Compass className="w-4 h-4" />
                      MENUJU LOKASI
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Side Missions */}
        <section className="space-y-3">
          <h3 className="font-pixel text-xs text-[#6384C6]">MISI SAMPINGAN KARAKTER (SIDE MISSION)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SIDE_QUESTS.map((sq) => {
              const active = rpgState.activeSideQuests.includes(sq.id);
              const done = rpgState.completedSideQuests.includes(sq.id);
              const prog = rpgState.sideQuestProgress[sq.id] || 0;
              const readyToClaim = active && !done && prog >= sq.requiredCount;

              return (
                <div
                  key={sq.id}
                  className={`border-3 border-[#3B2F4A] rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                    done ? 'bg-[#F0FDF4]' : active ? 'bg-[#FFF8ED]' : 'bg-[#F9F5FF]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-pixel">
                      <span className="text-[#5C4B6E]">{sq.giverName}</span>
                      <span className={done ? 'text-[#16A34A]' : active ? 'text-[#D97706]' : 'text-[#64748B]'}>
                        {done ? 'SELESAI' : active ? `${Math.min(prog, sq.requiredCount)}/${sq.requiredCount}` : 'TERSEDIA'}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-bold">{sq.title}</h4>
                    <p className="text-xs text-[#5C4B6E]">{sq.description}</p>
                    <p className="text-[11px] font-bold text-[#49639E]">
                      Hadiah: +{sq.rewardExp} EXP · +{sq.rewardStars} Bintang
                      {sq.rewardItem ? ` · 1x ${CONSUMABLE_ITEMS[sq.rewardItem.id].name}` : ''}
                    </p>
                  </div>

                  {readyToClaim && (
                    <button
                      onClick={() => onClaimSideQuest(sq)}
                      className="pixel-btn bg-[#86EFAC] py-2 px-3 rounded-xl font-pixel text-xs flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      KLAIM HADIAH
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
