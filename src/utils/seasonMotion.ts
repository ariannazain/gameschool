import { SPRITE_MAP } from '../assets/schoolSprites';
import { getSpriteDimensions, renderSpriteToCanvas, SeasonId } from '../assets/pixelPalette';
import {
  GROUND_GRID_ROW,
  GROUND_Y,
  LevelConfig,
  PIXEL_SCALE,
  TILE_GRID_SIZE,
  VIEWPORT_H,
  VIEWPORT_W,
  getTerrainTileSpriteId,
} from '../game/levels';
import { SEASON_ORDER } from '../game/rpgTypes';

const SEASON_ADAPTED_IDS = new Set([
  'env_pohon_cemara',
  'env_pohon_kelapa',
  'env_pohon_ek',
  'env_semak_berbunga',
  'env_tanaman_merambat',
  'lapangan_pohon_sakura',
  'kelas_tanaman',
  'tile_tanah_rumput',
  'tile_forest',
  'platform_rumput',
  'platform_rumput_gerak',
]);

const FOLIAGE_SWAY_IDS = new Set([
  'env_pohon_cemara',
  'env_pohon_kelapa',
  'env_pohon_ek',
  'env_semak_berbunga',
  'env_tanaman_merambat',
  'lapangan_pohon_sakura',
  'kelas_tanaman',
]);

export function isSeasonAdaptedSprite(spriteId: string): boolean {
  return SEASON_ADAPTED_IDS.has(spriteId);
}

export function isFoliageSwaySprite(spriteId: string): boolean {
  return FOLIAGE_SWAY_IDS.has(spriteId);
}

export function resolveSeasonForLevel(level: LevelConfig, elapsedSec: number): SeasonId {
  if (level.seasonMode && level.seasonMode !== 'auto') {
    return level.seasonMode;
  }
  const idx = Math.floor(elapsedSec / 45) % SEASON_ORDER.length;
  return SEASON_ORDER[idx] || 'semi';
}

const FIXED_TILE_IDS = new Set([
  'tile_tanah_rumput',
  'tile_lantai_kelas',
  'tile_ubin_kantin',
  'tile_lantai_lab',
  'tile_batu_candi',
  'tile_dirt',
  'tile_desert',
  'tile_forest',
  'tile_wood',
  'tile_stone_mario',
  'tile_blok_bata',
  'tile_blok_tanya',
  'platform_rumput',
  'platform_lantai',
  'platform_tanah',
  'platform_satu_arah',
  'platform_rumput_gerak',
]);

export type SpriteMotionKind = 'sway' | 'bob' | 'breathe' | 'none';

export function getSpriteMotionKind(spriteId: string): SpriteMotionKind {
  if (FOLIAGE_SWAY_IDS.has(spriteId) || spriteId === 'item_bendera_finish' || spriteId === 'lapangan_tiang_bendera') {
    return 'sway';
  }
  if (FIXED_TILE_IDS.has(spriteId)) {
    return 'none';
  }
  if (
    spriteId.startsWith('item_') ||
    spriteId.startsWith('wpn_') ||
    spriteId.startsWith('mat_') ||
    spriteId === 'kantin_susu' ||
    spriteId === 'kantin_apel' ||
    spriteId === 'env_portal_candi'
  ) {
    return 'bob';
  }
  return 'breathe';
}

export interface LivingSpriteOptions {
  flipX?: boolean;
  scale?: number;
  seasonId?: SeasonId;
  time?: number;
  swayImpulse?: number;
  bobY?: number;
}

export function drawLivingSprite(
  ctx: CanvasRenderingContext2D,
  spriteId: string,
  frameIdx: number,
  x: number,
  y: number,
  opts: LivingSpriteOptions = {}
): { w: number; h: number } {
  const spr = SPRITE_MAP[spriteId];
  if (!spr) return { w: 32, h: 32 };

  const scale = opts.scale ?? PIXEL_SCALE;
  const seasonId = opts.seasonId ?? 'semi';
  const time = opts.time ?? 0;
  const adapt = isSeasonAdaptedSprite(spriteId);
  const canvas = renderSpriteToCanvas(spr, frameIdx, scale, seasonId, adapt);
  const w = canvas.width;
  const h = canvas.height;
  const motion = getSpriteMotionKind(spriteId);
  const phase = x * 0.017 + y * 0.011;

  const autoBob = motion === 'bob' && opts.bobY === undefined
    ? Math.sin(time * 3.4 + phase) * 2.2
    : 0;
  const drawY = y + (opts.bobY ?? 0) + autoBob;

  const sway = motion === 'sway'
    ? Math.sin(time * 2.3 + x * 0.015) * 0.042 + (opts.swayImpulse ?? 0)
    : 0;
  const breatheScaleY = motion === 'breathe'
    ? 1 + Math.sin(time * 2.8 + phase) * 0.022
    : 1;

  if (opts.flipX || Math.abs(sway) > 0.001 || Math.abs(breatheScaleY - 1) > 0.001) {
    ctx.save();
    if (motion === 'sway') {
      // Anchor sway at bottom center so trunk stays planted while canopy sways gently
      ctx.translate(Math.round(x + w / 2), Math.round(drawY + h));
      ctx.transform(1, 0, sway, 1, 0, 0);
      if (opts.flipX) ctx.scale(-1, 1);
      ctx.drawImage(canvas, Math.round(-w / 2), -h);
    } else if (Math.abs(breatheScaleY - 1) > 0.001) {
      // Anchor gentle idle breathing at bottom center so feet/base stay grounded
      ctx.translate(Math.round(x + w / 2), Math.round(drawY + h));
      ctx.scale(opts.flipX ? -1 : 1, breatheScaleY);
      ctx.drawImage(canvas, Math.round(-w / 2), -h);
    } else {
      ctx.translate(Math.round(x + w), Math.round(drawY));
      ctx.scale(-1, 1);
      ctx.drawImage(canvas, 0, 0);
    }
    ctx.restore();
  } else {
    ctx.drawImage(canvas, Math.round(x), Math.round(drawY));
  }

  return { w, h };
}

export function drawTerrainGrid(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cameraX: number,
  time: number,
  seasonId: SeasonId = 'semi',
  cameraY = 0,
  zoom = 1,
  canvasW = VIEWPORT_W,
  canvasH = VIEWPORT_H,
  padX = 0,
  padY = 0
): void {
  const safeZoom = Math.max(0.25, zoom);
  const tiles = level.terrainTiles || [];
  const worldLeft = cameraX - padX / safeZoom;
  const worldTop = cameraY - padY / safeZoom;
  const minGx = Math.floor(worldLeft / TILE_GRID_SIZE) - 1;
  const maxGx = Math.ceil((worldLeft + canvasW / safeZoom) / TILE_GRID_SIZE) + 1;
  const minGy = Math.floor(worldTop / TILE_GRID_SIZE) - 1;
  const maxGy = Math.ceil((worldTop + canvasH / safeZoom) / TILE_GRID_SIZE) + 1;

  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    if (t.gx < minGx || t.gx > maxGx || t.gy < minGy || t.gy > maxGy) continue;

    const screenX = Math.round(t.gx * TILE_GRID_SIZE - cameraX + padX);
    const screenY = Math.round(t.gy * TILE_GRID_SIZE - cameraY + padY);

    if (t.tileType === 'waterfall' || t.tileType === 'water' || t.tileType === 'fire') {
      const sprId = getTerrainTileSpriteId(t.tileType);
      const spr = SPRITE_MAP[sprId];
      if (spr) {
        const frame = Math.floor(time * (t.tileType === 'fire' ? 8 : 6) + t.gx) % spr.frames.length;
        const c = renderSpriteToCanvas(spr, frame, PIXEL_SCALE, seasonId, false);
        ctx.drawImage(c, screenX, screenY, TILE_GRID_SIZE, TILE_GRID_SIZE);
      } else {
        ctx.fillStyle = t.tileType === 'fire' ? '#F97316' : '#38BDF8';
        ctx.fillRect(screenX, screenY, TILE_GRID_SIZE, TILE_GRID_SIZE);
      }
      if (t.tileType === 'waterfall') {
        const shimmerOffset = Math.round((time * 36 + t.gy * 17) % (TILE_GRID_SIZE - 8));
        ctx.fillStyle = 'rgba(255,255,255,0.48)';
        ctx.fillRect(screenX + 8, screenY + shimmerOffset, 8, 5);
        ctx.fillRect(screenX + 28, screenY + ((shimmerOffset + 22) % (TILE_GRID_SIZE - 6)), 10, 4);
      } else if (t.tileType === 'water') {
        const waveX = Math.round(Math.sin(time * 3 + t.gx) * 4);
        ctx.fillStyle = 'rgba(224,242,254,0.6)';
        ctx.fillRect(screenX + 6 + waveX, screenY + 3, 14, 3);
      } else if (t.tileType === 'fire') {
        const sparkY = Math.round((time * 28 + t.gx * 13) % 14);
        ctx.fillStyle = 'rgba(253,224,71,0.75)';
        ctx.fillRect(screenX + 10, screenY + 14 - sparkY, 4, 4);
        ctx.fillRect(screenX + 32, screenY + 18 - sparkY, 4, 4);
      }
      continue;
    }

    const spriteId = getTerrainTileSpriteId(t.tileType);
    const spr = SPRITE_MAP[spriteId];
    if (spr) {
      const tileFrame = Math.floor(time * 2.5) % Math.max(1, spr.frames.length);
      const c = renderSpriteToCanvas(spr, tileFrame, PIXEL_SCALE, seasonId, isSeasonAdaptedSprite(spriteId));
      ctx.drawImage(c, screenX, screenY, TILE_GRID_SIZE, TILE_GRID_SIZE);
    } else {
      ctx.fillStyle = level.floorAccentColor;
      ctx.fillRect(screenX, screenY, TILE_GRID_SIZE, TILE_GRID_SIZE);
    }

    // Subtle top rim highlight for floating Mario platforms above row 8
    if (t.gy < GROUND_GRID_ROW) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(screenX + 2, screenY, TILE_GRID_SIZE - 4, 2);
      ctx.fillStyle = 'rgba(59,47,74,0.16)';
      ctx.fillRect(screenX, screenY + TILE_GRID_SIZE - 2, TILE_GRID_SIZE, 2);
    }
  }
}

export function buildSolidTerrainSet(level: LevelConfig): Set<string> {
  const set = new Set<string>();
  if (!level.customTerrain) return set;
  for (const tile of level.terrainTiles || []) {
    if (tile.tileType === 'waterfall' || tile.tileType === 'water' || tile.tileType === 'fire') continue;
    set.add(`${tile.gx},${tile.gy}`);
  }
  return set;
}

export function findSafeSurfaceY(level: LevelConfig, worldX: number, entityHeight: number): number {
  if (!level.customTerrain) {
    return GROUND_Y - entityHeight;
  }
  const gx = Math.floor(worldX / TILE_GRID_SIZE);
  const colTiles = (level.terrainTiles || [])
    .filter((t) => t.gx === gx && t.tileType !== 'waterfall' && t.tileType !== 'water' && t.tileType !== 'fire')
    .sort((a, b) => a.gy - b.gy);
  if (colTiles.length > 0) {
    return colTiles[0].gy * TILE_GRID_SIZE - entityHeight;
  }
  return GROUND_Y - entityHeight;
}

export function getSpriteWorldBox(spriteId: string, pixelScale?: number): { w: number; h: number } {
  const spr = SPRITE_MAP[spriteId];
  const scale = pixelScale ?? PIXEL_SCALE;
  if (!spr) return { w: 48, h: 48 };
  const dims = getSpriteDimensions(spr.frames[0]);
  return { w: dims.width * scale, h: dims.height * scale };
}
