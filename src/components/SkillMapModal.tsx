import React from 'react';
import { Lock, CheckCircle2, Sparkles, Zap, X, ArrowDown } from 'lucide-react';
import {
  getNextLevelExp,
  getNextMeditationExp,
  PlayerRpgState,
  SKILL_NODES,
  SkillId,
  SkillNodeDef,
} from '../game/rpgTypes';
import { soundFX } from '../audio/chiptune';

interface SkillMapModalProps {
  rpgState: PlayerRpgState;
  onUnlockSkill: (skill: SkillNodeDef) => void;
  onClose: () => void;
}

export function SkillMapModal({ rpgState, onUnlockSkill, onClose }: SkillMapModalProps) {
  const nextExp = getNextLevelExp(rpgState.level);
  const expPct = Math.min(100, Math.round((rpgState.exp / nextExp) * 100));

  const nextMedExp = getNextMeditationExp(rpgState.meditationLevel);
  const medPct = Math.min(100, Math.round((rpgState.meditationExp / nextMedExp) * 100));

  const getNodeStatus = (skill: SkillNodeDef): 'unlocked' | 'available' | 'locked' => {
    if (rpgState.unlockedSkills.includes(skill.id)) return 'unlocked';
    const prereqsMet = (skill.requires || []).every((req) => rpgState.unlockedSkills.includes(req));
    const levelMet = rpgState.level >= skill.requiredLevel;
    const medMet =
      !skill.requiredMeditationLevel || rpgState.meditationLevel >= skill.requiredMeditationLevel;
    const spMet = rpgState.skillPoints >= skill.costSp;
    if (prereqsMet && levelMet && medMet && spMet) return 'available';
    return 'locked';
  };

  const tier1 = SKILL_NODES.filter((s) => s.tier === 1);
  const tier2 = SKILL_NODES.filter((s) => s.tier === 2);
  const tier3 = SKILL_NODES.filter((s) => s.tier === 3);

  const renderCard = (skill: SkillNodeDef) => {
    const status = getNodeStatus(skill);
    const prereqNames = (skill.requires || [])
      .map((id: SkillId) => SKILL_NODES.find((n) => n.id === id)?.name)
      .filter(Boolean)
      .join(' & ');

    return (
      <div
        key={skill.id}
        className={`border-3 border-[#3B2F4A] rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all ${
          status === 'unlocked'
            ? `${skill.color} text-[#3B2F4A]`
            : status === 'available'
              ? 'bg-white text-[#3B2F4A] ring-4 ring-[#FDE047]'
              : 'bg-[#F3F4F6] text-[#64748B]'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-pixel gap-1">
            <span>
              LVL {skill.requiredLevel}+
              {skill.requiredMeditationLevel ? ` · MED ${skill.requiredMeditationLevel}+` : ''}
              {` · CD ${skill.cooldownSec}s`}
            </span>
            {status === 'unlocked' ? (
              <span className="flex items-center gap-1 text-[#166534]">
                <CheckCircle2 className="w-3.5 h-3.5" /> AKTIF
              </span>
            ) : (
              <span className="flex items-center gap-1">
                {status === 'locked' && <Lock className="w-3 h-3" />}
                {skill.costSp} SP
              </span>
            )}
          </div>

          <h4 className="font-display text-base md:text-lg font-bold leading-snug">{skill.name}</h4>
          <p className="text-xs font-medium opacity-90">{skill.shortDesc}</p>
          {prereqNames && status !== 'unlocked' && (
            <p className="text-[11px] font-bold">Syarat: {prereqNames}</p>
          )}
        </div>

        {status === 'available' && (
          <button
            onClick={() => {
              soundFX.stageClear();
              onUnlockSkill(skill);
            }}
            className="pixel-btn w-full bg-[#FDE047] hover:bg-[#FACC15] text-[#3B2F4A] py-2 rounded-xl font-pixel text-xs flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            BUKA SKILL ({skill.costSp} SP)
          </button>
        )}

        {status === 'locked' && (
          <div className="text-[11px] font-pixel text-center py-1.5 rounded-lg bg-[#E5E7EB]">
            TERKUNCI
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-5">
        <button
          onClick={onClose}
          className="sticky top-0 float-right w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup peta skill"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Level, Meditation Level & Skill Points Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b-2 border-[#EFE7F6] pb-4 pr-10">
          <div>
            <p className="font-pixel text-xs text-[#6384C6] flex items-center gap-1.5">
              <Zap className="w-4 h-4" />
              PETA SKILL & MEDITASI KIRA
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">
              Level {rpgState.level} · Meditasi Lvl {rpgState.meditationLevel}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="w-36 space-y-1">
              <div className="flex justify-between font-mono text-[11px] font-bold tabular-nums">
                <span>EXP UTAMA</span>
                <span>
                  {rpgState.exp}/{nextExp}
                </span>
              </div>
              <div className="h-3 bg-[#E5E7EB] border-2 border-[#3B2F4A] rounded-full overflow-hidden">
                <div className="h-full bg-[#7DD3FC]" style={{ width: `${expPct}%` }} />
              </div>
            </div>

            <div className="w-36 space-y-1">
              <div className="flex justify-between font-mono text-[11px] font-bold tabular-nums text-[#DB2777]">
                <span>EXP MEDITASI</span>
                <span>
                  {rpgState.meditationExp}/{nextMedExp}
                </span>
              </div>
              <div className="h-3 bg-[#E5E7EB] border-2 border-[#3B2F4A] rounded-full overflow-hidden">
                <div className="h-full bg-[#FF9EB5]" style={{ width: `${medPct}%` }} />
              </div>
            </div>

            <div className="bg-[#FEF3C7] border-3 border-[#3B2F4A] rounded-2xl px-4 py-2 text-center">
              <p className="font-pixel text-[10px] text-[#92400E]">POIN SKILL</p>
              <p className="font-pixel text-xl text-[#B45309] tabular-nums">{rpgState.skillPoints} SP</p>
            </div>
          </div>
        </div>

        {/* Connected Skill Tree Nodes */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{tier1.map(renderCard)}</div>
          <div className="flex justify-center text-[#94A3B8]">
            <ArrowDown className="w-5 h-5" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{tier2.map(renderCard)}</div>
          <div className="flex justify-center text-[#94A3B8]">
            <ArrowDown className="w-5 h-5" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{tier3.map(renderCard)}</div>
        </div>
      </div>
    </div>
  );
}
