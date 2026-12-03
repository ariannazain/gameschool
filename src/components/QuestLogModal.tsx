import React, { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Edit3,
  Save,
  ScrollText,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import { StageId } from '../game/levels';
import {
  CONSUMABLE_ITEMS,
  CustomStageMissionData,
  getResolvedMainQuest,
  getResolvedSideQuest,
  MAIN_QUEST_STEPS,
  PlayerRpgState,
  SIDE_QUESTS,
  SideQuestDef,
} from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface QuestLogModalProps {
  rpgState: PlayerRpgState;
  currentStage: StageId;
  onNavigateStage: (stageId: StageId) => void;
  onClaimSideQuest: (quest: SideQuestDef) => void;
  onSaveMainQuest?: (stageId: StageId, data: CustomStageMissionData) => void;
  onSaveSideQuest?: (questId: string, data: Partial<SideQuestDef>) => void;
  onClose: () => void;
}

const STAGE_MISSION_SPRITES: Record<StageId, string> = {
  kelas: 'kelas_kotak_rahasia',
  lapangan: 'lapangan_perisai_terminal',
  kantin: 'kantin_kios_phishing',
  lab: 'lab_stasiun_hati',
};

export function QuestLogModal({
  rpgState,
  currentStage,
  onNavigateStage,
  onClaimSideQuest,
  onSaveMainQuest,
  onSaveSideQuest,
  onClose,
}: QuestLogModalProps) {
  const [editingMain, setEditingMain] = useState<StageId | null>(null);
  const [mainDraft, setMainDraft] = useState<{
    title: string;
    objective: string;
    targetName: string;
    rewardExp: number;
    rewardStars: number;
  }>({ title: '', objective: '', targetName: '', rewardExp: 100, rewardStars: 100 });

  const [editingSide, setEditingSide] = useState<string | null>(null);
  const [sideDraft, setSideDraft] = useState<{
    title: string;
    description: string;
    requiredCount: number;
    rewardExp: number;
    rewardStars: number;
  }>({ title: '', description: '', requiredCount: 3, rewardExp: 80, rewardStars: 60 });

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
            BUKU MISI INTERAKTIF
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">
            Misi Utama & Misi Sampingan
          </h2>
        </div>

        {/* Main Story Questline with Icon Cards */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 font-pixel text-xs text-[#FF6B8B]">
            <Target className="w-4 h-4" />
            <span>4 KARTU MISI STAGE</span>
          </div>
          <div className="space-y-2.5">
            {MAIN_QUEST_STEPS.map((rawMq) => {
              const mq = getResolvedMainQuest(rawMq.stageId, rpgState);
              const done = rpgState.completedStages.includes(mq.stageId);
              const unlocked = rpgState.visitedStages.includes(mq.stageId);
              const isHere = currentStage === mq.stageId;
              const isEditing = editingMain === mq.stageId;

              return (
                <div
                  key={mq.id}
                  className={`border-3 border-[#3B2F4A] rounded-2xl p-4 space-y-3 ${
                    done ? 'bg-[#F0FDF4]' : isHere ? 'bg-[#EEF8FF]' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-xl border-2 border-[#3B2F4A] bg-[#FFFDF9] flex items-center justify-center shrink-0">
                        <PixelSpritePreview
                          sprite={SPRITE_MAP[STAGE_MISSION_SPRITES[mq.stageId]]}
                          scale={2}
                          animate={false}
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-pixel text-xs">
                          <span className="text-[#49639E] inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-[#FDE047] text-[#3B2F4A]" /> {mq.chapter}
                          </span>
                          {done && (
                            <span className="text-[#16A34A] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> SELESAI
                            </span>
                          )}
                          {!done && isHere && <span className="text-[#FF6B8B]">· AKTIF</span>}
                        </div>
                        <h4 className="font-display text-lg font-bold">{mq.title}</h4>
                        <p className="text-xs md:text-sm text-[#5C4B6E]">{mq.objective}</p>
                        <p className="text-xs font-bold text-[#B45309]">
                          +{mq.rewardExp} EXP · +{mq.rewardStars} Bintang
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onSaveMainQuest && (
                        <button
                          onClick={() => {
                            if (isEditing) {
                              setEditingMain(null);
                            } else {
                              setMainDraft({
                                title: mq.title,
                                objective: mq.objective,
                                targetName: mq.targetName,
                                rewardExp: mq.rewardExp,
                                rewardStars: mq.rewardStars,
                              });
                              setEditingMain(mq.stageId);
                            }
                          }}
                          className="pixel-btn bg-[#CCFBF1] px-3 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          {isEditing ? 'TUTUP' : 'EDIT'}
                        </button>
                      )}
                      {unlocked && !isHere && (
                        <button
                          onClick={() => {
                            onNavigateStage(mq.stageId);
                            onClose();
                          }}
                          className="pixel-btn bg-[#7DD3FC] px-4 py-2 rounded-xl font-pixel text-xs flex items-center gap-1.5"
                        >
                          <Compass className="w-4 h-4" />
                          PERGI
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && onSaveMainQuest && (
                    <div className="bg-white border-2 border-[#3B2F4A]/40 rounded-xl p-3 space-y-2 text-xs">
                      <input
                        type="text"
                        value={mainDraft.title}
                        onChange={(e) => setMainDraft((d) => ({ ...d, title: e.target.value }))}
                        placeholder="Judul Misi"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#3B2F4A] font-bold"
                      />
                      <textarea
                        rows={2}
                        value={mainDraft.objective}
                        onChange={(e) => setMainDraft((d) => ({ ...d, objective: e.target.value }))}
                        placeholder="Deskripsi tujuan misi"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#3B2F4A]"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={mainDraft.targetName}
                          onChange={(e) => setMainDraft((d) => ({ ...d, targetName: e.target.value }))}
                          placeholder="Target"
                          className="px-2 py-1 rounded border border-[#3B2F4A]"
                        />
                        <input
                          type="number"
                          value={mainDraft.rewardExp}
                          onChange={(e) =>
                            setMainDraft((d) => ({ ...d, rewardExp: Number(e.target.value) || 0 }))
                          }
                          placeholder="EXP"
                          className="px-2 py-1 rounded border border-[#3B2F4A]"
                        />
                        <input
                          type="number"
                          value={mainDraft.rewardStars}
                          onChange={(e) =>
                            setMainDraft((d) => ({ ...d, rewardStars: Number(e.target.value) || 0 }))
                          }
                          placeholder="Bintang"
                          className="px-2 py-1 rounded border border-[#3B2F4A]"
                        />
                      </div>
                      <button
                        onClick={() => {
                          soundFX.correct();
                          onSaveMainQuest(mq.stageId, mainDraft);
                          setEditingMain(null);
                        }}
                        className="pixel-btn w-full bg-[#86EFAC] py-2 rounded-xl font-pixel text-xs flex items-center justify-center gap-1"
                      >
                        <Save className="w-3.5 h-3.5" /> SIMPAN PERUBAHAN MISI
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Side Missions */}
        <section className="space-y-3">
          <h3 className="font-pixel text-xs text-[#6384C6]">MISI SAMPINGAN KARAKTER</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SIDE_QUESTS.map((rawSq) => {
              const sq = getResolvedSideQuest(rawSq.id, rpgState) || rawSq;
              const active = rpgState.activeSideQuests.includes(sq.id);
              const done = rpgState.completedSideQuests.includes(sq.id);
              const prog = rpgState.sideQuestProgress[sq.id] || 0;
              const readyToClaim = active && !done && prog >= sq.requiredCount;
              const isEd = editingSide === sq.id;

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
                      <div className="flex items-center gap-2">
                        {onSaveSideQuest && (
                          <button
                            onClick={() => {
                              if (isEd) {
                                setEditingSide(null);
                              } else {
                                setSideDraft({
                                  title: sq.title,
                                  description: sq.description,
                                  requiredCount: sq.requiredCount,
                                  rewardExp: sq.rewardExp,
                                  rewardStars: sq.rewardStars,
                                });
                                setEditingSide(sq.id);
                              }
                            }}
                            className="p-1 rounded bg-[#CCFBF1] border border-[#3B2F4A]"
                            title="Edit Misi Sampingan"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        )}
                        <span className={done ? 'text-[#16A34A]' : active ? 'text-[#D97706]' : 'text-[#64748B]'}>
                          {done ? 'SELESAI' : active ? `${Math.min(prog, sq.requiredCount)}/${sq.requiredCount}` : 'TERSEDIA'}
                        </span>
                      </div>
                    </div>

                    {isEd && onSaveSideQuest ? (
                      <div className="space-y-2 text-xs bg-white p-2.5 rounded-xl border border-[#3B2F4A]">
                        <input
                          type="text"
                          value={sideDraft.title}
                          onChange={(e) => setSideDraft((s) => ({ ...s, title: e.target.value }))}
                          className="w-full px-2 py-1 rounded border border-[#3B2F4A] font-bold"
                        />
                        <textarea
                          rows={2}
                          value={sideDraft.description}
                          onChange={(e) => setSideDraft((s) => ({ ...s, description: e.target.value }))}
                          className="w-full px-2 py-1 rounded border border-[#3B2F4A]"
                        />
                        <div className="grid grid-cols-3 gap-1.5">
                          <input
                            type="number"
                            min={1}
                            value={sideDraft.requiredCount}
                            onChange={(e) =>
                              setSideDraft((s) => ({
                                ...s,
                                requiredCount: Math.max(1, Number(e.target.value) || 1),
                              }))
                            }
                            className="px-2 py-1 rounded border border-[#3B2F4A]"
                            title="Target Jumlah"
                          />
                          <input
                            type="number"
                            value={sideDraft.rewardExp}
                            onChange={(e) =>
                              setSideDraft((s) => ({ ...s, rewardExp: Number(e.target.value) || 0 }))
                            }
                            className="px-2 py-1 rounded border border-[#3B2F4A]"
                            title="EXP"
                          />
                          <input
                            type="number"
                            value={sideDraft.rewardStars}
                            onChange={(e) =>
                              setSideDraft((s) => ({ ...s, rewardStars: Number(e.target.value) || 0 }))
                            }
                            className="px-2 py-1 rounded border border-[#3B2F4A]"
                            title="Bintang"
                          />
                        </div>
                        <button
                          onClick={() => {
                            soundFX.correct();
                            onSaveSideQuest(sq.id, sideDraft);
                            setEditingSide(null);
                          }}
                          className="pixel-btn w-full bg-[#86EFAC] py-1.5 rounded-lg font-pixel text-[10px]"
                        >
                          SIMPAN
                        </button>
                      </div>
                    ) : (
                      <>
                        <h4 className="font-display text-base font-bold">{sq.title}</h4>
                        <p className="text-xs text-[#5C4B6E]">{sq.description}</p>
                        <p className="text-[11px] font-bold text-[#49639E]">
                          Hadiah: +{sq.rewardExp} EXP · +{sq.rewardStars} Bintang
                          {sq.rewardItem ? ` · 1x ${CONSUMABLE_ITEMS[sq.rewardItem.id].name}` : ''}
                        </p>
                      </>
                    )}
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
