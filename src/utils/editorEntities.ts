import { getSpriteDimensions } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import {
  GROUND_Y,
  LevelConfig,
  ObjectLayer,
  PIXEL_SCALE,
  VIEWPORT_H,
  getEffectiveScale,
} from '../game/levels';
import { findSafeSurfaceY } from './seasonMotion';

export type SelectionRef =
  | { kind: 'prop'; id: string }
  | { kind: 'block'; id: string }
  | { kind: 'collectible'; id: string }
  | { kind: 'enemy'; id: string }
  | { kind: 'hazard'; id: string }
  | { kind: 'movingPlatform'; id: string }
  | { kind: 'puzzle'; id: string }
  | { kind: 'gate'; id: string }
  | { kind: 'portal'; id: string }
  | { kind: 'animal'; id: string }
  | { kind: 'boss'; id: string }
  | { kind: 'checkpoint'; id: string }
  | { kind: 'warp'; id: string }
  | { kind: 'switch'; id: string }
  | { kind: 'door'; id: string }
  | { kind: 'triggerZone'; id: string }
  | { kind: 'customObject'; id: string }
  | { kind: 'water'; index: number }
  | { kind: 'spawn' }
  | { kind: 'goal' };

export type EntitySelectionKind = Exclude<SelectionRef['kind'], 'water' | 'spawn' | 'goal'>;

export interface OrderedEntityInfo {
  sel: SelectionRef;
  kind: EntitySelectionKind;
  id: string;
  spriteId: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  layer: ObjectLayer;
  zIndex: number;
  groupId?: string;
  scale: number;
  baseOrder: number;
}

export interface ObjectClipboardData {
  widthPx: number;
  heightPx: number;
  props: LevelConfig['props'];
  blocks: LevelConfig['blocks'];
  collectibles: LevelConfig['collectibles'];
  enemies: LevelConfig['enemies'];
  hazards: NonNullable<LevelConfig['hazards']>;
  movingPlatforms: NonNullable<LevelConfig['movingPlatforms']>;
  puzzles: NonNullable<LevelConfig['puzzles']>;
  gates: NonNullable<LevelConfig['gates']>;
  portals: NonNullable<LevelConfig['portals']>;
  animals: NonNullable<LevelConfig['animals']>;
  bosses: NonNullable<LevelConfig['bosses']>;
  checkpoints: NonNullable<LevelConfig['checkpoints']>;
  warps: NonNullable<LevelConfig['warps']>;
  switches: NonNullable<LevelConfig['switches']>;
  doors: NonNullable<LevelConfig['doors']>;
  triggerZones: NonNullable<LevelConfig['triggerZones']>;
  customObjects: NonNullable<LevelConfig['customObjects']>;
}

const LAYER_RANK: Record<ObjectLayer, number> = {
  bg: 0,
  mid: 1,
  fg: 2,
};

export function getItemDims(spriteId: string, scale = PIXEL_SCALE): { w: number; h: number } {
  const spr = SPRITE_MAP[spriteId];
  const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 16 };
  return { w: dims.width * scale, h: dims.height * scale };
}

export function selectionKey(sel: SelectionRef): string {
  if (sel.kind === 'spawn' || sel.kind === 'goal') return sel.kind;
  if (sel.kind === 'water') return `water:${sel.index}`;
  return `${sel.kind}:${sel.id}`;
}

export function sameSelection(a: SelectionRef | null, b: SelectionRef | null): boolean {
  if (!a || !b) return false;
  return selectionKey(a) === selectionKey(b);
}

export function isSelectableEntity(sel: SelectionRef): sel is Exclude<SelectionRef, { kind: 'water' | 'spawn' | 'goal' }> {
  return sel.kind !== 'water' && sel.kind !== 'spawn' && sel.kind !== 'goal';
}

export function getOrderedEntities(level: LevelConfig): OrderedEntityInfo[] {
  const list: OrderedEntityInfo[] = [];
  let order = 0;

  for (const pr of level.props) {
    const sc = getEffectiveScale(pr);
    const dims = getItemDims(pr.spriteId, sc);
    list.push({
      sel: { kind: 'prop', id: pr.id },
      kind: 'prop',
      id: pr.id,
      spriteId: pr.spriteId,
      label: pr.interactTitle || SPRITE_MAP[pr.spriteId]?.name || pr.spriteId,
      x: pr.x,
      y: pr.y,
      w: dims.w,
      h: dims.h,
      layer: pr.layer || 'mid',
      zIndex: pr.zIndex ?? 0,
      groupId: pr.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const pt of level.portals || []) {
    const sc = getEffectiveScale(pt);
    const dims = getItemDims(pt.spriteId, sc);
    list.push({
      sel: { kind: 'portal', id: pt.id },
      kind: 'portal',
      id: pt.id,
      spriteId: pt.spriteId,
      label: SPRITE_MAP[pt.spriteId]?.name || 'Portal Monster',
      x: pt.x,
      y: pt.y,
      w: dims.w,
      h: dims.h,
      layer: pt.layer || 'mid',
      zIndex: pt.zIndex ?? 0,
      groupId: pt.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const mp of level.movingPlatforms || []) {
    const sc = getEffectiveScale(mp);
    const dims = getItemDims(mp.spriteId, sc);
    list.push({
      sel: { kind: 'movingPlatform', id: mp.id },
      kind: 'movingPlatform',
      id: mp.id,
      spriteId: mp.spriteId,
      label: SPRITE_MAP[mp.spriteId]?.name || 'Platform Gerak',
      x: mp.x,
      y: mp.y,
      w: dims.w,
      h: dims.h,
      layer: mp.layer || 'mid',
      zIndex: mp.zIndex ?? 0,
      groupId: mp.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const hz of level.hazards || []) {
    const sc = getEffectiveScale(hz);
    const dims = getItemDims(hz.spriteId, sc);
    list.push({
      sel: { kind: 'hazard', id: hz.id },
      kind: 'hazard',
      id: hz.id,
      spriteId: hz.spriteId,
      label: SPRITE_MAP[hz.spriteId]?.name || 'Rintangan',
      x: hz.x,
      y: hz.y,
      w: dims.w,
      h: dims.h,
      layer: hz.layer || 'mid',
      zIndex: hz.zIndex ?? 0,
      groupId: hz.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const gt of level.gates || []) {
    const sc = getEffectiveScale(gt);
    const dims = getItemDims(gt.spriteId, sc);
    list.push({
      sel: { kind: 'gate', id: gt.id },
      kind: 'gate',
      id: gt.id,
      spriteId: gt.spriteId,
      label: gt.label || 'Gerbang Terkunci',
      x: gt.x,
      y: gt.y,
      w: dims.w,
      h: dims.h,
      layer: gt.layer || 'mid',
      zIndex: gt.zIndex ?? 0,
      groupId: gt.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const pz of level.puzzles || []) {
    const sc = getEffectiveScale(pz);
    const dims = getItemDims(pz.spriteId, sc);
    list.push({
      sel: { kind: 'puzzle', id: pz.id },
      kind: 'puzzle',
      id: pz.id,
      spriteId: pz.spriteId,
      label: pz.spriteId === 'puzzle_saklar' ? 'Saklar Lantai' : 'Prasasti Teka-Teki',
      x: pz.x,
      y: pz.y,
      w: dims.w,
      h: dims.h,
      layer: pz.layer || 'mid',
      zIndex: pz.zIndex ?? 0,
      groupId: pz.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const b of level.blocks) {
    const sc = getEffectiveScale(b);
    const dims = getItemDims(b.spriteId, sc);
    list.push({
      sel: { kind: 'block', id: b.id },
      kind: 'block',
      id: b.id,
      spriteId: b.spriteId,
      label: SPRITE_MAP[b.spriteId]?.name || b.spriteId,
      x: b.x,
      y: b.y,
      w: dims.w,
      h: dims.h,
      layer: b.layer || 'mid',
      zIndex: b.zIndex ?? 0,
      groupId: b.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const c of level.collectibles) {
    const sc = getEffectiveScale(c);
    const dims = getItemDims(c.spriteId, sc);
    list.push({
      sel: { kind: 'collectible', id: c.id },
      kind: 'collectible',
      id: c.id,
      spriteId: c.spriteId,
      label: SPRITE_MAP[c.spriteId]?.name || c.spriteId,
      x: c.x,
      y: c.y,
      w: dims.w,
      h: dims.h,
      layer: c.layer || 'mid',
      zIndex: c.zIndex ?? 0,
      groupId: c.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const an of level.animals || []) {
    const sc = getEffectiveScale(an);
    const dims = getItemDims(an.spriteId, sc);
    list.push({
      sel: { kind: 'animal', id: an.id },
      kind: 'animal',
      id: an.id,
      spriteId: an.spriteId,
      label: an.name || SPRITE_MAP[an.spriteId]?.name || 'Hewan',
      x: an.x,
      y: an.y,
      w: dims.w,
      h: dims.h,
      layer: an.layer || 'mid',
      zIndex: an.zIndex ?? 0,
      groupId: an.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const en of level.enemies) {
    const sc = getEffectiveScale(en);
    const dims = getItemDims(en.spriteId, sc);
    list.push({
      sel: { kind: 'enemy', id: en.id },
      kind: 'enemy',
      id: en.id,
      spriteId: en.spriteId,
      label: SPRITE_MAP[en.spriteId]?.name || en.spriteId,
      x: en.x,
      y: en.y,
      w: dims.w,
      h: dims.h,
      layer: en.layer || 'mid',
      zIndex: en.zIndex ?? 0,
      groupId: en.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const bs of level.bosses || []) {
    const sc = getEffectiveScale(bs);
    const dims = getItemDims(bs.spriteId, sc);
    list.push({
      sel: { kind: 'boss', id: bs.id },
      kind: 'boss',
      id: bs.id,
      spriteId: bs.spriteId,
      label: bs.name || SPRITE_MAP[bs.spriteId]?.name || 'Boss',
      x: bs.x,
      y: bs.y,
      w: dims.w,
      h: dims.h,
      layer: bs.layer || 'mid',
      zIndex: bs.zIndex ?? 0,
      groupId: bs.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const cp of level.checkpoints || []) {
    const sc = getEffectiveScale(cp);
    const dims = getItemDims(cp.spriteId, sc);
    list.push({
      sel: { kind: 'checkpoint', id: cp.id },
      kind: 'checkpoint',
      id: cp.id,
      spriteId: cp.spriteId,
      label: cp.label || 'Checkpoint',
      x: cp.x,
      y: cp.y,
      w: dims.w,
      h: dims.h,
      layer: cp.layer || 'mid',
      zIndex: cp.zIndex ?? 0,
      groupId: cp.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const wp of level.warps || []) {
    const sc = getEffectiveScale(wp);
    const dims = getItemDims(wp.spriteId, sc);
    list.push({
      sel: { kind: 'warp', id: wp.id },
      kind: 'warp',
      id: wp.id,
      spriteId: wp.spriteId,
      label: wp.label || `Warp ${wp.warpCode || 'A'}`,
      x: wp.x,
      y: wp.y,
      w: dims.w,
      h: dims.h,
      layer: wp.layer || 'mid',
      zIndex: wp.zIndex ?? 0,
      groupId: wp.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const sw of level.switches || []) {
    const sc = getEffectiveScale(sw);
    const dims = getItemDims(sw.spriteId, sc);
    list.push({
      sel: { kind: 'switch', id: sw.id },
      kind: 'switch',
      id: sw.id,
      spriteId: sw.spriteId,
      label: sw.label || `Saklar Ch:${sw.channelId}`,
      x: sw.x,
      y: sw.y,
      w: dims.w,
      h: dims.h,
      layer: sw.layer || 'mid',
      zIndex: sw.zIndex ?? 0,
      groupId: sw.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const dr of level.doors || []) {
    const sc = getEffectiveScale(dr);
    const dims = getItemDims(dr.spriteId, sc);
    list.push({
      sel: { kind: 'door', id: dr.id },
      kind: 'door',
      id: dr.id,
      spriteId: dr.spriteId,
      label: dr.label || `Pintu (${dr.openBy === 'switch' ? dr.channelId : dr.keyColor || 'gold'})`,
      x: dr.x,
      y: dr.y,
      w: dims.w,
      h: dims.h,
      layer: dr.layer || 'mid',
      zIndex: dr.zIndex ?? 0,
      groupId: dr.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const tz of level.triggerZones || []) {
    const sc = getEffectiveScale(tz);
    list.push({
      sel: { kind: 'triggerZone', id: tz.id },
      kind: 'triggerZone',
      id: tz.id,
      spriteId: tz.spriteId,
      label: tz.title || `Zona (${tz.actionType})`,
      x: tz.x,
      y: tz.y,
      w: Math.max(36, tz.width || 96),
      h: Math.max(36, tz.height || 96),
      layer: tz.layer || 'fg',
      zIndex: tz.zIndex ?? 0,
      groupId: tz.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  for (const co of level.customObjects || []) {
    const sc = getEffectiveScale(co);
    const size = 16 * sc;
    list.push({
      sel: { kind: 'customObject', id: co.id },
      kind: 'customObject',
      id: co.id,
      spriteId: co.customSpriteId,
      label: `Sprite Kustom`,
      x: co.x,
      y: co.y,
      w: size,
      h: size,
      layer: co.layer || 'mid',
      zIndex: co.zIndex ?? 0,
      groupId: co.groupId,
      scale: sc,
      baseOrder: order++,
    });
  }

  list.sort((a, b) => {
    const lr = LAYER_RANK[a.layer] - LAYER_RANK[b.layer];
    if (lr !== 0) return lr;
    if (a.zIndex !== b.zIndex) return a.zIndex - b.zIndex;
    return a.baseOrder - b.baseOrder;
  });

  return list;
}

export function getSelectionRect(
  level: LevelConfig,
  sel: SelectionRef
): { x: number; y: number; w: number; h: number } | null {
  if (sel.kind === 'spawn') {
    const d = getItemDims('char_kira', PIXEL_SCALE);
    const sy =
      typeof level.spawnY === 'number' ? level.spawnY : findSafeSurfaceY(level, level.spawnX, d.h);
    return { x: level.spawnX - 10, y: sy, w: d.w, h: d.h };
  }
  if (sel.kind === 'goal') {
    const d = getItemDims('item_bendera_finish', PIXEL_SCALE);
    const gy = findSafeSurfaceY(level, level.goalX, d.h);
    return { x: level.goalX, y: gy, w: d.w, h: d.h };
  }
  if (sel.kind === 'water') {
    const wz = (level.waterZones || [])[sel.index];
    if (!wz) return null;
    return { x: wz.x, y: GROUND_Y - 6, w: wz.width, h: 28 };
  }
  const ent = getOrderedEntities(level).find((e) => selectionKey(e.sel) === selectionKey(sel));
  return ent ? { x: ent.x, y: ent.y, w: ent.w, h: ent.h } : null;
}

export function getSelectionBounds(
  level: LevelConfig,
  selected: SelectionRef[]
): { minX: number; minY: number; maxX: number; maxY: number } | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let found = false;
  for (const sel of selected) {
    const r = getSelectionRect(level, sel);
    if (!r) continue;
    found = true;
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
  }
  return found ? { minX, minY, maxX, maxY } : null;
}

export function getGroupMembers(level: LevelConfig, groupId: string): SelectionRef[] {
  return getOrderedEntities(level)
    .filter((e) => e.groupId === groupId)
    .map((e) => e.sel);
}

export function expandSelectionWithGroups(level: LevelConfig, base: SelectionRef[]): SelectionRef[] {
  const all = getOrderedEntities(level);
  const byKey = new Map(all.map((e) => [selectionKey(e.sel), e]));
  const result = new Map<string, SelectionRef>();
  const groupIds = new Set<string>();

  for (const sel of base) {
    result.set(selectionKey(sel), sel);
    const info = byKey.get(selectionKey(sel));
    if (info?.groupId) groupIds.add(info.groupId);
  }

  if (groupIds.size > 0) {
    for (const ent of all) {
      if (ent.groupId && groupIds.has(ent.groupId)) {
        result.set(selectionKey(ent.sel), ent.sel);
      }
    }
  }

  return Array.from(result.values());
}

export function ensureUnlimitedWidth(level: LevelConfig, neededMaxX: number): number {
  if (!level.unlimitedWorld) return level.worldWidth;
  if (neededMaxX <= level.worldWidth - 120) return level.worldWidth;
  return Math.max(level.worldWidth, Math.ceil((neededMaxX + 480) / 240) * 240);
}

export interface DragOrigin {
  sel: SelectionRef;
  origX: number;
  origY: number;
  origEndX?: number;
  origEndY?: number;
  origMinX?: number;
  origMaxX?: number;
}

export function indexById<T extends { id: string }>(items: T[]): Record<string, T> {
  const map: Record<string, T> = {};
  for (const item of items) {
    map[item.id] = item;
  }
  return map;
}

export function buildDragOrigins(level: LevelConfig, targets: SelectionRef[]): DragOrigin[] {
  const mpMap = indexById(level.movingPlatforms || []);
  const enMap = indexById(level.enemies);
  const anMap = indexById(level.animals || []);
  const bsMap = indexById(level.bosses || []);

  const origins: DragOrigin[] = [];
  for (const sel of targets) {
    if (sel.kind === 'spawn') {
      const kiraH = getItemDims('char_kira', PIXEL_SCALE).h;
      const sy =
        typeof level.spawnY === 'number'
          ? level.spawnY
          : findSafeSurfaceY(level, level.spawnX, kiraH);
      origins.push({ sel, origX: level.spawnX, origY: sy });
      continue;
    }
    if (sel.kind === 'goal') {
      origins.push({ sel, origX: level.goalX, origY: 0 });
      continue;
    }
    const rect = getSelectionRect(level, sel);
    if (!rect) continue;
    if (sel.kind === 'movingPlatform') {
      const mp = mpMap[sel.id];
      origins.push({
        sel,
        origX: rect.x,
        origY: rect.y,
        origEndX: mp?.endX,
        origEndY: mp?.endY,
      });
    } else if (sel.kind === 'enemy') {
      const en = enMap[sel.id];
      origins.push({
        sel,
        origX: rect.x,
        origY: rect.y,
        origMinX: en?.minX,
        origMaxX: en?.maxX,
      });
    } else if (sel.kind === 'animal') {
      const an = anMap[sel.id];
      origins.push({
        sel,
        origX: rect.x,
        origY: rect.y,
        origMinX: an?.minX,
        origMaxX: an?.maxX,
      });
    } else if (sel.kind === 'boss') {
      const bs = bsMap[sel.id];
      origins.push({
        sel,
        origX: rect.x,
        origY: rect.y,
        origMinX: bs?.minX,
        origMaxX: bs?.maxX,
      });
    } else {
      origins.push({ sel, origX: rect.x, origY: rect.y });
    }
  }
  return origins;
}

export function moveSelectionFromOrigins(
  level: LevelConfig,
  origins: DragOrigin[],
  dx: number,
  dy: number
): LevelConfig {
  const keySet = new Map<string, DragOrigin>(origins.map((o) => [selectionKey(o.sel), o]));
  let maxNeededX = 0;
  const isFreeSpace = Boolean(level.unlimitedSpace);
  const isWideWorld = Boolean(level.unlimitedWorld || isFreeSpace);

  const nextX = (o: { origX: number }, w: number) => {
    const raw = isFreeSpace ? o.origX + dx : Math.max(0, o.origX + dx);
    const clamped = isWideWorld ? raw : Math.min(level.worldWidth - w, raw);
    maxNeededX = Math.max(maxNeededX, clamped + w);
    return clamped;
  };
  const nextY = (o: { origY: number }, h: number) =>
    isFreeSpace ? o.origY + dy : Math.min(VIEWPORT_H - h, o.origY + dy);

  let spawnX = level.spawnX;
  let spawnY = level.spawnY;
  const spOrig = keySet.get('spawn');
  if (spOrig) {
    const rawX = isFreeSpace ? spOrig.origX + dx : Math.max(20, spOrig.origX + dx);
    spawnX = isWideWorld ? rawX : Math.min(level.worldWidth - 120, rawX);
    const kiraH = getItemDims('char_kira', PIXEL_SCALE).h;
    if (level.spawnY !== undefined || dy !== 0) {
      const rawY = spOrig.origY + dy;
      spawnY = isFreeSpace ? rawY : Math.min(VIEWPORT_H - kiraH, rawY);
    }
    maxNeededX = Math.max(maxNeededX, spawnX + 120);
  }
  let goalX = level.goalX;
  const glOrig = keySet.get('goal');
  if (glOrig) {
    const raw = isFreeSpace ? glOrig.origX + dx : Math.max(120, glOrig.origX + dx);
    goalX = isWideWorld ? raw : Math.min(level.worldWidth - 64, raw);
    maxNeededX = Math.max(maxNeededX, goalX + 80);
  }

  const waterZones = (level.waterZones || []).map((wz, idx) => {
    const o = keySet.get(`water:${idx}`);
    if (!o) return wz;
    const raw = isFreeSpace ? o.origX + dx : Math.max(20, o.origX + dx);
    const nx = isWideWorld ? raw : Math.min(level.worldWidth - wz.width - 20, raw);
    maxNeededX = Math.max(maxNeededX, nx + wz.width + 20);
    return { ...wz, x: nx };
  });

  const props = level.props.map((pr) => {
    const o = keySet.get(`prop:${pr.id}`);
    if (!o) return pr;
    const d = getItemDims(pr.spriteId, getEffectiveScale(pr));
    return { ...pr, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const blocks = level.blocks.map((b) => {
    const o = keySet.get(`block:${b.id}`);
    if (!o) return b;
    const d = getItemDims(b.spriteId, getEffectiveScale(b));
    return { ...b, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const collectibles = level.collectibles.map((c) => {
    const o = keySet.get(`collectible:${c.id}`);
    if (!o) return c;
    const d = getItemDims(c.spriteId, getEffectiveScale(c));
    return { ...c, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const enemies = level.enemies.map((en) => {
    const o = keySet.get(`enemy:${en.id}`);
    if (!o) return en;
    const d = getItemDims(en.spriteId, getEffectiveScale(en));
    const nx = nextX(o, d.w);
    const ny = nextY(o, d.h);
    const span = Math.max(60, (o.origMaxX ?? en.maxX) - (o.origMinX ?? en.minX));
    const minX = isFreeSpace ? nx - Math.round(span / 2) : Math.max(10, nx - Math.round(span / 2));
    const maxX = isWideWorld
      ? nx + Math.round(span / 2)
      : Math.min(level.worldWidth - d.w, nx + Math.round(span / 2));
    return { ...en, x: nx, y: ny, minX, maxX };
  });

  const hazards = (level.hazards || []).map((hz) => {
    const o = keySet.get(`hazard:${hz.id}`);
    if (!o) return hz;
    const d = getItemDims(hz.spriteId, getEffectiveScale(hz));
    return { ...hz, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const movingPlatforms = (level.movingPlatforms || []).map((mp) => {
    const o = keySet.get(`movingPlatform:${mp.id}`);
    if (!o) return mp;
    const d = getItemDims(mp.spriteId, getEffectiveScale(mp));
    const nx = nextX(o, d.w);
    const ny = nextY(o, d.h);
    const adx = nx - o.origX;
    const ady = ny - o.origY;
    const endXRaw = isFreeSpace ? (o.origEndX ?? mp.endX) + adx : Math.max(0, (o.origEndX ?? mp.endX) + adx);
    const endX = isWideWorld ? endXRaw : Math.min(level.worldWidth - d.w, endXRaw);
    const endYRaw = (o.origEndY ?? mp.endY) + ady;
    const endY = isFreeSpace ? endYRaw : Math.max(16, Math.min(VIEWPORT_H - d.h, endYRaw));
    maxNeededX = Math.max(maxNeededX, endX + d.w);
    return { ...mp, x: nx, y: ny, endX, endY };
  });

  const puzzles = (level.puzzles || []).map((pz) => {
    const o = keySet.get(`puzzle:${pz.id}`);
    if (!o) return pz;
    const d = getItemDims(pz.spriteId, getEffectiveScale(pz));
    return { ...pz, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const gates = (level.gates || []).map((gt) => {
    const o = keySet.get(`gate:${gt.id}`);
    if (!o) return gt;
    const d = getItemDims(gt.spriteId, getEffectiveScale(gt));
    return { ...gt, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const portals = (level.portals || []).map((pt) => {
    const o = keySet.get(`portal:${pt.id}`);
    if (!o) return pt;
    const d = getItemDims(pt.spriteId, getEffectiveScale(pt));
    return { ...pt, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const animals = (level.animals || []).map((an) => {
    const o = keySet.get(`animal:${an.id}`);
    if (!o) return an;
    const d = getItemDims(an.spriteId, getEffectiveScale(an));
    const nx = nextX(o, d.w);
    const ny = nextY(o, d.h);
    const span = Math.max(80, (o.origMaxX ?? an.maxX) - (o.origMinX ?? an.minX));
    const minX = isFreeSpace ? nx - Math.round(span / 2) : Math.max(10, nx - Math.round(span / 2));
    const maxX = isWideWorld
      ? nx + Math.round(span / 2)
      : Math.min(level.worldWidth - d.w, nx + Math.round(span / 2));
    return { ...an, x: nx, y: ny, minX, maxX };
  });

  const bosses = (level.bosses || []).map((bs) => {
    const o = keySet.get(`boss:${bs.id}`);
    if (!o) return bs;
    const d = getItemDims(bs.spriteId, getEffectiveScale(bs));
    const nx = nextX(o, d.w);
    const ny = nextY(o, d.h);
    const span = Math.max(100, (o.origMaxX ?? bs.maxX) - (o.origMinX ?? bs.minX));
    const minX = isFreeSpace ? nx - Math.round(span / 2) : Math.max(10, nx - Math.round(span / 2));
    const maxX = isWideWorld
      ? nx + Math.round(span / 2)
      : Math.min(level.worldWidth - d.w, nx + Math.round(span / 2));
    return { ...bs, x: nx, y: ny, minX, maxX };
  });

  const checkpoints = (level.checkpoints || []).map((cp) => {
    const o = keySet.get(`checkpoint:${cp.id}`);
    if (!o) return cp;
    const d = getItemDims(cp.spriteId, getEffectiveScale(cp));
    return { ...cp, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const warps = (level.warps || []).map((wp) => {
    const o = keySet.get(`warp:${wp.id}`);
    if (!o) return wp;
    const d = getItemDims(wp.spriteId, getEffectiveScale(wp));
    return { ...wp, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const switches = (level.switches || []).map((sw) => {
    const o = keySet.get(`switch:${sw.id}`);
    if (!o) return sw;
    const d = getItemDims(sw.spriteId, getEffectiveScale(sw));
    return { ...sw, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const doors = (level.doors || []).map((dr) => {
    const o = keySet.get(`door:${dr.id}`);
    if (!o) return dr;
    const d = getItemDims(dr.spriteId, getEffectiveScale(dr));
    return { ...dr, x: nextX(o, d.w), y: nextY(o, d.h) };
  });

  const triggerZones = (level.triggerZones || []).map((tz) => {
    const o = keySet.get(`triggerZone:${tz.id}`);
    if (!o) return tz;
    return {
      ...tz,
      x: nextX(o, tz.width || 96),
      y: nextY(o, tz.height || 96),
    };
  });

  const customObjects = (level.customObjects || []).map((co) => {
    const o = keySet.get(`customObject:${co.id}`);
    if (!o) return co;
    const sz = 16 * getEffectiveScale(co);
    const nx = nextX(o, sz);
    const ny = nextY(o, sz);
    const span = typeof co.minX === 'number' && typeof co.maxX === 'number' ? Math.max(60, co.maxX - co.minX) : 140;
    return {
      ...co,
      x: nx,
      y: ny,
      minX: isFreeSpace ? nx - Math.round(span / 2) : Math.max(10, nx - Math.round(span / 2)),
      maxX: isWideWorld ? nx + Math.round(span / 2) : Math.min(level.worldWidth - sz, nx + Math.round(span / 2)),
    };
  });

  return {
    ...level,
    worldWidth: ensureUnlimitedWidth(level, maxNeededX),
    spawnX,
    spawnY,
    goalX,
    waterZones,
    props,
    blocks,
    collectibles,
    enemies,
    hazards,
    movingPlatforms,
    puzzles,
    gates,
    portals,
    animals,
    bosses,
    checkpoints,
    warps,
    switches,
    doors,
    triggerZones,
    customObjects,
  };
}

export function setEntitiesLayer(
  level: LevelConfig,
  selected: SelectionRef[],
  layer: ObjectLayer
): LevelConfig {
  const keys = new Set(selected.map(selectionKey));
  return {
    ...level,
    props: level.props.map((p) => (keys.has(`prop:${p.id}`) ? { ...p, layer } : p)),
    blocks: level.blocks.map((b) => (keys.has(`block:${b.id}`) ? { ...b, layer } : b)),
    collectibles: level.collectibles.map((c) =>
      keys.has(`collectible:${c.id}`) ? { ...c, layer } : c
    ),
    enemies: level.enemies.map((e) => (keys.has(`enemy:${e.id}`) ? { ...e, layer } : e)),
    hazards: (level.hazards || []).map((h) =>
      keys.has(`hazard:${h.id}`) ? { ...h, layer } : h
    ),
    movingPlatforms: (level.movingPlatforms || []).map((m) =>
      keys.has(`movingPlatform:${m.id}`) ? { ...m, layer } : m
    ),
    puzzles: (level.puzzles || []).map((pz) =>
      keys.has(`puzzle:${pz.id}`) ? { ...pz, layer } : pz
    ),
    gates: (level.gates || []).map((g) => (keys.has(`gate:${g.id}`) ? { ...g, layer } : g)),
    portals: (level.portals || []).map((pt) =>
      keys.has(`portal:${pt.id}`) ? { ...pt, layer } : pt
    ),
    animals: (level.animals || []).map((an) =>
      keys.has(`animal:${an.id}`) ? { ...an, layer } : an
    ),
    bosses: (level.bosses || []).map((bs) =>
      keys.has(`boss:${bs.id}`) ? { ...bs, layer } : bs
    ),
    checkpoints: (level.checkpoints || []).map((cp) =>
      keys.has(`checkpoint:${cp.id}`) ? { ...cp, layer } : cp
    ),
    warps: (level.warps || []).map((wp) =>
      keys.has(`warp:${wp.id}`) ? { ...wp, layer } : wp
    ),
    switches: (level.switches || []).map((sw) =>
      keys.has(`switch:${sw.id}`) ? { ...sw, layer } : sw
    ),
    doors: (level.doors || []).map((dr) =>
      keys.has(`door:${dr.id}`) ? { ...dr, layer } : dr
    ),
    triggerZones: (level.triggerZones || []).map((tz) =>
      keys.has(`triggerZone:${tz.id}`) ? { ...tz, layer } : tz
    ),
    customObjects: (level.customObjects || []).map((co) =>
      keys.has(`customObject:${co.id}`) ? { ...co, layer } : co
    ),
  };
}

export function reorderEntitiesZ(
  level: LevelConfig,
  selected: SelectionRef[],
  action: 'forward' | 'backward' | 'front' | 'back'
): LevelConfig {
  const keys = new Set(selected.map(selectionKey));
  const all = getOrderedEntities(level);
  let minZ = 0;
  let maxZ = 0;
  for (const e of all) {
    minZ = Math.min(minZ, e.zIndex);
    maxZ = Math.max(maxZ, e.zIndex);
  }

  const nextZ = (cur?: number) => {
    const z = cur ?? 0;
    if (action === 'forward') return z + 1;
    if (action === 'backward') return z - 1;
    if (action === 'front') return maxZ + 1;
    return minZ - 1;
  };

  return {
    ...level,
    props: level.props.map((p) => (keys.has(`prop:${p.id}`) ? { ...p, zIndex: nextZ(p.zIndex) } : p)),
    blocks: level.blocks.map((b) => (keys.has(`block:${b.id}`) ? { ...b, zIndex: nextZ(b.zIndex) } : b)),
    collectibles: level.collectibles.map((c) =>
      keys.has(`collectible:${c.id}`) ? { ...c, zIndex: nextZ(c.zIndex) } : c
    ),
    enemies: level.enemies.map((e) =>
      keys.has(`enemy:${e.id}`) ? { ...e, zIndex: nextZ(e.zIndex) } : e
    ),
    hazards: (level.hazards || []).map((h) =>
      keys.has(`hazard:${h.id}`) ? { ...h, zIndex: nextZ(h.zIndex) } : h
    ),
    movingPlatforms: (level.movingPlatforms || []).map((m) =>
      keys.has(`movingPlatform:${m.id}`) ? { ...m, zIndex: nextZ(m.zIndex) } : m
    ),
    puzzles: (level.puzzles || []).map((pz) =>
      keys.has(`puzzle:${pz.id}`) ? { ...pz, zIndex: nextZ(pz.zIndex) } : pz
    ),
    gates: (level.gates || []).map((g) =>
      keys.has(`gate:${g.id}`) ? { ...g, zIndex: nextZ(g.zIndex) } : g
    ),
    portals: (level.portals || []).map((pt) =>
      keys.has(`portal:${pt.id}`) ? { ...pt, zIndex: nextZ(pt.zIndex) } : pt
    ),
    animals: (level.animals || []).map((an) =>
      keys.has(`animal:${an.id}`) ? { ...an, zIndex: nextZ(an.zIndex) } : an
    ),
    bosses: (level.bosses || []).map((bs) =>
      keys.has(`boss:${bs.id}`) ? { ...bs, zIndex: nextZ(bs.zIndex) } : bs
    ),
    checkpoints: (level.checkpoints || []).map((cp) =>
      keys.has(`checkpoint:${cp.id}`) ? { ...cp, zIndex: nextZ(cp.zIndex) } : cp
    ),
    warps: (level.warps || []).map((wp) =>
      keys.has(`warp:${wp.id}`) ? { ...wp, zIndex: nextZ(wp.zIndex) } : wp
    ),
    switches: (level.switches || []).map((sw) =>
      keys.has(`switch:${sw.id}`) ? { ...sw, zIndex: nextZ(sw.zIndex) } : sw
    ),
    doors: (level.doors || []).map((dr) =>
      keys.has(`door:${dr.id}`) ? { ...dr, zIndex: nextZ(dr.zIndex) } : dr
    ),
    triggerZones: (level.triggerZones || []).map((tz) =>
      keys.has(`triggerZone:${tz.id}`) ? { ...tz, zIndex: nextZ(tz.zIndex) } : tz
    ),
    customObjects: (level.customObjects || []).map((co) =>
      keys.has(`customObject:${co.id}`) ? { ...co, zIndex: nextZ(co.zIndex) } : co
    ),
  };
}

export function setEntitiesGroup(
  level: LevelConfig,
  selected: SelectionRef[],
  groupId: string | undefined
): LevelConfig {
  const keys = new Set(selected.map(selectionKey));
  return {
    ...level,
    props: level.props.map((p) => (keys.has(`prop:${p.id}`) ? { ...p, groupId } : p)),
    blocks: level.blocks.map((b) => (keys.has(`block:${b.id}`) ? { ...b, groupId } : b)),
    collectibles: level.collectibles.map((c) =>
      keys.has(`collectible:${c.id}`) ? { ...c, groupId } : c
    ),
    enemies: level.enemies.map((e) => (keys.has(`enemy:${e.id}`) ? { ...e, groupId } : e)),
    hazards: (level.hazards || []).map((h) =>
      keys.has(`hazard:${h.id}`) ? { ...h, groupId } : h
    ),
    movingPlatforms: (level.movingPlatforms || []).map((m) =>
      keys.has(`movingPlatform:${m.id}`) ? { ...m, groupId } : m
    ),
    puzzles: (level.puzzles || []).map((pz) =>
      keys.has(`puzzle:${pz.id}`) ? { ...pz, groupId } : pz
    ),
    gates: (level.gates || []).map((g) => (keys.has(`gate:${g.id}`) ? { ...g, groupId } : g)),
    portals: (level.portals || []).map((pt) =>
      keys.has(`portal:${pt.id}`) ? { ...pt, groupId } : pt
    ),
    animals: (level.animals || []).map((an) =>
      keys.has(`animal:${an.id}`) ? { ...an, groupId } : an
    ),
    bosses: (level.bosses || []).map((bs) =>
      keys.has(`boss:${bs.id}`) ? { ...bs, groupId } : bs
    ),
    checkpoints: (level.checkpoints || []).map((cp) =>
      keys.has(`checkpoint:${cp.id}`) ? { ...cp, groupId } : cp
    ),
    warps: (level.warps || []).map((wp) =>
      keys.has(`warp:${wp.id}`) ? { ...wp, groupId } : wp
    ),
    switches: (level.switches || []).map((sw) =>
      keys.has(`switch:${sw.id}`) ? { ...sw, groupId } : sw
    ),
    doors: (level.doors || []).map((dr) =>
      keys.has(`door:${dr.id}`) ? { ...dr, groupId } : dr
    ),
    triggerZones: (level.triggerZones || []).map((tz) =>
      keys.has(`triggerZone:${tz.id}`) ? { ...tz, groupId } : tz
    ),
    customObjects: (level.customObjects || []).map((co) =>
      keys.has(`customObject:${co.id}`) ? { ...co, groupId } : co
    ),
  };
}

export function deleteEntitiesFromLevel(level: LevelConfig, selected: SelectionRef[]): LevelConfig {
  const keys = new Set(selected.map(selectionKey));
  const waterIndices = new Set(
    selected.filter((s): s is { kind: 'water'; index: number } => s.kind === 'water').map((s) => s.index)
  );
  return {
    ...level,
    props: level.props.filter((p) => !keys.has(`prop:${p.id}`)),
    blocks: level.blocks.filter((b) => !keys.has(`block:${b.id}`)),
    collectibles: level.collectibles.filter((c) => !keys.has(`collectible:${c.id}`)),
    enemies: level.enemies.filter((e) => !keys.has(`enemy:${e.id}`)),
    hazards: (level.hazards || []).filter((h) => !keys.has(`hazard:${h.id}`)),
    movingPlatforms: (level.movingPlatforms || []).filter((m) => !keys.has(`movingPlatform:${m.id}`)),
    puzzles: (level.puzzles || []).filter((pz) => !keys.has(`puzzle:${pz.id}`)),
    gates: (level.gates || []).filter((g) => !keys.has(`gate:${g.id}`)),
    portals: (level.portals || []).filter((pt) => !keys.has(`portal:${pt.id}`)),
    animals: (level.animals || []).filter((an) => !keys.has(`animal:${an.id}`)),
    bosses: (level.bosses || []).filter((bs) => !keys.has(`boss:${bs.id}`)),
    checkpoints: (level.checkpoints || []).filter((cp) => !keys.has(`checkpoint:${cp.id}`)),
    warps: (level.warps || []).filter((wp) => !keys.has(`warp:${wp.id}`)),
    switches: (level.switches || []).filter((sw) => !keys.has(`switch:${sw.id}`)),
    doors: (level.doors || []).filter((dr) => !keys.has(`door:${dr.id}`)),
    triggerZones: (level.triggerZones || []).filter((tz) => !keys.has(`triggerZone:${tz.id}`)),
    customObjects: (level.customObjects || []).filter((co) => !keys.has(`customObject:${co.id}`)),
    waterZones: (level.waterZones || []).filter((_, i) => !waterIndices.has(i)),
  };
}

export function copyEntitiesToClipboard(
  level: LevelConfig,
  selected: SelectionRef[]
): ObjectClipboardData | null {
  const keys = new Set(selected.filter(isSelectableEntity).map(selectionKey));
  if (keys.size === 0) return null;

  const bounds = getSelectionBounds(
    level,
    selected.filter(isSelectableEntity)
  );
  if (!bounds) return null;
  const ox = bounds.minX;
  const oy = bounds.minY;

  return {
    widthPx: Math.max(16, bounds.maxX - bounds.minX),
    heightPx: Math.max(16, bounds.maxY - bounds.minY),
    props: level.props
      .filter((p) => keys.has(`prop:${p.id}`))
      .map((p) => ({ ...p, x: p.x - ox, y: p.y - oy })),
    blocks: level.blocks
      .filter((b) => keys.has(`block:${b.id}`))
      .map((b) => ({ ...b, x: b.x - ox, y: b.y - oy })),
    collectibles: level.collectibles
      .filter((c) => keys.has(`collectible:${c.id}`))
      .map((c) => ({ ...c, x: c.x - ox, y: c.y - oy })),
    enemies: level.enemies
      .filter((e) => keys.has(`enemy:${e.id}`))
      .map((e) => ({
        ...e,
        x: e.x - ox,
        y: e.y - oy,
        minX: e.minX - ox,
        maxX: e.maxX - ox,
      })),
    hazards: (level.hazards || [])
      .filter((h) => keys.has(`hazard:${h.id}`))
      .map((h) => ({ ...h, x: h.x - ox, y: h.y - oy })),
    movingPlatforms: (level.movingPlatforms || [])
      .filter((m) => keys.has(`movingPlatform:${m.id}`))
      .map((m) => ({
        ...m,
        x: m.x - ox,
        y: m.y - oy,
        endX: m.endX - ox,
        endY: m.endY - oy,
      })),
    puzzles: (level.puzzles || [])
      .filter((pz) => keys.has(`puzzle:${pz.id}`))
      .map((pz) => ({
        ...pz,
        x: pz.x - ox,
        y: pz.y - oy,
        choices: pz.choices ? [...pz.choices] : undefined,
      })),
    gates: (level.gates || [])
      .filter((g) => keys.has(`gate:${g.id}`))
      .map((g) => ({ ...g, x: g.x - ox, y: g.y - oy })),
    portals: (level.portals || [])
      .filter((pt) => keys.has(`portal:${pt.id}`))
      .map((pt) => ({
        ...pt,
        x: pt.x - ox,
        y: pt.y - oy,
        spawnPool: [...pt.spawnPool],
      })),
    animals: (level.animals || [])
      .filter((an) => keys.has(`animal:${an.id}`))
      .map((an) => ({
        ...an,
        x: an.x - ox,
        y: an.y - oy,
        minX: an.minX - ox,
        maxX: an.maxX - ox,
      })),
    bosses: (level.bosses || [])
      .filter((bs) => keys.has(`boss:${bs.id}`))
      .map((bs) => ({
        ...bs,
        x: bs.x - ox,
        y: bs.y - oy,
        minX: bs.minX - ox,
        maxX: bs.maxX - ox,
        dropCollectible: bs.dropCollectible ? { ...bs.dropCollectible } : undefined,
      })),
    checkpoints: (level.checkpoints || [])
      .filter((cp) => keys.has(`checkpoint:${cp.id}`))
      .map((cp) => ({ ...cp, x: cp.x - ox, y: cp.y - oy })),
    warps: (level.warps || [])
      .filter((wp) => keys.has(`warp:${wp.id}`))
      .map((wp) => ({ ...wp, x: wp.x - ox, y: wp.y - oy, targetWarpId: undefined })),
    switches: (level.switches || [])
      .filter((sw) => keys.has(`switch:${sw.id}`))
      .map((sw) => ({ ...sw, x: sw.x - ox, y: sw.y - oy })),
    doors: (level.doors || [])
      .filter((dr) => keys.has(`door:${dr.id}`))
      .map((dr) => ({ ...dr, x: dr.x - ox, y: dr.y - oy })),
    triggerZones: (level.triggerZones || [])
      .filter((tz) => keys.has(`triggerZone:${tz.id}`))
      .map((tz) => ({ ...tz, x: tz.x - ox, y: tz.y - oy })),
    customObjects: (level.customObjects || [])
      .filter((co) => keys.has(`customObject:${co.id}`))
      .map((co) => ({
        ...co,
        x: co.x - ox,
        y: co.y - oy,
        minX: typeof co.minX === 'number' ? co.minX - ox : undefined,
        maxX: typeof co.maxX === 'number' ? co.maxX - ox : undefined,
      })),
  };
}

export function countClipboardItems(clip: ObjectClipboardData): number {
  return (
    clip.props.length +
    clip.blocks.length +
    clip.collectibles.length +
    clip.enemies.length +
    clip.hazards.length +
    clip.movingPlatforms.length +
    clip.puzzles.length +
    clip.gates.length +
    clip.portals.length +
    clip.animals.length +
    clip.bosses.length +
    clip.checkpoints.length +
    clip.warps.length +
    (clip.switches?.length || 0) +
    (clip.doors?.length || 0) +
    (clip.triggerZones?.length || 0) +
    (clip.customObjects?.length || 0)
  );
}

export function pasteClipboardEntities(
  level: LevelConfig,
  clip: ObjectClipboardData,
  targetOriginX: number,
  targetOriginY: number
): { nextLevel: LevelConfig; pastedSelections: SelectionRef[] } {
  const uid = `${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
  const groupRemap = new Map<string, string>();
  const remapGroup = (gid?: string) => {
    if (!gid) return undefined;
    let mapped = groupRemap.get(gid);
    if (!mapped) {
      mapped = `grp-${uid}-${groupRemap.size}`;
      groupRemap.set(gid, mapped);
    }
    return mapped;
  };

  const isFreeSpace = Boolean(level.unlimitedSpace);
  const isWideWorld = Boolean(level.unlimitedWorld || isFreeSpace);

  const clampX = (raw: number, w: number) =>
    isFreeSpace
      ? raw
      : isWideWorld
        ? Math.max(0, raw)
        : Math.max(0, Math.min(level.worldWidth - w, raw));
  const clampY = (raw: number, h: number) =>
    isFreeSpace ? raw : Math.max(8, Math.min(VIEWPORT_H - h, raw));

  const pastedSelections: SelectionRef[] = [];
  let maxNeededX = targetOriginX + clip.widthPx;

  const newProps = clip.props.map((p, i) => {
    const id = `pst-p-${uid}-${i}`;
    const d = getItemDims(p.spriteId, getEffectiveScale(p));
    const x = clampX(targetOriginX + p.x, d.w);
    const y = clampY(targetOriginY + p.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'prop', id });
    return { ...p, id, groupId: remapGroup(p.groupId), x, y };
  });

  const newBlocks = clip.blocks.map((b, i) => {
    const id = `pst-b-${uid}-${i}`;
    const d = getItemDims(b.spriteId, getEffectiveScale(b));
    const x = clampX(targetOriginX + b.x, d.w);
    const y = clampY(targetOriginY + b.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'block', id });
    return { ...b, id, groupId: remapGroup(b.groupId), x, y };
  });

  const newCollectibles = clip.collectibles.map((c, i) => {
    const id = `pst-c-${uid}-${i}`;
    const d = getItemDims(c.spriteId, getEffectiveScale(c));
    const x = clampX(targetOriginX + c.x, d.w);
    const y = clampY(targetOriginY + c.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'collectible', id });
    return { ...c, id, groupId: remapGroup(c.groupId), x, y };
  });

  const newEnemies = clip.enemies.map((e, i) => {
    const id = `pst-e-${uid}-${i}`;
    const d = getItemDims(e.spriteId, getEffectiveScale(e));
    const x = clampX(targetOriginX + e.x, d.w);
    const y = clampY(targetOriginY + e.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'enemy', id });
    return {
      ...e,
      id,
      groupId: remapGroup(e.groupId),
      x,
      y,
      minX: isFreeSpace ? targetOriginX + e.minX : Math.max(0, targetOriginX + e.minX),
      maxX: isWideWorld
        ? targetOriginX + e.maxX
        : Math.min(level.worldWidth - d.w, Math.max(40, targetOriginX + e.maxX)),
    };
  });

  const newHazards = clip.hazards.map((h, i) => {
    const id = `pst-h-${uid}-${i}`;
    const d = getItemDims(h.spriteId, getEffectiveScale(h));
    const x = clampX(targetOriginX + h.x, d.w);
    const y = clampY(targetOriginY + h.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'hazard', id });
    return { ...h, id, groupId: remapGroup(h.groupId), x, y };
  });

  const newMoving = clip.movingPlatforms.map((m, i) => {
    const id = `pst-m-${uid}-${i}`;
    const d = getItemDims(m.spriteId, getEffectiveScale(m));
    const x = clampX(targetOriginX + m.x, d.w);
    const y = clampY(targetOriginY + m.y, d.h);
    const endX = clampX(targetOriginX + m.endX, d.w);
    const endY = clampY(targetOriginY + m.endY, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w, endX + d.w);
    pastedSelections.push({ kind: 'movingPlatform', id });
    return { ...m, id, groupId: remapGroup(m.groupId), x, y, endX, endY };
  });

  const newPuzzles = clip.puzzles.map((pz, i) => {
    const id = `pst-pz-${uid}-${i}`;
    const d = getItemDims(pz.spriteId, getEffectiveScale(pz));
    const x = clampX(targetOriginX + pz.x, d.w);
    const y = clampY(targetOriginY + pz.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'puzzle', id });
    return {
      ...pz,
      id,
      groupId: remapGroup(pz.groupId),
      x,
      y,
      choices: pz.choices ? [...pz.choices] : undefined,
    };
  });

  const newGates = clip.gates.map((g, i) => {
    const id = `pst-g-${uid}-${i}`;
    const d = getItemDims(g.spriteId, getEffectiveScale(g));
    const x = clampX(targetOriginX + g.x, d.w);
    const y = clampY(targetOriginY + g.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'gate', id });
    return { ...g, id, groupId: remapGroup(g.groupId), x, y };
  });

  const newPortals = clip.portals.map((pt, i) => {
    const id = `pst-pt-${uid}-${i}`;
    const d = getItemDims(pt.spriteId, getEffectiveScale(pt));
    const x = clampX(targetOriginX + pt.x, d.w);
    const y = clampY(targetOriginY + pt.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'portal', id });
    return {
      ...pt,
      id,
      groupId: remapGroup(pt.groupId),
      x,
      y,
      spawnPool: [...pt.spawnPool],
    };
  });

  const newAnimals = clip.animals.map((an, i) => {
    const id = `pst-an-${uid}-${i}`;
    const d = getItemDims(an.spriteId, getEffectiveScale(an));
    const x = clampX(targetOriginX + an.x, d.w);
    const y = clampY(targetOriginY + an.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'animal', id });
    return {
      ...an,
      id,
      groupId: remapGroup(an.groupId),
      x,
      y,
      minX: isFreeSpace ? targetOriginX + an.minX : Math.max(0, targetOriginX + an.minX),
      maxX: isWideWorld
        ? targetOriginX + an.maxX
        : Math.min(level.worldWidth - d.w, Math.max(40, targetOriginX + an.maxX)),
    };
  });

  const newBosses = clip.bosses.map((bs, i) => {
    const id = `pst-bs-${uid}-${i}`;
    const d = getItemDims(bs.spriteId, getEffectiveScale(bs));
    const x = clampX(targetOriginX + bs.x, d.w);
    const y = clampY(targetOriginY + bs.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'boss', id });
    return {
      ...bs,
      id,
      groupId: remapGroup(bs.groupId),
      x,
      y,
      minX: isFreeSpace ? targetOriginX + bs.minX : Math.max(0, targetOriginX + bs.minX),
      maxX: isWideWorld
        ? targetOriginX + bs.maxX
        : Math.min(level.worldWidth - d.w, Math.max(60, targetOriginX + bs.maxX)),
      dropCollectible: bs.dropCollectible ? { ...bs.dropCollectible } : undefined,
    };
  });

  const newCheckpoints = (clip.checkpoints || []).map((cp, i) => {
    const id = `pst-cp-${uid}-${i}`;
    const d = getItemDims(cp.spriteId, getEffectiveScale(cp));
    const x = clampX(targetOriginX + cp.x, d.w);
    const y = clampY(targetOriginY + cp.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'checkpoint', id });
    return { ...cp, id, groupId: remapGroup(cp.groupId), x, y };
  });

  const newWarps = (clip.warps || []).map((wp, i) => {
    const id = `pst-wp-${uid}-${i}`;
    const d = getItemDims(wp.spriteId, getEffectiveScale(wp));
    const x = clampX(targetOriginX + wp.x, d.w);
    const y = clampY(targetOriginY + wp.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'warp', id });
    return { ...wp, id, groupId: remapGroup(wp.groupId), x, y };
  });

  const newSwitches = (clip.switches || []).map((sw, i) => {
    const id = `pst-sw-${uid}-${i}`;
    const d = getItemDims(sw.spriteId, getEffectiveScale(sw));
    const x = clampX(targetOriginX + sw.x, d.w);
    const y = clampY(targetOriginY + sw.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'switch', id });
    return { ...sw, id, groupId: remapGroup(sw.groupId), x, y };
  });

  const newDoors = (clip.doors || []).map((dr, i) => {
    const id = `pst-dr-${uid}-${i}`;
    const d = getItemDims(dr.spriteId, getEffectiveScale(dr));
    const x = clampX(targetOriginX + dr.x, d.w);
    const y = clampY(targetOriginY + dr.y, d.h);
    maxNeededX = Math.max(maxNeededX, x + d.w);
    pastedSelections.push({ kind: 'door', id });
    return { ...dr, id, groupId: remapGroup(dr.groupId), x, y };
  });

  const newTriggers = (clip.triggerZones || []).map((tz, i) => {
    const id = `pst-tz-${uid}-${i}`;
    const x = clampX(targetOriginX + tz.x, tz.width || 96);
    const y = clampY(targetOriginY + tz.y, tz.height || 96);
    maxNeededX = Math.max(maxNeededX, x + (tz.width || 96));
    pastedSelections.push({ kind: 'triggerZone', id });
    return { ...tz, id, groupId: remapGroup(tz.groupId), x, y };
  });

  const newCustomObjs = (clip.customObjects || []).map((co, i) => {
    const id = `pst-co-${uid}-${i}`;
    const sz = 16 * getEffectiveScale(co);
    const x = clampX(targetOriginX + co.x, sz);
    const y = clampY(targetOriginY + co.y, sz);
    maxNeededX = Math.max(maxNeededX, x + sz);
    pastedSelections.push({ kind: 'customObject', id });
    return {
      ...co,
      id,
      groupId: remapGroup(co.groupId),
      x,
      y,
      minX: typeof co.minX === 'number' ? targetOriginX + co.minX : undefined,
      maxX: typeof co.maxX === 'number' ? targetOriginX + co.maxX : undefined,
    };
  });

  return {
    nextLevel: {
      ...level,
      worldWidth: ensureUnlimitedWidth(level, maxNeededX),
      props: [...level.props, ...newProps],
      blocks: [...level.blocks, ...newBlocks],
      collectibles: [...level.collectibles, ...newCollectibles],
      enemies: [...level.enemies, ...newEnemies],
      hazards: [...(level.hazards || []), ...newHazards],
      movingPlatforms: [...(level.movingPlatforms || []), ...newMoving],
      puzzles: [...(level.puzzles || []), ...newPuzzles],
      gates: [...(level.gates || []), ...newGates],
      portals: [...(level.portals || []), ...newPortals],
      animals: [...(level.animals || []), ...newAnimals],
      bosses: [...(level.bosses || []), ...newBosses],
      checkpoints: [...(level.checkpoints || []), ...newCheckpoints],
      warps: [...(level.warps || []), ...newWarps],
      switches: [...(level.switches || []), ...newSwitches],
      doors: [...(level.doors || []), ...newDoors],
      triggerZones: [...(level.triggerZones || []), ...newTriggers],
      customObjects: [...(level.customObjects || []), ...newCustomObjs],
    },
    pastedSelections,
  };
}

// ==================== DIRECT CANVAS CONTROL HANDLES ====================

export interface CanvasHandleDef {
  id: string;
  sel: SelectionRef;
  role: 'mp_end' | 'patrol_min' | 'patrol_max' | 'hazard_range';
  x: number; // world center X of handle
  y: number; // world center Y of handle
  anchorX: number; // world center X of entity anchor
  anchorY: number; // world center Y of entity anchor
  color: string;
  label: string;
}

export function getEntityControlHandles(
  level: LevelConfig,
  sel: SelectionRef | null
): CanvasHandleDef[] {
  if (!sel) return [];

  if (sel.kind === 'movingPlatform') {
    const mp = (level.movingPlatforms || []).find((m) => m.id === sel.id);
    if (!mp) return [];
    const d = getItemDims(mp.spriteId, getEffectiveScale(mp));
    const ax = mp.x + d.w / 2;
    const ay = mp.y + d.h / 2;
    const hx = mp.endX + d.w / 2;
    const hy = mp.endY + d.h / 2;
    return [
      {
        id: `hdl:${sel.id}:end`,
        sel,
        role: 'mp_end',
        x: hx,
        y: hy,
        anchorX: ax,
        anchorY: ay,
        color: '#0EA5E9',
        label: `Tujuan (${Math.round(mp.endX)}, ${Math.round(mp.endY)})`,
      },
    ];
  }

  if (sel.kind === 'enemy') {
    const en = level.enemies.find((e) => e.id === sel.id);
    if (!en || en.freeRoam) return [];
    const d = getItemDims(en.spriteId, getEffectiveScale(en));
    const ax = en.x + d.w / 2;
    const ay = en.y + d.h / 2;
    return [
      {
        id: `hdl:${sel.id}:min`,
        sel,
        role: 'patrol_min',
        x: en.minX,
        y: ay,
        anchorX: ax,
        anchorY: ay,
        color: '#F59E0B',
        label: `Min ${Math.round(en.minX)}`,
      },
      {
        id: `hdl:${sel.id}:max`,
        sel,
        role: 'patrol_max',
        x: en.maxX + d.w,
        y: ay,
        anchorX: ax,
        anchorY: ay,
        color: '#F59E0B',
        label: `Max ${Math.round(en.maxX)}`,
      },
    ];
  }

  if (sel.kind === 'animal') {
    const an = (level.animals || []).find((a) => a.id === sel.id);
    if (!an) return [];
    const d = getItemDims(an.spriteId, getEffectiveScale(an));
    const ax = an.x + d.w / 2;
    const ay = an.y + d.h / 2;
    return [
      {
        id: `hdl:${sel.id}:min`,
        sel,
        role: 'patrol_min',
        x: an.minX,
        y: ay,
        anchorX: ax,
        anchorY: ay,
        color: '#10B981',
        label: `Min ${Math.round(an.minX)}`,
      },
      {
        id: `hdl:${sel.id}:max`,
        sel,
        role: 'patrol_max',
        x: an.maxX + d.w,
        y: ay,
        anchorX: ax,
        anchorY: ay,
        color: '#10B981',
        label: `Max ${Math.round(an.maxX)}`,
      },
    ];
  }

  if (sel.kind === 'boss') {
    const bs = (level.bosses || []).find((b) => b.id === sel.id);
    if (!bs) return [];
    const d = getItemDims(bs.spriteId, getEffectiveScale(bs));
    const ax = bs.x + d.w / 2;
    const ay = bs.y + d.h / 2;
    return [
      {
        id: `hdl:${sel.id}:min`,
        sel,
        role: 'patrol_min',
        x: bs.minX,
        y: ay,
        anchorX: ax,
        anchorY: ay,
        color: '#EF4444',
        label: `Min ${Math.round(bs.minX)}`,
      },
      {
        id: `hdl:${sel.id}:max`,
        sel,
        role: 'patrol_max',
        x: bs.maxX + d.w,
        y: ay,
        anchorX: ax,
        anchorY: ay,
        color: '#EF4444',
        label: `Max ${Math.round(bs.maxX)}`,
      },
    ];
  }

  if (sel.kind === 'hazard') {
    const hz = (level.hazards || []).find((h) => h.id === sel.id);
    if (!hz) return [];
    const pat = hz.motionPattern || 'static';
    if (pat !== 'vertical_bounce' && pat !== 'horizontal_patrol' && pat !== 'circular_orbit') {
      return [];
    }
    const d = getItemDims(hz.spriteId, getEffectiveScale(hz));
    const ax = hz.x + d.w / 2;
    const ay = hz.y + d.h / 2;
    const range = Math.max(24, hz.motionRange ?? 64);
    const hx = pat === 'vertical_bounce' ? ax : ax + range;
    const hy = pat === 'vertical_bounce' ? ay - range : ay;
    return [
      {
        id: `hdl:${sel.id}:range`,
        sel,
        role: 'hazard_range',
        x: hx,
        y: hy,
        anchorX: ax,
        anchorY: ay,
        color: '#A855F7',
        label: `Jarak ${Math.round(range)}px`,
      },
    ];
  }

  return [];
}

export function applyHandleDrag(
  level: LevelConfig,
  handle: CanvasHandleDef,
  worldX: number,
  worldY: number
): LevelConfig {
  const { sel, role } = handle;
  const isFreeSpace = Boolean(level.unlimitedSpace);
  const isWideWorld = Boolean(level.unlimitedWorld || isFreeSpace);

  if (sel.kind === 'movingPlatform' && role === 'mp_end') {
    let maxNeededX = level.worldWidth;
    const movingPlatforms = (level.movingPlatforms || []).map((mp) => {
      if (mp.id !== sel.id) return mp;
      const d = getItemDims(mp.spriteId, getEffectiveScale(mp));
      const rawX = worldX - d.w / 2;
      const rawY = worldY - d.h / 2;
      const endX = isFreeSpace
        ? Math.round(rawX)
        : isWideWorld
          ? Math.max(0, Math.round(rawX))
          : Math.max(0, Math.min(level.worldWidth - d.w, Math.round(rawX)));
      const endY = isFreeSpace
        ? Math.round(rawY)
        : Math.max(16, Math.min(VIEWPORT_H - d.h, Math.round(rawY)));
      maxNeededX = Math.max(maxNeededX, endX + d.w);
      return { ...mp, endX, endY };
    });
    return {
      ...level,
      worldWidth: ensureUnlimitedWidth(level, maxNeededX),
      movingPlatforms,
    };
  }

  if (sel.kind === 'enemy' && (role === 'patrol_min' || role === 'patrol_max')) {
    return {
      ...level,
      enemies: level.enemies.map((en) => {
        if (en.id !== sel.id) return en;
        const d = getItemDims(en.spriteId, getEffectiveScale(en));
        if (role === 'patrol_min') {
          const minX = Math.min(en.x, Math.round(worldX));
          return { ...en, minX: isFreeSpace ? minX : Math.max(0, minX) };
        }
        const maxX = Math.max(en.x + 20, Math.round(worldX - d.w));
        return {
          ...en,
          maxX: isWideWorld ? maxX : Math.min(level.worldWidth - d.w, maxX),
        };
      }),
    };
  }

  if (sel.kind === 'animal' && (role === 'patrol_min' || role === 'patrol_max')) {
    return {
      ...level,
      animals: (level.animals || []).map((an) => {
        if (an.id !== sel.id) return an;
        const d = getItemDims(an.spriteId, getEffectiveScale(an));
        if (role === 'patrol_min') {
          const minX = Math.min(an.x, Math.round(worldX));
          return { ...an, minX: isFreeSpace ? minX : Math.max(0, minX) };
        }
        const maxX = Math.max(an.x + 20, Math.round(worldX - d.w));
        return {
          ...an,
          maxX: isWideWorld ? maxX : Math.min(level.worldWidth - d.w, maxX),
        };
      }),
    };
  }

  if (sel.kind === 'boss' && (role === 'patrol_min' || role === 'patrol_max')) {
    return {
      ...level,
      bosses: (level.bosses || []).map((bs) => {
        if (bs.id !== sel.id) return bs;
        const d = getItemDims(bs.spriteId, getEffectiveScale(bs));
        if (role === 'patrol_min') {
          const minX = Math.min(bs.x, Math.round(worldX));
          return { ...bs, minX: isFreeSpace ? minX : Math.max(0, minX) };
        }
        const maxX = Math.max(bs.x + 40, Math.round(worldX - d.w));
        return {
          ...bs,
          maxX: isWideWorld ? maxX : Math.min(level.worldWidth - d.w, maxX),
        };
      }),
    };
  }

  if (sel.kind === 'hazard' && role === 'hazard_range') {
    return {
      ...level,
      hazards: (level.hazards || []).map((hz) => {
        if (hz.id !== sel.id) return hz;
        const d = getItemDims(hz.spriteId, getEffectiveScale(hz));
        const ax = hz.x + d.w / 2;
        const ay = hz.y + d.h / 2;
        const pat = hz.motionPattern || 'static';
        const dist =
          pat === 'vertical_bounce'
            ? Math.abs(ay - worldY)
            : pat === 'horizontal_patrol'
              ? Math.abs(worldX - ax)
              : Math.hypot(worldX - ax, worldY - ay);
        return {
          ...hz,
          motionRange: Math.max(24, Math.min(360, Math.round(dist))),
        };
      }),
    };
  }

  return level;
}
