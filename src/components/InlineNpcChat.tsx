import React, { useEffect, useState } from 'react';
import { CheckCircle2, Edit3, MessageCircle, ScrollText, Sparkles, X } from 'lucide-react';
import {
  CustomNpcOverride,
  getResolvedKiraName,
  getResolvedMochiName,
  getResolvedNpcProfile,
  getResolvedSideQuest,
  PlayerRpgState,
  SideQuestDef,
} from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface InlineNpcChatProps {
  npcId: string;
  rpgState: PlayerRpgState;
  onAcceptSideQuest: (questId: string) => void;
  onClaimSideQuest: (quest: SideQuestDef) => void;
  onSaveNpcOverride?: (npcId: string, override: CustomNpcOverride | null) => void;
  onClose: () => void;
}

export function InlineNpcChat({
  npcId,
  rpgState,
  onAcceptSideQuest,
  onClaimSideQuest,
  onSaveNpcOverride,
  onClose,
}: InlineNpcChatProps) {
  const npc = getResolvedNpcProfile(npcId, rpgState);
  const kiraName = getResolvedKiraName(rpgState);
  const mochiName = getResolvedMochiName(rpgState);

  const [npcReply, setNpcReply] = useState(npc?.greetings[0] || `Halo ${kiraName}!`);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [editingInline, setEditingInline] = useState(false);
  const [draftName, setDraftName] = useState(npc?.name || '');
  const [draftGreeting, setDraftGreeting] = useState(npc?.greetings[0] || '');

  useEffect(() => {
    const fresh = getResolvedNpcProfile(npcId, rpgState);
    setNpcReply(fresh?.greetings[0] || `Halo ${kiraName}!`);
    setSelectedPrompt(null);
    setEditingInline(false);
    setDraftName(fresh?.name || '');
    setDraftGreeting(fresh?.greetings[0] || '');
  }, [npcId]); // eslint-disable-line react-hooks/exhaustive-deps

  const sideQuest = npc?.sideQuestId ? getResolvedSideQuest(npc.sideQuestId, rpgState) : undefined;
  const isActive = sideQuest ? rpgState.activeSideQuests.includes(sideQuest.id) : false;
  const isCompleted = sideQuest ? rpgState.completedSideQuests.includes(sideQuest.id) : false;
  const progress = sideQuest ? rpgState.sideQuestProgress[sideQuest.id] || 0 : 0;
  const canClaim = sideQuest ? isActive && !isCompleted && progress >= sideQuest.requiredCount : false;

  // Number keys 1..4 to select response & Escape to close when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editingInline) {
        if (e.key === 'Escape') setEditingInline(false);
        return;
      }
      if (!npc) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= npc.chatTopics.length) {
        const tp = npc.chatTopics[num - 1];
        soundFX.interact();
        setSelectedPrompt(tp.label);
        setNpcReply(tp.reply);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editingInline, npc, onClose]);

  if (!npc) return null;

  return (
    <div className="pixel-panel rounded-2xl bg-[#FFFDF9] border-3 border-[#3B2F4A] p-3.5 md:p-4 space-y-3 shadow-lg">
      {/* Top Row: NPC Portrait + Speech Bubble (Inline, non-blocking) */}
      <div className="flex items-start gap-3">
        <div className="checkerboard-bg border-2 border-[#3B2F4A] rounded-xl p-2 shrink-0 flex flex-col items-center">
          <PixelSpritePreview sprite={SPRITE_MAP[npc.spriteId]} scale={2} />
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display text-base md:text-lg font-bold text-[#3B2F4A]">
                {npc.name}
              </span>
              <span className="font-pixel text-[9px] px-2 py-0.5 rounded-md bg-[#EEF8FF] border border-[#3B2F4A]/30 text-[#49639E]">
                {npc.role}
              </span>
              {sideQuest && (
                <span
                  className={`font-pixel text-[9px] px-2 py-0.5 rounded-md border border-[#3B2F4A]/30 flex items-center gap-1 ${
                    isCompleted
                      ? 'bg-[#DCFCE7] text-[#166534]'
                      : isActive
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : 'bg-[#FFE4EC] text-[#BE123C]'
                  }`}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> MISI SELESAI
                    </>
                  ) : (
                    <>
                      <ScrollText className="w-3 h-3" />{' '}
                      {isActive
                        ? `PROGRES ${Math.min(progress, sideQuest.requiredCount)}/${sideQuest.requiredCount}`
                        : 'ADA MISI BARU'}
                    </>
                  )}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {onSaveNpcOverride && (
                <button
                  onClick={() => {
                    setDraftName(npc.name);
                    setDraftGreeting(npc.greetings[0] || '');
                    setEditingInline((v) => !v);
                  }}
                  className="px-2 py-1 rounded-lg border-2 border-[#3B2F4A] bg-[#CCFBF1] hover:bg-[#99F6E4] font-pixel text-[9px] flex items-center gap-1"
                  title="Edit nama & sapaan karakter ini"
                >
                  <Edit3 className="w-3 h-3" />
                  {editingInline ? 'TUTUP' : 'UBAH'}
                </button>
              )}
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-lg border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
                aria-label="Selesai ngobrol"
                title="Tutup obrolan (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {editingInline ? (
            <div className="bg-[#F8FAFC] border-2 border-[#3B2F4A]/30 rounded-xl p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 items-end text-xs">
              <label className="font-bold">
                Nama
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full mt-0.5 px-2 py-1 rounded-lg border border-[#3B2F4A] bg-white"
                />
              </label>
              <label className="font-bold sm:col-span-2">
                Sapaan Pembuka
                <div className="flex gap-1.5 mt-0.5">
                  <input
                    type="text"
                    value={draftGreeting}
                    onChange={(e) => setDraftGreeting(e.target.value)}
                    className="flex-1 px-2 py-1 rounded-lg border border-[#3B2F4A] bg-white"
                  />
                  <button
                    onClick={() => {
                      if (!onSaveNpcOverride) return;
                      soundFX.correct();
                      onSaveNpcOverride(npcId, {
                        name: draftName.trim() || npc.name,
                        greetings: draftGreeting.trim() ? [draftGreeting.trim()] : npc.greetings,
                      });
                      if (draftGreeting.trim()) setNpcReply(draftGreeting.trim());
                      setEditingInline(false);
                    }}
                    className="pixel-btn bg-[#86EFAC] px-3 py-1 rounded-lg font-pixel text-[9px]"
                  >
                    SIMPAN
                  </button>
                </div>
              </label>
            </div>
          ) : (
            <div className="bg-[#EEF8FF] border-2 border-[#3B2F4A] rounded-xl px-3.5 py-2.5 space-y-1">
              {selectedPrompt && (
                <p className="text-[11px] font-bold text-[#6384C6]">
                  {kiraName}: &ldquo;{selectedPrompt}&rdquo;
                </p>
              )}
              <p className="text-xs md:text-sm font-bold text-[#3B2F4A] leading-relaxed">{npcReply}</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: User Selectable Responses */}
      {!editingInline && (
        <div className="space-y-1.5">
          <p className="font-pixel text-[9px] text-[#5C4B6E] flex items-center gap-1">
            <MessageCircle className="w-3 h-3 text-[#FF6B8B]" />
            PILIH RESPON {kiraName.toUpperCase()} (KLIK ATAU TEKAN 1-{npc.chatTopics.length}):
          </p>

          <div className="flex flex-wrap gap-2">
            {npc.chatTopics.map((topic, idx) => {
              const isPicked = selectedPrompt === topic.label;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    soundFX.interact();
                    setSelectedPrompt(topic.label);
                    setNpcReply(topic.reply);
                  }}
                  className={`pixel-btn px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center gap-1.5 ${
                    isPicked
                      ? 'bg-[#FEF3C7] ring-2 ring-[#F59E0B]'
                      : 'bg-white hover:bg-[#FFF5F8]'
                  }`}
                >
                  <span className="font-pixel text-[9px] px-1.5 py-0.5 rounded bg-[#F3EDF7] border border-[#3B2F4A]/30">
                    {idx + 1}
                  </span>
                  <span>&ldquo;{topic.label}&rdquo;</span>
                </button>
              );
            })}

            {sideQuest && !isActive && !isCompleted && (
              <button
                onClick={() => {
                  soundFX.correct();
                  onAcceptSideQuest(sideQuest.id);
                  setSelectedPrompt(`Tentu! Aku & ${mochiName} siap bantu "${sideQuest.title}".`);
                  setNpcReply(
                    `${sideQuest.description} (Hadiah: +${sideQuest.rewardExp} EXP & +${sideQuest.rewardStars} Bintang)`
                  );
                }}
                className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <ScrollText className="w-3.5 h-3.5" />
                <span>Terima Misi: {sideQuest.title}</span>
              </button>
            )}

            {sideQuest && canClaim && (
              <button
                onClick={() => {
                  soundFX.stageClear();
                  onClaimSideQuest(sideQuest);
                  setSelectedPrompt(`Misi "${sideQuest.title}" sudah selesai!`);
                  setNpcReply(`Luar biasa ${kiraName}! Ini hadiah spesial untukmu dan ${mochiName}!`);
                }}
                className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Laporkan &amp; Klaim Hadiah!</span>
              </button>
            )}

            <button
              onClick={() => {
                soundFX.interact();
                onClose();
              }}
              className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] px-3 py-2 rounded-xl text-xs font-bold ml-auto"
            >
              &ldquo;Terima kasih, sampai jumpa!&rdquo;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
