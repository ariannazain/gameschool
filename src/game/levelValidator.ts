import { LevelConfig, TILE_GRID_SIZE } from './levels';

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  message: string;
  focusX: number;
  focusY: number;
}

export function validateLevelConfig(level: LevelConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const spawnY = typeof level.spawnY === 'number' ? level.spawnY : 312;

  // 1. Check spawn overlap with solid terrain tiles or fire tiles
  if (level.customTerrain && level.terrainTiles) {
    const gx = Math.floor(level.spawnX / TILE_GRID_SIZE);
    const gy = Math.floor((spawnY + 24) / TILE_GRID_SIZE);
    const hitTile = level.terrainTiles.find(
      (t) => t.gx === gx && t.gy === gy && t.tileType !== 'water' && t.tileType !== 'waterfall'
    );
    if (hitTile) {
      issues.push({
        id: 'spawn-blocked-tile',
        severity: 'error',
        message: 'Titik Spawn berada di dalam blok lantai/api. Geser posisi Spawn ke area kosong.',
        focusX: level.spawnX,
        focusY: spawnY,
      });
    }
  }

  // 2. Check winCondition feasibility
  const winCondition = level.rules?.winCondition || 'reach_flag';
  const starCount = level.collectibles.filter((c) => c.spriteId === 'item_bintang_siber').length;
  const bossCount = level.bosses?.length ?? 0;

  if (winCondition === 'collect_all_stars' && starCount === 0) {
    issues.push({
      id: 'win-stars-missing',
      severity: 'error',
      message: 'Aturan menang "Kumpulkan Semua Bintang" aktif, tetapi belum ada Bintang di level ini.',
      focusX: level.spawnX,
      focusY: spawnY,
    });
  }

  if (winCondition === 'defeat_all_bosses' && bossCount === 0) {
    issues.push({
      id: 'win-bosses-missing',
      severity: 'error',
      message: 'Aturan menang "Kalahkan Semua Boss" aktif, tetapi belum ada Boss yang ditempatkan.',
      focusX: level.goalX,
      focusY: 280,
    });
  }

  if (winCondition === 'reach_flag' && !level.unlimitedWorld && !level.unlimitedSpace) {
    if (level.goalX < 40 || level.goalX > level.worldWidth - 20) {
      issues.push({
        id: 'goal-out-of-bounds',
        severity: 'warning',
        message: 'Bendera Finish berada di luar batas lebar dunia.',
        focusX: Math.max(0, Math.min(level.worldWidth - 100, level.goalX)),
        focusY: 280,
      });
    }
  }

  // 3. Check Warps pairing
  const warps = level.warps || [];
  for (const wp of warps) {
    if (wp.targetWarpId) {
      const targetExists = warps.some((other) => other.id === wp.targetWarpId && other.id !== wp.id);
      if (!targetExists) {
        issues.push({
          id: `warp-broken-${wp.id}`,
          severity: 'warning',
          message: `Warp "${wp.label || wp.warpCode}" menunjuk ke target yang sudah dihapus.`,
          focusX: wp.x,
          focusY: wp.y,
        });
      }
    } else {
      const code = (wp.warpCode || 'A').trim().toUpperCase();
      const partners = warps.filter(
        (other) => other.id !== wp.id && (other.warpCode || 'A').trim().toUpperCase() === code
      );
      if (partners.length === 0) {
        issues.push({
          id: `warp-unpaired-${wp.id}`,
          severity: 'warning',
          message: `Warp kode "${code}" belum memiliki pasangan lain berkode sama.`,
          focusX: wp.x,
          focusY: wp.y,
        });
      }
    }
  }

  // 4. Check Locked Doors have matching Switch or Key
  const switches = level.switches || [];
  const doors = level.doors || [];
  const keys = level.collectibles.filter(
    (c) =>
      c.isKey ||
      c.spriteId === 'item_kunci_emas' ||
      c.spriteId === 'item_kunci_merah' ||
      c.spriteId === 'item_kunci_hijau'
  );

  for (const door of doors) {
    if (door.openBy === 'switch') {
      const ch = door.channelId || 'A';
      const hasSwitch = switches.some((sw) => sw.channelId === ch);
      if (!hasSwitch) {
        issues.push({
          id: `door-no-switch-${door.id}`,
          severity: 'error',
          message: `Pintu Saluran ${ch} belum memiliki Tuas/Pelat Sakelar berkode ${ch}.`,
          focusX: door.x,
          focusY: door.y,
        });
      }
    } else {
      const color = door.keyColor || 'gold';
      const hasKey = keys.some((k) => {
        if (k.keyColor) return k.keyColor === color;
        if (k.spriteId === 'item_kunci_merah') return color === 'ruby';
        if (k.spriteId === 'item_kunci_hijau') return color === 'emerald';
        return color === 'gold';
      });
      if (!hasKey) {
        issues.push({
          id: `door-no-key-${door.id}`,
          severity: 'error',
          message: `Pintu Terkunci (${color.toUpperCase()}) membutuhkan item Kunci yang sesuai di level.`,
          focusX: door.x,
          focusY: door.y,
        });
      }
    }
  }

  // 5. Check Trigger Zones have message
  for (const tz of level.triggerZones || []) {
    if (tz.actionType === 'dialog' && !(tz.message || '').trim()) {
      issues.push({
        id: `tz-empty-${tz.id}`,
        severity: 'warning',
        message: 'Zona Pemicu Dialog belum diisi teks pesan.',
        focusX: tz.x,
        focusY: tz.y,
      });
    }
  }

  return issues;
}
