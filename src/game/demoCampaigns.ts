import { CustomWorldEntry, createWorldFromTemplate } from './customLevels';
import { GameProjectEntry } from './gameProjects';

export const DEMO_SEEDED_STORAGE_KEY = 'kira_demo_seeded_v1';

export function buildDemoCampaignAssets(): {
  demoWorlds: CustomWorldEntry[];
  demoProjects: GameProjectEntry[];
} {
  const w1 = createWorldFromTemplate('mekanik_sakelar', '1. Gerbang Tuas Candi');
  w1.id = 'demo-world-candi-1';
  w1.level.customWorldId = w1.id;

  const w2 = createWorldFromTemplate('mekanik_arena_pegas', '2. Takhta Raja Obsidian');
  w2.id = 'demo-world-candi-2';
  w2.level.customWorldId = w2.id;

  const w3 = createWorldFromTemplate('mekanik_warp_parkour', '1. Sirkuit Pipa Warp');
  w3.id = 'demo-world-siber-1';
  w3.level.customWorldId = w3.id;

  const demo1: GameProjectEntry = {
    id: 'demo-proj-ekspedisi-candi',
    title: 'Ekspedisi Tuas Candi',
    tagline: 'Pecahkan teka-teki tuas & kunci rubi lalu kalahkan penjaga candi kuno.',
    author: 'Tim Studio',
    coverThemeId: 'kerajaan_candi',
    hudMode: 'pure_arcade',
    isDemo: true,
    category: 'Teka-teki',
    hero: {
      heroName: 'Aira',
      petName: 'Kiki',
      adat: 'kebaya_jawa',
      head: 'sakura_clip',
      outfitTintHex: '#EA580C',
      petTintHex: '',
    },
    stages: [
      { worldId: w1.id, titleOverride: 'Gerbang Tuas & Kunci Rubi' },
      { worldId: w2.id, titleOverride: 'Arena Pegas Raja Obsidian' },
    ],
    updatedAt: Date.now(),
  };

  const demo2: GameProjectEntry = {
    id: 'demo-proj-siber-speedrun',
    title: 'Siber Speedrun Warp',
    tagline: 'Lompat pakai Pegas Super, masuk pipa teleport, dan raih rekor waktu tercepat!',
    author: 'Tim Studio',
    coverThemeId: 'arena_siber',
    hudMode: 'pure_arcade',
    isDemo: true,
    category: 'Speedrun',
    hero: {
      heroName: 'Neo',
      petName: 'Bit',
      adat: 'seragam_sakura',
      head: 'yellow_cap',
      outfitTintHex: '#0EA5E9',
      petTintHex: '#7DD3FC',
    },
    stages: [{ worldId: w3.id, titleOverride: 'Sirkuit Pipa Warp' }],
    updatedAt: Date.now(),
  };

  return {
    demoWorlds: [w1, w2, w3],
    demoProjects: [demo1, demo2],
  };
}

export function seedDemoCampaignsIfNeeded(
  existingWorlds: CustomWorldEntry[],
  existingProjects: GameProjectEntry[]
): {
  worlds: CustomWorldEntry[];
  projects: GameProjectEntry[];
  seeded: boolean;
} {
  try {
    if (localStorage.getItem(DEMO_SEEDED_STORAGE_KEY) === '1') {
      return { worlds: existingWorlds, projects: existingProjects, seeded: false };
    }
  } catch {
    // Ignore storage read errors
  }

  const { demoWorlds, demoProjects } = buildDemoCampaignAssets();
  const worldIds = new Set(existingWorlds.map((w) => w.id));
  const projIds = new Set(existingProjects.map((p) => p.id));

  const mergedWorlds = [
    ...existingWorlds,
    ...demoWorlds.filter((dw) => !worldIds.has(dw.id)),
  ];
  const mergedProjects = [
    ...existingProjects,
    ...demoProjects.filter((dp) => !projIds.has(dp.id)),
  ];

  try {
    localStorage.setItem(DEMO_SEEDED_STORAGE_KEY, '1');
  } catch {
    // Ignore storage write errors
  }

  return { worlds: mergedWorlds, projects: mergedProjects, seeded: true };
}
