export const CUSTOM_SPRITES_STORAGE_KEY = 'kira_custom_sprites_v1';

export type CustomSpriteRole = 'solid_block' | 'one_way' | 'prop' | 'collectible' | 'enemy';

export interface CustomSpriteDef {
  id: string;
  name: string;
  role: CustomSpriteRole;
  frames: string[][][]; // 1..2 frames, each 16x16 grid of hex colors or '' (transparent)
  updatedAt: number;
}

export const CUSTOM_SPRITE_ROLE_LABELS: Record<CustomSpriteRole, string> = {
  solid_block: 'Blok Solid (Pijakan)',
  one_way: 'Platform Satu Arah',
  prop: 'Dekorasi / Properti',
  collectible: 'Item Koleksi (+Bintang)',
  enemy: 'Musuh Patroli',
};

export const PIXEL_EDITOR_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Garis Gelap', hex: '#3B2F4A' },
  { name: 'Putih Salju', hex: '#FFFFFF' },
  { name: 'Krem Hangat', hex: '#FFF4E6' },
  { name: 'Kulit Pastel', hex: '#FFE0C8' },
  { name: 'Sakura Muda', hex: '#FF9EB5' },
  { name: 'Merah Koral', hex: '#FF6B8B' },
  { name: 'Merah Berry', hex: '#DC2626' },
  { name: 'Oranye Persik', hex: '#FB923C' },
  { name: 'Kuning Emas', hex: '#FDE047' },
  { name: 'Amber Hangat', hex: '#F59E0B' },
  { name: 'Hijau Mint', hex: '#86EFAC' },
  { name: 'Hijau Daun', hex: '#22C55E' },
  { name: 'Zamrud Dalam', hex: '#0F766E' },
  { name: 'Biru Langit', hex: '#7DD3FC' },
  { name: 'Biru Cerah', hex: '#0EA5E9' },
  { name: 'Biru Navy', hex: '#49639E' },
  { name: 'Ungu Lavender', hex: '#D8B4FE' },
  { name: 'Ungu Violet', hex: '#7C3AED' },
  { name: 'Coklat Kayu', hex: '#C6996E' },
  { name: 'Abu Batu', hex: '#94A3B8' },
];

export function createEmptyGrid16(): string[][] {
  return Array.from({ length: 16 }, () => Array.from({ length: 16 }, () => ''));
}

export function createBlankCustomSprite(
  name = 'Sprite Baruku',
  role: CustomSpriteRole = 'solid_block'
): CustomSpriteDef {
  return {
    id: `cspr-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
    name: name.trim() || 'Sprite Baruku',
    role,
    frames: [createEmptyGrid16()],
    updatedAt: Date.now(),
  };
}

export function createSampleCustomSprite(): CustomSpriteDef {
  const f1 = createEmptyGrid16();
  const f2 = createEmptyGrid16();
  const pattern = [
    '....OOOOOOOO....',
    '..OOYYYYYYYYOO..',
    '.OYYWWWWYYYYYYO.',
    '.OYWWYYWWYYYYyO.',
    'OYYWWYYWWYYYYYyO',
    'OYYYYYYYYYYYYyyO',
    'OYYWWYYYYWWYYyyO',
    'OYYYWWWWWWYYYyyO',
    'OYYYYWWWWYYYYyyO',
    'OYYYYYYYYYYYYyyO',
    '.OYYYYYYYYYYyyO.',
    '.OyyyYYYYYyyyyO.',
    '..OOyyyyyyyyOO..',
    '....OOOOOOOO....',
    '................',
    '................',
  ];
  const colorMap: Record<string, string> = {
    '.': '',
    O: '#3B2F4A',
    Y: '#FDE047',
    y: '#F59E0B',
    W: '#FFFFFF',
  };
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const ch = pattern[r]?.[c] || '.';
      f1[r][c] = colorMap[ch] || '';
      f2[r][c] = ch === 'W' ? '#BAE6FD' : colorMap[ch] || '';
    }
  }
  return {
    id: 'cspr-sample-koin-permata',
    name: 'Koin Permata Kustom',
    role: 'collectible',
    frames: [f1, f2],
    updatedAt: Date.now(),
  };
}

export function loadCustomSprites(): CustomSpriteDef[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SPRITES_STORAGE_KEY);
    if (!raw) {
      const starter = [createSampleCustomSprite()];
      saveCustomSprites(starter);
      return starter;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomSprites(sprites: CustomSpriteDef[]): void {
  try {
    localStorage.setItem(CUSTOM_SPRITES_STORAGE_KEY, JSON.stringify(sprites));
  } catch {
    // Ignore storage quota errors
  }
}

const customCanvasCache = new Map<string, HTMLCanvasElement>();

export function invalidateCustomSpriteCache(spriteId?: string): void {
  if (!spriteId) {
    customCanvasCache.clear();
    return;
  }
  for (const key of Array.from(customCanvasCache.keys())) {
    if (key.startsWith(`${spriteId}:`)) {
      customCanvasCache.delete(key);
    }
  }
}

export function renderCustomSpriteToCanvas(
  sprite: CustomSpriteDef,
  frameIndex = 0,
  scale = 3
): HTMLCanvasElement {
  const frameCount = Math.max(1, sprite.frames.length);
  const safeFrame = ((Math.floor(frameIndex) % frameCount) + frameCount) % frameCount;
  const cacheKey = `${sprite.id}:${safeFrame}:${scale}:${sprite.updatedAt}`;
  const cached = customCanvasCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 16 * scale;
  canvas.height = 16 * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  const grid = sprite.frames[safeFrame] || [];
  for (let y = 0; y < 16; y++) {
    const row = grid[y] || [];
    for (let x = 0; x < 16; x++) {
      const hex = row[x];
      if (!hex) continue;
      ctx.fillStyle = hex;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }

  customCanvasCache.set(cacheKey, canvas);
  return canvas;
}
