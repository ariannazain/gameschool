import { StageId } from './levels';
import { SeasonId } from '../assets/pixelPalette';
export type { SeasonId };

export type SkillId =
  | 'double_jump'
  | 'swift_step'
  | 'meditasi_dalam'
  | 'star_magnet'
  | 'extra_heart'
  | 'tari_angin'
  | 'aura_stomp'
  | 'gelombang_teratai'
  | 'sakura_glide';

export type WeatherId = 'surya' | 'dewi_sri' | 'bayu' | 'kabut_semar';
export type AdatOutfitId = 'seragam_sakura' | 'kebaya_jawa' | 'kurung_melayu' | 'payas_bali' | 'baju_bodo';
export type MaterialId = 'batu_surya' | 'kristal_tirta' | 'bambu_angin' | 'mutiara_malam';
export type WeaponId = 'none' | 'kipas_cendana' | 'selendang_bayu' | 'tongkat_teratai' | 'keris_cahaya';

export type MakeupId = 'none' | 'sakura_blush' | 'peach_blush' | 'star_cheek';
export type HeadAccessoryId = 'sakura_clip' | 'yellow_cap' | 'cat_ears';
export type GlassesAccessoryId = 'none' | 'cyber_glasses';
export type BagAccessoryId = 'none' | 'randoseru_pink' | 'randoseru_sky';
export type ConsumableId = 'kantin_bento' | 'kantin_susu' | 'kantin_jus' | 'perisai_jimat';

export interface WeatherDef {
  id: WeatherId;
  name: string;
  deity: string;
  effectText: string;
  skyTint: string;
  ambientOverlay: string;
  combatPowerMult: number;
  meditationExpMult: number;
  speedMult: number;
  dropMult: number;
  badgeBg: string;
}

export interface AdatOutfitDef {
  id: AdatOutfitId;
  name: string;
  origin: string;
  bonusText: string;
  unlockLevel: number;
  swatchPrimary: string;
  swatchAccent: string;
  meditationBonus: number; // e.g., 0.3 = +30%
  dancePowerBonus: number;
  speedBonus: number;
}

export interface MaterialDef {
  id: MaterialId;
  name: string;
  spriteId: string;
  sourceHint: string;
}

export interface CraftRecipeDef {
  id: Exclude<WeaponId, 'none'>;
  name: string;
  spriteId: string;
  desc: string;
  bonusText: string;
  attackRange: number;
  attackPower: number;
  meditationBonus: number;
  ingredients: Partial<Record<MaterialId, number>>;
}

export interface ReliefPuzzleDef {
  id: string;
  stageId: StageId;
  title: string;
  storyClue: string;
  symbols: Array<{ id: string; label: string; emoji: string; hint: string }>;
  correctOrder: string[];
  rewardExp: number;
  rewardMedExp: number;
  rewardMaterial: { id: MaterialId; qty: number };
}

export interface LocalLegendDef {
  id: string;
  stageId: StageId;
  title: string;
  folkloreText: string;
  secretClue: string;
  secretLocationLabel: string;
  secretX: number;
  requiredAction: 'dance' | 'meditate';
  rewardMaterial: { id: MaterialId; qty: number };
  rewardStars: number;
}

export interface MainQuestStepDef {
  id: string;
  stageId: StageId;
  chapter: number;
  title: string;
  objective: string;
  targetName: string;
  rewardExp: number;
  rewardStars: number;
}

export interface SideQuestDef {
  id: string;
  stageId: StageId;
  giverNpcId: string;
  giverName: string;
  title: string;
  description: string;
  targetType: 'inspect' | 'stomp' | 'collect';
  targetKey: string; // e.g., prop tag, enemy spriteId, or collectible tag
  requiredCount: number;
  rewardExp: number;
  rewardStars: number;
  rewardItem?: { id: ConsumableId; qty: number };
  rewardAccessory?: HeadAccessoryId | GlassesAccessoryId | BagAccessoryId;
}

export interface NpcProfile {
  id: string;
  spriteId: string;
  name: string;
  role: string;
  greetings: string[];
  chatTopics: Array<{
    label: string;
    reply: string;
  }>;
  sideQuestId?: string;
}

export interface SkillNodeDef {
  id: SkillId;
  name: string;
  shortDesc: string;
  tier: number; // 1, 2, 3
  requiredLevel: number;
  requiredMeditationLevel?: number;
  costSp: number;
  cooldownSec: number;
  requires?: SkillId[];
  color: string;
}

export interface CustomNpcOverride {
  name?: string;
  role?: string;
  greetings?: string[];
  chatTopics?: Array<{ label: string; reply: string }>;
}

export interface MissionCardItem {
  id: string;
  label: string;
  emoji: string;
  category: 'PRIVATE' | 'PUBLIC' | 'TOKEN' | 'TRAP' | 'SAFE' | 'BAD_WORD';
  hint: string;
  goodWord?: string;
}

export interface CustomStageMissionData {
  title?: string;
  objective?: string;
  targetName?: string;
  rewardExp?: number;
  rewardStars?: number;
  cards?: MissionCardItem[];
}

export interface MakeupDef {
  id: MakeupId;
  name: string;
  desc: string;
  swatch: string;
  unlockLevel: number;
}

export interface HeadAccessoryDef {
  id: HeadAccessoryId;
  name: string;
  bonusText: string;
  unlockLevel: number;
}

export interface GlassesAccessoryDef {
  id: GlassesAccessoryId;
  name: string;
  bonusText: string;
  unlockLevel: number;
}

export interface BagAccessoryDef {
  id: BagAccessoryId;
  name: string;
  bonusText: string;
  unlockLevel: number;
}

export interface ConsumableDef {
  id: ConsumableId;
  name: string;
  effectText: string;
  spriteId: string;
}

export interface FastTravelWaypoint {
  id: string;
  stageId: StageId;
  name: string;
  x: number;
}

export interface PlayerRpgState {
  level: number;
  exp: number;
  meditationLevel: number;
  meditationExp: number;
  skillPoints: number;
  unlockedSkills: SkillId[];
  visitedStages: StageId[];
  completedStages: StageId[];
  discoveredWaypoints: string[];
  activeSideQuests: string[];
  completedSideQuests: string[];
  sideQuestProgress: Record<string, number>;
  equippedMakeup: MakeupId;
  equippedHead: HeadAccessoryId;
  equippedGlasses: GlassesAccessoryId;
  equippedBag: BagAccessoryId;
  equippedAdat: AdatOutfitId;
  equippedWeapon: WeaponId;
  craftedWeapons: Array<Exclude<WeaponId, 'none'>>;
  materials: Record<MaterialId, number>;
  solvedReliefs: string[];
  readLegends: string[];
  discoveredSecrets: string[];
  inventory: Record<ConsumableId, number>;
  totalStars: number;
  bossTrophies?: string[];
  bestSurvivalSec?: number;
  customKiraName?: string;
  customMochiName?: string;
  customNpcs?: Record<string, CustomNpcOverride>;
  customMainQuests?: Partial<Record<StageId, CustomStageMissionData>>;
  customSideQuests?: Record<string, Partial<SideQuestDef>>;
}

export interface SeasonDef {
  id: SeasonId;
  name: string;
  shortLabel: string;
  desc: string;
  particleColors: string[];
  speedMult: number;
  danceMult: number;
  meditationMult: number;
  starMult: number;
  badgeBg: string;
}

export const SEASON_ORDER: SeasonId[] = ['semi', 'panas', 'gugur', 'hujan'];

export const SEASON_DATA: Record<SeasonId, SeasonDef> = {
  semi: {
    id: 'semi',
    name: 'Musim Semi Sakura',
    shortLabel: 'Semi',
    desc: 'Kelopak sakura bermekaran lembut · +10% Kecepatan Langkah',
    particleColors: ['#FF9EB5', '#FBCFE8', '#86EFAC'],
    speedMult: 1.1,
    danceMult: 1.0,
    meditationMult: 1.05,
    starMult: 1.0,
    badgeBg: '#FCE7F3',
  },
  panas: {
    id: 'panas',
    name: 'Musim Panas Surya',
    shortLabel: 'Panas',
    desc: 'Sinar emas cerah & kupu-kupu · +15% Bintang Koleksi',
    particleColors: ['#FDE047', '#FEF08A', '#4ADE80'],
    speedMult: 1.0,
    danceMult: 1.1,
    meditationMult: 1.0,
    starMult: 1.15,
    badgeBg: '#FEF3C7',
  },
  gugur: {
    id: 'gugur',
    name: 'Musim Gugur Kencana',
    shortLabel: 'Gugur',
    desc: 'Dedaunan jingga berguguran syahdu · +20% Daya Tarian',
    particleColors: ['#FDBA74', '#FB923C', '#FB7185'],
    speedMult: 1.0,
    danceMult: 1.2,
    meditationMult: 1.0,
    starMult: 1.05,
    badgeBg: '#FFEDD5',
  },
  hujan: {
    id: 'hujan',
    name: 'Musim Hujan Tirta',
    shortLabel: 'Hujan',
    desc: 'Gerimis sejuk membasuh hutan · +20% EXP Meditasi',
    particleColors: ['#93C5FD', '#7DD3FC', '#5EEAD4'],
    speedMult: 0.96,
    danceMult: 1.0,
    meditationMult: 1.2,
    starMult: 1.05,
    badgeBg: '#E0F2FE',
  },
};

export interface BossTrophyDef {
  id: string;
  name: string;
  spriteId: string;
  bossName: string;
  bonusDesc: string;
}

export const BOSS_TROPHIES: BossTrophyDef[] = [
  {
    id: 'mahkota_obsidian',
    name: 'Mahkota Obsidian',
    spriteId: 'trophy_mahkota_obsidian',
    bossName: 'Boss Raja Obsidian',
    bonusDesc: '+25% Daya Serang Tarian',
  },
  {
    id: 'permata_gurun',
    name: 'Permata Pasir Emas',
    spriteId: 'trophy_permata_gurun',
    bossName: 'Boss Naga Pasir Emas',
    bonusDesc: '+15% Kecepatan Gerak',
  },
  {
    id: 'kristal_rimba',
    name: 'Kristal Rimba Abadi',
    spriteId: 'trophy_kristal_rimba',
    bossName: 'Boss Ratu Rimba',
    bonusDesc: '+25% EXP Meditasi',
  },
  {
    id: 'mahkota_glitch',
    name: 'Mahkota Glitch Emas',
    spriteId: 'trophy_mahkota_glitch',
    bossName: 'Boss Raja Glitch',
    bonusDesc: '+15% Skor Bintang',
  },
  {
    id: 'bros_ratu',
    name: 'Bros Bintang Ratu',
    spriteId: 'trophy_bros_ratu',
    bossName: 'Boss Ratu Spam',
    bonusDesc: '+15% Kecepatan Kombo',
  },
];

export const EXP_PER_LEVEL = [0, 100, 220, 360, 540, 760, 1020];

export function getNextLevelExp(level: number): number {
  return EXP_PER_LEVEL[level] ?? 1020 + (level - 6) * 280;
}

export function getNextMeditationExp(medLevel: number): number {
  return 60 + (medLevel - 1) * 45;
}

export const MAIN_QUEST_STEPS: MainQuestStepDef[] = [
  {
    id: 'mq-1',
    stageId: 'kelas',
    chapter: 1,
    title: 'Bab 1: Rahasia Ruang Kelas',
    objective: 'Temui Kotak Rahasia Privasi di meja guru & selesaikan pemilahan data, lalu sentuh Bendera Finish.',
    targetName: 'Kotak Rahasia Privasi',
    rewardExp: 90,
    rewardStars: 100,
  },
  {
    id: 'mq-2',
    stageId: 'lapangan',
    chapter: 2,
    title: 'Bab 2: Perisai di Lapangan',
    objective: 'Capai Stasiun Perisai Sandi di ujung lapangan dan rakit kata sandi kuat 100%, lalu sentuh Bendera Finish.',
    targetName: 'Stasiun Perisai Sandi',
    rewardExp: 110,
    rewardStars: 120,
  },
  {
    id: 'mq-3',
    stageId: 'kantin',
    chapter: 3,
    title: 'Bab 3: Jebakan di Kantin',
    objective: 'Periksa Kios Pop-Up Hadiah Palsu menggunakan Lensa Siber, lalu sentuh Bendera Finish.',
    targetName: 'Kios Pop-Up Phishing',
    rewardExp: 130,
    rewardStars: 140,
  },
  {
    id: 'mq-4',
    stageId: 'lab',
    chapter: 4,
    title: 'Bab 4: Benteng Kebaikan Lab',
    objective: 'Aktifkan Stasiun Pemancar Empati untuk mengubah kata kasar Awan Trollum, lalu sentuh Bendera Finish.',
    targetName: 'Stasiun Pemancar Empati',
    rewardExp: 160,
    rewardStars: 180,
  },
];

export const SIDE_QUESTS: SideQuestDef[] = [
  {
    id: 'sq-kelas-buku',
    stageId: 'kelas',
    giverNpcId: 'npc_guru_hana',
    giverName: 'Ibu Guru Hana',
    title: 'Catatan Pintar Kelas 1-A',
    description: 'Bantu Ibu Guru Hana memeriksa Papan Tulis, Rak Buku, dan Loker Pribadi di Ruang Kelas (3 benda).',
    targetType: 'inspect',
    targetKey: 'kelas-side',
    requiredCount: 3,
    rewardExp: 80,
    rewardStars: 60,
    rewardItem: { id: 'kantin_susu', qty: 1 },
  },
  {
    id: 'sq-lapangan-slime',
    stageId: 'lapangan',
    giverNpcId: 'npc_pak_budi',
    giverName: 'Pak Budi Penjaga',
    title: 'Bersihkan Lapangan Bermain',
    description: 'Lompati dan jinakkan 2 Glitch Slime yang mengganggu di sekitar Perosotan dan Ring Basket.',
    targetType: 'stomp',
    targetKey: 'enemy_glitch_slime',
    requiredCount: 2,
    rewardExp: 95,
    rewardStars: 75,
    rewardItem: { id: 'perisai_jimat', qty: 1 },
  },
  {
    id: 'sq-kantin-sehat',
    stageId: 'kantin',
    giverNpcId: 'npc_bibi_mei',
    giverName: 'Bibi Mei Kantin',
    title: 'Menu Sehat Istirahat',
    description: 'Kumpulkan 3 jajanan sehat (Bento, Susu Stroberi, dan Jus Jeruk) di meja kantin untuk dimasukkan ke tas.',
    targetType: 'collect',
    targetKey: 'kantin-food',
    requiredCount: 3,
    rewardExp: 100,
    rewardStars: 80,
    rewardItem: { id: 'kantin_bento', qty: 1 },
  },
  {
    id: 'sq-lab-cek',
    stageId: 'lab',
    giverNpcId: 'npc_kak_sora',
    giverName: 'Kak Sora Lab TIK',
    title: 'Pemeriksaan Jaringan Lab',
    description: 'Periksa Papan Aturan Siber, Komputer Belajar, dan Rak Server Sekolah di Lab Komputer (3 benda).',
    targetType: 'inspect',
    targetKey: 'lab-side',
    requiredCount: 3,
    rewardExp: 120,
    rewardStars: 100,
    rewardItem: { id: 'kantin_jus', qty: 1 },
  },
  {
    id: 'sq-yuna-kelas',
    stageId: 'kelas',
    giverNpcId: 'npc_yuna',
    giverName: 'Yuna Ketua Kelas',
    title: 'Pojok Baca & Globe Kelas',
    description: 'Periksa Globe Dunia Pastel dan Papan Prestasi Bintang di bagian kanan Ruang Kelas (2 benda).',
    targetType: 'inspect',
    targetKey: 'kelas-ekstra',
    requiredCount: 2,
    rewardExp: 90,
    rewardStars: 85,
    rewardItem: { id: 'kantin_bento', qty: 1 },
  },
  {
    id: 'sq-sari-sehat',
    stageId: 'lapangan',
    giverNpcId: 'npc_perawat_sari',
    giverName: 'Perawat Sari UKS',
    title: 'Tertibkan Bot Spam Lapangan',
    description: 'Lompati atau kalahkan dengan kombo tari 2 Bot Spam Mini yang berkeliaran di area olahraga lapangan.',
    targetType: 'stomp',
    targetKey: 'enemy_spam_bot',
    requiredCount: 2,
    rewardExp: 110,
    rewardStars: 95,
    rewardItem: { id: 'kantin_bento', qty: 1 },
  },
  {
    id: 'sq-tama-lab',
    stageId: 'lab',
    giverNpcId: 'npc_pustakawan_tama',
    giverName: 'Pak Tama Pustakawan',
    title: 'Jelajah Inovasi Lab Timur',
    description: 'Periksa Robot Edukasi Mini dan Printer 3D Pastel di sayap timur Lab Komputer (2 benda).',
    targetType: 'inspect',
    targetKey: 'lab-ekstra',
    requiredCount: 2,
    rewardExp: 135,
    rewardStars: 120,
    rewardItem: { id: 'perisai_jimat', qty: 1 },
  },
];

export const NPC_PROFILES: Record<string, NpcProfile> = {
  npc_guru_hana: {
    id: 'npc_guru_hana',
    spriteId: 'npc_guru_hana',
    name: 'Ibu Guru Hana',
    role: 'Wali Kelas 1-A',
    greetings: [
      'Selamat pagi Kira! Kamu terlihat manis dengan seragam musim panasmu hari ini.',
      'Jangan lupa jaga kerahasiaan data pribadi di internet ya, nak!',
    ],
    chatTopics: [
      {
        label: 'Apa yang harus dijaga rahasia?',
        reply: 'Alamat rumah, nama sekolah kita, dan nomor telepon orang tua jangan dibagikan ke orang asing ya.',
      },
      {
        label: 'Tips dari Ibu Guru',
        reply: 'Kalau bingung saat main tablet, langsung panggil Ibu, Ayah, atau Ibu Guru!',
      },
    ],
    sideQuestId: 'sq-kelas-buku',
  },
  npc_pak_budi: {
    id: 'npc_pak_budi',
    spriteId: 'npc_pak_budi',
    name: 'Pak Budi',
    role: 'Penjaga Sekolah Sakura',
    greetings: [
      'Halo Kira dan Mochi! Wah, semangat sekali lari pagi di lapangan.',
      'Lapangan baru saja Pak Budi sapu, tapi ada Glitch Slime nakal berkeliaran!',
    ],
    chatTopics: [
      {
        label: 'Bagaimana cara mengalahkan Glitch Slime?',
        reply: 'Lompat dari atas kepala mereka ala Mario! Nanti mereka berubah menjadi bintang yang ramah.',
      },
      {
        label: 'Kenapa kata sandi harus kuat?',
        reply: 'Sama seperti gembok gerbang sekolah, kata sandi kuat melindungi akunmu dari pencuri.',
      },
    ],
    sideQuestId: 'sq-lapangan-slime',
  },
  npc_bibi_mei: {
    id: 'npc_bibi_mei',
    spriteId: 'npc_bibi_mei',
    name: 'Bibi Mei',
    role: 'Koki Kantin Sekolah',
    greetings: [
      'Selamat datang di Kantin! Bibi Mei baru saja menyiapkan bento hangat dan susu stroberi.',
      'Hati-hati ya, ada kios hadiah gratis mencurigakan di ujung kantin!',
    ],
    chatTopics: [
      {
        label: 'Menu sehat favorit Mochi apa?',
        reply: 'Mochi suka susu stroberi, tapi ingat kucing tidak boleh makan makanan manis berlebihan ya!',
      },
      {
        label: 'Kenapa hadiah gratis bisa berbahaya?',
        reply: 'Penipu sering memancing anak-anak dengan iming-iming koin gratis agar mau memberi data pribadi.',
      },
    ],
    sideQuestId: 'sq-kantin-sehat',
  },
  npc_kak_sora: {
    id: 'npc_kak_sora',
    spriteId: 'npc_kak_sora',
    name: 'Kak Sora',
    role: 'Kakak Pembina Lab Komputer',
    greetings: [
      'Yo Kira! Selamat datang di Lab Komputer SD Sakura.',
      'Di sini kita belajar menjaga kata-kata yang sopan saat berkomunikasi di dunia maya.',
    ],
    chatTopics: [
      {
        label: 'Kalau ada teman mengejek di game?',
        reply: 'Jangan dibalas mengejek ya! Gunakan tombol blokir dan ceritakan ke orang tua atau guru.',
      },
      {
        label: 'Kegunaan Skill Map apa Kak?',
        reply: 'Setiap Kira Level Up, buka Peta Skill untuk mendapat kemampuan baru seperti Lompat Ganda!',
      },
    ],
    sideQuestId: 'sq-lab-cek',
  },
  char_ren: {
    id: 'char_ren',
    spriteId: 'char_ren',
    name: 'Ren',
    role: 'Sahabat Sekelas Kira',
    greetings: [
      'Hai Kira! Aku sudah sampai duluan nih. Mochi kelihatan senang sekali!',
      'Ayo kita selesaikan misi di ruangan ini bersama-sama!',
    ],
    chatTopics: [
      {
        label: 'Kamu sudah coba Fast Travel?',
        reply: 'Iya! Tekan tombol Peta di atas untuk melompat cepat ke ruangan atau pos yang sudah kita kunjungi.',
      },
      {
        label: 'Lihat riasan & topiku!',
        reply: 'Kira juga bisa ganti pita, topi kuning SD, bando kucing, sampai tas randoseru di menu Tas & Rias!',
      },
    ],
  },
  char_ibu: {
    id: 'char_ibu',
    spriteId: 'char_ibu',
    name: 'Ibu Kira',
    role: 'Orang Tua Kira',
    greetings: [
      'Semangat belajarnya, Kira sayang! Ibu selalu bangga melihatmu berhati-hati di dunia digital.',
    ],
    chatTopics: [
      {
        label: 'Ibu punya bekal untukku?',
        reply: 'Periksa meja kantin atau selesaikan misi dari Ibu Guru Hana untuk mengumpulkan item pemulih hati di tasmu!',
      },
    ],
  },
  char_ayah: {
    id: 'char_ayah',
    spriteId: 'char_ayah',
    name: 'Ayah Kira',
    role: 'Orang Tua Kira',
    greetings: [
      'Hati-hati di perjalanan ke kelas ya Kira! Jangan lupa kunci gembok sandimu kuat-kuat.',
    ],
    chatTopics: [
      {
        label: 'Ayah bisa melihat progresku?',
        reply: 'Tentu! Ayah dan Ibu bisa membuka menu Orang Tua kapan saja untuk melihat pencapaianmu.',
      },
    ],
  },
  npc_yuna: {
    id: 'npc_yuna',
    spriteId: 'npc_yuna',
    name: 'Yuna',
    role: 'Ketua Kelas 1-A',
    greetings: [
      'Hai Kira! Aku baru saja menata Globe Dunia dan Papan Prestasi di ujung ruang kelas.',
      'Ruang kelas kita sekarang lebih luas sampai ke pojok perpustakaan timur lho!',
    ],
    chatTopics: [
      {
        label: 'Apa isi Papan Prestasi itu?',
        reply: 'Di sana ada bintang penghargaan untuk anak-anak yang selalu menjaga sopan santun saat belajar online!',
      },
      {
        label: 'Bagaimana cara kerja Globe Dunia?',
        reply: 'Internet menghubungkan anak-anak di seluruh dunia, jadi kita harus selalu menjaga privasi di mana pun berada.',
      },
    ],
    sideQuestId: 'sq-yuna-kelas',
  },
  npc_perawat_sari: {
    id: 'npc_perawat_sari',
    spriteId: 'npc_perawat_sari',
    name: 'Perawat Sari',
    role: 'Penjaga UKS SD Sakura',
    greetings: [
      'Halo Kira! Jangan lupa minum air putih dan istirahatkan matamu setelah bermain gadget ya.',
      'Di lapangan bagian timur ada Trampolin Awan dan Air Mancur segar, tapi awas Bot Spam Mini!',
    ],
    chatTopics: [
      {
        label: 'Berapa lama waktu layar yang sehat?',
        reply: 'Setelah 20–30 menit melihat layar, lihatlah pemandangan hijau atau bermeditasi selama 20 detik agar mata tetap sehat!',
      },
      {
        label: 'Bot Spam Mini itu apa, Bu?',
        reply: 'Robot kecil pengirim pesan berulang yang mengganggu. Lompati kepalanya untuk mematikannya!',
      },
    ],
    sideQuestId: 'sq-sari-sehat',
  },
  npc_pustakawan_tama: {
    id: 'npc_pustakawan_tama',
    spriteId: 'npc_pustakawan_tama',
    name: 'Pak Tama',
    role: 'Pustakawan Sekolah Sakura',
    greetings: [
      'Selamat datang di pojok baca dan teknologi, Kira! Buku dan komputer bisa menjadi sahabat terbaik jika kita bijak.',
      'Di bagian timur kantin & lab ada banyak alat baru yang bisa kamu periksa!',
    ],
    chatTopics: [
      {
        label: 'Bagaimana membedakan berita fakta dan hoaks?',
        reply: 'Selalu cek apakah sumbernya tepercaya, tanyakan ke guru atau orang tua, dan jangan langsung percaya judul menghebohkan!',
      },
      {
        label: 'Apakah Robot Edukasi & Printer 3D aman?',
        reply: 'Aman sekali! Keduanya membantu murid belajar kreatif sambil tetap menghargai karya teman.',
      },
    ],
    sideQuestId: 'sq-tama-lab',
  },
  char_pipo: {
    id: 'char_pipo',
    spriteId: 'char_pipo',
    name: 'Pipo si Shiba',
    role: 'Sahabat Bermain Mochi',
    greetings: [
      'Guk guk! Halo Kira dan Mochi! Aku suka berlari di samping Air Mancur dan melompat di Trampolin Awan!',
    ],
    chatTopics: [
      {
        label: 'Kamu mau main bersama Mochi?',
        reply: 'Guk! Tentu! Jangan lupa pakai Gerakan Tari (F) atau Lompat di Trampolin untuk meraih bintang tinggi di udara!',
      },
      {
        label: 'Apa pesan rahasia Pipo?',
        reply: 'Kalau melihat pesan aneh atau kata kasar di layar, langsung panggil Ibu Guru atau Orang Tua ya! Guk!',
      },
    ],
  },
};

export const SKILL_NODES: SkillNodeDef[] = [
  {
    id: 'double_jump',
    name: 'Lompat Ganda',
    shortDesc: 'Kira bisa melompat 1 kali lagi di udara (isi ulang cepat 1.5 detik).',
    tier: 1,
    requiredLevel: 1,
    costSp: 1,
    cooldownSec: 1.5,
    color: 'bg-[#7DD3FC]',
  },
  {
    id: 'swift_step',
    name: 'Langkah Gesit',
    shortDesc: 'Aktifkan lari kilat +45% selama 2.5 detik dengan jejak kilau pastel.',
    tier: 1,
    requiredLevel: 2,
    costSp: 1,
    cooldownSec: 5,
    requires: ['double_jump'],
    color: 'bg-[#86EFAC]',
  },
  {
    id: 'meditasi_dalam',
    name: 'Meditasi Dalam',
    shortDesc: 'Lepaskan aura tenang: +18 EXP Meditasi & perisai singkat.',
    tier: 1,
    requiredLevel: 1,
    requiredMeditationLevel: 2,
    costSp: 1,
    cooldownSec: 8,
    color: 'bg-[#FBCFE8]',
  },
  {
    id: 'star_magnet',
    name: 'Magnet Bintang',
    shortDesc: 'Tarik semua Bintang Siber di sekitar Kira selama 3.5 detik!',
    tier: 2,
    requiredLevel: 2,
    costSp: 1,
    cooldownSec: 7,
    requires: ['double_jump'],
    color: 'bg-[#FDE047]',
  },
  {
    id: 'extra_heart',
    name: 'Perisai Hati (+1)',
    shortDesc: 'Maksimal 4 Hati & memulihkan 1 Hati saat ditekan atau siap!',
    tier: 2,
    requiredLevel: 3,
    costSp: 1,
    cooldownSec: 18,
    requires: ['swift_step'],
    color: 'bg-[#FF9EB5]',
  },
  {
    id: 'tari_angin',
    name: 'Tari Angin Nusantara',
    shortDesc: 'Serangan tari melepas gelombang angin jarak jauh!',
    tier: 2,
    requiredLevel: 2,
    requiredMeditationLevel: 2,
    costSp: 1,
    cooldownSec: 3,
    requires: ['meditasi_dalam'],
    color: 'bg-[#A7F3D0]',
  },
  {
    id: 'aura_stomp',
    name: 'Injak Super',
    shortDesc: 'Hentakan kejut menjinakkan musuh sekitar & memberi +25 EXP ekstra.',
    tier: 3,
    requiredLevel: 4,
    costSp: 2,
    cooldownSec: 4,
    requires: ['star_magnet'],
    color: 'bg-[#D8B4FE]',
  },
  {
    id: 'gelombang_teratai',
    name: 'Gelombang Teratai',
    shortDesc: 'Ledakan kelopak teratai 360° yang memberi +12 EXP Meditasi!',
    tier: 3,
    requiredLevel: 3,
    requiredMeditationLevel: 3,
    costSp: 2,
    cooldownSec: 6,
    requires: ['tari_angin'],
    color: 'bg-[#FDE68A]',
  },
  {
    id: 'sakura_glide',
    name: 'Sayap Sakura',
    shortDesc: 'Tahan Lompat di udara untuk melayang lembut (isi ulang 3 detik).',
    tier: 3,
    requiredLevel: 5,
    costSp: 2,
    cooldownSec: 3,
    requires: ['extra_heart', 'aura_stomp'],
    color: 'bg-[#FDBA74]',
  },
];

export const WEATHER_ORDER: WeatherId[] = ['surya', 'dewi_sri', 'bayu', 'kabut_semar'];

export const WEATHER_DATA: Record<WeatherId, WeatherDef> = {
  surya: {
    id: 'surya',
    name: 'Cerah Bathara Surya',
    deity: 'Bathara Surya',
    effectText: '+25% Daya Tari Kombo · +15% Bintang',
    skyTint: 'rgba(253, 224, 71, 0.14)',
    ambientOverlay: 'rgba(255, 245, 210, 0.10)',
    combatPowerMult: 1.25,
    meditationExpMult: 1.0,
    speedMult: 1.0,
    dropMult: 1.15,
    badgeBg: 'bg-[#FEF3C7] text-[#92400E]',
  },
  dewi_sri: {
    id: 'dewi_sri',
    name: 'Hujan Dewi Sri',
    deity: 'Dewi Sri',
    effectText: '+50% EXP Meditasi · Air Sungai Berkilau',
    skyTint: 'rgba(125, 211, 252, 0.22)',
    ambientOverlay: 'rgba(56, 189, 248, 0.14)',
    combatPowerMult: 1.0,
    meditationExpMult: 1.5,
    speedMult: 0.96,
    dropMult: 1.1,
    badgeBg: 'bg-[#DDF2FD] text-[#0369A1]',
  },
  bayu: {
    id: 'bayu',
    name: 'Angin Bayu',
    deity: 'Bathara Bayu',
    effectText: '+18% Kecepatan Gerak & Kelopak Sakura',
    skyTint: 'rgba(134, 239, 172, 0.16)',
    ambientOverlay: 'rgba(167, 243, 208, 0.10)',
    combatPowerMult: 1.1,
    meditationExpMult: 1.15,
    speedMult: 1.18,
    dropMult: 1.0,
    badgeBg: 'bg-[#DCFCE7] text-[#166534]',
  },
  kabut_semar: {
    id: 'kabut_semar',
    name: 'Kabut Semar',
    deity: 'Kyai Semar',
    effectText: '+35% EXP & Peluang Material · Lentera Menyala',
    skyTint: 'rgba(216, 180, 254, 0.25)',
    ambientOverlay: 'rgba(59, 47, 74, 0.22)',
    combatPowerMult: 1.15,
    meditationExpMult: 1.25,
    speedMult: 1.0,
    dropMult: 1.35,
    badgeBg: 'bg-[#F3E8FF] text-[#6B21A8]',
  },
};

export const ADAT_OUTFITS: AdatOutfitDef[] = [
  {
    id: 'seragam_sakura',
    name: 'Seragam Sakura',
    origin: 'Seragam Sekolah Musim Panas',
    bonusText: 'Seimbang untuk belajar & berpetualang',
    unlockLevel: 1,
    swatchPrimary: '#FFFFFF',
    swatchAccent: '#7DD3FC',
    meditationBonus: 0,
    dancePowerBonus: 0,
    speedBonus: 0,
  },
  {
    id: 'kebaya_jawa',
    name: 'Kebaya Pastel Jawa',
    origin: 'Jawa Tengah & Yogyakarta',
    bonusText: '+30% EXP Meditasi · +15% Skor Tari Kombo',
    unlockLevel: 1,
    swatchPrimary: '#FF9EB5',
    swatchAccent: '#C6996E',
    meditationBonus: 0.3,
    dancePowerBonus: 0.15,
    speedBonus: 0,
  },
  {
    id: 'kurung_melayu',
    name: 'Baju Kurung Mint',
    origin: 'Sumatra & Riau',
    bonusText: '+15% Kecepatan Lari · +15% Meditasi',
    unlockLevel: 2,
    swatchPrimary: '#86EFAC',
    swatchAccent: '#FDE047',
    meditationBonus: 0.15,
    dancePowerBonus: 0.1,
    speedBonus: 0.15,
  },
  {
    id: 'payas_bali',
    name: 'Payas Agung Ceria',
    origin: 'Bali',
    bonusText: '+35% Kekuatan Tari Kombo · Aura Keemasan',
    unlockLevel: 2,
    swatchPrimary: '#FDE047',
    swatchAccent: '#FF6B8B',
    meditationBonus: 0.1,
    dancePowerBonus: 0.35,
    speedBonus: 0.05,
  },
  {
    id: 'baju_bodo',
    name: 'Baju Bodo Nusantara',
    origin: 'Sulawesi Selatan',
    bonusText: '+25% Daya Tari · +25% EXP Meditasi',
    unlockLevel: 3,
    swatchPrimary: '#D8B4FE',
    swatchAccent: '#FDBA74',
    meditationBonus: 0.25,
    dancePowerBonus: 0.25,
    speedBonus: 0.08,
  },
];

export const MATERIALS_INFO: Record<MaterialId, MaterialDef> = {
  batu_surya: {
    id: 'batu_surya',
    name: 'Batu Surya',
    spriteId: 'mat_batu_surya',
    sourceHint: 'Diperoleh dari Relief Candi & kombo tari saat cerah.',
  },
  kristal_tirta: {
    id: 'kristal_tirta',
    name: 'Kristal Tirta',
    spriteId: 'mat_kristal_tirta',
    sourceHint: 'Diperoleh dari Relief Lapangan, sungai, & Hujan Dewi Sri.',
  },
  bambu_angin: {
    id: 'bambu_angin',
    name: 'Bambu Angin',
    spriteId: 'mat_bambu_angin',
    sourceHint: 'Diperoleh dari Peti Rahasia Legenda & Angin Bayu.',
  },
  mutiara_malam: {
    id: 'mutiara_malam',
    name: 'Mutiara Malam',
    spriteId: 'mat_mutiara_malam',
    sourceHint: 'Diperoleh dari Relief Kantin/Lab & Kabut Semar.',
  },
};

export const CRAFT_RECIPES: CraftRecipeDef[] = [
  {
    id: 'kipas_cendana',
    name: 'Kipas Tari Cendana',
    spriteId: 'wpn_kipas_cendana',
    desc: 'Kipas tari beraroma cendana yang menebarkan kelopak sakura.',
    bonusText: 'Jangkauan Tari 78px · Kekuatan +20%',
    attackRange: 78,
    attackPower: 1.2,
    meditationBonus: 0.1,
    ingredients: { batu_surya: 1, bambu_angin: 1 },
  },
  {
    id: 'selendang_bayu',
    name: 'Selendang Tari Bayu',
    spriteId: 'wpn_selendang_bayu',
    desc: 'Selendang sutra hijau mint penari angin yang super lincah.',
    bonusText: 'Jangkauan Tari 94px · Tiupan Angin',
    attackRange: 94,
    attackPower: 1.35,
    meditationBonus: 0.15,
    ingredients: { bambu_angin: 2, kristal_tirta: 1 },
  },
  {
    id: 'tongkat_teratai',
    name: 'Tongkat Teratai Tirta',
    spriteId: 'wpn_tongkat_teratai',
    desc: 'Tongkat suci teratai penenang hati saat bermeditasi.',
    bonusText: 'Jangkauan Tari 84px · +40% EXP Meditasi',
    attackRange: 84,
    attackPower: 1.25,
    meditationBonus: 0.4,
    ingredients: { kristal_tirta: 2, mutiara_malam: 1 },
  },
  {
    id: 'keris_cahaya',
    name: 'Keris Cahaya Bintang',
    spriteId: 'wpn_keris_cahaya',
    desc: 'Pusaka cahaya ramah anak hasil tempaan 4 unsur Nusantara.',
    bonusText: 'Jangkauan Tari 106px · Kekuatan +60%',
    attackRange: 106,
    attackPower: 1.6,
    meditationBonus: 0.3,
    ingredients: { batu_surya: 2, mutiara_malam: 1, kristal_tirta: 1 },
  },
];

export const RELIEF_PUZZLES: Record<StageId, ReliefPuzzleDef> = {
  kelas: {
    id: 'relief-kelas',
    stageId: 'kelas',
    title: 'Relief Cahaya Penjaga Data',
    storyClue:
      'Ukiran kuno berpesan: "Mulailah dengan Mentari Pagi (Surya), lindungi dengan Pintu Terkunci (Lentera), lalu tenangkan hati di atas Teratai (Padma)."',
    symbols: [
      { id: 'padma', label: 'Teratai Padma', emoji: '🪷', hint: 'Urutan ketiga' },
      { id: 'surya', label: 'Mentari Surya', emoji: '☀️', hint: 'Urutan pertama' },
      { id: 'lentera', label: 'Lentera Jaga', emoji: '🏮', hint: 'Urutan kedua' },
    ],
    correctOrder: ['surya', 'lentera', 'padma'],
    rewardExp: 55,
    rewardMedExp: 35,
    rewardMaterial: { id: 'batu_surya', qty: 1 },
  },
  lapangan: {
    id: 'relief-lapangan',
    stageId: 'lapangan',
    title: 'Relief Sungai Dewi Sri',
    storyClue:
      'Prasasti lapangan berbisik: "Air jernih (Tirta) menyuburkan Bambu Angin (Bayu), hingga mekarlah Bintang Kebaikan (Bintang)."',
    symbols: [
      { id: 'bintang', label: 'Bintang Kebaikan', emoji: '⭐', hint: 'Penutup harmoni' },
      { id: 'tirta', label: 'Tirta Dewi Sri', emoji: '💧', hint: 'Sumber pertama' },
      { id: 'bayu', label: 'Bambu Angin', emoji: '🎋', hint: 'Tumbuh kedua' },
    ],
    correctOrder: ['tirta', 'bayu', 'bintang'],
    rewardExp: 65,
    rewardMedExp: 40,
    rewardMaterial: { id: 'kristal_tirta', qty: 2 },
  },
  kantin: {
    id: 'relief-kantin',
    stageId: 'kantin',
    title: 'Relief Kewaspadaan Semar',
    storyClue:
      'Petunjuk relief kantin: "Saat Kabut Semar (Kabut) datang, nyalakan Lentera Jujur (Lentera), baru petik Bintang Hikmah (Bintang)."',
    symbols: [
      { id: 'lentera', label: 'Lentera Jujur', emoji: '🏮', hint: 'Menyinari kedua' },
      { id: 'kabut', label: 'Kabut Semar', emoji: '🌫️', hint: 'Datang pertama' },
      { id: 'bintang', label: 'Bintang Hikmah', emoji: '⭐', hint: 'Dipetik ketiga' },
    ],
    correctOrder: ['kabut', 'lentera', 'bintang'],
    rewardExp: 70,
    rewardMedExp: 45,
    rewardMaterial: { id: 'mutiara_malam', qty: 1 },
  },
  lab: {
    id: 'relief-lab',
    stageId: 'lab',
    title: 'Relief Empati Nusantara',
    storyClue:
      'Prasasti terakhir berbunyi: "Surya memberi hangat, Tirta menenangkan marah, Padma menyatukan persahabatan."',
    symbols: [
      { id: 'tirta', label: 'Tirta Penenang', emoji: '💧', hint: 'Langkah kedua' },
      { id: 'padma', label: 'Padma Sahabat', emoji: '🪷', hint: 'Puncak ketiga' },
      { id: 'surya', label: 'Surya Hangat', emoji: '☀️', hint: 'Awal pertama' },
    ],
    correctOrder: ['surya', 'tirta', 'padma'],
    rewardExp: 85,
    rewardMedExp: 55,
    rewardMaterial: { id: 'batu_surya', qty: 1 },
  },
};

export const LOCAL_LEGENDS: LocalLegendDef[] = [
  {
    id: 'leg-kelas',
    stageId: 'kelas',
    title: 'Legenda Bunga Sakura Sudut Kelas',
    folkloreText:
      'Konon, sebelum SD Sakura berdiri, ada taman meditasi kecil di sisi timur ruang kelas. Siapa pun yang duduk tenang bermeditasi di dekat pot sakura sudut kanan akan melihat kilau rahasia.',
    secretClue: 'Pergi ke pot bunga sakura di sebelah kanan Meja Guru (x ≈ 1900), lalu tekan MEDITASI (C).',
    secretLocationLabel: 'Pot Sakura Kanan Kelas',
    secretX: 1920,
    requiredAction: 'meditate',
    rewardMaterial: { id: 'bambu_angin', qty: 1 },
    rewardStars: 80,
  },
  {
    id: 'leg-lapangan',
    stageId: 'lapangan',
    title: 'Legenda Tarian di Pohon Sakura Kembar',
    folkloreText:
      'Penjaga sekolah bercerita bahwa kelopak sakura di pohon kedua lapangan selalu menari mengikuti langkah tari tradisional anak-anak yang riang gembira.',
    secretClue: 'Berdiri di bawah Pohon Sakura kedua dekat Sungai (x ≈ 1380), lalu lakukan TARI KOMBO (F).',
    secretLocationLabel: 'Pohon Sakura Kedua Lapangan',
    secretX: 1390,
    requiredAction: 'dance',
    rewardMaterial: { id: 'bambu_angin', qty: 2 },
    rewardStars: 95,
  },
  {
    id: 'leg-kantin',
    stageId: 'kantin',
    title: 'Legenda Mata Air Kantin Selatan',
    folkloreText:
      'Di balik mesin minuman ujung kantin, konon terdapat aliran air jernih Dewi Sri yang menenangkan rasa gugup sebelum ujian.',
    secretClue: 'Pergi ke dekat Mesin Minuman paling kanan (x ≈ 1970) dan lakukan MEDITASI (C).',
    secretLocationLabel: 'Mesin Minuman Ujung Kantin',
    secretX: 1965,
    requiredAction: 'meditate',
    rewardMaterial: { id: 'kristal_tirta', qty: 1 },
    rewardStars: 110,
  },
  {
    id: 'leg-lab',
    stageId: 'lab',
    title: 'Legenda Tarian Cahaya di Lab TIK',
    folkloreText:
      'Kak Sora menemukan catatan tua: ketika tarian kebaikan digelar di depan Stasiun Empati menuju ruang akhir, cahaya bintang legendaris akan muncul.',
    secretClue: 'Berdiri di Lorong Cahaya dekat Lentera Lab TIK (x ≈ 1940), lalu lakukan TARI KOMBO (F).',
    secretLocationLabel: 'Lorong Cahaya Lab TIK',
    secretX: 1940,
    requiredAction: 'dance',
    rewardMaterial: { id: 'mutiara_malam', qty: 2 },
    rewardStars: 130,
  },
];

export const MAKEUP_ITEMS: MakeupDef[] = [
  { id: 'none', name: 'Natural Alami', desc: 'Tampilan polos segar pagi hari.', swatch: '#FFE0C8', unlockLevel: 1 },
  { id: 'sakura_blush', name: 'Pipi Sakura', desc: 'Perona pipi merah muda lembut.', swatch: '#FF9EB5', unlockLevel: 1 },
  { id: 'peach_blush', name: 'Pipi Persik', desc: 'Rona pipi oranye persik ceria.', swatch: '#FDBA74', unlockLevel: 2 },
  { id: 'star_cheek', name: 'Stiker Bintang Pipi', desc: 'Stiker bintang kuning mungil di pipi Kira!', swatch: '#FDE047', unlockLevel: 3 },
];

export const HEAD_ACCESSORIES: HeadAccessoryDef[] = [
  { id: 'sakura_clip', name: 'Jepit Pita Sakura', bonusText: 'Aksesoris default manis Kira', unlockLevel: 1 },
  { id: 'yellow_cap', name: 'Topi Kuning SD', bonusText: '+15% EXP dari setiap bintang & misi', unlockLevel: 1 },
  { id: 'cat_ears', name: 'Bando Kucing Mochi', bonusText: '+10% Kecepatan jalan di semua stage', unlockLevel: 2 },
];

export const GLASSES_ACCESSORIES: GlassesAccessoryDef[] = [
  { id: 'none', name: 'Tanpa Kacamata', bonusText: 'Penglihatan standar', unlockLevel: 1 },
  { id: 'cyber_glasses', name: 'Kacamata Pintar Siber', bonusText: 'Jangkauan periksa benda lebih luas', unlockLevel: 2 },
];

export const BAG_ACCESSORIES: BagAccessoryDef[] = [
  { id: 'none', name: 'Tanpa Tas Punggung', bonusText: 'Ringan saat berlari', unlockLevel: 1 },
  { id: 'randoseru_pink', name: 'Randoseru Sakura', bonusText: '+5 Bintang ekstra tiap item koleksi', unlockLevel: 1 },
  { id: 'randoseru_sky', name: 'Randoseru Biru Langit', bonusText: '+10 EXP ekstra tiap item koleksi', unlockLevel: 3 },
];

export const CONSUMABLE_ITEMS: Record<ConsumableId, ConsumableDef> = {
  kantin_bento: {
    id: 'kantin_bento',
    name: 'Nampan Bento Sehat',
    effectText: 'Memulihkan +1 Hati Nyawa Kira langsung di stage.',
    spriteId: 'kantin_bento',
  },
  kantin_susu: {
    id: 'kantin_susu',
    name: 'Susu Stroberi Segar',
    effectText: 'Memberi +35 EXP instan untuk mempercepat Level Up!',
    spriteId: 'kantin_susu',
  },
  kantin_jus: {
    id: 'kantin_jus',
    name: 'Jus Jeruk Energi',
    effectText: 'Mengaktifkan Lari Super cepat selama 12 detik!',
    spriteId: 'kantin_jus',
  },
  perisai_jimat: {
    id: 'perisai_jimat',
    name: 'Jimat Perisai Siber',
    effectText: 'Melindungi Kira (kebal gangguan) selama 10 detik!',
    spriteId: 'lapangan_perisai_terminal',
  },
};

export const STAGE_WAYPOINTS: FastTravelWaypoint[] = [
  { id: 'wp-kelas-awal', stageId: 'kelas', name: 'Pintu Kelas 1-A', x: 110 },
  { id: 'wp-kelas-tengah', stageId: 'kelas', name: 'Rak Buku & Loker', x: 1380 },
  { id: 'wp-kelas-timur', stageId: 'kelas', name: 'Pojok Baca Yuna & Globe', x: 2680 },
  { id: 'wp-kelas-misi', stageId: 'kelas', name: 'Meja Guru (Kotak Rahasia)', x: 3820 },

  { id: 'wp-lap-awal', stageId: 'lapangan', name: 'Gerbang Sekolah', x: 145 },
  { id: 'wp-lap-tengah', stageId: 'lapangan', name: 'Sungai Dewi Sri & Ayunan', x: 1120 },
  { id: 'wp-lap-timur', stageId: 'lapangan', name: 'Arena Trampolin & Gawang', x: 2740 },
  { id: 'wp-lap-misi', stageId: 'lapangan', name: 'Stasiun Perisai Sandi', x: 4080 },

  { id: 'wp-kan-awal', stageId: 'kantin', name: 'Konter Kantin', x: 140 },
  { id: 'wp-kan-tengah', stageId: 'kantin', name: 'Meja Makan & Vending', x: 1290 },
  { id: 'wp-kan-timur', stageId: 'kantin', name: 'Gerobak Es Krim & Air Mancur', x: 2680 },
  { id: 'wp-kan-misi', stageId: 'kantin', name: 'Kios Pop-Up Phishing', x: 3920 },

  { id: 'wp-lab-awal', stageId: 'lab', name: 'Meja Komputer Awal', x: 120 },
  { id: 'wp-lab-tengah', stageId: 'lab', name: 'Rak Server Sekolah', x: 1410 },
  { id: 'wp-lab-timur', stageId: 'lab', name: 'Zona Robot & Printer 3D', x: 2780 },
  { id: 'wp-lab-misi', stageId: 'lab', name: 'Stasiun Pemancar Empati', x: 4020 },
];

export const DEFAULT_STAGE_CARDS: Record<StageId, MissionCardItem[]> = {
  kelas: [
    { id: 'c-k1', label: 'Alamat Rumah', emoji: '🏠', category: 'PRIVATE', hint: 'Rumahmu harus tetap rahasia!' },
    { id: 'c-k2', label: 'Nama Sekolah', emoji: '🏫', category: 'PRIVATE', hint: 'Jangan sebut lokasi sekolah ke orang asing.' },
    { id: 'c-k3', label: 'Hobi Menggambar', emoji: '🎨', category: 'PUBLIC', hint: 'Boleh diceritakan ke teman baru!' },
    { id: 'c-k4', label: 'Warna Favorit', emoji: '🌈', category: 'PUBLIC', hint: 'Aman dibagikan untuk mencari teman!' },
  ],
  lapangan: [
    { id: 'c-l1', label: 'Huruf Besar & Kecil', emoji: '🔤', category: 'TOKEN', hint: 'Campur huruf agar sandi kuat!' },
    { id: 'c-l2', label: 'Angka Rahasia', emoji: '🔢', category: 'TOKEN', hint: 'Tambahkan angka selain tanggal lahir.' },
    { id: 'c-l3', label: 'Simbol Ajaib', emoji: '✨', category: 'TOKEN', hint: 'Simbol seperti #!$ bikin perisai penuh!' },
    { id: 'c-l4', label: 'Gembok Bintang', emoji: '🔐', category: 'TOKEN', hint: 'Kunci sandi jangan dibagi ke orang asing!' },
  ],
  kantin: [
    { id: 'c-c1', label: '999.000 Koin Gratis!', emoji: '🎣', category: 'TRAP', hint: 'Ini kail pencuri data (Phishing)!' },
    { id: 'c-c2', label: 'Bento Ibu Kantin', emoji: '🍱', category: 'SAFE', hint: 'Makanan sehat resmi dari Bibi Mei, aman!' },
    { id: 'c-c3', label: 'Klik & Isi Alamat!', emoji: '⚠️', category: 'TRAP', hint: 'Jebakan! Hadiah asli tidak minta alamat rumah.' },
  ],
  lab: [
    { id: 'c-x1', label: 'Kamu lambat!', emoji: '🌩️', category: 'BAD_WORD', hint: 'Ubah menjadi ucapan ramah!', goodWord: 'Semangat terus!' },
    { id: 'c-x2', label: 'Gak bisa main!', emoji: '💢', category: 'BAD_WORD', hint: 'Ajak teman bermain bersama!', goodWord: 'Ayo main bareng!' },
    { id: 'c-x3', label: 'Cupu ah!', emoji: '☁️', category: 'BAD_WORD', hint: 'Beri pujian tulus ke teman!', goodWord: 'Kamu hebat!' },
  ],
};

export function getResolvedKiraName(rpgState: PlayerRpgState): string {
  return rpgState.customKiraName?.trim() || 'Kira';
}

export function getResolvedMochiName(rpgState: PlayerRpgState): string {
  return rpgState.customMochiName?.trim() || 'Mochi';
}

export function getResolvedNpcProfile(npcId: string, rpgState: PlayerRpgState): NpcProfile | null {
  const base = NPC_PROFILES[npcId];
  if (!base) return null;
  const ov = rpgState.customNpcs?.[npcId];
  if (!ov) return base;
  return {
    ...base,
    name: ov.name?.trim() || base.name,
    role: ov.role?.trim() || base.role,
    greetings: ov.greetings && ov.greetings.length > 0 ? ov.greetings : base.greetings,
    chatTopics: ov.chatTopics && ov.chatTopics.length > 0 ? ov.chatTopics : base.chatTopics,
  };
}

export function getResolvedMainQuest(stageId: StageId, rpgState: PlayerRpgState): MainQuestStepDef {
  const base = MAIN_QUEST_STEPS.find((m) => m.stageId === stageId) || MAIN_QUEST_STEPS[0];
  const ov = rpgState.customMainQuests?.[stageId];
  if (!ov) return base;
  return {
    ...base,
    title: ov.title?.trim() || base.title,
    objective: ov.objective?.trim() || base.objective,
    targetName: ov.targetName?.trim() || base.targetName,
    rewardExp: typeof ov.rewardExp === 'number' ? ov.rewardExp : base.rewardExp,
    rewardStars: typeof ov.rewardStars === 'number' ? ov.rewardStars : base.rewardStars,
  };
}

export function getResolvedSideQuest(questId: string, rpgState: PlayerRpgState): SideQuestDef | undefined {
  const base = SIDE_QUESTS.find((q) => q.id === questId);
  if (!base) return undefined;
  const ov = rpgState.customSideQuests?.[questId];
  if (!ov) return base;
  return {
    ...base,
    ...ov,
    title: ov.title?.trim() || base.title,
    description: ov.description?.trim() || base.description,
    giverName: ov.giverName?.trim() || base.giverName,
  };
}

export function getResolvedStageCards(stageId: StageId, rpgState: PlayerRpgState): MissionCardItem[] {
  const custom = rpgState.customMainQuests?.[stageId]?.cards;
  if (custom && custom.length > 0) return custom;
  return DEFAULT_STAGE_CARDS[stageId];
}

export const INITIAL_RPG_STATE: PlayerRpgState = {
  level: 1,
  exp: 0,
  meditationLevel: 1,
  meditationExp: 0,
  skillPoints: 1, // Start with 1 SP so kids can try unlocking Double Jump right away or after leveling up!
  unlockedSkills: [],
  visitedStages: ['kelas'],
  completedStages: [],
  discoveredWaypoints: ['wp-kelas-awal'],
  activeSideQuests: [],
  completedSideQuests: [],
  sideQuestProgress: {},
  equippedMakeup: 'sakura_blush',
  equippedHead: 'sakura_clip',
  equippedGlasses: 'none',
  equippedBag: 'randoseru_pink',
  equippedAdat: 'seragam_sakura',
  equippedWeapon: 'none',
  craftedWeapons: [],
  materials: {
    batu_surya: 1,
    kristal_tirta: 0,
    bambu_angin: 1,
    mutiara_malam: 0,
  },
  solvedReliefs: [],
  readLegends: [],
  discoveredSecrets: [],
  inventory: {
    kantin_bento: 1,
    kantin_susu: 1,
    kantin_jus: 0,
    perisai_jimat: 0,
  },
  totalStars: 0,
  bossTrophies: [],
  bestSurvivalSec: 0,
  customKiraName: 'Kira',
  customMochiName: 'Mochi',
  customNpcs: {},
  customMainQuests: {},
  customSideQuests: {},
};
