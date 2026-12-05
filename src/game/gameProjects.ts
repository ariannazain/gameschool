import { AdatOutfitId, HeadAccessoryId } from './rpgTypes';

export const GAME_PROJECTS_STORAGE_KEY = 'kira_game_projects_v1';
export const ARCADE_RECORDS_STORAGE_KEY = 'kira_arcade_records_v1';

export type CoverThemeId = 'sakura_ceria' | 'petualang_rimba' | 'kerajaan_candi' | 'arena_siber';
export type ProjectHudMode = 'pure_arcade' | 'rpg_sakura';

export interface CoverThemePreset {
  id: CoverThemeId;
  name: string;
  gradientClass: string;
  accentHex: string;
  badgeText: string;
}

export const COVER_THEMES: CoverThemePreset[] = [
  {
    id: 'sakura_ceria',
    name: 'Sakura Ceria',
    gradientClass: 'from-[#FFE4EC] via-[#FFF8ED] to-[#DDF2FD]',
    accentHex: '#FF6B8B',
    badgeText: 'Petualangan Ceria',
  },
  {
    id: 'petualang_rimba',
    name: 'Rimba Tropis',
    gradientClass: 'from-[#DCFCE7] via-[#FEF9C3] to-[#BAE6FD]',
    accentHex: '#16A34A',
    badgeText: 'Ekspedisi Alam',
  },
  {
    id: 'kerajaan_candi',
    name: 'Senja Candi',
    gradientClass: 'from-[#FFEDD5] via-[#FEF3C7] to-[#FDE8D7]',
    accentHex: '#EA580C',
    badgeText: 'Legenda Nusantara',
  },
  {
    id: 'arena_siber',
    name: 'Arena Siber',
    gradientClass: 'from-[#E0F2FE] via-[#EDE9FE] to-[#FCE7F3]',
    accentHex: '#7C3AED',
    badgeText: 'Aksi Platformer',
  },
];

export const HERO_OUTFIT_TINTS: Array<{ id: string; name: string; hex: string }> = [
  { id: 'default', name: 'Bawaan', hex: '' },
  { id: 'sakura', name: 'Merah Muda', hex: '#FF6B8B' },
  { id: 'emas', name: 'Emas Juara', hex: '#F59E0B' },
  { id: 'emerald', name: 'Hijau Mint', hex: '#10B981' },
  { id: 'biru', name: 'Biru Langit', hex: '#0EA5E9' },
  { id: 'ungu', name: 'Ungu Lavender', hex: '#A855F7' },
];

export interface GameProjectHeroConfig {
  heroName: string;
  petName: string;
  adat?: AdatOutfitId;
  head?: HeadAccessoryId;
  outfitTintHex?: string;
  petTintHex?: string;
}

export interface GameProjectStageRef {
  worldId: string;
  titleOverride?: string;
}

export interface GameProjectEntry {
  id: string;
  title: string;
  tagline: string;
  author: string;
  coverThemeId: CoverThemeId;
  hudMode?: ProjectHudMode;
  isDemo?: boolean;
  category?: string;
  hero: GameProjectHeroConfig;
  stages: GameProjectStageRef[];
  updatedAt: number;
}

export interface ArcadeRecordEntry {
  bestScore: number;
  bestTimeMs: number | null;
  completedRuns: number;
  lastPlayedAt: number;
  stageBestTimes: Record<string, number>;
}

export type ArcadeRecordStore = Record<string, ArcadeRecordEntry>;

export function loadGameProjects(): GameProjectEntry[] {
  try {
    const raw = localStorage.getItem(GAME_PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGameProjects(projects: GameProjectEntry[]): void {
  try {
    localStorage.setItem(GAME_PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadArcadeRecords(): ArcadeRecordStore {
  try {
    const raw = localStorage.getItem(ARCADE_RECORDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ArcadeRecordStore) : {};
  } catch {
    return {};
  }
}

export function saveArcadeRecords(records: ArcadeRecordStore): void {
  try {
    localStorage.setItem(ARCADE_RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatSpeedrunTime(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms <= 0) {
    return '--:--.-';
  }
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${tenths}`;
}

export function createDefaultGameProject(
  title = 'Petualangan Baruku',
  author = 'Kreator',
  initialWorldIds: string[] = []
): GameProjectEntry {
  const uid = `proj-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
  return {
    id: uid,
    title: title.trim() || 'Petualangan Baruku',
    tagline: 'Lompati rintangan, temukan rahasia, dan taklukkan semua stage!',
    author: author.trim() || 'Kreator',
    coverThemeId: 'sakura_ceria',
    hudMode: 'pure_arcade',
    category: 'Petualangan',
    hero: {
      heroName: 'Kira',
      petName: 'Mochi',
      adat: 'seragam_sakura',
      head: 'sakura_clip',
      outfitTintHex: '',
      petTintHex: '',
    },
    stages: initialWorldIds.map((worldId) => ({ worldId })),
    updatedAt: Date.now(),
  };
}
