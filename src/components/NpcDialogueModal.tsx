import React, { useState } from 'react';
import { MessageCircle, ScrollText, CheckCircle2, Sparkles, X } from 'lucide-react';
import {
  NPC_PROFILES,
  PlayerRpgState,
  SIDE_QUESTS,
  SideQuestDef,
} from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface NpcDialogueModalProps {
  npcId: string;
  rpgState: PlayerRpgState;
  onAcceptSideQuest: (questId: string) => void;
  onClaimSideQuest: (quest: SideQuestDef) => void;
  onClose: () => void;
}

export function NpcDialogueModal({
  npcId,
  rpgState,
  onAcceptSideQuest,
  onClaimSideQuest,
  onClose,
}: NpcDialogueModalProps) {
  const npc = NPC_PROFILES[npcId];
  const [speech, setSpeech] = useState(npc?.greetings[0] || 'Halo Kira!');

  if (!npc) return null;

  const sideQuest = npc.sideQuestId
    ? SIDE_QUESTS.find((q) => q.id === npc.sideQuestId)
    : undefined;

  const isActive = sideQuest ? rpgState.activeSideQuests.includes(sideQuest.id) : false;
  const isCompleted = sideQuest ? rpgState.completedSideQuests.includes(sideQuest.id) : false;
  const progress = sideQuest ? rpgState.sideQuestProgress[sideQuest.id] || 0 : 0;
  const canClaim = sideQuest ? isActive && !isCompleted && progress >= sideQuest.requiredCount : false;

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-xl rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* NPC Header + Portrait */}
        <div className="flex items-center gap-4">
          <div className="checkerboard-bg border-3 border-[#3B2F4A] rounded-2xl p-3 shrink-0">
            <PixelSpritePreview sprite={SPRITE_MAP[npc.spriteId]} scale={3} />
          </div>
          <div>
            <p className="font-pixel text-xs text-[#6384C6]">{npc.role.toUpperCase()}</p>
            <h3 className="font-display text-2xl font-bold">{npc.name}</h3>
          </div>
        </div>

        {/* Speech Bubble */}
        <div className="bg-[#EEF8FF] border-3 border-[#3B2F4A] rounded-2xl p-4">
          <p className="text-sm md:text-base font-semibold leading-relaxed">{speech}</p>
        </div>

        {/* Interactive Chat Topics */}
        <div className="space-y-2">
          <p className="font-pixel text-[11px] text-[#5C4B6E] flex items-center gap-1.5">
            <MessageCircle className="w-3.5 h-3.5" />
            AJAK NGOBROL:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {npc.chatTopics.map((topic, idx) => (
              <button
                key={idx}
                onClick={() => {
                  soundFX.interact();
                  setSpeech(topic.reply);
                }}
                className="pixel-btn bg-white hover:bg-[#FFF5F8] text-left px-3.5 py-2.5 rounded-xl text-xs font-bold"
              >
                "{topic.label}"
              </button>
            ))}
          </div>
        </div>

        {/* Side Mission Section */}
        {sideQuest && (
          <div className="border-t-2 border-[#EFE7F6] pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-pixel text-xs text-[#FF6B8B] flex items-center gap-1.5">
                <ScrollText className="w-4 h-4" />
                SIDE MISSION: {sideQuest.title.toUpperCase()}
              </p>
              {isCompleted && (
                <span className="font-pixel text-[11px] text-[#16A34A] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  SELESAI
                </span>
              )}
            </div>

            <p className="text-xs md:text-sm text-[#5C4B6E] font-medium">{sideQuest.description}</p>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFF8ED] border-2 border-[#3B2F4A]/20 rounded-xl p-3">
              <div className="text-xs font-bold text-[#3B2F4A] space-y-0.5">
                <p>
                  Hadiah: +{sideQuest.rewardExp} EXP · +{sideQuest.rewardStars} Bintang
                </p>
                {isActive && !isCompleted && (
                  <p className="font-pixel text-[11px] text-[#49639E]">
                    Progres: {Math.min(progress, sideQuest.requiredCount)}/{sideQuest.requiredCount}
                  </p>
                )}
              </div>

              {!isActive && !isCompleted && (
                <button
                  onClick={() => {
                    soundFX.correct();
                    onAcceptSideQuest(sideQuest.id);
                    setSpeech(`Terima kasih Kira! Kamu pasti bisa menyelesaikan "${sideQuest.title}".`);
                  }}
                  className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] px-4 py-2 rounded-xl font-pixel text-xs"
                >
                  TERIMA MISI
                </button>
              )}

              {canClaim && (
                <button
                  onClick={() => {
                    soundFX.stageClear();
                    onClaimSideQuest(sideQuest);
                    setSpeech('Luar biasa Kira! Ini hadiah spesial untukmu dan Mochi!');
                  }}
                  className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-4 py-2 rounded-xl font-pixel text-xs flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  KLAIM HADIAH!
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
