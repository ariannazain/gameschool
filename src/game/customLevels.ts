import {
  AnimalPlacement,
  BiomeTileType,
  DEFAULT_BOSS_DROPS,
  EnemySpriteId,
  GROUND_GRID_ROW,
  GROUND_Y,
  LEVELS,
  LevelConfig,
  NuisanceAnimalSpecies,
  PIXEL_SCALE,
  StageId,
  TILE_GRID_SIZE,
  TameableAnimalSpecies,
  TerrainTile,
} from './levels';

export const CUSTOM_LEVELS_STORAGE_KEY = 'kira_custom_levels_v1';
export const CUSTOM_WORLDS_STORAGE_KEY = 'kira_created_worlds_v1';

export type EditorPaletteCategory =
  | 'Candi & Alam'
  | 'Pohon & Tanaman'
  | 'Platform & Blok'
  | 'Mekanik Platformer'
  | 'Logika & Pemicu'
  | 'Rintangan & Ranjau'
  | 'Teka-Teki & Gerbang'
  | 'Item & Koleksi'
  | 'Kelas'
  | 'Lapangan'
  | 'Kantin & Lab'
  | 'Karakter & NPC'
  | 'Gangguan Siber'
  | 'Portal & Boss'
  | 'Hewan & Pendamping';

export type EditorToolKind =
  | 'prop'
  | 'block'
  | 'collectible'
  | 'enemy'
  | 'water'
  | 'hazard'
  | 'movingPlatform'
  | 'puzzle'
  | 'gate'
  | 'boss'
  | 'portal'
  | 'animal'
  | 'checkpoint'
  | 'warp'
  | 'switch'
  | 'door'
  | 'triggerZone'
  | 'customObject';

export interface BiomeBrushOption {
  id: BiomeTileType | 'pit';
  name: string;
  spriteId: string;
  swatch: string;
}

export const BIOME_BRUSH_OPTIONS: BiomeBrushOption[] = [
  { id: 'grass', name: 'Rumput', spriteId: 'tile_tanah_rumput', swatch: '#86EFAC' },
  { id: 'dirt', name: 'Tanah', spriteId: 'tile_dirt', swatch: '#C6996E' },
  { id: 'tile', name: 'Keramik', spriteId: 'tile_lantai_keramik', swatch: '#7DD3FC' },
  { id: 'desert', name: 'Gurun', spriteId: 'tile_desert', swatch: '#FDE047' },
  { id: 'forest', name: 'Hutan', spriteId: 'tile_forest', swatch: '#4ADE80' },
  { id: 'wood', name: 'Kayu', spriteId: 'tile_wood', swatch: '#E8C39E' },
  { id: 'stone', name: 'Batu Mario', spriteId: 'tile_stone_mario', swatch: '#CBD5E1' },
  { id: 'waterfall', name: 'Air Terjun', spriteId: 'tile_waterfall', swatch: '#38BDF8' },
  { id: 'water', name: 'Kolam Air', spriteId: 'tile_water', swatch: '#7DD3FC' },
  { id: 'fire', name: 'Jalur Api', spriteId: 'tile_fire', swatch: '#FB923C' },
  { id: 'pit', name: 'Hapus / Jurang', spriteId: 'tile_blok_bata', swatch: '#F1F5F9' },
];

export function groundTileIdToBiome(groundId: LevelConfig['groundTileId']): BiomeTileType {
  switch (groundId) {
    case 'tile_dirt':
      return 'dirt';
    case 'tile_desert':
      return 'desert';
    case 'tile_forest':
      return 'forest';
    case 'tile_wood':
    case 'tile_lantai_kayu':
      return 'wood';
    case 'tile_lantai_keramik':
      return 'tile';
    case 'tile_stone_mario':
      return 'stone';
    default:
      return 'grass';
  }
}

export function buildDefaultTerrainTiles(level: LevelConfig): TerrainTile[] {
  const cols = Math.ceil(level.worldWidth / TILE_GRID_SIZE);
  const baseBiome = groundTileIdToBiome(level.groundTileId);
  const tiles: TerrainTile[] = [];
  for (let gx = 0; gx < cols; gx++) {
    const wx = gx * TILE_GRID_SIZE + TILE_GRID_SIZE / 2;
    const inWater = (level.waterZones || []).some((wz) => wx >= wz.x && wx <= wz.x + wz.width);
    if (inWater) continue;
    tiles.push({ gx, gy: GROUND_GRID_ROW, tileType: baseBiome });
    tiles.push({ gx, gy: GROUND_GRID_ROW + 1, tileType: baseBiome === 'grass' ? 'dirt' : baseBiome });
  }
  return tiles;
}

export interface EditorPaletteItem {
  id: string;
  label: string;
  category: EditorPaletteCategory;
  kind: EditorToolKind;
  spriteId: string;
  defaultLayer?: 'bg' | 'mid';
  defaultPlatformTop?: boolean;
  defaultPlatformOffsetY?: number;
  isMeditationPad?: boolean;
  isLantern?: boolean;
  isReliefTrigger?: boolean;
  isMissionTrigger?: boolean;
  isClimbableVine?: boolean;
  npcId?: string;
  points?: number;
  consumableId?: 'kantin_bento' | 'kantin_susu' | 'kantin_jus';
  isKey?: boolean;
  keyColor?: 'gold' | 'ruby' | 'emerald';
  rewardText?: string;
  defaultSpeed?: number;
  defaultWaterWidth?: number;
  defaultBossHp?: number;
  defaultBossStyle?: 'hop_slam' | 'spam_shot';
  defaultFreeRoam?: boolean;
  animalBehavior?: 'tameable' | 'nuisance';
  animalBuff?: AnimalPlacement['buffType'];
  defaultBreakable?: boolean;
  defaultMaxHits?: number;
  defaultBouncePower?: number;
  defaultOneWay?: boolean;
  defaultCrumble?: boolean;
}

export interface SkyThemePreset {
  id: string;
  name: string;
  skyColor: string;
  wallAccentColor: string;
  floorAccentColor: string;
  isOutdoor: boolean;
}

export const SKY_THEME_PRESETS: SkyThemePreset[] = [
  {
    id: 'pagi_sakura',
    name: 'Pagi Cerah Sakura',
    skyColor: '#DDF2FD',
    wallAccentColor: '#BAE6FD',
    floorAccentColor: '#86EFAC',
    isOutdoor: true,
  },
  {
    id: 'kelas_hangat',
    name: 'Ruang Hangat Pastel',
    skyColor: '#FFF8ED',
    wallAccentColor: '#FDE8D7',
    floorAccentColor: '#E8C39E',
    isOutdoor: false,
  },
  {
    id: 'senja_candi',
    name: 'Senja Candi Keemasan',
    skyColor: '#FFEDD5',
    wallAccentColor: '#FED7AA',
    floorAccentColor: '#FDBA74',
    isOutdoor: true,
  },
  {
    id: 'malam_semar',
    name: 'Senja Ungu Kabut',
    skyColor: '#EDE9FE',
    wallAccentColor: '#DDD6FE',
    floorAccentColor: '#C4B5FD',
    isOutdoor: true,
  },
  {
    id: 'lab_siber',
    name: 'Ruang Lab Biru',
    skyColor: '#EEF8FF',
    wallAccentColor: '#DBEAFE',
    floorAccentColor: '#C7D2FE',
    isOutdoor: false,
  },
];

export const GROUND_TILE_OPTIONS: Array<{
  id: LevelConfig['groundTileId'];
  name: string;
}> = [
  { id: 'tile_tanah_rumput', name: 'Rumput Mint & Tanah' },
  { id: 'tile_dirt', name: 'Tanah Subur Alami' },
  { id: 'tile_desert', name: 'Pasir Gurun Emas' },
  { id: 'tile_forest', name: 'Lantai Hutan Lumut' },
  { id: 'tile_wood', name: 'Papan Kayu Jembatan' },
  { id: 'tile_stone_mario', name: 'Batu Bata Mario Klasik' },
  { id: 'tile_lantai_kayu', name: 'Lantai Kayu Sekolah' },
  { id: 'tile_lantai_keramik', name: 'Keramik Biru Pastel' },
];

export const EDITOR_PALETTE: EditorPaletteItem[] = [
  // Candi & Alam
  {
    id: 'pal-sakura',
    label: 'Pohon Sakura',
    category: 'Candi & Alam',
    kind: 'prop',
    spriteId: 'lapangan_pohon_sakura',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-relief',
    label: 'Relief Candi',
    category: 'Candi & Alam',
    kind: 'prop',
    spriteId: 'env_relief_candi',
    defaultLayer: 'mid',
    isReliefTrigger: true,
  },
  {
    id: 'pal-padma',
    label: 'Batu Padma Meditasi',
    category: 'Candi & Alam',
    kind: 'prop',
    spriteId: 'env_padma_meditasi',
    defaultLayer: 'mid',
    isMeditationPad: true,
  },
  {
    id: 'pal-lentera',
    label: 'Lentera Taman',
    category: 'Candi & Alam',
    kind: 'prop',
    spriteId: 'env_lentera_taman',
    defaultLayer: 'mid',
    isLantern: true,
  },
  {
    id: 'pal-sungai',
    label: 'Sungai Mengalir',
    category: 'Candi & Alam',
    kind: 'water',
    spriteId: 'tile_lantai_keramik',
    defaultWaterWidth: 200,
  },
  {
    id: 'pal-tanaman',
    label: 'Pot Bunga Sakura',
    category: 'Candi & Alam',
    kind: 'prop',
    spriteId: 'kelas_tanaman',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-kaktus',
    label: 'Pot Kaktus Mini',
    category: 'Candi & Alam',
    kind: 'prop',
    spriteId: 'lab_kaktus',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-air-mancur',
    label: 'Air Mancur Taman',
    category: 'Candi & Alam',
    kind: 'prop',
    spriteId: 'env_air_mancur',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 12,
  },

  // Pohon & Tanaman (Adaptif Musim & Bergoyang)
  {
    id: 'pal-cemara',
    label: 'Pohon Cemara Hutan',
    category: 'Pohon & Tanaman',
    kind: 'prop',
    spriteId: 'env_pohon_cemara',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-kelapa',
    label: 'Pohon Kelapa Oase',
    category: 'Pohon & Tanaman',
    kind: 'prop',
    spriteId: 'env_pohon_kelapa',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-pohon-ek',
    label: 'Pohon Ek Berbuah',
    category: 'Pohon & Tanaman',
    kind: 'prop',
    spriteId: 'env_pohon_ek',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-semak-hidup',
    label: 'Semak Berbunga Hidup',
    category: 'Pohon & Tanaman',
    kind: 'prop',
    spriteId: 'env_semak_berbunga',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-tanaman-merambat',
    label: 'Tanaman Merambat (Panjat)',
    category: 'Pohon & Tanaman',
    kind: 'prop',
    spriteId: 'env_tanaman_merambat',
    defaultLayer: 'mid',
    isClimbableVine: true,
  },

  // Platform & Blok (Rumput, Lantai, Tanah, Air, Api, Es, Pegas, Blok)
  {
    id: 'pal-plat-rumput',
    label: 'Platform Rumput',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'platform_rumput',
  },
  {
    id: 'pal-plat-lantai',
    label: 'Platform Lantai Kayu',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'platform_lantai',
  },
  {
    id: 'pal-plat-tanah',
    label: 'Platform Tanah',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'platform_tanah',
  },
  {
    id: 'pal-plat-air',
    label: 'Platform Air',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'platform_air',
  },
  {
    id: 'pal-plat-api',
    label: 'Platform Api',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'platform_api',
  },
  {
    id: 'pal-plat-es',
    label: 'Platform Es Licin',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'platform_es_licin',
  },
  {
    id: 'pal-plat-pegas',
    label: 'Platform Pegas Jamur',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'platform_pegas',
  },
  {
    id: 'pal-plat-kayu-gerak',
    label: 'Platform Kayu Gerak',
    category: 'Platform & Blok',
    kind: 'movingPlatform',
    spriteId: 'platform_kayu_gerak',
    defaultSpeed: 85,
  },
  {
    id: 'pal-plat-rumput-gerak',
    label: 'Platform Rumput Gerak',
    category: 'Platform & Blok',
    kind: 'movingPlatform',
    spriteId: 'platform_rumput_gerak',
    defaultSpeed: 80,
  },
  {
    id: 'pal-blok-rumput',
    label: 'Blok Rumput',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_tanah_rumput',
  },
  {
    id: 'pal-blok-tanah',
    label: 'Blok Tanah',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_dirt',
  },
  {
    id: 'pal-blok-lantai-kayu',
    label: 'Blok Lantai Kayu',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_lantai_kayu',
  },
  {
    id: 'pal-blok-lantai-keramik',
    label: 'Blok Lantai Keramik',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_lantai_keramik',
  },
  {
    id: 'pal-blok-kayu-jembatan',
    label: 'Blok Papan Kayu',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_wood',
  },
  {
    id: 'pal-blok-batu-mario',
    label: 'Blok Batu Klasik',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_stone_mario',
  },
  {
    id: 'pal-blok-hutan',
    label: 'Blok Hutan Lumut',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_forest',
  },
  {
    id: 'pal-blok-gurun',
    label: 'Blok Pasir Gurun',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_desert',
  },
  {
    id: 'pal-bata',
    label: 'Blok Bata Pastel',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_blok_bata',
  },
  {
    id: 'pal-tanya',
    label: 'Blok Tanya (?)',
    category: 'Platform & Blok',
    kind: 'block',
    spriteId: 'tile_blok_tanya',
    rewardText: 'Wah! Kamu menemukan pesan rahasia buatanmu sendiri!',
  },

  // Mekanik Platformer (Checkpoint, Warp, Blok Pecah, Koin Multi-Hit, Pegas Super)
  {
    id: 'pal-checkpoint',
    label: 'Bendera Checkpoint',
    category: 'Mekanik Platformer',
    kind: 'checkpoint',
    spriteId: 'item_checkpoint_flag',
  },
  {
    id: 'pal-warp-pipe',
    label: 'Pipa Teleport Hijau',
    category: 'Mekanik Platformer',
    kind: 'warp',
    spriteId: 'warp_pipe_hijau',
  },
  {
    id: 'pal-warp-candi',
    label: 'Pintu Warp Candi',
    category: 'Mekanik Platformer',
    kind: 'warp',
    spriteId: 'warp_pintu_candi',
  },
  {
    id: 'pal-warp-siber',
    label: 'Portal Warp Siber',
    category: 'Mekanik Platformer',
    kind: 'warp',
    spriteId: 'warp_portal_siber',
  },
  {
    id: 'pal-blok-pecah',
    label: 'Blok Bata Pecah',
    category: 'Mekanik Platformer',
    kind: 'block',
    spriteId: 'tile_blok_pecah',
    defaultBreakable: true,
  },
  {
    id: 'pal-blok-koin-multi',
    label: 'Blok Koin Multi-Hit',
    category: 'Mekanik Platformer',
    kind: 'block',
    spriteId: 'tile_blok_koin_multi',
    defaultMaxHits: 5,
    rewardText: 'Koin bintang melimpah!',
  },
  {
    id: 'pal-pegas-super',
    label: 'Pegas Super Lontar',
    category: 'Mekanik Platformer',
    kind: 'block',
    spriteId: 'platform_pegas_super',
    defaultBouncePower: 760,
  },
  {
    id: 'pal-plat-satu-arah',
    label: 'Platform Satu Arah',
    category: 'Mekanik Platformer',
    kind: 'block',
    spriteId: 'platform_satu_arah',
    defaultOneWay: true,
  },
  {
    id: 'pal-plat-rapuh',
    label: 'Platform Rapuh (Runtuh)',
    category: 'Mekanik Platformer',
    kind: 'block',
    spriteId: 'platform_rapuh',
    defaultCrumble: true,
  },

  // Logika & Pemicu (Sakelar, Pintu Terkunci, Kunci Warna, Zona Dialog)
  {
    id: 'pal-tuas-saklar',
    label: 'Tuas Sakelar (Saluran)',
    category: 'Logika & Pemicu',
    kind: 'switch',
    spriteId: 'logic_tuas_saklar',
  },
  {
    id: 'pal-pelat-tekan',
    label: 'Pelat Tekan Lantai',
    category: 'Logika & Pemicu',
    kind: 'switch',
    spriteId: 'logic_pelat_tekan',
  },
  {
    id: 'pal-pintu-terkunci',
    label: 'Pintu Terkunci (Kunci/Sakelar)',
    category: 'Logika & Pemicu',
    kind: 'door',
    spriteId: 'logic_pintu_terkunci',
  },
  {
    id: 'pal-zona-dialog',
    label: 'Zona Pemicu Dialog/Event',
    category: 'Logika & Pemicu',
    kind: 'triggerZone',
    spriteId: 'logic_zona_dialog',
  },
  {
    id: 'pal-kunci-merah',
    label: 'Kunci Rubi Merah',
    category: 'Logika & Pemicu',
    kind: 'collectible',
    spriteId: 'item_kunci_merah',
    points: 40,
    isKey: true,
    keyColor: 'ruby',
  },
  {
    id: 'pal-kunci-hijau',
    label: 'Kunci Zamrud Hijau',
    category: 'Logika & Pemicu',
    kind: 'collectible',
    spriteId: 'item_kunci_hijau',
    points: 40,
    isKey: true,
    keyColor: 'emerald',
  },

  // Rintangan & Ranjau
  {
    id: 'pal-lumpur-lambat',
    label: 'Lumpur Penghambat',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_lumpur_lambat',
  },
  {
    id: 'pal-lava',
    label: 'Kolam Lava Panas',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_lava',
  },
  {
    id: 'pal-api',
    label: 'Kobaran Api',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_api',
  },
  {
    id: 'pal-bola-api',
    label: 'Bola Api Pantul',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_bola_api',
  },
  {
    id: 'pal-batu-gelinding',
    label: 'Batu Gelinding Berduri',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_batu_gelinding',
  },
  {
    id: 'pal-arus-air',
    label: 'Arus Pusaran Air',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_arus_air',
  },
  {
    id: 'pal-kabut-racun',
    label: 'Rawa Spora Beracun',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_kabut_racun',
  },
  {
    id: 'pal-duri-gantung',
    label: 'Duri Kristal Gantung',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_duri_gantung',
  },
  {
    id: 'pal-laser-siber',
    label: 'Laser Siber Berdenyut',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_laser_siber',
  },
  {
    id: 'pal-duri-besi',
    label: 'Duri Besi Tajam',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_duri_besi',
  },
  {
    id: 'pal-ranjau-duri',
    label: 'Ranjau Duri Siber',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_ranjau_duri',
  },
  {
    id: 'pal-ranjau-kejut',
    label: 'Ranjau Kejut Siber',
    category: 'Rintangan & Ranjau',
    kind: 'hazard',
    spriteId: 'hazard_ranjau_kejut',
  },
  {
    id: 'pal-awan-gerak',
    label: 'Platform Melayang',
    category: 'Rintangan & Ranjau',
    kind: 'movingPlatform',
    spriteId: 'platform_awan_gerak',
    defaultSpeed: 85,
  },

  // Teka-Teki & Gerbang
  {
    id: 'pal-gerbang-teka',
    label: 'Gerbang Terkunci',
    category: 'Teka-Teki & Gerbang',
    kind: 'gate',
    spriteId: 'obstacle_gerbang_teka',
  },
  {
    id: 'pal-tugu-teka',
    label: 'Tugu Teka-Teki',
    category: 'Teka-Teki & Gerbang',
    kind: 'puzzle',
    spriteId: 'puzzle_prasasti',
  },
  {
    id: 'pal-saklar-kristal',
    label: 'Saklar Kristal',
    category: 'Teka-Teki & Gerbang',
    kind: 'puzzle',
    spriteId: 'puzzle_saklar',
  },
  {
    id: 'pal-kunci-emas-puz',
    label: 'Kunci Emas Gerbang',
    category: 'Teka-Teki & Gerbang',
    kind: 'collectible',
    spriteId: 'item_kunci_emas',
    points: 40,
    isKey: true,
  },

  // Item & Koleksi
  {
    id: 'pal-bintang',
    label: 'Bintang Siber',
    category: 'Item & Koleksi',
    kind: 'collectible',
    spriteId: 'item_bintang_siber',
    points: 25,
  },
  {
    id: 'pal-kunci-emas',
    label: 'Kunci Emas Gerbang',
    category: 'Item & Koleksi',
    kind: 'collectible',
    spriteId: 'item_kunci_emas',
    points: 40,
    isKey: true,
  },
  {
    id: 'pal-bento',
    label: 'Nampan Bento (+Hati)',
    category: 'Item & Koleksi',
    kind: 'collectible',
    spriteId: 'kantin_bento',
    points: 35,
    consumableId: 'kantin_bento',
  },
  {
    id: 'pal-susu',
    label: 'Susu Stroberi (+EXP)',
    category: 'Item & Koleksi',
    kind: 'collectible',
    spriteId: 'kantin_susu',
    points: 30,
    consumableId: 'kantin_susu',
  },
  {
    id: 'pal-jus',
    label: 'Jus Jeruk (Cepat)',
    category: 'Item & Koleksi',
    kind: 'collectible',
    spriteId: 'kantin_jus',
    points: 30,
    consumableId: 'kantin_jus',
  },

  // Kelas
  {
    id: 'pal-meja-kelas',
    label: 'Meja Siswa',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_meja',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-kursi-kelas',
    label: 'Kursi Siswa',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_kursi',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 18,
  },
  {
    id: 'pal-papan',
    label: 'Papan Tulis',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_papan_tulis',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-rak-buku',
    label: 'Rak Buku',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_rak_buku',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-loker',
    label: 'Loker Siswa',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_loker',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-jendela',
    label: 'Jendela Tirai',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_jendela',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-jam',
    label: 'Jam Dinding',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_jam_dinding',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-kotak-rahasia',
    label: 'Kotak Rahasia (Misi)',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_kotak_rahasia',
    defaultLayer: 'mid',
    isMissionTrigger: true,
  },
  {
    id: 'pal-globe',
    label: 'Globe Dunia Pastel',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_globe',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-papan-prestasi',
    label: 'Papan Prestasi Bintang',
    category: 'Kelas',
    kind: 'prop',
    spriteId: 'kelas_papan_prestasi',
    defaultLayer: 'bg',
  },

  // Lapangan
  {
    id: 'pal-gerbang',
    label: 'Gerbang Sekolah',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_gerbang',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-perosotan',
    label: 'Perosotan Pelangi',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_perosotan',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 8,
  },
  {
    id: 'pal-ayunan',
    label: 'Ayunan Taman',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_ayunan',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-basket',
    label: 'Ring Basket',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_ring_basket',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 8,
  },
  {
    id: 'pal-bangku',
    label: 'Bangku Taman',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_bangku',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-tiang-bendera',
    label: 'Tiang Bendera',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_tiang_bendera',
    defaultLayer: 'bg',
  },
  {
    id: 'pal-keran',
    label: 'Keran Air Minum',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_keran_air',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-perisai-sandi',
    label: 'Stasiun Sandi (Misi)',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_perisai_terminal',
    defaultLayer: 'mid',
    isMissionTrigger: true,
  },
  {
    id: 'pal-gawang',
    label: 'Gawang Mini Lapangan',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_gawang',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-trampolin',
    label: 'Trampolin Awan Pastel',
    category: 'Lapangan',
    kind: 'prop',
    spriteId: 'lapangan_trampolin',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },

  // Kantin & Lab
  {
    id: 'pal-konter',
    label: 'Konter Kantin',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'kantin_konter',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-meja-makan',
    label: 'Meja Makan Kantin',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'kantin_meja_makan',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-vending',
    label: 'Mesin Minuman',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'kantin_vending',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-kios-phish',
    label: 'Kios Phishing (Misi)',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'kantin_kios_phishing',
    defaultLayer: 'mid',
    isMissionTrigger: true,
  },
  {
    id: 'pal-meja-lab',
    label: 'Meja Komputer',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'lab_meja_komputer',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-pc',
    label: 'Monitor PC',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'lab_monitor_pc',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-server',
    label: 'Rak Server',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'lab_rak_server',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-stasiun-hati',
    label: 'Stasiun Empati (Misi)',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'lab_stasiun_hati',
    defaultLayer: 'mid',
    isMissionTrigger: true,
  },
  {
    id: 'pal-gerobak-es',
    label: 'Gerobak Es Krim Sakura',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'kantin_gerobak_es',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },
  {
    id: 'pal-wastafel',
    label: 'Wastafel Cuci Tangan',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'kantin_wastafel',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-robot-asisten',
    label: 'Robot Edukasi Mini',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'lab_robot_asisten',
    defaultLayer: 'mid',
  },
  {
    id: 'pal-printer-3d',
    label: 'Printer 3D Pastel',
    category: 'Kantin & Lab',
    kind: 'prop',
    spriteId: 'lab_printer_3d',
    defaultLayer: 'mid',
    defaultPlatformTop: true,
    defaultPlatformOffsetY: 3,
  },

  // Karakter & NPC
  {
    id: 'pal-ren',
    label: 'Ren Sahabat',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'char_ren',
    defaultLayer: 'mid',
    npcId: 'char_ren',
  },
  {
    id: 'pal-guru-hana',
    label: 'Ibu Guru Hana',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'npc_guru_hana',
    defaultLayer: 'mid',
    npcId: 'npc_guru_hana',
  },
  {
    id: 'pal-pak-budi',
    label: 'Pak Budi',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'npc_pak_budi',
    defaultLayer: 'mid',
    npcId: 'npc_pak_budi',
  },
  {
    id: 'pal-bibi-mei',
    label: 'Bibi Mei',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'npc_bibi_mei',
    defaultLayer: 'mid',
    npcId: 'npc_bibi_mei',
  },
  {
    id: 'pal-kak-sora',
    label: 'Kak Sora',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'npc_kak_sora',
    defaultLayer: 'mid',
    npcId: 'npc_kak_sora',
  },
  {
    id: 'pal-ibu',
    label: 'Ibu Kira',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'char_ibu',
    defaultLayer: 'mid',
    npcId: 'char_ibu',
  },
  {
    id: 'pal-ayah',
    label: 'Ayah Kira',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'char_ayah',
    defaultLayer: 'mid',
    npcId: 'char_ayah',
  },
  {
    id: 'pal-yuna',
    label: 'Yuna Ketua Kelas',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'npc_yuna',
    defaultLayer: 'mid',
    npcId: 'npc_yuna',
  },
  {
    id: 'pal-perawat-sari',
    label: 'Perawat Sari UKS',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'npc_perawat_sari',
    defaultLayer: 'mid',
    npcId: 'npc_perawat_sari',
  },
  {
    id: 'pal-pak-tama',
    label: 'Pak Tama Pustakawan',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'npc_pustakawan_tama',
    defaultLayer: 'mid',
    npcId: 'npc_pustakawan_tama',
  },
  {
    id: 'pal-pipo',
    label: 'Pipo si Shiba',
    category: 'Karakter & NPC',
    kind: 'prop',
    spriteId: 'char_pipo',
    defaultLayer: 'mid',
    npcId: 'char_pipo',
  },

  // Gangguan Siber (Enemies)
  {
    id: 'pal-slime',
    label: 'Glitch Slime',
    category: 'Gangguan Siber',
    kind: 'enemy',
    spriteId: 'enemy_glitch_slime',
    defaultSpeed: 60,
  },
  {
    id: 'pal-drone',
    label: 'Drone Phishing',
    category: 'Gangguan Siber',
    kind: 'enemy',
    spriteId: 'enemy_phish_drone',
    defaultSpeed: 75,
  },
  {
    id: 'pal-trollum',
    label: 'Awan Trollum',
    category: 'Gangguan Siber',
    kind: 'enemy',
    spriteId: 'enemy_trollum',
    defaultSpeed: 65,
  },
  {
    id: 'pal-spam-bot',
    label: 'Bot Spam Mini',
    category: 'Gangguan Siber',
    kind: 'enemy',
    spriteId: 'enemy_spam_bot',
    defaultSpeed: 72,
  },
  {
    id: 'pal-goblin-siber',
    label: 'Goblin Rimba (Free Roam)',
    category: 'Gangguan Siber',
    kind: 'enemy',
    spriteId: 'enemy_goblin_siber',
    defaultSpeed: 82,
    defaultFreeRoam: true,
  },
  {
    id: 'pal-slime-api',
    label: 'Slime Api (Free Roam)',
    category: 'Gangguan Siber',
    kind: 'enemy',
    spriteId: 'enemy_slime_api',
    defaultSpeed: 78,
    defaultFreeRoam: true,
  },
  {
    id: 'pal-kelelawar-kabut',
    label: 'Kelelawar Kabut (Terbang)',
    category: 'Gangguan Siber',
    kind: 'enemy',
    spriteId: 'enemy_kelelawar_kabut',
    defaultSpeed: 92,
    defaultFreeRoam: true,
  },

  // Portal & Boss Karakter
  {
    id: 'pal-portal-monster',
    label: 'Portal Gerbang Monster',
    category: 'Portal & Boss',
    kind: 'portal',
    spriteId: 'portal_monster',
  },
  {
    id: 'pal-boss-raja-glitch',
    label: 'Boss Raja Glitch',
    category: 'Portal & Boss',
    kind: 'boss',
    spriteId: 'boss_raja_glitch',
    defaultSpeed: 95,
    defaultBossHp: 6,
    defaultBossStyle: 'hop_slam',
  },
  {
    id: 'pal-boss-ratu-spam',
    label: 'Boss Ratu Spam',
    category: 'Portal & Boss',
    kind: 'boss',
    spriteId: 'boss_ratu_spam',
    defaultSpeed: 90,
    defaultBossHp: 5,
    defaultBossStyle: 'spam_shot',
  },
  {
    id: 'pal-boss-raja-obsidian',
    label: 'Boss Raja Obsidian',
    category: 'Portal & Boss',
    kind: 'boss',
    spriteId: 'boss_raja_obsidian',
    defaultSpeed: 105,
    defaultBossHp: 8,
    defaultBossStyle: 'hop_slam',
  },
  {
    id: 'pal-boss-naga-pasir',
    label: 'Boss Naga Pasir Emas',
    category: 'Portal & Boss',
    kind: 'boss',
    spriteId: 'boss_naga_pasir',
    defaultSpeed: 100,
    defaultBossHp: 7,
    defaultBossStyle: 'spam_shot',
  },
  {
    id: 'pal-boss-ratu-rimba',
    label: 'Boss Ratu Rimba',
    category: 'Portal & Boss',
    kind: 'boss',
    spriteId: 'boss_ratu_rimba',
    defaultSpeed: 96,
    defaultBossHp: 7,
    defaultBossStyle: 'spam_shot',
  },

  // Hewan Jinak & Binatang Pengganggu
  {
    id: 'pal-animal-kelinci',
    label: 'Kelinci Pastel (Jinak)',
    category: 'Hewan & Pendamping',
    kind: 'animal',
    spriteId: 'animal_kelinci',
    defaultSpeed: 64,
    animalBehavior: 'tameable',
    animalBuff: 'speed',
  },
  {
    id: 'pal-animal-rubah',
    label: 'Rubah Sakura (Jinak)',
    category: 'Hewan & Pendamping',
    kind: 'animal',
    spriteId: 'animal_rubah',
    defaultSpeed: 74,
    animalBehavior: 'tameable',
    animalBuff: 'dance',
  },
  {
    id: 'pal-animal-panda',
    label: 'Panda Bambu (Jinak)',
    category: 'Hewan & Pendamping',
    kind: 'animal',
    spriteId: 'animal_panda',
    defaultSpeed: 52,
    animalBehavior: 'tameable',
    animalBuff: 'regen',
  },
  {
    id: 'pal-animal-pipit',
    label: 'Burung Pipit (Jinak)',
    category: 'Hewan & Pendamping',
    kind: 'animal',
    spriteId: 'animal_pipit',
    defaultSpeed: 84,
    animalBehavior: 'tameable',
    animalBuff: 'magnet',
  },
  {
    id: 'pal-animal-monyet',
    label: 'Monyet Jahil (Pengganggu)',
    category: 'Hewan & Pendamping',
    kind: 'animal',
    spriteId: 'animal_monyet_jahil',
    defaultSpeed: 82,
    animalBehavior: 'nuisance',
  },
  {
    id: 'pal-animal-lebah',
    label: 'Lebah Siber (Pengganggu)',
    category: 'Hewan & Pendamping',
    kind: 'animal',
    spriteId: 'animal_lebah_siber',
    defaultSpeed: 95,
    animalBehavior: 'nuisance',
  },
  {
    id: 'pal-animal-kepiting',
    label: 'Kepiting Pasir (Pengganggu)',
    category: 'Hewan & Pendamping',
    kind: 'animal',
    spriteId: 'animal_kepiting_pasir',
    defaultSpeed: 68,
    animalBehavior: 'nuisance',
  },
];

export function cloneLevelConfig(src: LevelConfig): LevelConfig {
  return {
    ...src,
    terrainTiles: src.terrainTiles ? src.terrainTiles.map((t) => ({ ...t })) : undefined,
    waterZones: src.waterZones ? src.waterZones.map((w) => ({ ...w })) : [],
    props: src.props.map((p) => ({ ...p })),
    blocks: src.blocks.map((b) => ({ ...b })),
    collectibles: src.collectibles.map((c) => ({ ...c })),
    enemies: src.enemies.map((e) => ({ ...e })),
    hazards: src.hazards ? src.hazards.map((h) => ({ ...h })) : [],
    movingPlatforms: src.movingPlatforms ? src.movingPlatforms.map((m) => ({ ...m })) : [],
    puzzles: src.puzzles
      ? src.puzzles.map((pz) => ({ ...pz, choices: pz.choices ? [...pz.choices] : undefined }))
      : [],
    gates: src.gates ? src.gates.map((g) => ({ ...g })) : [],
    portals: src.portals
      ? src.portals.map((pt) => ({ ...pt, spawnPool: [...pt.spawnPool] }))
      : [],
    animals: src.animals ? src.animals.map((an) => ({ ...an })) : [],
    bosses: src.bosses
      ? src.bosses.map((bs) => ({
          ...bs,
          dropCollectible: bs.dropCollectible ? { ...bs.dropCollectible } : undefined,
        }))
      : [],
    checkpoints: src.checkpoints ? src.checkpoints.map((cp) => ({ ...cp })) : [],
    warps: src.warps ? src.warps.map((wp) => ({ ...wp })) : [],
    switches: src.switches ? src.switches.map((sw) => ({ ...sw })) : [],
    doors: src.doors ? src.doors.map((dr) => ({ ...dr })) : [],
    triggerZones: src.triggerZones ? src.triggerZones.map((tz) => ({ ...tz })) : [],
    customObjects: src.customObjects ? src.customObjects.map((co) => ({ ...co })) : [],
    rules: src.rules ? { ...src.rules } : undefined,
  };
}

export function loadCustomLevels(): Partial<Record<StageId, LevelConfig>> {
  try {
    const raw = localStorage.getItem(CUSTOM_LEVELS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<Record<StageId, LevelConfig>>;
    return parsed || {};
  } catch {
    return {};
  }
}

export function saveCustomLevels(levels: Partial<Record<StageId, LevelConfig>>): void {
  try {
    localStorage.setItem(CUSTOM_LEVELS_STORAGE_KEY, JSON.stringify(levels));
  } catch {
    // Ignore storage quota errors
  }
}

export function getResolvedLevel(
  stageId: StageId,
  customLevels: Partial<Record<StageId, LevelConfig>>
): LevelConfig {
  return customLevels[stageId] ?? LEVELS[stageId];
}

// ==================== WORLD CREATION ("DUNIA KREASIKU") ====================

export interface CustomWorldEntry {
  id: string;
  name: string;
  templateId: string;
  updatedAt: number;
  level: LevelConfig;
}

export interface WorldTemplateDef {
  id:
    | 'kosong'
    | 'open_world_survival'
    | 'tantangan_candi'
    | 'kota_siber'
    | 'arena_boss'
    | 'mekanik_sakelar'
    | 'mekanik_warp_parkour'
    | 'mekanik_arena_pegas';
  name: string;
  desc: string;
  badgeColor: string;
  previewSpriteId: string;
}

export const WORLD_TEMPLATES: WorldTemplateDef[] = [
  {
    id: 'kosong',
    name: 'Lembah Ceria (Kanvas Kosong)',
    desc: 'Dunia bersih siap disusun lantai 48×48, bioma, jurang, dan objek dari nol!',
    badgeColor: 'bg-[#DCFCE7]',
    previewSpriteId: 'lapangan_pohon_sakura',
  },
  {
    id: 'mekanik_sakelar',
    name: 'Mekanik: Sakelar, Kunci & Pintu',
    desc: 'Template pemula berisi Tuas Saluran, Pelat Tekan, Pintu Terkunci Rubi, Zona Dialog, dan Platform Satu Arah/Rapuh.',
    badgeColor: 'bg-[#EDE9FE]',
    previewSpriteId: 'logic_tuas_saklar',
  },
  {
    id: 'mekanik_warp_parkour',
    name: 'Mekanik: Parkour Pipa Warp',
    desc: 'Template speedrun berisi Pipa Teleport berpasangan, Checkpoint, Blok Koin Multi-Hit, & BGM Aksi Siber.',
    badgeColor: 'bg-[#CCFBF1]',
    previewSpriteId: 'warp_pipe_hijau',
  },
  {
    id: 'mekanik_arena_pegas',
    name: 'Mekanik: Arena Pegas & Boss',
    desc: 'Template aksi berisi Pegas Super, Pelat Penonaktif Laser, dan Boss dengan aturan menang kalahkan semua boss.',
    badgeColor: 'bg-[#FFE4EC]',
    previewSpriteId: 'platform_pegas_super',
  },
  {
    id: 'open_world_survival',
    name: 'Open World Survival & Portal',
    desc: 'Mode Survival tanpa batas dengan Portal Monster, bioma gurun-hutan, air terjun, hewan jinak, & Boss!',
    badgeColor: 'bg-[#CCFBF1]',
    previewSpriteId: 'portal_monster',
  },
  {
    id: 'tantangan_candi',
    name: 'Taman Ranjau & Teka-Teki',
    desc: 'Dilengkapi sungai, platform melayang, ranjau duri, tugu teka-teki, dan gerbang terkunci.',
    badgeColor: 'bg-[#FEF3C7]',
    previewSpriteId: 'puzzle_prasasti',
  },
  {
    id: 'kota_siber',
    name: 'Lab Siber & Saklar',
    desc: 'Dunia ruang teknologi dengan saklar kristal, ranjau kejut, robot spam, dan kunci emas.',
    badgeColor: 'bg-[#DDF2FD]',
    previewSpriteId: 'lab_monitor_pc',
  },
  {
    id: 'arena_boss',
    name: 'Arena Pertarungan Boss',
    desc: 'Hadapi Boss Raja Glitch, Raja Obsidian & Ratu Spam untuk memanen item koleksi langka!',
    badgeColor: 'bg-[#FFE4EC]',
    previewSpriteId: 'boss_raja_obsidian',
  },
];

export function createWorldFromTemplate(
  templateId: WorldTemplateDef['id'],
  customName?: string
): CustomWorldEntry {
  const uid = `world-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
  const byBottom = (pxH: number, base = GROUND_Y) => base - pxH * PIXEL_SCALE;

  if (templateId === 'mekanik_sakelar') {
    const name = customName?.trim() || 'Teka-teki Sakelar & Pintu';
    const lvl: LevelConfig = {
      id: 'lapangan',
      customWorldId: uid,
      stageNumber: 1,
      title: name,
      subtitle: 'Template Mekanik Logika',
      missionName: 'Buka Pintu Menuju Bendera',
      worldWidth: 2400,
      groundTileId: 'tile_stone_mario',
      customTerrain: true,
      gameMode: 'mission',
      seasonMode: 'semi',
      skyColor: '#FFEDD5',
      wallAccentColor: '#FED7AA',
      floorAccentColor: '#FDBA74',
      isOutdoor: true,
      backdropStyle: 'candi',
      weatherMode: 'surya',
      bgmId: 'misteri_candi',
      spawnX: 72,
      goalX: 2180,
      introHint: 'Tarik Tuas Saluran A, ambil Kunci Rubi di atas platform satu arah, lalu buka kedua pintu menuju garis akhir!',
      waterZones: [],
      props: [
        { id: `${uid}-p1`, spriteId: 'env_lentera_taman', x: 180, y: byBottom(22), layer: 'bg', isLantern: true },
        { id: `${uid}-p2`, spriteId: 'env_relief_candi', x: 1120, y: byBottom(24), layer: 'bg' },
      ],
      blocks: [
        { id: `${uid}-b1`, spriteId: 'platform_satu_arah', x: 340, y: 288, oneWay: true },
        { id: `${uid}-b2`, spriteId: 'platform_satu_arah', x: 500, y: 216, oneWay: true },
        { id: `${uid}-b3`, spriteId: 'platform_rapuh', x: 940, y: 276, crumble: true },
        { id: `${uid}-b4`, spriteId: 'platform_rapuh', x: 1100, y: 240, crumble: true },
        { id: `${uid}-b5`, spriteId: 'tile_blok_pecah', x: 1480, y: 252, breakable: true },
      ],
      collectibles: [
        { id: `${uid}-c1`, spriteId: 'item_bintang_siber', x: 380, y: 240, points: 25 },
        { id: `${uid}-c2`, spriteId: 'item_kunci_merah', x: 540, y: 168, points: 50, isKey: true, keyColor: 'ruby' },
        { id: `${uid}-c3`, spriteId: 'item_bintang_siber', x: 1136, y: 192, points: 25 },
        { id: `${uid}-c4`, spriteId: 'item_bintang_siber', x: 1920, y: 312, points: 25 },
      ],
      enemies: [
        { id: `${uid}-e1`, spriteId: 'enemy_goblin_siber', x: 1320, y: byBottom(16), minX: 1200, maxX: 1460, speed: 68 },
      ],
      hazards: [
        { id: `${uid}-h1`, spriteId: 'hazard_laser_siber', x: 1580, y: byBottom(24), channelId: 'B' },
      ],
      movingPlatforms: [],
      puzzles: [],
      gates: [],
      checkpoints: [
        { id: `${uid}-cp1`, spriteId: 'item_checkpoint_flag', x: 1180, y: byBottom(16), label: 'Pos Tengah' },
      ],
      warps: [],
      switches: [
        { id: `${uid}-sw1`, spriteId: 'logic_tuas_saklar', x: 260, y: byBottom(14), channelId: 'A', mode: 'toggle', label: 'Tuas A' },
        { id: `${uid}-sw2`, spriteId: 'logic_pelat_tekan', x: 1420, y: byBottom(8), channelId: 'B', mode: 'once', label: 'Pelat Laser B' },
      ],
      doors: [
        { id: `${uid}-dr1`, spriteId: 'logic_pintu_terkunci', x: 760, y: byBottom(21), openBy: 'switch', channelId: 'A', label: 'Pintu Saluran A' },
        { id: `${uid}-dr2`, spriteId: 'logic_pintu_terkunci', x: 1760, y: byBottom(21), openBy: 'key', keyColor: 'ruby', label: 'Pintu Rubi' },
      ],
      triggerZones: [
        {
          id: `${uid}-tz1`,
          spriteId: 'logic_zona_dialog',
          x: 170,
          y: 260,
          width: 72,
          height: 124,
          actionType: 'dialog',
          title: 'Petunjuk Tuas & Kunci',
          message: 'Tekan E pada Tuas Saluran A untuk membuka Pintu A, dan ambil Kunci Rubi di atas platform kayu satu arah!',
          triggerOnce: true,
        },
      ],
      customObjects: [],
      rules: { startingHearts: 5, gravityScale: 1, jumpMultiplier: 1, speedMultiplier: 1, allowDoubleJump: true, allowGlide: true, winCondition: 'reach_flag' },
    };
    lvl.terrainTiles = buildDefaultTerrainTiles(lvl);
    return { id: uid, name, templateId, updatedAt: Date.now(), level: lvl };
  }

  if (templateId === 'mekanik_warp_parkour') {
    const name = customName?.trim() || 'Parkour Pipa Warp';
    const lvl: LevelConfig = {
      id: 'lapangan',
      customWorldId: uid,
      stageNumber: 2,
      title: name,
      subtitle: 'Template Mekanik Speedrun',
      missionName: 'Kumpulkan Semua Bintang & Capai Finish',
      worldWidth: 2600,
      groundTileId: 'tile_lantai_keramik',
      customTerrain: true,
      gameMode: 'mission',
      seasonMode: 'semi',
      skyColor: '#E0F2FE',
      wallAccentColor: '#BAE6FD',
      floorAccentColor: '#7DD3FC',
      isOutdoor: true,
      backdropStyle: 'lab',
      weatherMode: 'bayu',
      bgmId: 'aksi_siber',
      spawnX: 72,
      goalX: 2400,
      introHint: 'Masuk Pipa Warp (tekan E atau Atas) untuk melintasi jurang dan kumpulkan semua bintang secepat mungkin!',
      waterZones: [],
      props: [],
      blocks: [
        { id: `${uid}-b1`, spriteId: 'platform_pegas_super', x: 240, y: byBottom(12), bouncePower: 760 },
        { id: `${uid}-b2`, spriteId: 'tile_blok_koin_multi', x: 420, y: 210, maxHits: 5, rewardText: 'Bintang bonus!' },
        { id: `${uid}-b3`, spriteId: 'platform_satu_arah', x: 1380, y: 256, oneWay: true },
        { id: `${uid}-b4`, spriteId: 'platform_satu_arah', x: 1560, y: 204, oneWay: true },
      ],
      collectibles: [
        { id: `${uid}-c1`, spriteId: 'item_bintang_siber', x: 438, y: 160, points: 30 },
        { id: `${uid}-c2`, spriteId: 'item_bintang_siber', x: 1416, y: 210, points: 30 },
        { id: `${uid}-c3`, spriteId: 'item_bintang_siber', x: 1596, y: 156, points: 30 },
        { id: `${uid}-c4`, spriteId: 'item_bintang_siber', x: 2220, y: 312, points: 30 },
      ],
      enemies: [
        { id: `${uid}-e1`, spriteId: 'enemy_phish_drone', x: 1850, y: 240, minX: 1700, maxX: 2050, speed: 95 },
      ],
      hazards: [
        { id: `${uid}-h1`, spriteId: 'hazard_bola_api', x: 960, y: 310, motionPattern: 'vertical_bounce', motionRange: 96, motionSpeed: 2.4 },
      ],
      movingPlatforms: [
        { id: `${uid}-mp1`, spriteId: 'platform_awan_gerak', x: 1960, y: 270, endX: 2160, endY: 220, speed: 95 },
      ],
      puzzles: [],
      gates: [],
      checkpoints: [
        { id: `${uid}-cp1`, spriteId: 'item_checkpoint_flag', x: 1260, y: byBottom(16), label: 'Pos Warp' },
      ],
      warps: [
        { id: `${uid}-wp1`, spriteId: 'warp_pipe_hijau', x: 640, y: byBottom(20), warpCode: 'A', label: 'Pipa Masuk A' },
        { id: `${uid}-wp2`, spriteId: 'warp_pipe_hijau', x: 1180, y: byBottom(20), warpCode: 'A', label: 'Pipa Keluar A' },
      ],
      switches: [],
      doors: [],
      triggerZones: [],
      customObjects: [],
      rules: { startingHearts: 5, gravityScale: 1, jumpMultiplier: 1.05, speedMultiplier: 1.1, allowDoubleJump: true, allowGlide: true, winCondition: 'collect_all_stars' },
    };
    const cols = Math.ceil(lvl.worldWidth / TILE_GRID_SIZE);
    const tiles: TerrainTile[] = [];
    for (let gx = 0; gx < cols; gx++) {
      if (gx >= 16 && gx <= 22) continue;
      tiles.push({ gx, gy: GROUND_GRID_ROW, tileType: 'tile' });
      tiles.push({ gx, gy: GROUND_GRID_ROW + 1, tileType: 'stone' });
    }
    lvl.terrainTiles = tiles;
    return { id: uid, name, templateId, updatedAt: Date.now(), level: lvl };
  }

  if (templateId === 'mekanik_arena_pegas') {
    const name = customName?.trim() || 'Arena Boss & Pegas Super';
    const lvl: LevelConfig = {
      id: 'kantin',
      customWorldId: uid,
      stageNumber: 3,
      title: name,
      subtitle: 'Template Pertarungan Boss',
      missionName: 'Kalahkan Penjaga Arena',
      worldWidth: 1600,
      groundTileId: 'tile_stone_mario',
      customTerrain: true,
      gameMode: 'mission',
      seasonMode: 'gugur',
      skyColor: '#EDE9FE',
      wallAccentColor: '#DDD6FE',
      floorAccentColor: '#C4B5FD',
      isOutdoor: true,
      backdropStyle: 'candi',
      weatherMode: 'kabut_semar',
      bgmId: 'pertarungan_boss',
      spawnX: 72,
      goalX: 1460,
      introHint: 'Manfaatkan Pegas Super untuk melompat tinggi dan injak kepala Boss atau gunakan Kombo Tari (F)!',
      waterZones: [],
      props: [
        { id: `${uid}-p1`, spriteId: 'env_lentera_taman', x: 160, y: byBottom(22), layer: 'bg', isLantern: true },
        { id: `${uid}-p2`, spriteId: 'env_lentera_taman', x: 1360, y: byBottom(22), layer: 'bg', isLantern: true },
      ],
      blocks: [
        { id: `${uid}-b1`, spriteId: 'platform_pegas_super', x: 310, y: byBottom(12), bouncePower: 760 },
        { id: `${uid}-b2`, spriteId: 'platform_pegas_super', x: 1220, y: byBottom(12), bouncePower: 760 },
        { id: `${uid}-b3`, spriteId: 'platform_satu_arah', x: 520, y: 240, oneWay: true },
        { id: `${uid}-b4`, spriteId: 'platform_satu_arah', x: 960, y: 240, oneWay: true },
      ],
      collectibles: [
        { id: `${uid}-c1`, spriteId: 'kantin_bento', x: 550, y: 190, points: 35, consumableId: 'kantin_bento' },
      ],
      enemies: [],
      hazards: [
        { id: `${uid}-h1`, spriteId: 'hazard_laser_siber', x: 460, y: byBottom(24), channelId: 'C' },
      ],
      movingPlatforms: [],
      puzzles: [],
      gates: [],
      checkpoints: [],
      warps: [],
      switches: [
        { id: `${uid}-sw1`, spriteId: 'logic_pelat_tekan', x: 220, y: byBottom(8), channelId: 'C', mode: 'once', label: 'Matikan Laser' },
      ],
      doors: [],
      triggerZones: [],
      customObjects: [],
      bosses: [
        {
          id: `${uid}-bs1`,
          spriteId: 'boss_raja_obsidian',
          name: 'Raja Obsidian',
          x: 820,
          y: byBottom(26),
          minX: 540,
          maxX: 1120,
          maxHp: 6,
          speed: 105,
          attackStyle: 'hop_slam',
          rewardStars: 160,
          dropCollectible: { ...DEFAULT_BOSS_DROPS.boss_raja_obsidian },
        },
      ],
      rules: { startingHearts: 5, gravityScale: 1, jumpMultiplier: 1, speedMultiplier: 1, allowDoubleJump: true, allowGlide: true, winCondition: 'defeat_all_bosses' },
    };
    lvl.terrainTiles = buildDefaultTerrainTiles(lvl);
    return { id: uid, name, templateId, updatedAt: Date.now(), level: lvl };
  }

  if (templateId === 'open_world_survival') {
    const name = customName?.trim() || 'Open World Survival & Portal';
    const baseLevel: LevelConfig = {
      id: 'lapangan',
      customWorldId: uid,
      stageNumber: 9,
      title: name,
      subtitle: 'Survival Open World',
      missionName: 'Bertahan & Jelajahi Alam',
      worldWidth: 3600,
      groundTileId: 'tile_forest',
      customTerrain: true,
      gameMode: 'survival',
      seasonMode: 'auto',
      skyColor: '#DDF2FD',
      wallAccentColor: '#BAE6FD',
      floorAccentColor: '#86EFAC',
      isOutdoor: true,
      backdropStyle: 'alam',
      weatherMode: 'auto',
      spawnX: 96,
      goalX: 3420,
      introHint: `Mode Survival! Jinakkan hewan, kalahkan Boss untuk trofi koleksi, dan tahan gelombang dari Portal Monster!`,
      waterZones: [],
      props: [
        { id: `${uid}-p1`, spriteId: 'env_pohon_cemara', x: 180, y: byBottom(26), layer: 'bg' },
        { id: `${uid}-p2`, spriteId: 'env_semak_berbunga', x: 320, y: byBottom(12), layer: 'mid' },
        { id: `${uid}-p3`, spriteId: 'env_tanaman_merambat', x: 768, y: 192, layer: 'mid', isClimbableVine: true },
        { id: `${uid}-p4`, spriteId: 'env_pohon_kelapa', x: 1820, y: byBottom(25), layer: 'bg' },
        { id: `${uid}-p5`, spriteId: 'env_pohon_ek', x: 2560, y: byBottom(24), layer: 'bg' },
      ],
      blocks: [
        { id: `${uid}-b1`, spriteId: 'tile_blok_tanya', x: 432, y: 240, rewardConsumable: 'kantin_bento', rewardText: 'Bento siap untuk bertahan hidup!' },
      ],
      collectibles: [
        { id: `${uid}-c1`, spriteId: 'item_bintang_siber', x: 780, y: 180, points: 30 },
        { id: `${uid}-c2`, spriteId: 'kantin_susu', x: 1350, y: 240, points: 25, consumableId: 'kantin_susu' },
      ],
      enemies: [
        { id: `${uid}-e1`, spriteId: 'enemy_goblin_siber', x: 960, y: byBottom(16), minX: 500, maxX: 1650, speed: 82, freeRoam: true },
        { id: `${uid}-e2`, spriteId: 'enemy_kelelawar_kabut', x: 1550, y: 210, minX: 1100, maxX: 2200, speed: 92, freeRoam: true },
      ],
      hazards: [
        { id: `${uid}-h1`, spriteId: 'hazard_lumpur_lambat', x: 600, y: byBottom(12) },
        { id: `${uid}-h2`, spriteId: 'hazard_api', x: 1460, y: byBottom(16) },
        { id: `${uid}-h3`, spriteId: 'hazard_lava', x: 2064, y: GROUND_Y - 10 },
      ],
      movingPlatforms: [
        { id: `${uid}-mp1`, spriteId: 'platform_awan_gerak', x: 2040, y: 270, endX: 2220, endY: 270, speed: 85 },
      ],
      portals: [
        {
          id: `${uid}-pt1`,
          spriteId: 'portal_monster',
          x: 1180,
          y: byBottom(19),
          spawnPool: ['enemy_goblin_siber', 'enemy_slime_api', 'enemy_kelelawar_kabut'],
          intervalSec: 7,
          maxAlive: 4,
          freeRoam: true,
        },
        {
          id: `${uid}-pt2`,
          spriteId: 'portal_monster',
          x: 2820,
          y: byBottom(19),
          spawnPool: ['enemy_slime_api', 'enemy_glitch_slime', 'enemy_kelelawar_kabut'],
          intervalSec: 6,
          maxAlive: 5,
          freeRoam: true,
        },
      ],
      animals: [
        {
          id: `${uid}-an1`,
          spriteId: 'animal_kelinci',
          name: 'Kelinci Pastel',
          x: 360,
          y: byBottom(14),
          minX: 220,
          maxX: 540,
          speed: 62,
          behavior: 'tameable',
          buffType: 'speed',
        },
        {
          id: `${uid}-an2`,
          spriteId: 'animal_panda',
          name: 'Panda Bambu',
          x: 2440,
          y: byBottom(16),
          minX: 2300,
          maxX: 2660,
          speed: 52,
          behavior: 'tameable',
          buffType: 'regen',
        },
        {
          id: `${uid}-an3`,
          spriteId: 'animal_monyet_jahil',
          name: 'Monyet Jahil',
          x: 1740,
          y: byBottom(16),
          minX: 1580,
          maxX: 1920,
          speed: 82,
          behavior: 'nuisance',
        },
      ],
      bosses: [
        {
          id: `${uid}-bs1`,
          spriteId: 'boss_raja_obsidian',
          name: 'Raja Obsidian',
          x: 3120,
          y: byBottom(26),
          minX: 2920,
          maxX: 3340,
          maxHp: 8,
          speed: 105,
          attackStyle: 'hop_slam',
          rewardStars: 180,
          dropCollectible: { ...DEFAULT_BOSS_DROPS.boss_raja_obsidian },
        },
      ],
    };

    const cols = Math.ceil(baseLevel.worldWidth / TILE_GRID_SIZE);
    const tiles: TerrainTile[] = [];
    for (let gx = 0; gx < cols; gx++) {
      // Create pit around gx 42..45 (x = 2016..2208) and waterfall at gx 21..22
      if (gx >= 43 && gx <= 45) continue;
      if (gx === 21 || gx === 22) {
        for (let gy = 5; gy <= 9; gy++) tiles.push({ gx, gy, tileType: 'waterfall' });
        continue;
      }
      const biome: BiomeTileType = gx >= 34 && gx <= 42 ? 'desert' : gx >= 14 && gx <= 28 ? 'forest' : 'grass';
      tiles.push({ gx, gy: GROUND_GRID_ROW, tileType: biome });
      tiles.push({ gx, gy: GROUND_GRID_ROW + 1, tileType: biome === 'grass' ? 'dirt' : biome });
    }
    // Mario elevated wood & stone platforms
    for (let gx = 15; gx <= 18; gx++) tiles.push({ gx, gy: 5, tileType: 'wood' });
    for (let gx = 37; gx <= 40; gx++) tiles.push({ gx, gy: 6, tileType: 'desert' });
    for (let gx = 52; gx <= 55; gx++) tiles.push({ gx, gy: 6, tileType: 'stone' });
    baseLevel.terrainTiles = tiles;

    return {
      id: uid,
      name,
      templateId,
      updatedAt: Date.now(),
      level: baseLevel,
    };
  }

  if (templateId === 'tantangan_candi') {
    const name = customName?.trim() || 'Taman Ranjau & Teka-Teki';
    return {
      id: uid,
      name,
      templateId,
      updatedAt: Date.now(),
      level: {
        id: 'lapangan',
        customWorldId: uid,
        stageNumber: 9,
        title: name,
        subtitle: 'Dunia Kreasiku',
        missionName: 'Petualangan Candi',
        worldWidth: 2800,
        groundTileId: 'tile_tanah_rumput',
        skyColor: '#FFEDD5',
        wallAccentColor: '#FED7AA',
        floorAccentColor: '#86EFAC',
        isOutdoor: true,
        backdropStyle: 'senja',
        weatherMode: 'auto',
        spawnX: 90,
        goalX: 2620,
        introHint: `Selamat datang di ${name}! Pecahkan teka-teki atau temukan Kunci Emas untuk membuka gerbang.`,
        waterZones: [{ x: 640, width: 220, label: 'Sungai Taman' }],
        props: [
          { id: `${uid}-p1`, spriteId: 'lapangan_pohon_sakura', x: 180, y: byBottom(36), layer: 'bg' },
          { id: `${uid}-p2`, spriteId: 'char_ren', x: 240, y: byBottom(24), layer: 'mid', npcId: 'char_ren', interactTitle: 'Ren', interactText: 'Hati-hati melompati ranjau duri di depan ya!' },
          { id: `${uid}-p3`, spriteId: 'env_padma_meditasi', x: 460, y: byBottom(14), layer: 'mid', isMeditationPad: true, interactTitle: 'Batu Padma', interactText: 'Bermeditasi untuk ketenangan!' },
          { id: `${uid}-p4`, spriteId: 'env_lentera_taman', x: 1450, y: byBottom(22), layer: 'mid', isLantern: true },
        ],
        blocks: [
          { id: `${uid}-b1`, spriteId: 'tile_blok_tanya', x: 350, y: 245, rewardText: 'Tips: Naik ke Platform Melayang untuk menyeberang sungai!' },
          { id: `${uid}-b2`, spriteId: 'tile_blok_bata', x: 1020, y: 245 },
          { id: `${uid}-b3`, spriteId: 'tile_blok_tanya', x: 1068, y: 245, rewardConsumable: 'kantin_bento', rewardText: 'Dapat Nampan Bento segar!' },
        ],
        collectibles: [
          { id: `${uid}-c1`, spriteId: 'item_bintang_siber', x: 730, y: 190, points: 25 },
          { id: `${uid}-c2`, spriteId: 'item_bintang_siber', x: 1290, y: 220, points: 25 },
          { id: `${uid}-key`, spriteId: 'item_kunci_emas', x: 1074, y: 185, points: 40, isKey: true },
        ],
        enemies: [
          { id: `${uid}-e1`, spriteId: 'enemy_glitch_slime', x: 1180, y: byBottom(14), minX: 1120, maxX: 1360, speed: 65 },
        ],
        hazards: [
          { id: `${uid}-h1`, spriteId: 'hazard_ranjau_duri', x: 940, y: byBottom(12) },
          { id: `${uid}-h2`, spriteId: 'hazard_ranjau_duri', x: 1580, y: byBottom(12) },
        ],
        movingPlatforms: [
          { id: `${uid}-mp1`, spriteId: 'platform_awan_gerak', x: 650, y: 268, endX: 815, endY: 268, speed: 85 },
        ],
        gates: [
          { id: `${uid}-gate1`, spriteId: 'obstacle_gerbang_teka', x: 2260, y: byBottom(32), label: 'Gerbang Rahasia' },
        ],
        puzzles: [
          {
            id: `${uid}-puz1`,
            spriteId: 'puzzle_prasasti',
            x: 2110,
            y: byBottom(24),
            unlocksGateId: `${uid}-gate1`,
            question: 'Apa aturan paling aman sebelum mengeklik tautan hadiah di internet?',
            choices: ['Langsung klik agar tidak kehabisan', 'Tanya Ayah, Ibu, atau Guru terlebih dahulu', 'Bagikan ke semua teman dulu'],
            correctIndex: 1,
            rewardStars: 50,
          },
        ],
        bosses: [],
      },
    };
  }

  if (templateId === 'kota_siber') {
    const name = customName?.trim() || 'Lab Siber & Saklar';
    return {
      id: uid,
      name,
      templateId,
      updatedAt: Date.now(),
      level: {
        id: 'lab',
        customWorldId: uid,
        stageNumber: 9,
        title: name,
        subtitle: 'Dunia Kreasiku',
        missionName: 'Eksplorasi Lab Kustom',
        worldWidth: 2800,
        groundTileId: 'tile_lantai_keramik',
        skyColor: '#EEF8FF',
        wallAccentColor: '#DBEAFE',
        floorAccentColor: '#C7D2FE',
        isOutdoor: false,
        backdropStyle: 'lab',
        weatherMode: 'auto',
        spawnX: 90,
        goalX: 2620,
        introHint: `Injak Saklar Kristal untuk mematikan ranjau kejut dan membuka gerbang besi!`,
        waterZones: [],
        props: [
          { id: `${uid}-p1`, spriteId: 'npc_kak_sora', x: 200, y: byBottom(26), layer: 'mid', npcId: 'npc_kak_sora', interactTitle: 'Kak Sora', interactText: 'Selamat berkreasi di Lab Siber!' },
          { id: `${uid}-p2`, spriteId: 'lab_meja_komputer', x: 430, y: byBottom(14), layer: 'mid', platformTop: true, platformOffsetY: 3 },
          { id: `${uid}-p3`, spriteId: 'lab_monitor_pc', x: 440, y: byBottom(16, byBottom(14) + 3), layer: 'mid' },
          { id: `${uid}-p4`, spriteId: 'lab_rak_server', x: 860, y: byBottom(28), layer: 'mid', platformTop: true, platformOffsetY: 3 },
        ],
        blocks: [
          { id: `${uid}-b1`, spriteId: 'tile_blok_tanya', x: 640, y: 235, rewardConsumable: 'perisai_jimat', rewardText: 'Dapat Jimat Perisai pelindung ranjau!' },
        ],
        collectibles: [
          { id: `${uid}-c1`, spriteId: 'item_bintang_siber', x: 875, y: 250, points: 25 },
          { id: `${uid}-c2`, spriteId: 'item_bintang_siber', x: 1480, y: 240, points: 25 },
        ],
        enemies: [
          { id: `${uid}-e1`, spriteId: 'enemy_spam_bot', x: 700, y: byBottom(16), minX: 620, maxX: 810, speed: 75 },
          { id: `${uid}-e2`, spriteId: 'enemy_trollum', x: 1620, y: 255, minX: 1520, maxX: 1750, speed: 75 },
        ],
        hazards: [
          { id: `${uid}-h1`, spriteId: 'hazard_ranjau_kejut', x: 1120, y: byBottom(14), disabledBySwitchId: `${uid}-sw1` },
          { id: `${uid}-h2`, spriteId: 'hazard_ranjau_kejut', x: 1290, y: byBottom(14), disabledBySwitchId: `${uid}-sw1` },
        ],
        movingPlatforms: [
          { id: `${uid}-mp1`, spriteId: 'platform_awan_gerak', x: 1140, y: 255, endX: 1320, endY: 255, speed: 80 },
        ],
        gates: [
          { id: `${uid}-gate1`, spriteId: 'obstacle_gerbang_teka', x: 2040, y: byBottom(32), label: 'Gerbang Server' },
        ],
        puzzles: [
          {
            id: `${uid}-sw1`,
            spriteId: 'puzzle_saklar',
            x: 1010,
            y: byBottom(12),
            unlocksGateId: `${uid}-gate1`,
            disablesHazards: true,
          },
        ],
        bosses: [],
      },
    };
  }

  if (templateId === 'arena_boss') {
    const name = customName?.trim() || 'Arena Pertarungan Boss';
    return {
      id: uid,
      name,
      templateId,
      updatedAt: Date.now(),
      level: {
        id: 'kantin',
        customWorldId: uid,
        stageNumber: 9,
        title: name,
        subtitle: 'Arena Boss Kustom',
        missionName: 'Kalahkan Boss Arena',
        worldWidth: 2400,
        groundTileId: 'tile_tanah_rumput',
        skyColor: '#EDE9FE',
        wallAccentColor: '#DDD6FE',
        floorAccentColor: '#C4B5FD',
        isOutdoor: true,
        backdropStyle: 'alam',
        weatherMode: 'kabut_semar',
        spawnX: 90,
        goalX: 2220,
        introHint: `Gunakan Kombo Tari (F) atau lompat menginjak dari atas untuk mengalahkan Boss Arena!`,
        waterZones: [],
        props: [
          { id: `${uid}-p1`, spriteId: 'env_lentera_taman', x: 190, y: byBottom(22), layer: 'mid', isLantern: true },
          { id: `${uid}-p2`, spriteId: 'lapangan_trampolin', x: 560, y: byBottom(12), layer: 'mid', platformTop: true, platformOffsetY: 3 },
          { id: `${uid}-p3`, spriteId: 'env_padma_meditasi', x: 1120, y: byBottom(14), layer: 'mid', isMeditationPad: true },
          { id: `${uid}-p4`, spriteId: 'env_lentera_taman', x: 1960, y: byBottom(22), layer: 'mid', isLantern: true },
        ],
        blocks: [
          { id: `${uid}-b1`, spriteId: 'tile_blok_tanya', x: 380, y: 245, rewardConsumable: 'kantin_bento', rewardText: 'Bento pemulih nyawa siap digunakan!' },
          { id: `${uid}-b2`, spriteId: 'tile_blok_tanya', x: 1200, y: 245, rewardConsumable: 'perisai_jimat', rewardText: 'Jimat Perisai siap melindungi!' },
        ],
        collectibles: [
          { id: `${uid}-c1`, spriteId: 'kantin_bento', x: 580, y: 190, points: 35, consumableId: 'kantin_bento' },
          { id: `${uid}-c2`, spriteId: 'kantin_jus', x: 1210, y: 190, points: 30, consumableId: 'kantin_jus' },
        ],
        enemies: [],
        hazards: [
          { id: `${uid}-h1`, spriteId: 'hazard_ranjau_duri', x: 470, y: byBottom(12) },
        ],
        movingPlatforms: [],
        gates: [],
        puzzles: [],
        bosses: [
          {
            id: `${uid}-boss1`,
            spriteId: 'boss_ratu_spam',
            name: 'Ratu Spam Arena',
            x: 860,
            y: 225,
            minX: 700,
            maxX: 1020,
            maxHp: 5,
            speed: 95,
            attackStyle: 'spam_shot',
            rewardStars: 120,
          },
          {
            id: `${uid}-boss2`,
            spriteId: 'boss_raja_glitch',
            name: 'Raja Glitch Arena',
            x: 1680,
            y: byBottom(24),
            minX: 1450,
            maxX: 1880,
            maxHp: 7,
            speed: 110,
            attackStyle: 'hop_slam',
            rewardStars: 180,
          },
        ],
      },
    };
  }

  // Default: 'kosong' (Blank Meadow Canvas with editable terrainTiles)
  const name = customName?.trim() || 'Lembah Ceria Baru';
  const blankLevel: LevelConfig = {
    id: 'lapangan',
    customWorldId: uid,
    stageNumber: 9,
    title: name,
    subtitle: 'Dunia Kreasiku',
    missionName: 'Petualangan Bebas',
    worldWidth: 2400,
    groundTileId: 'tile_tanah_rumput',
    customTerrain: true,
    gameMode: 'mission',
    seasonMode: 'auto',
    skyColor: '#DDF2FD',
    wallAccentColor: '#BAE6FD',
    floorAccentColor: '#86EFAC',
    isOutdoor: true,
    backdropStyle: 'alam',
    weatherMode: 'auto',
    spawnX: 90,
    goalX: 2220,
    introHint: `Selamat bermain di "${name}" ciptaanmu sendiri!`,
    waterZones: [],
    props: [
      { id: `${uid}-p1`, spriteId: 'lapangan_pohon_sakura', x: 220, y: byBottom(36), layer: 'bg' },
    ],
    blocks: [],
    collectibles: [
      { id: `${uid}-c1`, spriteId: 'item_bintang_siber', x: 420, y: 280, points: 25 },
    ],
    enemies: [],
    hazards: [],
    movingPlatforms: [],
    puzzles: [],
    gates: [],
    portals: [],
    animals: [],
    bosses: [],
  };
  blankLevel.terrainTiles = buildDefaultTerrainTiles(blankLevel);
  return {
    id: uid,
    name,
    templateId: 'kosong',
    updatedAt: Date.now(),
    level: blankLevel,
  };
}

export function loadCustomWorlds(): CustomWorldEntry[] {
  try {
    const raw = localStorage.getItem(CUSTOM_WORLDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CustomWorldEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomWorlds(worlds: CustomWorldEntry[]): void {
  try {
    localStorage.setItem(CUSTOM_WORLDS_STORAGE_KEY, JSON.stringify(worlds));
  } catch {
    // Ignore storage quota errors
  }
}

