import { renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import {
  AdatOutfitId,
  BagAccessoryId,
  GlassesAccessoryId,
  HeadAccessoryId,
  MakeupId,
  WeaponId,
} from '../game/rpgTypes';

export interface KiraEquipmentVisuals {
  makeup: MakeupId;
  head: HeadAccessoryId;
  glasses: GlassesAccessoryId;
  bag: BagAccessoryId;
  adat?: AdatOutfitId;
  weapon?: WeaponId;
}

const WEAPON_SPRITE_MAP: Record<Exclude<WeaponId, 'none'>, string> = {
  kipas_cendana: 'wpn_kipas_cendana',
  selendang_bayu: 'wpn_selendang_bayu',
  tongkat_teratai: 'wpn_tongkat_teratai',
  keris_cahaya: 'wpn_keris_cahaya',
};

export function drawKiraWithEquipment(
  ctx: CanvasRenderingContext2D,
  frameIdx: number,
  x: number,
  y: number,
  scale: number,
  flipX: boolean,
  eq: KiraEquipmentVisuals,
  hasSpeedAura = false,
  hasShieldAura = false,
  meditating = false,
  danceStep: 0 | 1 | 2 | 3 = 0,
  heroTint?: { outfitColor?: string; accentColor?: string }
) {
  const kiraSprite = SPRITE_MAP['char_kira'];
  if (!kiraSprite) return;
  const baseCanvas = renderSpriteToCanvas(kiraSprite, frameIdx, scale);

  const px = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(gx * scale, gy * scale, gw * scale, gh * scale);
  };

  ctx.save();
  if (flipX) {
    ctx.translate(Math.round(x + baseCanvas.width), Math.round(y));
    ctx.scale(-1, 1);
  } else {
    ctx.translate(Math.round(x), Math.round(y));
  }

  // Meditation lotus aura behind Kira
  if (meditating) {
    ctx.fillStyle = 'rgba(255, 158, 181, 0.28)';
    ctx.beginPath();
    ctx.ellipse(baseCanvas.width / 2, baseCanvas.height * 0.65, baseCanvas.width * 0.72, baseCanvas.height * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Optional active Shield Aura from consumable
  if (hasShieldAura) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 3;
    ctx.strokeRect(-scale, -scale * 2, baseCanvas.width + scale * 2, baseCanvas.height + scale * 2);
  }

  // Optional Speed Aura outline glow
  if (hasSpeedAura) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.fillRect(0, 0, baseCanvas.width, baseCanvas.height);
  }

  // 1. Randoseru Backpack (behind Kira's shoulders, cols 1..4, rows 13..18)
  if (eq.bag !== 'none') {
    const main = eq.bag === 'randoseru_pink' ? '#FF9EB5' : '#7DD3FC';
    const shade = eq.bag === 'randoseru_pink' ? '#FF6B8B' : '#38BDF8';
    px(0, 13, 5, 6, '#3B2F4A');
    px(1, 14, 3, 4, main);
    px(1, 16, 3, 2, shade);
    px(2, 15, 1, 1, '#FDE047');
  }

  // 2. Draw base Kira sprite
  ctx.drawImage(baseCanvas, 0, 0);

  // 2b. Traditional Indonesian Attire (Pakaian Adat) overlay over torso/skirt (cols 5..14, rows 13..20)
  const adat = eq.adat || 'seragam_sakura';
  if (adat === 'kebaya_jawa') {
    // Kebaya pink kutubaru + batik sogan skirt
    px(5, 13, 10, 5, '#FF9EB5');
    px(9, 13, 2, 5, '#FF6B8B');
    px(5, 13, 1, 4, '#3B2F4A');
    px(14, 13, 1, 4, '#3B2F4A');
    // Batik skirt
    px(5, 18, 10, 3, '#C6996E');
    px(6, 19, 2, 1, '#E8C39E');
    px(10, 19, 2, 1, '#E8C39E');
    px(8, 18, 4, 1, '#FDE047'); // Gold belt
  } else if (adat === 'kurung_melayu') {
    // Baju Kurung Mint + Songket Gold trim
    px(5, 13, 10, 6, '#86EFAC');
    px(8, 13, 4, 2, '#4ADE80');
    px(5, 18, 10, 1, '#FDE047');
    px(5, 19, 10, 2, '#2E7D6B');
    px(7, 20, 2, 1, '#FDE047');
    px(11, 20, 2, 1, '#FDE047');
  } else if (adat === 'payas_bali') {
    // Payas Agung Bali: Golden chest wrap + magenta skirt + cempaka crown accent
    px(5, 13, 10, 5, '#FDE047');
    px(6, 15, 8, 2, '#F59E0B');
    px(5, 18, 10, 3, '#FF6B8B');
    px(6, 19, 8, 1, '#FDE047');
    // Flower crown accent
    px(6, 0, 8, 2, '#FDE047');
    px(8, -1, 4, 2, '#FF6B8B');
  } else if (adat === 'baju_bodo') {
    // Baju Bodo pastel lavender + peach sash
    px(4, 13, 12, 5, '#D8B4FE');
    px(5, 17, 10, 1, '#FB923C');
    px(5, 18, 10, 3, '#A855F7');
    px(7, 19, 2, 1, '#FDE047');
    px(11, 19, 2, 1, '#FDE047');
  }

  // 2c. Custom Game Project hero scarf/cape & trim tint override
  if (heroTint?.outfitColor) {
    px(5, 13, 10, 2, heroTint.outfitColor);
    px(7, 15, 6, 1, heroTint.accentColor || '#FDE047');
    px(2, 14, 3, 4, heroTint.outfitColor);
  }

  // 3. Makeup (Cheek blush / cheek star)
  if (eq.makeup === 'sakura_blush') {
    px(4, 10, 2, 1, '#FF6B8B');
    px(13, 10, 2, 1, '#FF6B8B');
  } else if (eq.makeup === 'peach_blush') {
    px(4, 10, 2, 1, '#FB923C');
    px(13, 10, 2, 1, '#FB923C');
  } else if (eq.makeup === 'star_cheek') {
    px(4, 10, 2, 1, '#FF9EB5');
    px(13, 10, 2, 1, '#FDE047');
    px(14, 9, 1, 2, '#FDE047');
    px(15, 10, 1, 1, '#F59E0B');
  }

  // 4. Glasses (Cyber Smart Glasses over eyes rows 7..9)
  if (eq.glasses === 'cyber_glasses') {
    px(5, 7, 4, 3, '#3B2F4A');
    px(6, 8, 2, 1, '#BAE6FD');
    px(9, 8, 2, 1, '#38BDF8');
    px(11, 7, 4, 3, '#3B2F4A');
    px(12, 8, 2, 1, '#BAE6FD');
  }

  // 5. Head Accessories
  if (eq.head === 'yellow_cap') {
    px(4, 0, 11, 4, '#3B2F4A');
    px(5, 1, 9, 2, '#FDE047');
    px(4, 3, 13, 2, '#F59E0B');
    px(5, 3, 11, 1, '#FDE047');
  } else if (eq.head === 'cat_ears') {
    px(4, -2, 3, 3, '#3B2F4A');
    px(5, -1, 1, 2, '#FF9EB5');
    px(12, -2, 3, 3, '#3B2F4A');
    px(13, -1, 1, 2, '#FF9EB5');
    px(4, 1, 11, 1, '#3B2F4A');
    px(5, 1, 9, 1, '#FFFFFF');
  }

  // 6. Crafted Cultural Dance Weapon in Kira's Hand
  const wpn = eq.weapon && eq.weapon !== 'none' ? WEAPON_SPRITE_MAP[eq.weapon] : null;
  if (wpn && SPRITE_MAP[wpn]) {
    const wCanvas = renderSpriteToCanvas(SPRITE_MAP[wpn], danceStep > 0 ? 1 : 0, Math.max(1, scale - 1));
    ctx.save();
    const handX = baseCanvas.width - 4 * scale;
    const handY = 12 * scale;
    ctx.translate(handX, handY);
    if (danceStep === 1) ctx.rotate(-0.45);
    else if (danceStep === 2) ctx.rotate(0.25);
    else if (danceStep === 3) ctx.rotate(-0.9);
    else ctx.rotate(-0.15);
    ctx.drawImage(wCanvas, -wCanvas.width * 0.25, -wCanvas.height * 0.65);
    ctx.restore();
  }

  ctx.restore();
}
