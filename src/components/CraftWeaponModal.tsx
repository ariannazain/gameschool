import React from 'react';
import { CheckCircle2, Hammer, Sparkles, X } from 'lucide-react';
import {
  CRAFT_RECIPES,
  CraftRecipeDef,
  MATERIALS_INFO,
  MaterialId,
  PlayerRpgState,
  WeaponId,
} from '../game/rpgTypes';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { soundFX } from '../audio/chiptune';

interface CraftWeaponModalProps {
  rpgState: PlayerRpgState;
  onCraftWeapon: (recipe: CraftRecipeDef) => void;
  onEquipWeapon: (id: WeaponId) => void;
  onClose: () => void;
}

export function CraftWeaponModal({
  rpgState,
  onCraftWeapon,
  onEquipWeapon,
  onClose,
}: CraftWeaponModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#3B2F4A]/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="pixel-panel w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] relative space-y-5">
        <button
          onClick={onClose}
          className="sticky top-0 float-right w-9 h-9 rounded-xl border-2 border-[#3B2F4A] bg-[#FFE4EC] hover:bg-[#FFCDD9] flex items-center justify-center"
          aria-label="Tutup kerajinan senjata"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <p className="font-pixel text-xs text-[#B45309] flex items-center gap-1.5">
            <Hammer className="w-4 h-4" />
            BENGKEL KERAJINAN NUSANTARA
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold mt-1">
            Tempa Pusaka Tari Tradisional
          </h2>
        </div>

        {/* Material Inventory Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.keys(MATERIALS_INFO) as MaterialId[]).map((mid) => {
            const mat = MATERIALS_INFO[mid];
            const count = rpgState.materials[mid] || 0;
            return (
              <div
                key={mid}
                className="border-2 border-[#3B2F4A] rounded-2xl p-3 bg-white flex items-center gap-3"
              >
                <div className="checkerboard-bg border border-[#3B2F4A]/20 rounded-xl p-1.5 shrink-0">
                  <PixelSpritePreview sprite={SPRITE_MAP[mat.spriteId]} scale={2} />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-xs truncate">{mat.name}</p>
                  <p className="font-pixel text-sm text-[#49639E] tabular-nums">x{count}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Craftable Dance Weapons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CRAFT_RECIPES.map((recipe) => {
            const crafted = rpgState.craftedWeapons.includes(recipe.id);
            const equipped = rpgState.equippedWeapon === recipe.id;
            const canCraft = (Object.entries(recipe.ingredients) as Array<[MaterialId, number]>).every(
              ([mid, need]) => (rpgState.materials[mid] || 0) >= need
            );

            return (
              <div
                key={recipe.id}
                className={`border-3 border-[#3B2F4A] rounded-2xl p-4 flex flex-col justify-between gap-4 ${
                  equipped ? 'bg-[#FEF3C7]' : crafted ? 'bg-[#F0FDF4]' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="checkerboard-bg border-2 border-[#3B2F4A]/20 rounded-2xl w-16 h-16 flex items-center justify-center shrink-0">
                    <PixelSpritePreview sprite={SPRITE_MAP[recipe.spriteId]} scale={3} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-lg leading-tight">{recipe.name}</h3>
                      {equipped && (
                        <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#5C4B6E]">{recipe.desc}</p>
                    <p className="text-xs font-bold text-[#49639E]">{recipe.bonusText}</p>
                  </div>
                </div>

                {/* Ingredients list */}
                <div className="flex flex-wrap gap-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl p-2.5">
                  {(Object.entries(recipe.ingredients) as Array<[MaterialId, number]>).map(
                    ([mid, need]) => {
                      const have = rpgState.materials[mid] || 0;
                      const mat = MATERIALS_INFO[mid];
                      return (
                        <span
                          key={mid}
                          className={`text-xs font-bold px-2 py-0.5 rounded-lg border ${
                            have >= need
                              ? 'bg-[#DCFCE7] border-[#4ADE80] text-[#166534]'
                              : 'bg-white border-[#CBD5E1] text-[#64748B]'
                          }`}
                        >
                          {mat.name} {have}/{need}
                        </span>
                      );
                    }
                  )}
                </div>

                {crafted ? (
                  <button
                    onClick={() => {
                      soundFX.interact();
                      onEquipWeapon(equipped ? 'none' : recipe.id);
                    }}
                    className={`pixel-btn w-full py-2.5 rounded-xl font-pixel text-xs ${
                      equipped
                        ? 'bg-[#FFE4EC] hover:bg-[#FFCDD9]'
                        : 'bg-[#86EFAC] hover:bg-[#4ADE80]'
                    }`}
                  >
                    {equipped ? 'LEPAS PUSAKA' : 'PAKAI UNTUK TARI'}
                  </button>
                ) : (
                  <button
                    disabled={!canCraft}
                    onClick={() => {
                      soundFX.stageClear();
                      onCraftWeapon(recipe);
                    }}
                    className="pixel-btn w-full bg-[#FDE047] hover:bg-[#FACC15] disabled:bg-[#E5E7EB] disabled:opacity-60 py-2.5 rounded-xl font-pixel text-xs flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    {canCraft ? 'TEMPA SEKARANG' : 'MATERIAL BELUM CUKUP'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
