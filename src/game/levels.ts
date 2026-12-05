import type { BgmPresetId } from '../audio/chiptune';

export type StageId = 'kelas' | 'lapangan' | 'kantin' | 'lab';

export type BiomeTileType =
  | 'grass'
  | 'dirt'
  | 'tile'
  | 'desert'
  | 'forest'
  | 'wood'
  | 'stone'
  | 'waterfall'
  | 'water'
  | 'fire';

export interface TerrainTile {
  gx: number; // Grid column (x = gx * 48)
  gy: number; // Grid row (y = gy * 48; GROUND_Y = 384 -> gy = 8)
  tileType: BiomeTileType;
}

export type GameMode = 'mission' | 'survival';
export type SeasonMode = 'auto' | 'semi' | 'panas' | 'gugur' | 'hujan';
export type ObjectLayer = 'bg' | 'mid' | 'fg';

export interface PropPlacement {
  id: string;
  spriteId: string;
  x: number;
  y: number; // Top-left Y in world coordinates (GROUND_Y = 384)
  layer: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number; // Integer pixel multiplier (1..6) so every pixel scales crisply without stretching
  platformTop?: boolean;
  platformOffsetY?: number;
  interactTitle?: string;
  interactText?: string;
  interactReward?: number;
  isMissionTrigger?: boolean;
  isReliefTrigger?: boolean;
  isMeditationPad?: boolean;
  isLantern?: boolean;
  isClimbableVine?: boolean;
  npcId?: string;
  questTag?: string;
}

export type PlatformBlockSpriteId =
  | 'tile_blok_bata'
  | 'tile_blok_tanya'
  | 'tile_blok_pecah'
  | 'tile_blok_koin_multi'
  | 'tile_tanah_rumput'
  | 'tile_dirt'
  | 'tile_lantai_kayu'
  | 'tile_lantai_keramik'
  | 'tile_wood'
  | 'tile_stone_mario'
  | 'tile_forest'
  | 'tile_desert'
  | 'platform_rumput'
  | 'platform_lantai'
  | 'platform_tanah'
  | 'platform_air'
  | 'platform_api'
  | 'platform_es_licin'
  | 'platform_pegas'
  | 'platform_pegas_super'
  | 'platform_satu_arah'
  | 'platform_rapuh';

export interface PlatformBlock {
  id: string;
  spriteId: PlatformBlockSpriteId;
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  used?: boolean;
  breakable?: boolean;
  maxHits?: number;
  bouncePower?: number;
  oneWay?: boolean;
  crumble?: boolean;
  rewardText?: string;
  rewardConsumable?: 'kantin_bento' | 'kantin_susu' | 'kantin_jus' | 'perisai_jimat';
}

export interface CollectibleItem {
  id: string;
  spriteId:
    | 'item_bintang_siber'
    | 'kantin_bento'
    | 'kantin_susu'
    | 'kantin_jus'
    | 'item_kunci_emas'
    | 'item_kunci_merah'
    | 'item_kunci_hijau'
    | 'trophy_mahkota_obsidian'
    | 'trophy_permata_gurun'
    | 'trophy_kristal_rimba'
    | 'trophy_mahkota_glitch'
    | 'trophy_bros_ratu';
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  points: number;
  consumableId?: 'kantin_bento' | 'kantin_susu' | 'kantin_jus';
  questTag?: string;
  isKey?: boolean;
  keyColor?: 'gold' | 'ruby' | 'emerald';
  trophyId?: string;
  bonusText?: string;
}

export type EnemySpriteId =
  | 'enemy_glitch_slime'
  | 'enemy_phish_drone'
  | 'enemy_trollum'
  | 'enemy_spam_bot'
  | 'enemy_goblin_siber'
  | 'enemy_slime_api'
  | 'enemy_kelelawar_kabut';

export interface EnemySpawn {
  id: string;
  spriteId: EnemySpriteId;
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  minX: number;
  maxX: number;
  speed: number;
  freeRoam?: boolean;
}

export type HazardSpriteId =
  | 'hazard_ranjau_duri'
  | 'hazard_ranjau_kejut'
  | 'hazard_lumpur_lambat'
  | 'hazard_lava'
  | 'hazard_api'
  | 'hazard_duri_besi'
  | 'hazard_bola_api'
  | 'hazard_batu_gelinding'
  | 'hazard_arus_air'
  | 'hazard_kabut_racun'
  | 'hazard_duri_gantung'
  | 'hazard_laser_siber';

export type HazardMotionPattern =
  | 'static'
  | 'vertical_bounce'
  | 'horizontal_patrol'
  | 'circular_orbit'
  | 'blink_cycle';

export type LogicChannelId = 'A' | 'B' | 'C' | 'D';

export interface HazardPlacement {
  id: string;
  spriteId: HazardSpriteId;
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  disabledBySwitchId?: string;
  channelId?: LogicChannelId;
  motionPattern?: HazardMotionPattern;
  motionRange?: number;
  motionSpeed?: number;
}

export interface CheckpointPlacement {
  id: string;
  spriteId: 'item_checkpoint_flag';
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  label?: string;
}

export type WarpSpriteId =
  | 'warp_pipe_hijau'
  | 'warp_pintu_candi'
  | 'warp_portal_siber';

export interface WarpPlacement {
  id: string;
  spriteId: WarpSpriteId;
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  warpCode: string;
  targetWarpId?: string;
  label?: string;
}

export type WinConditionType =
  | 'reach_flag'
  | 'collect_all_stars'
  | 'defeat_all_bosses'
  | 'survival';

export interface LevelRulesConfig {
  startingHearts?: number;
  gravityScale?: number;
  jumpMultiplier?: number;
  speedMultiplier?: number;
  allowDoubleJump?: boolean;
  allowGlide?: boolean;
  winCondition?: WinConditionType;
}

export type MovingPlatformSpriteId =
  | 'platform_awan_gerak'
  | 'platform_kayu_gerak'
  | 'platform_rumput_gerak';

export interface MovingPlatformPlacement {
  id: string;
  spriteId: MovingPlatformSpriteId;
  x: number;
  y: number;
  endX: number;
  endY: number;
  speed: number;
  channelId?: LogicChannelId;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
}

export interface SwitchPlacement {
  id: string;
  spriteId: 'logic_tuas_saklar' | 'logic_pelat_tekan';
  x: number;
  y: number;
  channelId: LogicChannelId;
  mode: 'toggle' | 'hold' | 'once';
  label?: string;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
}

export interface DoorPlacement {
  id: string;
  spriteId: 'logic_pintu_terkunci';
  x: number;
  y: number;
  openBy: 'switch' | 'key';
  channelId?: LogicChannelId;
  keyColor?: 'gold' | 'ruby' | 'emerald';
  label?: string;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
}

export interface TriggerZonePlacement {
  id: string;
  spriteId: 'logic_zona_dialog';
  x: number;
  y: number;
  width: number;
  height: number;
  actionType: 'dialog' | 'weather_shift' | 'camera_focus';
  title?: string;
  message?: string;
  targetWeather?: 'surya' | 'dewi_sri' | 'bayu' | 'kabut_semar';
  focusX?: number;
  triggerOnce?: boolean;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
}

export interface CustomObjectPlacement {
  id: string;
  customSpriteId: string;
  x: number;
  y: number;
  minX?: number;
  maxX?: number;
  speed?: number;
  points?: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
}

export interface PuzzlePlacement {
  id: string;
  spriteId: 'puzzle_prasasti' | 'puzzle_saklar';
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  unlocksGateId?: string;
  disablesHazards?: boolean;
  question?: string;
  choices?: string[];
  correctIndex?: number;
  rewardStars?: number;
}

export interface GatePlacement {
  id: string;
  spriteId: 'obstacle_gerbang_teka';
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  label?: string;
}

export interface MonsterPortalPlacement {
  id: string;
  spriteId: 'portal_monster';
  x: number;
  y: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  spawnPool: EnemySpriteId[];
  intervalSec: number;
  maxAlive: number;
  freeRoam?: boolean;
}

export type TameableAnimalSpecies =
  | 'animal_kelinci'
  | 'animal_rubah'
  | 'animal_panda'
  | 'animal_pipit';

export type NuisanceAnimalSpecies =
  | 'animal_monyet_jahil'
  | 'animal_lebah_siber'
  | 'animal_kepiting_pasir';

export interface AnimalPlacement {
  id: string;
  spriteId: TameableAnimalSpecies | NuisanceAnimalSpecies;
  name: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  behavior: 'tameable' | 'nuisance';
  buffType?: 'speed' | 'regen' | 'magnet' | 'dance';
}

export type BossSpriteId =
  | 'boss_raja_glitch'
  | 'boss_ratu_spam'
  | 'boss_raja_obsidian'
  | 'boss_naga_pasir'
  | 'boss_ratu_rimba';

export interface BossCollectibleDrop {
  spriteId:
    | 'trophy_mahkota_obsidian'
    | 'trophy_permata_gurun'
    | 'trophy_kristal_rimba'
    | 'trophy_mahkota_glitch'
    | 'trophy_bros_ratu';
  trophyId: string;
  name: string;
  bonusDesc: string;
  points: number;
}

export interface BossSpawn {
  id: string;
  spriteId: BossSpriteId;
  name: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  maxHp: number;
  speed: number;
  attackStyle: 'hop_slam' | 'spam_shot';
  layer?: ObjectLayer;
  zIndex?: number;
  groupId?: string;
  pixelScale?: number;
  rewardStars: number;
  dropCollectible?: BossCollectibleDrop;
}

export const DEFAULT_BOSS_DROPS: Record<BossSpriteId, BossCollectibleDrop> = {
  boss_raja_glitch: {
    spriteId: 'trophy_mahkota_glitch',
    trophyId: 'mahkota_glitch',
    name: 'Mahkota Glitch Emas',
    bonusDesc: '+15% Skor & Kilau Bintang Penakluk Siber',
    points: 120,
  },
  boss_ratu_spam: {
    spriteId: 'trophy_bros_ratu',
    trophyId: 'bros_ratu',
    name: 'Bros Bintang Ratu',
    bonusDesc: '+15% Kecepatan Kombo Tari Nusantara',
    points: 120,
  },
  boss_raja_obsidian: {
    spriteId: 'trophy_mahkota_obsidian',
    trophyId: 'mahkota_obsidian',
    name: 'Mahkota Obsidian',
    bonusDesc: '+25% Kekuatan Serangan & +150 Bintang',
    points: 150,
  },
  boss_naga_pasir: {
    spriteId: 'trophy_permata_gurun',
    trophyId: 'permata_gurun',
    name: 'Permata Pasir Emas',
    bonusDesc: '+15% Kecepatan Lari & +150 Bintang',
    points: 150,
  },
  boss_ratu_rimba: {
    spriteId: 'trophy_kristal_rimba',
    trophyId: 'kristal_rimba',
    name: 'Kristal Rimba Abadi',
    bonusDesc: '+25% EXP Meditasi & +150 Bintang',
    points: 150,
  },
};

export interface LevelConfig {
  id: StageId;
  customWorldId?: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  missionName: string;
  worldWidth: number;
  unlimitedWorld?: boolean;
  unlimitedSpace?: boolean;
  cameraFollow?: boolean;
  groundTileId:
    | 'tile_lantai_kayu'
    | 'tile_tanah_rumput'
    | 'tile_lantai_keramik'
    | 'tile_dirt'
    | 'tile_desert'
    | 'tile_forest'
    | 'tile_wood'
    | 'tile_stone_mario';
  customTerrain?: boolean;
  terrainTiles?: TerrainTile[];
  gameMode?: GameMode;
  seasonMode?: SeasonMode;
  skyColor: string;
  wallAccentColor: string;
  floorAccentColor: string;
  isOutdoor: boolean;
  backdropStyle?: 'alam' | 'kelas' | 'kantin' | 'lab' | 'candi' | 'senja';
  weatherMode?: 'auto' | 'surya' | 'dewi_sri' | 'bayu' | 'kabut_semar';
  spawnX: number;
  spawnY?: number;
  goalX: number;
  introHint: string;
  waterZones?: Array<{ x: number; width: number; label: string }>;
  props: PropPlacement[];
  blocks: PlatformBlock[];
  collectibles: CollectibleItem[];
  enemies: EnemySpawn[];
  hazards?: HazardPlacement[];
  movingPlatforms?: MovingPlatformPlacement[];
  puzzles?: PuzzlePlacement[];
  gates?: GatePlacement[];
  portals?: MonsterPortalPlacement[];
  animals?: AnimalPlacement[];
  bosses?: BossSpawn[];
  checkpoints?: CheckpointPlacement[];
  warps?: WarpPlacement[];
  switches?: SwitchPlacement[];
  doors?: DoorPlacement[];
  triggerZones?: TriggerZonePlacement[];
  customObjects?: CustomObjectPlacement[];
  bgmId?: BgmPresetId;
  rules?: LevelRulesConfig;
}

export const PIXEL_SCALE = 3;
export const TILE_GRID_SIZE = 48;
export const GROUND_GRID_ROW = 8; // 8 * 48 = 384 (GROUND_Y)
export const VIEWPORT_W = 800;
export const VIEWPORT_H = 450;
export const GROUND_Y = 384;

export function getTerrainTileSpriteId(tileType: BiomeTileType): string {
  switch (tileType) {
    case 'dirt':
      return 'tile_dirt';
    case 'desert':
      return 'tile_desert';
    case 'forest':
      return 'tile_forest';
    case 'wood':
      return 'tile_wood';
    case 'tile':
      return 'tile_lantai_keramik';
    case 'stone':
      return 'tile_stone_mario';
    case 'waterfall':
      return 'tile_waterfall';
    case 'water':
      return 'tile_water';
    case 'fire':
      return 'tile_fire';
    case 'grass':
    default:
      return 'tile_tanah_rumput';
  }
}

export function getEffectiveScale(entity?: { pixelScale?: number }): number {
  const s = entity?.pixelScale;
  if (typeof s !== 'number' || !Number.isFinite(s)) return PIXEL_SCALE;
  return Math.max(1, Math.min(6, Math.round(s)));
}

function yAtBottom(spriteHeightPx: number, bottomY = GROUND_Y): number {
  return bottomY - spriteHeightPx * PIXEL_SCALE;
}

export const LEVELS: Record<StageId, LevelConfig> = {
  kelas: {
    id: 'kelas',
    stageNumber: 1,
    title: 'Ruang Kelas 1-A',
    subtitle: 'Misi Privasi Data',
    missionName: 'Kotak Rahasia Privasi',
    worldWidth: 4600,
    groundTileId: 'tile_lantai_kayu',
    skyColor: '#FFF8ED',
    wallAccentColor: '#FDE8D7',
    floorAccentColor: '#E8C39E',
    isOutdoor: false,
    spawnX: 120,
    goalX: 4440,
    introHint: 'Ngobrol dengan Ibu Guru Hana & Yuna, lalu cari Kotak Rahasia Privasi di Meja Guru timur!',
    props: [
      {
        id: 'kelas-ibu',
        spriteId: 'char_ibu',
        x: 34,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'char_ibu',
        interactTitle: 'Ibu Kira',
        interactText: 'Selamat belajar ya Kira! Tekan E untuk ngobrol dengan Ibu.',
      },
      {
        id: 'kelas-jendela-1',
        spriteId: 'kelas_jendela',
        x: 170,
        y: 135,
        layer: 'bg',
        interactTitle: 'Jendela Pagi',
        interactText: 'Cahaya matahari pagi menyinari Ruang Kelas 1-A dengan hangat!',
      },
      {
        id: 'kelas-guru-hana',
        spriteId: 'npc_guru_hana',
        x: 225,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'npc_guru_hana',
        interactTitle: 'Ibu Guru Hana',
        interactText: 'Ajak bicara Ibu Guru Hana untuk menerima Side Mission!',
      },
      {
        id: 'kelas-lentera-1',
        spriteId: 'env_lentera_taman',
        x: 270,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
        interactTitle: 'Lentera Belajar',
        interactText: 'Cahaya hangatnya menjaga suasana kelas tetap nyaman saat kabut turun.',
      },
      {
        id: 'kelas-meja-1',
        spriteId: 'kelas_meja',
        x: 325,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Meja Belajar Kira',
        interactText: 'Buku tulis Kira tersusun rapi di atas meja kayu.',
      },
      {
        id: 'kelas-kursi-1',
        spriteId: 'kelas_kursi',
        x: 397,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 18,
      },
      {
        id: 'kelas-jam',
        spriteId: 'kelas_jam_dinding',
        x: 495,
        y: 112,
        layer: 'bg',
        interactTitle: 'Jam Dinding Kelas',
        interactText: 'Jangan lupa beristirahat setelah 30 menit bermain gadget ya!',
        interactReward: 10,
      },
      {
        id: 'kelas-papan',
        spriteId: 'kelas_papan_tulis',
        x: 590,
        y: 150,
        layer: 'bg',
        questTag: 'kelas-side',
        interactTitle: 'Catatan Papan Tulis',
        interactText: 'Pelajaran Hari Ini: Nama sekolah & alamat rumah tidak boleh dibagikan ke orang asing!',
        interactReward: 15,
      },
      {
        id: 'kelas-meja-2',
        spriteId: 'kelas_meja',
        x: 615,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kelas-tanaman-1',
        spriteId: 'kelas_tanaman',
        x: 630,
        y: yAtBottom(16, yAtBottom(14) + 3),
        layer: 'mid',
        interactTitle: 'Bunga Sakura Kelas',
        interactText: 'Bunganya harum sekali! Kira suka menyiramnya setiap pagi.',
      },
      {
        id: 'kelas-padma',
        spriteId: 'env_padma_meditasi',
        x: 725,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Batu Padma Meditasi',
        interactText: 'Tekan tombol Meditasi (C) di sini untuk menyerap 2x EXP Meditasi!',
      },
      {
        id: 'kelas-rak-buku',
        spriteId: 'kelas_rak_buku',
        x: 840,
        y: yAtBottom(26),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        questTag: 'kelas-side',
        interactTitle: 'Rak Buku Cerita',
        interactText: 'Ada buku "Petualangan Internet Aman" tersusun rapi di rak!',
        interactReward: 15,
      },
      {
        id: 'kelas-jendela-2',
        spriteId: 'kelas_jendela',
        x: 1030,
        y: 120,
        layer: 'bg',
      },
      {
        id: 'kelas-relief',
        spriteId: 'env_relief_candi',
        x: 1020,
        y: yAtBottom(26),
        layer: 'mid',
        isReliefTrigger: true,
        interactTitle: 'Prasasti Relief Kelas',
        interactText: 'Pecahkan teka-teki simbol kuno untuk memperoleh Batu Surya!',
      },
      {
        id: 'kelas-meja-3',
        spriteId: 'kelas_meja',
        x: 1140,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kelas-kursi-2',
        spriteId: 'kelas_kursi',
        x: 1214,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 18,
      },
      {
        id: 'kelas-loker',
        spriteId: 'kelas_loker',
        x: 1380,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        questTag: 'kelas-side',
        interactTitle: 'Loker Pribadi Siswa',
        interactText: 'Setiap loker dikunci rapi agar barang pribadi tetap aman.',
        interactReward: 15,
      },
      {
        id: 'kelas-ren',
        spriteId: 'char_ren',
        x: 1580,
        y: yAtBottom(24),
        layer: 'mid',
        npcId: 'char_ren',
        interactTitle: 'Ren Teman Sekelas',
        interactText: 'Ayo ngobrol dengan Ren!',
      },
      {
        id: 'kelas-lentera-2',
        spriteId: 'env_lentera_taman',
        x: 1665,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'kelas-meja-guru',
        spriteId: 'kelas_meja',
        x: 1740,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Meja Pojok Kelas',
        interactText: 'Di sini ada buku gambar Kira & Ren!',
      },
      {
        id: 'kelas-tanaman-2',
        spriteId: 'kelas_tanaman',
        x: 1920,
        y: yAtBottom(16),
        layer: 'mid',
        interactTitle: 'Sudut Sakura Tenang',
        interactText: 'Tempat favorit untuk bermeditasi menurut Kitab Legenda Lokal.',
      },
      // === SAYAP TIMUR KELAS 1-A (2x EXTENSION: 2100..4350) ===
      {
        id: 'kelas-jendela-3',
        spriteId: 'kelas_jendela',
        x: 2180,
        y: 125,
        layer: 'bg',
      },
      {
        id: 'kelas-rak-buku-2',
        spriteId: 'kelas_rak_buku',
        x: 2240,
        y: yAtBottom(26),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Rak Ensiklopedia Anak',
        interactText: 'Banyak cerita tentang pahlawan internet ramah anak!',
      },
      {
        id: 'kelas-papan-prestasi-1',
        spriteId: 'kelas_papan_prestasi',
        x: 2450,
        y: 142,
        layer: 'bg',
        questTag: 'kelas-ekstra',
        interactTitle: 'Papan Prestasi Bintang',
        interactText: 'Nama Kira dan Yuna terpampang di daftar Murid Teladan Keamanan Siber!',
        interactReward: 20,
      },
      {
        id: 'kelas-yuna',
        spriteId: 'npc_yuna',
        x: 2645,
        y: yAtBottom(24),
        layer: 'mid',
        npcId: 'npc_yuna',
        interactTitle: 'Yuna Ketua Kelas',
        interactText: 'Ajak ngobrol Yuna untuk menerima Side Mission Pojok Baca!',
      },
      {
        id: 'kelas-meja-4',
        spriteId: 'kelas_meja',
        x: 2770,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kelas-globe-1',
        spriteId: 'kelas_globe',
        x: 2794,
        y: yAtBottom(18, yAtBottom(14) + 3),
        layer: 'mid',
        questTag: 'kelas-ekstra',
        interactTitle: 'Globe Dunia Pastel',
        interactText: 'Internet menghubungkan seluruh dunia, jadi tetap jaga rahasia alamat rumahmu!',
        interactReward: 20,
      },
      {
        id: 'kelas-pipo',
        spriteId: 'char_pipo',
        x: 2945,
        y: yAtBottom(14),
        layer: 'mid',
        npcId: 'char_pipo',
        interactTitle: 'Pipo si Shiba',
        interactText: 'Guk guk! Ajak ngobrol sahabat Mochi yang lucu!',
      },
      {
        id: 'kelas-padma-2',
        spriteId: 'env_padma_meditasi',
        x: 3080,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Padma Pojok Baca',
        interactText: 'Duduk tenang sejenak untuk menyerap 2x EXP Meditasi!',
      },
      {
        id: 'kelas-loker-2',
        spriteId: 'kelas_loker',
        x: 3250,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Loker Ekstrakurikuler',
        interactText: 'Terkunci aman dengan sandi rahasia kelas.',
      },
      {
        id: 'kelas-jendela-4',
        spriteId: 'kelas_jendela',
        x: 3440,
        y: 120,
        layer: 'bg',
      },
      {
        id: 'kelas-lentera-3',
        spriteId: 'env_lentera_taman',
        x: 3475,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'kelas-pak-tama',
        spriteId: 'npc_pustakawan_tama',
        x: 3610,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'npc_pustakawan_tama',
        interactTitle: 'Pak Tama Pustakawan',
        interactText: 'Ajak ngobrol Pak Tama tentang buku fakta dan berita hoaks!',
      },
      {
        id: 'kelas-meja-guru-utama',
        spriteId: 'kelas_meja',
        x: 3896,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kelas-kotak-rahasia',
        spriteId: 'kelas_kotak_rahasia',
        x: 3910,
        y: yAtBottom(14, yAtBottom(14) + 3),
        layer: 'mid',
        isMissionTrigger: true,
        interactTitle: 'Kotak Rahasia Privasi',
        interactText: 'Buka Kotak Rahasia untuk memilah data RAHASIA vs BAGIKAN!',
      },
      {
        id: 'kelas-tanaman-3',
        spriteId: 'kelas_tanaman',
        x: 4160,
        y: yAtBottom(16),
        layer: 'mid',
      },
      {
        id: 'kelas-lentera-4',
        spriteId: 'env_lentera_taman',
        x: 4260,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
    ],
    blocks: [
      { id: 'kb-1', spriteId: 'tile_blok_tanya', x: 430, y: 240, rewardText: 'Tips: Jangan bagikan alamat rumahmu di game online!' },
      { id: 'kb-2', spriteId: 'tile_blok_bata', x: 478, y: 240 },
      { id: 'kb-3', spriteId: 'tile_blok_bata', x: 960, y: 245 },
      { id: 'kb-4', spriteId: 'tile_blok_tanya', x: 1008, y: 245, rewardText: 'Pintar! Nomor telepon orang tua adalah data rahasia!', rewardConsumable: 'kantin_susu' },
      { id: 'kb-5', spriteId: 'tile_blok_bata', x: 1056, y: 245 },
      { id: 'kb-6', spriteId: 'tile_blok_tanya', x: 1490, y: 240, rewardText: 'Boleh cerita soal warna favorit atau hobi main bola!' },
      { id: 'kb-7', spriteId: 'tile_blok_bata', x: 2330, y: 240 },
      { id: 'kb-8', spriteId: 'tile_blok_tanya', x: 2378, y: 240, rewardText: 'Selalu cek papan prestasi & jaga rahasia akun kelasmu!', rewardConsumable: 'kantin_bento' },
      { id: 'kb-9', spriteId: 'tile_blok_bata', x: 3010, y: 235 },
      { id: 'kb-10', spriteId: 'tile_blok_tanya', x: 3058, y: 235, rewardText: 'Meditasi membantu Kira tetap tenang saat menghadapi pop-up aneh!' },
      { id: 'kb-11', spriteId: 'tile_blok_bata', x: 3106, y: 235 },
      { id: 'kb-12', spriteId: 'tile_blok_tanya', x: 3740, y: 235, rewardText: 'Hampir sampai di Meja Guru! Siapkan kartu privasimu!' },
    ],
    collectibles: [
      { id: 'kc-1', spriteId: 'item_bintang_siber', x: 315, y: 295, points: 25 },
      { id: 'kc-2', spriteId: 'item_bintang_siber', x: 486, y: 192, points: 25 },
      { id: 'kc-3', spriteId: 'item_bintang_siber', x: 855, y: 245, points: 25 },
      { id: 'kc-4', spriteId: 'item_bintang_siber', x: 968, y: 195, points: 25 },
      { id: 'kc-5', spriteId: 'item_bintang_siber', x: 1064, y: 195, points: 25 },
      { id: 'kc-6', spriteId: 'item_bintang_siber', x: 1398, y: 245, points: 25 },
      { id: 'kc-7', spriteId: 'item_bintang_siber', x: 1920, y: 315, points: 25 },
      { id: 'kc-8', spriteId: 'item_bintang_siber', x: 2255, y: 245, points: 25 },
      { id: 'kc-9', spriteId: 'item_bintang_siber', x: 2386, y: 190, points: 25 },
      { id: 'kc-10', spriteId: 'item_bintang_siber', x: 2805, y: 250, points: 25 },
      { id: 'kc-11', spriteId: 'kantin_susu', x: 3066, y: 185, points: 30, consumableId: 'kantin_susu' },
      { id: 'kc-12', spriteId: 'item_bintang_siber', x: 3265, y: 245, points: 25 },
      { id: 'kc-13', spriteId: 'item_bintang_siber', x: 3748, y: 185, points: 25 },
      { id: 'kc-14', spriteId: 'item_bintang_siber', x: 4165, y: 295, points: 25 },
    ],
    enemies: [
      { id: 'ke-1', spriteId: 'enemy_glitch_slime', x: 750, y: yAtBottom(14), minX: 695, maxX: 815, speed: 55 },
      { id: 'ke-2', spriteId: 'enemy_glitch_slime', x: 1300, y: yAtBottom(14), minX: 1250, maxX: 1360, speed: 60 },
      { id: 'ke-3', spriteId: 'enemy_spam_bot', x: 2550, y: yAtBottom(16), minX: 2470, maxX: 2610, speed: 65 },
      { id: 'ke-4', spriteId: 'enemy_glitch_slime', x: 3390, y: yAtBottom(14), minX: 3330, maxX: 3455, speed: 62 },
      { id: 'ke-5', spriteId: 'enemy_spam_bot', x: 4050, y: yAtBottom(16), minX: 3990, maxX: 4135, speed: 70 },
    ],
    hazards: [
      { id: 'kh-1', spriteId: 'hazard_ranjau_duri', x: 2045, y: yAtBottom(12) },
    ],
    movingPlatforms: [
      { id: 'kmp-1', spriteId: 'platform_awan_gerak', x: 3120, y: 250, endX: 3300, endY: 250, speed: 75 },
    ],
  },

  lapangan: {
    id: 'lapangan',
    stageNumber: 2,
    title: 'Lapangan Sekolah',
    subtitle: 'Misi Perisai Kata Sandi',
    missionName: 'Stasiun Perisai Sandi',
    worldWidth: 4900,
    groundTileId: 'tile_tanah_rumput',
    skyColor: '#DDF2FD',
    wallAccentColor: '#BAE6FD',
    floorAccentColor: '#86EFAC',
    isOutdoor: true,
    spawnX: 145,
    goalX: 4720,
    introHint: 'Sapa Pak Budi & Perawat Sari, lompat di Trampolin Awan, & rakit Kata Sandi Kuat!',
    waterZones: [
      { x: 855, width: 225, label: 'Sungai Dewi Sri' },
      { x: 2290, width: 230, label: 'Kolam Taman Timur' },
    ],
    props: [
      {
        id: 'lap-gerbang',
        spriteId: 'lapangan_gerbang',
        x: 20,
        y: yAtBottom(30),
        layer: 'bg',
        interactTitle: 'Gerbang Sekolah Sakura',
        interactText: 'Pagi yang cerah di Gerbang SD Sakura!',
      },
      {
        id: 'lap-ayah',
        spriteId: 'char_ayah',
        x: 78,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'char_ayah',
        interactTitle: 'Ayah Kira',
        interactText: 'Ajak ngobrol Ayah sebelum melangkah ke lapangan!',
      },
      {
        id: 'lap-pak-budi',
        spriteId: 'npc_pak_budi',
        x: 215,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'npc_pak_budi',
        interactTitle: 'Pak Budi Penjaga',
        interactText: 'Ajak bicara Pak Budi untuk Side Mission Lapangan!',
      },
      {
        id: 'lap-sakura-1',
        spriteId: 'lapangan_pohon_sakura',
        x: 280,
        y: yAtBottom(36),
        layer: 'bg',
      },
      {
        id: 'lap-lentera-1',
        spriteId: 'env_lentera_taman',
        x: 340,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'lap-bangku-1',
        spriteId: 'lapangan_bangku',
        x: 400,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Bangku Taman',
        interactText: 'Tempat duduk teduh di bawah pohon sakura.',
      },
      {
        id: 'lap-perosotan',
        spriteId: 'lapangan_perosotan',
        x: 590,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 8,
        interactTitle: 'Perosotan Pelangi',
        interactText: 'Wiii! Naik perosotan membantu Kira menjangkau bintang lebih tinggi!',
      },
      {
        id: 'lap-keran',
        spriteId: 'lapangan_keran_air',
        x: 790,
        y: yAtBottom(16),
        layer: 'mid',
        interactTitle: 'Keran Air Bersih',
        interactText: 'Sluurp! Air segar membuat Kira kembali bersemangat!',
        interactReward: 20,
      },
      {
        id: 'lap-padma',
        spriteId: 'env_padma_meditasi',
        x: 1095,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Padma Tepi Sungai',
        interactText: 'Bermeditasi di tepi Sungai Dewi Sri sangat menenangkan pikiran!',
      },
      {
        id: 'lap-ayunan',
        spriteId: 'lapangan_ayunan',
        x: 1185,
        y: yAtBottom(26),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Ayunan Taman',
        interactText: 'Ayunan merah-kuning favorit Kira saat jam istirahat!',
      },
      {
        id: 'lap-bendera',
        spriteId: 'lapangan_tiang_bendera',
        x: 1300,
        y: yAtBottom(36),
        layer: 'bg',
        interactTitle: 'Tiang Bendera Upacara',
        interactText: 'Setiap Senin pagi Kira dan Ren berbaris rapi di depan tiang bendera.',
      },
      {
        id: 'lap-sakura-2',
        spriteId: 'lapangan_pohon_sakura',
        x: 1360,
        y: yAtBottom(36),
        layer: 'bg',
      },
      {
        id: 'lap-relief',
        spriteId: 'env_relief_candi',
        x: 1455,
        y: yAtBottom(26),
        layer: 'mid',
        isReliefTrigger: true,
        interactTitle: 'Relief Sungai Dewi Sri',
        interactText: 'Pecahkan ukiran relief suci untuk mendapatkan Kristal Tirta!',
      },
      {
        id: 'lap-basket',
        spriteId: 'lapangan_ring_basket',
        x: 1565,
        y: yAtBottom(32),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 8,
        interactTitle: 'Ring Basket Sekolah',
        interactText: 'Bisa dijadikan pijakan tinggi untuk meraih bintang di langit!',
      },
      {
        id: 'lap-ren',
        spriteId: 'char_ren',
        x: 1715,
        y: yAtBottom(24),
        layer: 'mid',
        npcId: 'char_ren',
        interactTitle: 'Ren di Lapangan',
        interactText: 'Ayo ngobrol dengan Ren!',
      },
      {
        id: 'lap-lentera-2',
        spriteId: 'env_lentera_taman',
        x: 1805,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'lap-bangku-tengah',
        spriteId: 'lapangan_bangku',
        x: 1885,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lap-bangku-2',
        spriteId: 'lapangan_bangku',
        x: 2070,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      // === SAYAP TIMUR LAPANGAN SEKOLAH (2x EXTENSION: 2200..4650) ===
      {
        id: 'lap-sakura-3',
        spriteId: 'lapangan_pohon_sakura',
        x: 2150,
        y: yAtBottom(36),
        layer: 'bg',
      },
      {
        id: 'lap-air-mancur',
        spriteId: 'env_air_mancur',
        x: 2555,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 12,
        interactTitle: 'Air Mancur Taman Timur',
        interactText: 'Percikan air mancur terasa sejuk saat cuaca cerah maupun hujan!',
        interactReward: 15,
      },
      {
        id: 'lap-perawat-sari',
        spriteId: 'npc_perawat_sari',
        x: 2720,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'npc_perawat_sari',
        interactTitle: 'Perawat Sari UKS',
        interactText: 'Ajak ngobrol Perawat Sari untuk Misi Tertibkan Bot Spam!',
      },
      {
        id: 'lap-trampolin-1',
        spriteId: 'lapangan_trampolin',
        x: 2855,
        y: yAtBottom(12),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Trampolin Awan Pastel',
        interactText: 'Injak di atas trampolin untuk melompat super tinggi meraih bintang!',
      },
      {
        id: 'lap-gawang-1',
        spriteId: 'lapangan_gawang',
        x: 3020,
        y: yAtBottom(22),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Gawang Mini Olahraga',
        interactText: 'Bermain bola bersama teman di dunia nyata itu seru dan menyehatkan!',
      },
      {
        id: 'lap-pipo',
        spriteId: 'char_pipo',
        x: 3205,
        y: yAtBottom(14),
        layer: 'mid',
        npcId: 'char_pipo',
        interactTitle: 'Pipo si Shiba',
        interactText: 'Guk guk! Ajak main Pipo!',
      },
      {
        id: 'lap-sakura-4',
        spriteId: 'lapangan_pohon_sakura',
        x: 3330,
        y: yAtBottom(36),
        layer: 'bg',
      },
      {
        id: 'lap-perosotan-2',
        spriteId: 'lapangan_perosotan',
        x: 3440,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 8,
      },
      {
        id: 'lap-padma-2',
        spriteId: 'env_padma_meditasi',
        x: 3655,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Padma Taman Timur',
        interactText: 'Meditasi di sini memberi 2x EXP ketenangan batin!',
      },
      {
        id: 'lap-keran-2',
        spriteId: 'lapangan_keran_air',
        x: 3775,
        y: yAtBottom(16),
        layer: 'mid',
        interactTitle: 'Keran Air Taman Timur',
        interactText: 'Air bersih segar menjaga tubuh tetap bugar!',
        interactReward: 15,
      },
      {
        id: 'lap-trampolin-2',
        spriteId: 'lapangan_trampolin',
        x: 3875,
        y: yAtBottom(12),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lap-basket-2',
        spriteId: 'lapangan_ring_basket',
        x: 3985,
        y: yAtBottom(32),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 8,
      },
      {
        id: 'lap-perisai',
        spriteId: 'lapangan_perisai_terminal',
        x: 4160,
        y: yAtBottom(22),
        layer: 'mid',
        isMissionTrigger: true,
        interactTitle: 'Stasiun Perisai Sandi',
        interactText: 'Aktifkan Perisai Kata Sandi dengan kombinasi ABC + 123 + #!$!',
      },
      {
        id: 'lap-lentera-3',
        spriteId: 'env_lentera_taman',
        x: 4320,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'lap-bangku-3',
        spriteId: 'lapangan_bangku',
        x: 4410,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
    ],
    blocks: [
      { id: 'lb-1', spriteId: 'tile_blok_bata', x: 470, y: 260 },
      { id: 'lb-2', spriteId: 'tile_blok_tanya', x: 518, y: 260, rewardText: 'Jangan pakai tanggal lahir sebagai kata sandi ya!', rewardConsumable: 'perisai_jimat' },
      { id: 'lb-river-1', spriteId: 'tile_blok_bata', x: 910, y: 300 },
      { id: 'lb-river-2', spriteId: 'tile_blok_tanya', x: 958, y: 300, rewardText: 'Sungai Dewi Sri berkilau indah saat hujan turun!' },
      { id: 'lb-3', spriteId: 'tile_blok_bata', x: 1260, y: 235 },
      { id: 'lb-4', spriteId: 'tile_blok_tanya', x: 1308, y: 235, rewardText: 'Campuran huruf, angka, & simbol bikin sandi susah ditebak!' },
      { id: 'lb-5', spriteId: 'tile_blok_bata', x: 1356, y: 235 },
      { id: 'lb-6', spriteId: 'tile_blok_tanya', x: 1640, y: 225, rewardText: 'Rahasiakan kata sandimu kecuali kepada Ibu & Ayah!' },
      { id: 'lb-7', spriteId: 'tile_blok_bata', x: 2340, y: 298 },
      { id: 'lb-8', spriteId: 'tile_blok_tanya', x: 2388, y: 298, rewardText: 'Gunakan batu pijakan untuk melintasi Kolam Air Mancur!', rewardConsumable: 'kantin_jus' },
      { id: 'lb-9', spriteId: 'tile_blok_bata', x: 2865, y: 200 },
      { id: 'lb-10', spriteId: 'tile_blok_tanya', x: 2913, y: 200, rewardText: 'Wiii! Trampolin Awan membantu meraih bintang di angkasa!' },
      { id: 'lb-11', spriteId: 'tile_blok_tanya', x: 3895, y: 205, rewardText: 'Jangan pernah menulis kata sandi di kolom komentar publik!' },
    ],
    collectibles: [
      { id: 'lc-1', spriteId: 'item_bintang_siber', x: 478, y: 210, points: 25 },
      { id: 'lc-2', spriteId: 'item_bintang_siber', x: 615, y: 255, points: 25 },
      { id: 'lc-3', spriteId: 'item_bintang_siber', x: 1145, y: 250, points: 25 },
      { id: 'lc-4', spriteId: 'item_bintang_siber', x: 1316, y: 185, points: 25 },
      { id: 'lc-5', spriteId: 'item_bintang_siber', x: 1532, y: 230, points: 25 },
      { id: 'lc-6', spriteId: 'item_bintang_siber', x: 2080, y: 295, points: 25 },
      { id: 'lc-7', spriteId: 'item_bintang_siber', x: 2396, y: 245, points: 25 },
      { id: 'lc-8', spriteId: 'item_bintang_siber', x: 2875, y: 145, points: 25 },
      { id: 'lc-9', spriteId: 'item_bintang_siber', x: 2920, y: 145, points: 25 },
      { id: 'lc-10', spriteId: 'kantin_jus', x: 3065, y: 265, points: 30, consumableId: 'kantin_jus' },
      { id: 'lc-11', spriteId: 'item_bintang_siber', x: 3470, y: 250, points: 25 },
      { id: 'lc-12', spriteId: 'item_bintang_siber', x: 3905, y: 150, points: 25 },
      { id: 'lc-13', spriteId: 'item_bintang_siber', x: 4430, y: 295, points: 25 },
      { id: 'lc-key', spriteId: 'item_kunci_emas', x: 4000, y: 175, points: 40, isKey: true },
    ],
    enemies: [
      { id: 'le-1', spriteId: 'enemy_glitch_slime', x: 740, y: yAtBottom(14), minX: 690, maxX: 790, speed: 65 },
      { id: 'le-2', spriteId: 'enemy_glitch_slime', x: 1450, y: yAtBottom(14), minX: 1390, maxX: 1500, speed: 65 },
      { id: 'le-3', spriteId: 'enemy_phish_drone', x: 1790, y: 265, minX: 1740, maxX: 1860, speed: 75 },
      { id: 'le-4', spriteId: 'enemy_spam_bot', x: 2645, y: yAtBottom(16), minX: 2600, maxX: 2705, speed: 70 },
      { id: 'le-5', spriteId: 'enemy_spam_bot', x: 3290, y: yAtBottom(16), minX: 3240, maxX: 3410, speed: 74 },
      { id: 'le-6', spriteId: 'enemy_phish_drone', x: 3740, y: 245, minX: 3680, maxX: 3840, speed: 80 },
      { id: 'le-7', spriteId: 'enemy_spam_bot', x: 4305, y: yAtBottom(16), minX: 4250, maxX: 4390, speed: 76 },
    ],
    hazards: [
      { id: 'lh-1', spriteId: 'hazard_ranjau_duri', x: 3365, y: yAtBottom(12) },
      { id: 'lh-2', spriteId: 'hazard_ranjau_duri', x: 3560, y: yAtBottom(12) },
    ],
    movingPlatforms: [
      { id: 'lmp-1', spriteId: 'platform_awan_gerak', x: 2295, y: 268, endX: 2455, endY: 268, speed: 85 },
    ],
    gates: [
      { id: 'lap-gate-1', spriteId: 'obstacle_gerbang_teka', x: 4595, y: yAtBottom(32), label: 'Gerbang Lapangan' },
    ],
    puzzles: [
      {
        id: 'lap-puz-1',
        spriteId: 'puzzle_prasasti',
        x: 4505,
        y: yAtBottom(24),
        unlocksGateId: 'lap-gate-1',
        question: 'Mana kata sandi yang paling kuat untuk melindungi akunmu?',
        choices: ['123456', 'Kira!88#Sakura', 'tanggal_lahir'],
        correctIndex: 1,
        rewardStars: 50,
      },
    ],
  },

  kantin: {
    id: 'kantin',
    stageNumber: 3,
    title: 'Kantin Sekolah',
    subtitle: 'Misi Lensa Anti-Phishing',
    missionName: 'Kios Pop-Up Hadiah Palsu',
    worldWidth: 4700,
    groundTileId: 'tile_lantai_keramik',
    skyColor: '#FFF3E8',
    wallAccentColor: '#FFE1CC',
    floorAccentColor: '#BAE6FD',
    isOutdoor: false,
    spawnX: 110,
    goalX: 4540,
    introHint: 'Temui Bibi Mei di konter kantin, jelajahi teras es krim timur, & bongkar Kios Phishing!',
    props: [
      {
        id: 'kan-lentera-1',
        spriteId: 'env_lentera_taman',
        x: 185,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'kan-menu',
        spriteId: 'kantin_papan_menu',
        x: 245,
        y: 132,
        layer: 'bg',
        interactTitle: 'Papan Menu Kantin',
        interactText: 'Menu Sehat Hari Ini: Bento Sayur, Susu Stroberi, dan Jus Jeruk Segar!',
      },
      {
        id: 'kan-konter',
        spriteId: 'kantin_konter',
        x: 255,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Konter Ibu Kantin',
        interactText: 'Konter makanan bersih dan bergizi untuk murid SD Sakura.',
      },
      {
        id: 'kan-bibi-mei',
        spriteId: 'npc_bibi_mei',
        x: 385,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'npc_bibi_mei',
        interactTitle: 'Bibi Mei Kantin',
        interactText: 'Ajak ngobrol Bibi Mei untuk Misi Jajanan Sehat!',
      },
      {
        id: 'kan-meja-1',
        spriteId: 'kantin_meja_makan',
        x: 480,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-padma',
        spriteId: 'env_padma_meditasi',
        x: 605,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Padma Sudut Kantin',
        interactText: 'Duduk tenang di Batu Padma untuk memulihkan fokus dan EXP Meditasi.',
      },
      {
        id: 'kan-vending-1',
        spriteId: 'kantin_vending',
        x: 705,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Mesin Minuman Pastel',
        interactText: 'Ting! Susu stroberi dingin siap diminum saat jam istirahat!',
        interactReward: 15,
      },
      {
        id: 'kan-meja-2',
        spriteId: 'kantin_meja_makan',
        x: 920,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-menu-2',
        spriteId: 'kantin_papan_menu',
        x: 1120,
        y: 122,
        layer: 'bg',
      },
      {
        id: 'kan-relief',
        spriteId: 'env_relief_candi',
        x: 1135,
        y: yAtBottom(26),
        layer: 'mid',
        isReliefTrigger: true,
        interactTitle: 'Relief Kewaspadaan Semar',
        interactText: 'Urai kode relief untuk mendapat Mutiara Kabut Malam!',
      },
      {
        id: 'kan-meja-3',
        spriteId: 'kantin_meja_makan',
        x: 1290,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-ren',
        spriteId: 'char_ren',
        x: 1510,
        y: yAtBottom(24),
        layer: 'mid',
        npcId: 'char_ren',
        interactTitle: 'Ren di Kantin',
        interactText: 'Ayo ngobrol dengan Ren!',
      },
      {
        id: 'kan-lentera-2',
        spriteId: 'env_lentera_taman',
        x: 1650,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'kan-meja-tengah',
        spriteId: 'kantin_meja_makan',
        x: 1720,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-vending-2',
        spriteId: 'kantin_vending',
        x: 1960,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Mesin Minuman Ujung Kantin',
        interactText: 'Menurut Legenda Lokal, mata air jernih tersembunyi di balik mesin ini!',
      },
      // === TERAS KANTIN TIMUR (2x EXTENSION: 2100..4450) ===
      {
        id: 'kan-wastafel-1',
        spriteId: 'kantin_wastafel',
        x: 2140,
        y: yAtBottom(18),
        layer: 'mid',
        interactTitle: 'Wastafel Cuci Tangan',
        interactText: 'Selalu cuci tangan dengan sabun sebelum menyantap bento sehat!',
        interactReward: 15,
      },
      {
        id: 'kan-menu-3',
        spriteId: 'kantin_papan_menu',
        x: 2330,
        y: 126,
        layer: 'bg',
      },
      {
        id: 'kan-meja-4',
        spriteId: 'kantin_meja_makan',
        x: 2350,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-air-mancur',
        spriteId: 'env_air_mancur',
        x: 2600,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 12,
        interactTitle: 'Air Mancur Teras Kantin',
        interactText: 'Gemericik air menemani waktu istirahat yang menyenangkan!',
      },
      {
        id: 'kan-gerobak-es-1',
        spriteId: 'kantin_gerobak_es',
        x: 2740,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        interactTitle: 'Gerobak Es Krim Sakura',
        interactText: 'Es buah segar buatan Bibi Mei! Bisa dinaiki atapnya untuk melompat lebih tinggi.',
        interactReward: 20,
      },
      {
        id: 'kan-perawat-sari',
        spriteId: 'npc_perawat_sari',
        x: 2925,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'npc_perawat_sari',
        interactTitle: 'Perawat Sari di Teras',
        interactText: 'Ajak ngobrol Perawat Sari tentang kesehatan tubuh & gadget!',
      },
      {
        id: 'kan-konter-2',
        spriteId: 'kantin_konter',
        x: 3120,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-vending-3',
        spriteId: 'kantin_vending',
        x: 3320,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-padma-2',
        spriteId: 'env_padma_meditasi',
        x: 3500,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Padma Teras Timur',
        interactText: 'Bermeditasi sejenak agar pikiran jernih saat memeriksa tautan!',
      },
      {
        id: 'kan-pipo',
        spriteId: 'char_pipo',
        x: 3630,
        y: yAtBottom(14),
        layer: 'mid',
        npcId: 'char_pipo',
        interactTitle: 'Pipo si Shiba',
        interactText: 'Guk guk! Ajak ngobrol Pipo!',
      },
      {
        id: 'kan-meja-5',
        spriteId: 'kantin_meja_makan',
        x: 3760,
        y: yAtBottom(16),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'kan-lentera-3',
        spriteId: 'env_lentera_taman',
        x: 3915,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'kan-kios-phish',
        spriteId: 'kantin_kios_phishing',
        x: 4000,
        y: yAtBottom(24),
        layer: 'mid',
        isMissionTrigger: true,
        interactTitle: 'Kios Pop-Up Mencurigakan',
        interactText: 'Pakai Lensa Siber untuk memeriksa apakah hadiah gratis ini aman atau jebakan!',
      },
      {
        id: 'kan-wastafel-2',
        spriteId: 'kantin_wastafel',
        x: 4240,
        y: yAtBottom(18),
        layer: 'mid',
      },
      {
        id: 'kan-gerobak-es-2',
        spriteId: 'kantin_gerobak_es',
        x: 4330,
        y: yAtBottom(24),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
    ],
    blocks: [
      { id: 'cb-1', spriteId: 'tile_blok_tanya', x: 400, y: 240, rewardText: 'Ingat! Kalau ada hadiah gratis terlalu bagus, pasti mencurigakan!' },
      { id: 'cb-2', spriteId: 'tile_blok_bata', x: 810, y: 235 },
      { id: 'cb-3', spriteId: 'tile_blok_tanya', x: 858, y: 235, rewardText: 'Selalu tanya Ibu, Ayah, atau Guru sebelum klik tautan hadiah!', rewardConsumable: 'kantin_jus' },
      { id: 'cb-4', spriteId: 'tile_blok_bata', x: 1180, y: 240 },
      { id: 'cb-5', spriteId: 'tile_blok_tanya', x: 1228, y: 240, rewardText: 'Lensa Siber membantu kita melihat jebakan tersembunyi!' },
      { id: 'cb-6', spriteId: 'tile_blok_bata', x: 2470, y: 235 },
      { id: 'cb-7', spriteId: 'tile_blok_tanya', x: 2518, y: 235, rewardText: 'Penipu sering memakai kata "MENANG BESAR!" agar anak terburu-buru klik!', rewardConsumable: 'kantin_bento' },
      { id: 'cb-8', spriteId: 'tile_blok_bata', x: 3000, y: 230 },
      { id: 'cb-9', spriteId: 'tile_blok_tanya', x: 3048, y: 230, rewardText: 'Jangan pernah memasukkan alamat rumah atau nama sekolah di iklan pop-up!' },
      { id: 'cb-10', spriteId: 'tile_blok_tanya', x: 3670, y: 235, rewardText: 'Siapkan Lensa Siber! Kios Pop-Up ada tepat di depanmu!' },
    ],
    collectibles: [
      { id: 'cc-bento', spriteId: 'kantin_bento', x: 486, y: 306, points: 35, consumableId: 'kantin_bento', questTag: 'kantin-food' },
      { id: 'cc-susu', spriteId: 'kantin_susu', x: 942, y: 294, points: 30, consumableId: 'kantin_susu', questTag: 'kantin-food' },
      { id: 'cc-jus', spriteId: 'kantin_jus', x: 1320, y: 294, points: 30, consumableId: 'kantin_jus', questTag: 'kantin-food' },
      { id: 'cc-1', spriteId: 'item_bintang_siber', x: 278, y: 265, points: 25 },
      { id: 'cc-2', spriteId: 'item_bintang_siber', x: 706, y: 255, points: 25 },
      { id: 'cc-3', spriteId: 'item_bintang_siber', x: 866, y: 185, points: 25 },
      { id: 'cc-4', spriteId: 'item_bintang_siber', x: 1236, y: 190, points: 25 },
      { id: 'cc-5', spriteId: 'item_bintang_siber', x: 1974, y: 255, points: 25 },
      { id: 'cc-6', spriteId: 'item_bintang_siber', x: 2526, y: 185, points: 25 },
      { id: 'cc-7', spriteId: 'item_bintang_siber', x: 2770, y: 265, points: 25 },
      { id: 'cc-8', spriteId: 'kantin_susu', x: 3165, y: 265, points: 30, consumableId: 'kantin_susu', questTag: 'kantin-food' },
      { id: 'cc-9', spriteId: 'item_bintang_siber', x: 3330, y: 255, points: 25 },
      { id: 'cc-10', spriteId: 'kantin_jus', x: 3785, y: 294, points: 30, consumableId: 'kantin_jus', questTag: 'kantin-food' },
      { id: 'cc-11', spriteId: 'item_bintang_siber', x: 4360, y: 265, points: 25 },
    ],
    enemies: [
      { id: 'ce-1', spriteId: 'enemy_phish_drone', x: 610, y: 255, minX: 550, maxX: 675, speed: 70 },
      { id: 'ce-2', spriteId: 'enemy_phish_drone', x: 1090, y: 240, minX: 1015, maxX: 1190, speed: 75 },
      { id: 'ce-3', spriteId: 'enemy_glitch_slime', x: 1620, y: yAtBottom(14), minX: 1580, maxX: 1700, speed: 60 },
      { id: 'ce-4', spriteId: 'enemy_spam_bot', x: 2490, y: yAtBottom(16), minX: 2440, maxX: 2575, speed: 68 },
      { id: 'ce-5', spriteId: 'enemy_phish_drone', x: 3050, y: 245, minX: 2980, maxX: 3110, speed: 76 },
      { id: 'ce-6', spriteId: 'enemy_spam_bot', x: 3440, y: yAtBottom(16), minX: 3390, maxX: 3490, speed: 72 },
      { id: 'ce-7', spriteId: 'enemy_phish_drone', x: 4160, y: 245, minX: 4100, maxX: 4225, speed: 78 },
    ],
    hazards: [
      { id: 'ch-1', spriteId: 'hazard_ranjau_kejut', x: 2680, y: yAtBottom(14), disabledBySwitchId: 'kan-saklar-1' },
      { id: 'ch-2', spriteId: 'hazard_ranjau_kejut', x: 3395, y: yAtBottom(14), disabledBySwitchId: 'kan-saklar-1' },
    ],
    gates: [
      { id: 'kan-gate-1', spriteId: 'obstacle_gerbang_teka', x: 3575, y: yAtBottom(32), label: 'Gerbang Teras Kantin' },
    ],
    puzzles: [
      {
        id: 'kan-saklar-1',
        spriteId: 'puzzle_saklar',
        x: 3440,
        y: yAtBottom(12),
        unlocksGateId: 'kan-gate-1',
        disablesHazards: true,
      },
    ],
    bosses: [
      {
        id: 'boss-kantin-spam',
        spriteId: 'boss_ratu_spam',
        name: 'Ratu Spam Pop-Up',
        x: 3890,
        y: 230,
        minX: 3830,
        maxX: 3975,
        maxHp: 5,
        speed: 95,
        attackStyle: 'spam_shot',
        rewardStars: 120,
      },
    ],
  },

  lab: {
    id: 'lab',
    stageNumber: 4,
    title: 'Lab Komputer',
    subtitle: 'Misi Benteng Kebaikan',
    missionName: 'Stasiun Pemancar Empati',
    worldWidth: 4800,
    groundTileId: 'tile_lantai_keramik',
    skyColor: '#EEF8FF',
    wallAccentColor: '#DBEAFE',
    floorAccentColor: '#C7D2FE',
    isOutdoor: false,
    spawnX: 110,
    goalX: 4640,
    introHint: 'Temui Kak Sora & Pak Tama, jelajahi Zona Robot & Printer 3D, dan aktifkan Stasiun Pemancar Empati!',
    props: [
      {
        id: 'lab-lentera-1',
        spriteId: 'env_lentera_taman',
        x: 70,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'lab-kak-sora',
        spriteId: 'npc_kak_sora',
        x: 165,
        y: yAtBottom(26),
        layer: 'mid',
        npcId: 'npc_kak_sora',
        interactTitle: 'Kak Sora Lab TIK',
        interactText: 'Ajak ngobrol Kak Sora untuk Side Mission Lab Komputer!',
      },
      {
        id: 'lab-jadwal',
        spriteId: 'lab_papan_jadwal',
        x: 245,
        y: 135,
        layer: 'bg',
        questTag: 'lab-side',
        interactTitle: 'Aturan Emas Lab Komputer',
        interactText: '1. Berkata baik di komentar · 2. Jangan mengejek teman · 3. Laporkan jika ada perundungan!',
        interactReward: 15,
      },
      {
        id: 'lab-meja-1',
        spriteId: 'lab_meja_komputer',
        x: 260,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-pc-1',
        spriteId: 'lab_monitor_pc',
        x: 270,
        y: yAtBottom(16, yAtBottom(14) + 3),
        layer: 'mid',
        questTag: 'lab-side',
        interactTitle: 'Komputer Belajar #1',
        interactText: 'Layar PC menampilkan pesan hangat: "Teman yang baik saling menyemangati!"',
        interactReward: 15,
      },
      {
        id: 'lab-kursi-1',
        spriteId: 'lab_kursi_putar',
        x: 342,
        y: yAtBottom(18),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 16,
      },
      {
        id: 'lab-server-1',
        spriteId: 'lab_rak_server',
        x: 520,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        questTag: 'lab-side',
        interactTitle: 'Server Keamanan Sekolah',
        interactText: 'Bip-bup! Lampu server berkedip lembut menjaga jaringan sekolah tetap ramah anak.',
        interactReward: 15,
      },
      {
        id: 'lab-padma',
        spriteId: 'env_padma_meditasi',
        x: 695,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Padma Harmoni Lab',
        interactText: 'Istirahatkan mata dari layar komputer dan bermeditasi sejenak!',
      },
      {
        id: 'lab-proyektor',
        spriteId: 'lab_proyektor',
        x: 730,
        y: 115,
        layer: 'bg',
        interactTitle: 'Layar Proyektor TIK',
        interactText: 'Menampilkan simbol Hati Kebaikan untuk semua siswa SD Sakura!',
      },
      {
        id: 'lab-meja-2',
        spriteId: 'lab_meja_komputer',
        x: 840,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-pc-2',
        spriteId: 'lab_monitor_pc',
        x: 845,
        y: yAtBottom(16, yAtBottom(14) + 3),
        layer: 'mid',
      },
      {
        id: 'lab-kaktus',
        spriteId: 'lab_kaktus',
        x: 902,
        y: yAtBottom(14, yAtBottom(14) + 3),
        layer: 'mid',
        interactTitle: 'Kaktus Meja Lab',
        interactText: 'Kaktus mungil ini menemani murid saat belajar mengetik!',
      },
      {
        id: 'lab-kursi-2',
        spriteId: 'lab_kursi_putar',
        x: 940,
        y: yAtBottom(18),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 16,
      },
      {
        id: 'lab-relief',
        spriteId: 'env_relief_candi',
        x: 1055,
        y: yAtBottom(26),
        layer: 'mid',
        isReliefTrigger: true,
        interactTitle: 'Relief Empati Nusantara',
        interactText: 'Pecahkan relief kebijaksanaan untuk mendapatkan Batu Surya!',
      },
      {
        id: 'lab-meja-3',
        spriteId: 'lab_meja_komputer',
        x: 1180,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-pc-3',
        spriteId: 'lab_monitor_pc',
        x: 1190,
        y: yAtBottom(16, yAtBottom(14) + 3),
        layer: 'mid',
      },
      {
        id: 'lab-server-2',
        spriteId: 'lab_rak_server',
        x: 1410,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-ren',
        spriteId: 'char_ren',
        x: 1620,
        y: yAtBottom(24),
        layer: 'mid',
        npcId: 'char_ren',
        interactTitle: 'Ren di Lab Komputer',
        interactText: 'Ayo ngobrol dengan Ren!',
      },
      {
        id: 'lab-lentera-2',
        spriteId: 'env_lentera_taman',
        x: 1920,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
        interactTitle: 'Lorong Cahaya Lab TIK',
        interactText: 'Menurut Legenda Lokal, tarian kebaikan di sini memancarkan kilau bintang.',
      },
      // === SAYAP INOVASI LAB TIMUR (2x EXTENSION: 2100..4520) ===
      {
        id: 'lab-proyektor-2',
        spriteId: 'lab_proyektor',
        x: 2150,
        y: 115,
        layer: 'bg',
      },
      {
        id: 'lab-meja-4',
        spriteId: 'lab_meja_komputer',
        x: 2180,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-pc-4',
        spriteId: 'lab_monitor_pc',
        x: 2190,
        y: yAtBottom(16, yAtBottom(14) + 3),
        layer: 'mid',
      },
      {
        id: 'lab-server-3',
        spriteId: 'lab_rak_server',
        x: 2440,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-lentera-3',
        spriteId: 'env_lentera_taman',
        x: 2560,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'lab-pak-tama',
        spriteId: 'npc_pustakawan_tama',
        x: 2685,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'npc_pustakawan_tama',
        interactTitle: 'Pak Tama di Lab Timur',
        interactText: 'Ajak ngobrol Pak Tama untuk Side Mission Zona Robot & Printer 3D!',
      },
      {
        id: 'lab-robot-1',
        spriteId: 'lab_robot_asisten',
        x: 2845,
        y: yAtBottom(22),
        layer: 'mid',
        questTag: 'lab-ekstra',
        interactTitle: 'Robot Edukasi Mini',
        interactText: 'Bip-bop! Robot asisten membantu murid menulis komentar positif untuk teman!',
        interactReward: 20,
      },
      {
        id: 'lab-printer-1',
        spriteId: 'lab_printer_3d',
        x: 2995,
        y: yAtBottom(20),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
        questTag: 'lab-ekstra',
        interactTitle: 'Printer 3D Pastel',
        interactText: 'Mencetak piala bintang emas untuk anak yang ramah di dunia maya!',
        interactReward: 20,
      },
      {
        id: 'lab-padma-2',
        spriteId: 'env_padma_meditasi',
        x: 3175,
        y: yAtBottom(14),
        layer: 'mid',
        isMeditationPad: true,
        interactTitle: 'Padma Inovasi Lab',
        interactText: 'Tarik napas tenang sejenak sebelum menghadapi Trollum terakhir!',
      },
      {
        id: 'lab-yuna',
        spriteId: 'npc_yuna',
        x: 3440,
        y: yAtBottom(24),
        layer: 'mid',
        npcId: 'npc_yuna',
        interactTitle: 'Yuna di Lab TIK',
        interactText: 'Ayo ngobrol dengan Yuna!',
      },
      {
        id: 'lab-meja-5',
        spriteId: 'lab_meja_komputer',
        x: 3580,
        y: yAtBottom(14),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-pc-5',
        spriteId: 'lab_monitor_pc',
        x: 3592,
        y: yAtBottom(16, yAtBottom(14) + 3),
        layer: 'mid',
      },
      {
        id: 'lab-server-4',
        spriteId: 'lab_rak_server',
        x: 3825,
        y: yAtBottom(28),
        layer: 'mid',
        platformTop: true,
        platformOffsetY: 3,
      },
      {
        id: 'lab-lentera-4',
        spriteId: 'env_lentera_taman',
        x: 3985,
        y: yAtBottom(22),
        layer: 'mid',
        isLantern: true,
      },
      {
        id: 'lab-stasiun-hati',
        spriteId: 'lab_stasiun_hati',
        x: 4110,
        y: yAtBottom(22),
        layer: 'mid',
        isMissionTrigger: true,
        interactTitle: 'Stasiun Pemancar Empati',
        interactText: 'Pecahkan gelembung kata buruk dan kirimkan Cinta Kebaikan!',
      },
      {
        id: 'lab-ibu-finish',
        spriteId: 'char_ibu',
        x: 4385,
        y: yAtBottom(28),
        layer: 'mid',
        npcId: 'char_ibu',
        interactTitle: 'Ibu Menyambut Kira',
        interactText: 'Hebat sekali Kira! Selesaikan misi terakhir lalu sentuh bendera finish!',
      },
    ],
    blocks: [
      { id: 'xb-1', spriteId: 'tile_blok_bata', x: 420, y: 245 },
      { id: 'xb-2', spriteId: 'tile_blok_tanya', x: 468, y: 245, rewardText: 'Kalau ada komentar jahat, jangan dibalas kasar ya—laporkan ke guru/orang tua!', rewardConsumable: 'kantin_bento' },
      { id: 'xb-3', spriteId: 'tile_blok_bata', x: 1030, y: 235 },
      { id: 'xb-4', spriteId: 'tile_blok_tanya', x: 1078, y: 235, rewardText: 'Kata-kata yang sopan membuat semua teman senang bermain bersama!' },
      { id: 'xb-5', spriteId: 'tile_blok_bata', x: 1126, y: 235 },
      { id: 'xb-6', spriteId: 'tile_blok_tanya', x: 1520, y: 235, rewardText: 'Empati adalah kekuatan super pahlawan siber sejati!' },
      { id: 'xb-7', spriteId: 'tile_blok_bata', x: 2310, y: 240 },
      { id: 'xb-8', spriteId: 'tile_blok_tanya', x: 2358, y: 240, rewardText: 'Gunakan tombol Blokir & Laporkan bila diganggu di game online!', rewardConsumable: 'perisai_jimat' },
      { id: 'xb-9', spriteId: 'tile_blok_bata', x: 3260, y: 235 },
      { id: 'xb-10', spriteId: 'tile_blok_tanya', x: 3308, y: 235, rewardText: 'Menyemangati teman membuat dunia digital jadi lebih ceria!' },
      { id: 'xb-11', spriteId: 'tile_blok_tanya', x: 3915, y: 230, rewardText: 'Aktifkan Stasiun Pemancar Empati di depan untuk menuntaskan misi!' },
    ],
    collectibles: [
      { id: 'xc-1', spriteId: 'item_bintang_siber', x: 428, y: 195, points: 25 },
      { id: 'xc-2', spriteId: 'item_bintang_siber', x: 528, y: 250, points: 25 },
      { id: 'xc-3', spriteId: 'item_bintang_siber', x: 1086, y: 185, points: 25 },
      { id: 'xc-4', spriteId: 'item_bintang_siber', x: 1418, y: 250, points: 25 },
      { id: 'xc-5', spriteId: 'item_bintang_siber', x: 1940, y: 315, points: 25 },
      { id: 'xc-6', spriteId: 'item_bintang_siber', x: 2366, y: 190, points: 25 },
      { id: 'xc-7', spriteId: 'item_bintang_siber', x: 2855, y: 265, points: 25 },
      { id: 'xc-8', spriteId: 'kantin_bento', x: 3005, y: 270, points: 35, consumableId: 'kantin_bento' },
      { id: 'xc-9', spriteId: 'item_bintang_siber', x: 3316, y: 185, points: 25 },
      { id: 'xc-10', spriteId: 'item_bintang_siber', x: 3835, y: 250, points: 25 },
      { id: 'xc-11', spriteId: 'item_bintang_siber', x: 4275, y: 315, points: 25 },
      { id: 'xc-key', spriteId: 'item_kunci_emas', x: 2630, y: 185, points: 40, isKey: true },
    ],
    enemies: [
      { id: 'xe-1', spriteId: 'enemy_trollum', x: 660, y: 265, minX: 600, maxX: 770, speed: 65 },
      { id: 'xe-2', spriteId: 'enemy_trollum', x: 1320, y: 255, minX: 1265, maxX: 1385, speed: 70 },
      { id: 'xe-3', spriteId: 'enemy_glitch_slime', x: 1540, y: yAtBottom(14), minX: 1480, maxX: 1600, speed: 65 },
      { id: 'xe-4', spriteId: 'enemy_spam_bot', x: 2350, y: yAtBottom(16), minX: 2295, maxX: 2420, speed: 72 },
      { id: 'xe-5', spriteId: 'enemy_trollum', x: 3100, y: 255, minX: 3055, maxX: 3165, speed: 72 },
      { id: 'xe-6', spriteId: 'enemy_spam_bot', x: 3720, y: yAtBottom(16), minX: 3675, maxX: 3805, speed: 76 },
      { id: 'xe-7', spriteId: 'enemy_trollum', x: 4030, y: 255, minX: 3960, maxX: 4090, speed: 75 },
    ],
    hazards: [
      { id: 'xh-1', spriteId: 'hazard_ranjau_kejut', x: 2925, y: yAtBottom(14) },
      { id: 'xh-2', spriteId: 'hazard_ranjau_duri', x: 3245, y: yAtBottom(12) },
    ],
    movingPlatforms: [
      { id: 'xmp-1', spriteId: 'platform_awan_gerak', x: 2555, y: 248, endX: 2735, endY: 248, speed: 85 },
    ],
    gates: [
      { id: 'lab-gate-1', spriteId: 'obstacle_gerbang_teka', x: 3380, y: yAtBottom(32), label: 'Gerbang Lab Inti' },
    ],
    puzzles: [
      {
        id: 'lab-puz-1',
        spriteId: 'puzzle_prasasti',
        x: 3295,
        y: yAtBottom(24),
        unlocksGateId: 'lab-gate-1',
        question: 'Jika ada teman mengejek di kolom chat game, apa sikap terbaik Kira?',
        choices: ['Membalas dengan kata kasar', 'Blokir, laporkan, & beri tahu orang tua', 'Diam saja sambil menangis'],
        correctIndex: 1,
        rewardStars: 60,
      },
    ],
    bosses: [
      {
        id: 'boss-lab-glitch',
        spriteId: 'boss_raja_glitch',
        name: 'Raja Glitch Siber',
        x: 4265,
        y: yAtBottom(24),
        minX: 4185,
        maxX: 4345,
        maxHp: 6,
        speed: 105,
        attackStyle: 'hop_slam',
        rewardStars: 160,
      },
    ],
  },
};

export const STAGE_ORDER: StageId[] = ['kelas', 'lapangan', 'kantin', 'lab'];
