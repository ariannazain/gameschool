import { CustomWorldEntry, cloneLevelConfig } from './customLevels';
import { CustomSpriteDef } from './customSprites';
import { GameProjectEntry } from './gameProjects';

export interface GameCartridgeBundle {
  format: 'kira_cartridge_v1';
  exportedAt: number;
  project: GameProjectEntry;
  worlds: CustomWorldEntry[];
  customSprites: CustomSpriteDef[];
}

export function buildCartridgeBundle(
  project: GameProjectEntry,
  allWorlds: CustomWorldEntry[],
  allCustomSprites: CustomSpriteDef[]
): GameCartridgeBundle {
  const worldMap = new Map(allWorlds.map((w) => [w.id, w]));
  const spriteMap = new Map(allCustomSprites.map((s) => [s.id, s]));

  const usedWorldIds = new Set<string>();
  const usedWorlds: CustomWorldEntry[] = [];
  for (const st of project.stages) {
    if (usedWorldIds.has(st.worldId)) continue;
    const w = worldMap.get(st.worldId);
    if (w) {
      usedWorldIds.add(w.id);
      usedWorlds.push({
        ...w,
        level: cloneLevelConfig(w.level),
      });
    }
  }

  const usedSpriteIds = new Set<string>();
  const usedSprites: CustomSpriteDef[] = [];
  for (const w of usedWorlds) {
    for (const co of w.level.customObjects || []) {
      if (usedSpriteIds.has(co.customSpriteId)) continue;
      const spr = spriteMap.get(co.customSpriteId);
      if (spr) {
        usedSpriteIds.add(spr.id);
        usedSprites.push({
          ...spr,
          frames: spr.frames.map((f) => f.map((row) => [...row])),
        });
      }
    }
  }

  return {
    format: 'kira_cartridge_v1',
    exportedAt: Date.now(),
    project: {
      ...project,
      isDemo: false,
      hero: { ...project.hero },
      stages: project.stages.map((s) => ({ ...s })),
    },
    worlds: usedWorlds,
    customSprites: usedSprites,
  };
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToUtf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeCartridgeCode(bundle: GameCartridgeBundle): string {
  const json = JSON.stringify(bundle);
  return `KIRA1:${utf8ToBase64(json)}`;
}

export function decodeCartridgeInput(rawInput: string): GameCartridgeBundle {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Kode atau isi file kartrid kosong.');
  }

  let jsonText = trimmed;
  if (trimmed.startsWith('KIRA1:')) {
    try {
      jsonText = base64ToUtf8(trimmed.slice(6).trim());
    } catch {
      throw new Error('Kode teks KIRA1 tidak valid atau terpotong.');
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Format JSON kartrid tidak dapat dibaca.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Struktur data kartrid tidak valid.');
  }

  const candidate = parsed as Partial<GameCartridgeBundle>;
  if (candidate.format !== 'kira_cartridge_v1' || !candidate.project || !Array.isArray(candidate.worlds)) {
    throw new Error('File atau kode ini bukan kartrid game yang kompatibel.');
  }

  return {
    format: 'kira_cartridge_v1',
    exportedAt: typeof candidate.exportedAt === 'number' ? candidate.exportedAt : Date.now(),
    project: candidate.project,
    worlds: candidate.worlds,
    customSprites: Array.isArray(candidate.customSprites) ? candidate.customSprites : [],
  };
}

export function downloadCartridgeJson(bundle: GameCartridgeBundle): void {
  const slug =
    bundle.project.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'game-kartrid';
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}.kira-game.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function prepareCartridgeImport(bundle: GameCartridgeBundle): {
  importedProject: GameProjectEntry;
  importedWorlds: CustomWorldEntry[];
  importedSprites: CustomSpriteDef[];
} {
  const stamp = `${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
  const spriteIdMap = new Map<string, string>();
  const worldIdMap = new Map<string, string>();

  const importedSprites: CustomSpriteDef[] = bundle.customSprites.map((spr, idx) => {
    const newId = `cspr-imp-${stamp}-${idx}`;
    spriteIdMap.set(spr.id, newId);
    return {
      ...spr,
      id: newId,
      frames: spr.frames.map((f) => f.map((row) => [...row])),
      updatedAt: Date.now(),
    };
  });

  const importedWorlds: CustomWorldEntry[] = bundle.worlds.map((w, idx) => {
    const newWid = `world-imp-${stamp}-${idx}`;
    worldIdMap.set(w.id, newWid);
    const cloned = cloneLevelConfig(w.level);
    cloned.customWorldId = newWid;
    if (cloned.customObjects) {
      cloned.customObjects = cloned.customObjects.map((co) => ({
        ...co,
        customSpriteId: spriteIdMap.get(co.customSpriteId) || co.customSpriteId,
      }));
    }
    return {
      ...w,
      id: newWid,
      updatedAt: Date.now(),
      level: cloned,
    };
  });

  const importedProject: GameProjectEntry = {
    ...bundle.project,
    id: `proj-imp-${stamp}`,
    isDemo: false,
    hudMode: bundle.project.hudMode || 'pure_arcade',
    hero: { ...bundle.project.hero },
    stages: bundle.project.stages
      .map((st) => ({
        ...st,
        worldId: worldIdMap.get(st.worldId) || st.worldId,
      }))
      .filter((st) => worldIdMap.has(st.worldId) || importedWorlds.some((w) => w.id === st.worldId)),
    updatedAt: Date.now(),
  };

  return { importedProject, importedWorlds, importedSprites };
}
