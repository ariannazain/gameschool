import React, { useState } from 'react';
import { Backpack, Glasses, Lock, Sparkles, CheckCircle2, X, Shirt, Trophy } from 'lucide-react';
import {
  ADAT_OUTFITS,
  AdatOutfitId,
  BAG_ACCESSORIES,
  BagAccessoryId,
  BOSS_TROPHIES,
  CONSUMABLE_ITEMS,
  ConsumableId,
  GLASSES_ACCESSORIES,
  GlassesAccessoryId,
  HEAD_ACCESSORIES,
  HeadAccessoryId,
  MAKEUP_ITEMS,
  MakeupId,
  PlayerRpgState,
} from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { KiraEquippedPreview } from './KiraEquippedPreview';
import { soundFX } from '../audio/chiptune';

interface WardrobeBagModalProps {
  rpgState: PlayerRpgState;
  inGameplay: boolean;
  onEquipMakeup: (id: MakeupId) => void;
  onEquipHead: (id: HeadAccessoryId) => void;
  onEquipGlasses: (id: GlassesAccessoryId) => void;
  onEquipBag: (id: BagAccessoryId) => void;
  onEquipAdat: (id: AdatOutfitId) => void;
  onUseConsumable: (id: ConsumableId) => void;
  onClose: () => void;
}

export function WardrobeBagModal({
  rpgState,
  inGameplay,
  onEquipMakeup,
  onEquipHead,
  onEquipGlasses,
  onEquipBag,
  onEquipAdat,
  onUseConsumable,
  onClose,
}: WardrobeBagModalProps) {
  const [tab, setTab] = useState<'adat' | 'makeup' | 'atribut' | 'tas' | 'trofi'>('adat');

  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-5">
        <button
          onClick={onClose}
          className="sticky top-0 float-right w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup tas dan rias"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <p className="font-pixel text-xs text-[#FF6B8B]">BUSANA ADAT, RIAS & TAS KIRA</p>
          <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">
            Kustomisasi Pakaian Adat, Rias & Item
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left: Live Character Equipment Preview */}
          <div className="md:col-span-4 border-3 border-[#3B2F4A] rounded-2xl p-5 bg-gradient-to-b from-[#EEF8FF] to-[#FFFDF9] text-center space-y-3">
            <p className="font-pixel text-xs text-[#49639E]">TAMPILAN KIRA (LVL {rpgState.level})</p>
            <div className="checkerboard-bg border-2 border-[#3B2F4A]/20 rounded-2xl py-4">
              <KiraEquippedPreview
                equipment={{
                  makeup: rpgState.equippedMakeup,
                  head: rpgState.equippedHead,
                  glasses: rpgState.equippedGlasses,
                  bag: rpgState.equippedBag,
                  adat: rpgState.equippedAdat,
                  weapon: rpgState.equippedWeapon,
                }}
                scale={5}
              />
            </div>
            <div className="text-xs text-[#5C4B6E] font-semibold space-y-1 text-left bg-white p-3 rounded-xl border border-[#EFE7F6]">
              <p>Busana: {ADAT_OUTFITS.find((a) => a.id === rpgState.equippedAdat)?.name}</p>
              <p>Rias: {MAKEUP_ITEMS.find((m) => m.id === rpgState.equippedMakeup)?.name}</p>
              <p>Kepala: {HEAD_ACCESSORIES.find((h) => h.id === rpgState.equippedHead)?.name}</p>
              <p>Tas: {BAG_ACCESSORIES.find((b) => b.id === rpgState.equippedBag)?.name}</p>
            </div>
          </div>

          {/* Right: 4 Interactive Tabs */}
          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap gap-1.5 bg-[#F4EFF9] p-1.5 rounded-xl border-2 border-[#3B2F4A]/15">
              <button
                onClick={() => setTab('adat')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  tab === 'adat' ? 'bg-[#3B2F4A] text-white' : 'text-[#5C4B6E]'
                }`}
              >
                <Shirt className="w-3.5 h-3.5" /> Pakaian Adat
              </button>
              <button
                onClick={() => setTab('makeup')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  tab === 'makeup' ? 'bg-[#3B2F4A] text-white' : 'text-[#5C4B6E]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Rias Wajah
              </button>
              <button
                onClick={() => setTab('atribut')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  tab === 'atribut' ? 'bg-[#3B2F4A] text-white' : 'text-[#5C4B6E]'
                }`}
              >
                <Glasses className="w-3.5 h-3.5" /> Aksesoris
              </button>
              <button
                onClick={() => setTab('tas')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                  tab === 'tas' ? 'bg-[#3B2F4A] text-white' : 'text-[#5C4B6E]'
                }`}
              >
                <Backpack className="w-3.5 h-3.5" /> Item Pakai
              </button>
              <button
                onClick={() => setTab('trofi')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                  tab === 'trofi' ? 'bg-[#3B2F4A] text-white' : 'text-[#5C4B6E]'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" /> Trofi Boss ({(rpgState.bossTrophies || []).length}/{BOSS_TROPHIES.length})
              </button>
            </div>

            {/* Tab 0: Traditional Attire */}
            {tab === 'adat' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ADAT_OUTFITS.map((adat) => {
                  const unlocked = rpgState.level >= adat.unlockLevel;
                  const equipped = rpgState.equippedAdat === adat.id;
                  return (
                    <button
                      key={adat.id}
                      disabled={!unlocked}
                      onClick={() => {
                        soundFX.interact();
                        onEquipAdat(adat.id);
                      }}
                      className={`pixel-btn p-4 rounded-2xl text-left flex items-start gap-3 disabled:opacity-60 ${
                        equipped ? 'bg-[#FEF3C7]' : 'bg-white'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg border-2 border-[#3B2F4A] shrink-0 mt-0.5 overflow-hidden flex flex-col">
                        <span className="flex-1 block" style={{ backgroundColor: adat.swatchPrimary }} />
                        <span className="h-2.5 block" style={{ backgroundColor: adat.swatchAccent }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display font-bold text-sm">{adat.name}</span>
                          {!unlocked ? (
                            <span className="font-pixel text-[10px] text-[#64748B] flex items-center gap-0.5 shrink-0">
                              <Lock className="w-3 h-3" /> LVL {adat.unlockLevel}
                            </span>
                          ) : equipped ? (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                          ) : null}
                        </div>
                        <p className="text-[11px] text-[#64748B] font-semibold">{adat.origin}</p>
                        <p className="text-xs text-[#49639E] font-bold mt-1">{adat.bonusText}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tab 1: Makeup */}
            {tab === 'makeup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MAKEUP_ITEMS.map((mk) => {
                  const unlocked = rpgState.level >= mk.unlockLevel;
                  const equipped = rpgState.equippedMakeup === mk.id;
                  return (
                    <button
                      key={mk.id}
                      disabled={!unlocked}
                      onClick={() => {
                        soundFX.interact();
                        onEquipMakeup(mk.id);
                      }}
                      className={`pixel-btn p-4 rounded-2xl text-left flex items-start gap-3 disabled:opacity-60 ${
                        equipped ? 'bg-[#FFE4EC]' : 'bg-white'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-lg border-2 border-[#3B2F4A] shrink-0 mt-0.5"
                        style={{ backgroundColor: mk.swatch }}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-display font-bold text-sm">{mk.name}</span>
                          {!unlocked ? (
                            <span className="font-pixel text-[10px] text-[#64748B] flex items-center gap-0.5">
                              <Lock className="w-3 h-3" /> LVL {mk.unlockLevel}
                            </span>
                          ) : equipped ? (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                          ) : null}
                        </div>
                        <p className="text-xs text-[#5C4B6E] mt-0.5">{mk.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tab 2: Attributes / Accessories */}
            {tab === 'atribut' && (
              <div className="space-y-4">
                <div>
                  <p className="font-pixel text-[11px] text-[#6384C6] mb-2">AKSESORIS KEPALA</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {HEAD_ACCESSORIES.map((h) => {
                      const unlocked = rpgState.level >= h.unlockLevel;
                      const equipped = rpgState.equippedHead === h.id;
                      return (
                        <button
                          key={h.id}
                          disabled={!unlocked}
                          onClick={() => {
                            soundFX.interact();
                            onEquipHead(h.id);
                          }}
                          className={`pixel-btn p-3 rounded-xl text-left disabled:opacity-60 ${
                            equipped ? 'bg-[#FEF3C7]' : 'bg-white'
                          }`}
                        >
                          <p className="font-display font-bold text-sm">{h.name}</p>
                          <p className="text-[11px] text-[#5C4B6E] mt-0.5">{h.bonusText}</p>
                          <p className="font-pixel text-[10px] mt-1.5 text-[#49639E]">
                            {!unlocked ? `TERKUNCI (LVL ${h.unlockLevel})` : equipped ? 'DIPAKAI' : 'PAKAI'}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-pixel text-[11px] text-[#6384C6] mb-2">KACAMATA</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {GLASSES_ACCESSORIES.map((g) => {
                      const unlocked = rpgState.level >= g.unlockLevel;
                      const equipped = rpgState.equippedGlasses === g.id;
                      return (
                        <button
                          key={g.id}
                          disabled={!unlocked}
                          onClick={() => {
                            soundFX.interact();
                            onEquipGlasses(g.id);
                          }}
                          className={`pixel-btn p-3 rounded-xl text-left disabled:opacity-60 ${
                            equipped ? 'bg-[#DDF2FD]' : 'bg-white'
                          }`}
                        >
                          <p className="font-display font-bold text-sm">{g.name}</p>
                          <p className="text-[11px] text-[#5C4B6E] mt-0.5">{g.bonusText}</p>
                          <p className="font-pixel text-[10px] mt-1.5 text-[#49639E]">
                            {!unlocked ? `TERKUNCI (LVL ${g.unlockLevel})` : equipped ? 'DIPAKAI' : 'PAKAI'}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="font-pixel text-[11px] text-[#6384C6] mb-2">TAS PUNGGUNG (RANDOSERU)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {BAG_ACCESSORIES.map((b) => {
                      const unlocked = rpgState.level >= b.unlockLevel;
                      const equipped = rpgState.equippedBag === b.id;
                      return (
                        <button
                          key={b.id}
                          disabled={!unlocked}
                          onClick={() => {
                            soundFX.interact();
                            onEquipBag(b.id);
                          }}
                          className={`pixel-btn p-3 rounded-xl text-left disabled:opacity-60 ${
                            equipped ? 'bg-[#DCFCE7]' : 'bg-white'
                          }`}
                        >
                          <p className="font-display font-bold text-sm">{b.name}</p>
                          <p className="text-[11px] text-[#5C4B6E] mt-0.5">{b.bonusText}</p>
                          <p className="font-pixel text-[10px] mt-1.5 text-[#49639E]">
                            {!unlocked ? `TERKUNCI (LVL ${b.unlockLevel})` : equipped ? 'DIPAKAI' : 'PAKAI'}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Usable Collectibles */}
            {tab === 'tas' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(CONSUMABLE_ITEMS) as ConsumableId[]).map((cid) => {
                  const item = CONSUMABLE_ITEMS[cid];
                  const qty = rpgState.inventory[cid] || 0;

                  return (
                    <div
                      key={cid}
                      className="border-3 border-[#3B2F4A] rounded-2xl p-4 bg-white flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="checkerboard-bg border-2 border-[#3B2F4A]/20 rounded-xl w-14 h-14 flex items-center justify-center shrink-0">
                          <PixelSpritePreview sprite={SPRITE_MAP[item.spriteId]} scale={2} />
                        </div>
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-display font-bold text-sm">{item.name}</h4>
                            <span className="font-pixel text-xs text-[#B45309]">x{qty}</span>
                          </div>
                          <p className="text-xs text-[#5C4B6E] mt-0.5">{item.effectText}</p>
                        </div>
                      </div>

                      <button
                        disabled={qty <= 0 || (!inGameplay && cid !== 'kantin_susu')}
                        onClick={() => {
                          soundFX.correct();
                          onUseConsumable(cid);
                        }}
                        className="pixel-btn w-full bg-[#86EFAC] hover:bg-[#4ADE80] disabled:bg-[#E5E7EB] disabled:opacity-60 py-2 rounded-xl font-pixel text-xs"
                      >
                        {qty <= 0
                          ? 'STOK HABIS'
                          : !inGameplay && cid !== 'kantin_susu'
                            ? 'PAKAI SAAT BERMAIN'
                            : 'GUNAKAN ITEM'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 4: Boss Trophies & Survival Record */}
            {tab === 'trofi' && (
              <div className="space-y-3">
                {(rpgState.bestSurvivalSec || 0) > 0 && (
                  <div className="bg-[#CCFBF1] border-2 border-[#3B2F4A] rounded-2xl px-4 py-2.5 flex items-center justify-between">
                    <span className="font-pixel text-[11px] text-[#0F766E]">REKOR BERTAHAN SURVIVAL TERBAIK</span>
                    <span className="font-pixel text-sm text-[#3B2F4A] tabular-nums">
                      {Math.floor((rpgState.bestSurvivalSec || 0) / 60)}:
                      {String((rpgState.bestSurvivalSec || 0) % 60).padStart(2, '0')}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BOSS_TROPHIES.map((tr) => {
                    const owned = (rpgState.bossTrophies || []).includes(tr.id);
                    return (
                      <div
                        key={tr.id}
                        className={`border-3 border-[#3B2F4A] rounded-2xl p-3.5 flex items-start gap-3 ${
                          owned ? 'bg-[#FEF3C7]' : 'bg-white opacity-75'
                        }`}
                      >
                        <div className="checkerboard-bg border-2 border-[#3B2F4A]/20 rounded-xl w-14 h-14 flex items-center justify-center shrink-0">
                          {SPRITE_MAP[tr.spriteId] && (
                            <PixelSpritePreview sprite={SPRITE_MAP[tr.spriteId]} scale={2} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="font-display font-bold text-sm truncate">{tr.name}</h4>
                            {owned ? (
                              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-[#64748B] font-semibold">Dari: {tr.bossName}</p>
                          <p className="text-xs text-[#49639E] font-bold mt-1">{tr.bonusDesc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
