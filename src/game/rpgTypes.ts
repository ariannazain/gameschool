import { StageId } from './levels';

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
  requires?: SkillId[];
  color: string;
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
}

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
};

export const SKILL_NODES: SkillNodeDef[] = [
  {
    id: 'double_jump',
    name: 'Lompat Ganda',
    shortDesc: 'Kira bisa melompat 1 kali lagi di udara untuk meraih bintang tinggi!',
    tier: 1,
    requiredLevel: 1,
    costSp: 1,
    color: 'bg-[#7DD3FC]',
  },
  {
    id: 'swift_step',
    name: 'Langkah Gesit',
    shortDesc: 'Kecepatan lari Kira bertambah +22% dengan jejak kilau pastel.',
    tier: 1,
    requiredLevel: 2,
    costSp: 1,
    requires: ['double_jump'],
    color: 'bg-[#86EFAC]',
  },
  {
    id: 'meditasi_dalam',
    name: 'Meditasi Dalam',
    shortDesc: 'Menyerap +50% EXP Meditasi lebih cepat & memulihkan ketenangan batin.',
    tier: 1,
    requiredLevel: 1,
    requiredMeditationLevel: 2,
    costSp: 1,
    color: 'bg-[#FBCFE8]',
  },
  {
    id: 'star_magnet',
    name: 'Magnet Bintang',
    shortDesc: 'Bintang Siber di sekitar Kira otomatis tertarik mendekat!',
    tier: 2,
    requiredLevel: 2,
    costSp: 1,
    requires: ['double_jump'],
    color: 'bg-[#FDE047]',
  },
  {
    id: 'extra_heart',
    name: 'Perisai Hati (+1)',
    shortDesc: 'Menambah batas nyawa maksimal Kira dari 3 menjadi 4 Hati!',
    tier: 2,
    requiredLevel: 3,
    costSp: 1,
    requires: ['swift_step'],
    color: 'bg-[#FF9EB5]',
  },
  {
    id: 'tari_angin',
    name: 'Tari Angin Nusantara',
    shortDesc: 'Memperpanjang jendela kombo tarian & melepas gelombang angin lebih jauh!',
    tier: 2,
    requiredLevel: 2,
    requiredMeditationLevel: 2,
    costSp: 1,
    requires: ['meditasi_dalam'],
    color: 'bg-[#A7F3D0]',
  },
  {
    id: 'aura_stomp',
    name: 'Injak Super',
    shortDesc: 'Mendapat +25 EXP ekstra setiap menjinakkan gangguan siber.',
    tier: 3,
    requiredLevel: 4,
    costSp: 2,
    requires: ['star_magnet'],
    color: 'bg-[#D8B4FE]',
  },
  {
    id: 'gelombang_teratai',
    name: 'Gelombang Teratai',
    shortDesc: 'Serangan Tari ke-3 memancarkan ledakan kelopak teratai yang memberi +10 EXP Meditasi!',
    tier: 3,
    requiredLevel: 3,
    requiredMeditationLevel: 3,
    costSp: 2,
    requires: ['tari_angin'],
    color: 'bg-[#FDE68A]',
  },
  {
    id: 'sakura_glide',
    name: 'Sayap Sakura',
    shortDesc: 'Tahan tombol Lompat di udara untuk melayang turun dengan lembut!',
    tier: 3,
    requiredLevel: 5,
    costSp: 2,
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
    secretClue: 'Berdiri di antara Stasiun Empati & Ibu Kira (x ≈ 1940), lalu lakukan TARI KOMBO (F).',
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
  { id: 'wp-kelas-tengah', stageId: 'kelas', name: 'Rak Buku & Loker', x: 900 },
  { id: 'wp-kelas-misi', stageId: 'kelas', name: 'Meja Guru (Kotak Rahasia)', x: 1680 },

  { id: 'wp-lap-awal', stageId: 'lapangan', name: 'Gerbang Sekolah', x: 145 },
  { id: 'wp-lap-tengah', stageId: 'lapangan', name: 'Sungai & Arena Ayunan', x: 1060 },
  { id: 'wp-lap-misi', stageId: 'lapangan', name: 'Stasiun Perisai Sandi', x: 1810 },

  { id: 'wp-kan-awal', stageId: 'kantin', name: 'Konter Kantin', x: 140 },
  { id: 'wp-kan-tengah', stageId: 'kantin', name: 'Meja Makan & Vending', x: 890 },
  { id: 'wp-kan-misi', stageId: 'kantin', name: 'Kios Pop-Up Phishing', x: 1660 },

  { id: 'wp-lab-awal', stageId: 'lab', name: 'Meja Komputer Awal', x: 120 },
  { id: 'wp-lab-tengah', stageId: 'lab', name: 'Rak Server Sekolah', x: 1360 },
  { id: 'wp-lab-misi', stageId: 'lab', name: 'Stasiun Pemancar Empati', x: 1730 },
];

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
};
