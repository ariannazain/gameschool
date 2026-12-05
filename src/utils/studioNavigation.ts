import { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Gamepad2,
  Grid3X3,
  Hammer,
  Layers,
  Music,
  PackageOpen,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Wand2,
} from 'lucide-react';

export type DisplayOrientationMode = 'auto' | 'landscape' | 'portrait';
export type ResolvedOrientation = 'landscape' | 'portrait';
export type WorkspaceRole = 'gamer' | 'developer';

const ORIENTATION_STORAGE_KEY = 'rinjani_orientation_mode_v1';
const WORKSPACE_ROLE_STORAGE_KEY = 'rinjani_workspace_role_v1';
const DEV_PIN_STORAGE_KEY = 'rinjani_dev_pin_v1';
export const DEFAULT_DEV_PIN = '1234';

export function loadWorkspaceRole(): WorkspaceRole {
  try {
    const raw = localStorage.getItem(WORKSPACE_ROLE_STORAGE_KEY);
    if (raw === 'developer' || raw === 'gamer') return raw;
  } catch {
    // Ignore storage read failure
  }
  return 'gamer';
}

export function saveWorkspaceRole(role: WorkspaceRole) {
  try {
    localStorage.setItem(WORKSPACE_ROLE_STORAGE_KEY, role);
  } catch {
    // Ignore storage write failure
  }
}

export function loadDeveloperPin(): string {
  try {
    const raw = localStorage.getItem(DEV_PIN_STORAGE_KEY);
    if (raw && raw.trim().length >= 4) return raw.trim();
  } catch {
    // Ignore storage read failure
  }
  return DEFAULT_DEV_PIN;
}

export function saveDeveloperPin(nextPin: string): string {
  const cleaned = nextPin.replace(/\D/g, '').slice(0, 6);
  const valid = cleaned.length >= 4 ? cleaned : DEFAULT_DEV_PIN;
  try {
    localStorage.setItem(DEV_PIN_STORAGE_KEY, valid);
  } catch {
    // Ignore storage write failure
  }
  return valid;
}

export function verifyDeveloperPin(input: string): boolean {
  return input.trim() === loadDeveloperPin();
}

export function loadOrientationMode(): DisplayOrientationMode {
  try {
    const raw = localStorage.getItem(ORIENTATION_STORAGE_KEY);
    if (raw === 'landscape' || raw === 'portrait' || raw === 'auto') return raw;
  } catch {
    // Ignore storage read failure
  }
  return 'auto';
}

export function saveOrientationMode(mode: DisplayOrientationMode) {
  try {
    localStorage.setItem(ORIENTATION_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write failure
  }
}

export function getNextOrientationMode(mode: DisplayOrientationMode): DisplayOrientationMode {
  if (mode === 'auto') return 'landscape';
  if (mode === 'landscape') return 'portrait';
  return 'auto';
}

export function getOrientationShortLabel(mode: DisplayOrientationMode): string {
  if (mode === 'landscape') return 'LAND';
  if (mode === 'portrait') return 'PORT';
  return 'AUTO';
}

export function useResolvedOrientation(mode: DisplayOrientationMode): {
  resolvedOrientation: ResolvedOrientation;
  isPortrait: boolean;
  isDesktopViewport: boolean;
} {
  const [dims, setDims] = useState(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 720 }
  );

  useEffect(() => {
    const handleResize = () => {
      setDims({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const autoOrientation: ResolvedOrientation = dims.w >= dims.h ? 'landscape' : 'portrait';
  const resolvedOrientation: ResolvedOrientation =
    mode === 'auto' ? autoOrientation : mode;

  return {
    resolvedOrientation,
    isPortrait: resolvedOrientation === 'portrait',
    isDesktopViewport: dims.w >= 640,
  };
}

export type StudioFeatureId =
  | 'studio_create'
  | 'arcade_play'
  | 'demo_story'
  | 'pixel_art'
  | 'import_cartridge'
  | 'asset_gallery'
  | 'studio_projects'
  | 'studio_rules'
  | 'studio_theme'
  | 'studio_template'
  | 'parent_info';

export type FeatureCategory = 'Utama' | 'Alat Studio' | 'Lainnya';

export interface StudioFeatureItem {
  id: StudioFeatureId;
  label: string;
  hint: string;
  category: FeatureCategory;
  keywords: string[];
  icon: LucideIcon;
  bgClass: string;
  iconColorClass: string;
  primaryHome?: boolean;
  developerOnly?: boolean;
}

/**
 * Registri terpusat fitur RinjaniPixel.
 * Setiap fitur memakai ikon Lucide yang UNIK (nol duplikasi antar menu/fitur).
 */
export const STUDIO_FEATURES: StudioFeatureItem[] = [
  {
    id: 'studio_create',
    label: 'Buat Level',
    hint: 'Rakit peta, platform & musuh',
    category: 'Utama',
    keywords: ['buat', 'editor', 'studio', 'level', 'dunia', 'peta', 'platform'],
    icon: Hammer,
    bgClass: 'bg-[#CCFBF1] hover:bg-[#99F6E4]',
    iconColorClass: 'text-[#0F766E]',
    primaryHome: true,
    developerOnly: true,
  },
  {
    id: 'arcade_play',
    label: 'Main Game',
    hint: 'Etalase karya & speedrun',
    category: 'Utama',
    keywords: ['main', 'arcade', 'etalase', 'karya', 'speedrun', 'game'],
    icon: Gamepad2,
    bgClass: 'bg-[#FDE047] hover:bg-[#FACC15]',
    iconColorClass: 'text-[#3B2F4A]',
    primaryHome: true,
    developerOnly: false,
  },
  {
    id: 'demo_story',
    label: 'Demo Cerita',
    hint: 'Mainkan 4 stage cerita demo',
    category: 'Utama',
    keywords: ['demo', 'cerita', 'sakura', 'sekolah', 'rpg', 'stage'],
    icon: BookOpen,
    bgClass: 'bg-[#FFE4EC] hover:bg-[#FFCDD9]',
    iconColorClass: 'text-[#BE185D]',
    primaryHome: true,
    developerOnly: false,
  },
  {
    id: 'pixel_art',
    label: 'Pixel Art',
    hint: 'Gambar karakter & blok 16x16',
    category: 'Utama',
    keywords: ['pixel', 'gambar', 'sprite', 'blok', 'karakter', 'lukis'],
    icon: Grid3X3,
    bgClass: 'bg-[#EDE9FE] hover:bg-[#DDD6FE]',
    iconColorClass: 'text-[#6D28D9]',
    primaryHome: true,
    developerOnly: true,
  },
  {
    id: 'import_cartridge',
    label: 'Impor File',
    hint: 'Muat kartrid atau kode game',
    category: 'Utama',
    keywords: ['impor', 'import', 'kartrid', 'file', 'kode', 'bagikan'],
    icon: PackageOpen,
    bgClass: 'bg-[#BAE6FD] hover:bg-[#7DD3FC]',
    iconColorClass: 'text-[#0369A1]',
    primaryHome: true,
    developerOnly: true,
  },
  {
    id: 'asset_gallery',
    label: 'Galeri Aset',
    hint: 'Lihat & unduh sprite PNG',
    category: 'Utama',
    keywords: ['aset', 'galeri', 'sprite', 'png', 'unduh', 'gambar'],
    icon: Shapes,
    bgClass: 'bg-[#FEF3C7] hover:bg-[#FDE68A]',
    iconColorClass: 'text-[#B45309]',
    primaryHome: true,
    developerOnly: true,
  },
  {
    id: 'studio_projects',
    label: 'Kampanye',
    hint: 'Gabung stage & sampul game',
    category: 'Alat Studio',
    keywords: ['kampanye', 'proyek', 'sampul', 'multi level', 'cover', 'stage'],
    icon: Layers,
    bgClass: 'bg-[#FCE7F3] hover:bg-[#FBCFE8]',
    iconColorClass: 'text-[#DB2777]',
    developerOnly: true,
  },
  {
    id: 'studio_rules',
    label: 'Aturan',
    hint: 'Nyawa, gravitasi & menang',
    category: 'Alat Studio',
    keywords: ['aturan', 'nyawa', 'gravitasi', 'lompat', 'menang', 'boss', 'fisika'],
    icon: SlidersHorizontal,
    bgClass: 'bg-[#FFEDD5] hover:bg-[#FED7AA]',
    iconColorClass: 'text-[#C2410C]',
    developerOnly: true,
  },
  {
    id: 'studio_theme',
    label: 'Tema & BGM',
    hint: 'Langit, musik & dunia bebas',
    category: 'Alat Studio',
    keywords: ['tema', 'bgm', 'musik', 'suara', 'langit', 'unlimited', 'kamera'],
    icon: Music,
    bgClass: 'bg-[#E0F2FE] hover:bg-[#BAE6FD]',
    iconColorClass: 'text-[#0284C7]',
    developerOnly: true,
  },
  {
    id: 'studio_template',
    label: 'Template',
    hint: 'Mulai cepat dari pola level',
    category: 'Alat Studio',
    keywords: ['template', 'pemula', 'baru', 'dunia baru', 'contoh'],
    icon: Wand2,
    bgClass: 'bg-[#DCFCE7] hover:bg-[#BBF7D0]',
    iconColorClass: 'text-[#15803D]',
    developerOnly: true,
  },
  {
    id: 'parent_info',
    label: 'Info',
    hint: 'Catatan pendamping & progres',
    category: 'Lainnya',
    keywords: ['info', 'orang tua', 'pendamping', 'bantuan', 'portal'],
    icon: ShieldCheck,
    bgClass: 'bg-[#F3EDF7] hover:bg-[#E7DDF0]',
    iconColorClass: 'text-[#49639E]',
    developerOnly: true,
  },
];

export const PRIMARY_HOME_FEATURES = STUDIO_FEATURES.filter((f) => f.primaryHome);
export const GAMER_HOME_FEATURES = STUDIO_FEATURES.filter((f) => !f.developerOnly);
