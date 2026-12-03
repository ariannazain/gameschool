export type SpriteCategory =
  | 'Karakter'
  | 'Kelas'
  | 'Lapangan'
  | 'Kantin'
  | 'Lab'
  | 'Platformer'
  | 'Candi'
  | 'Kerajinan'
  | 'Bioma'
  | 'Hewan';

export type SeasonId = 'semi' | 'panas' | 'gugur' | 'hujan';

export interface PixelSpriteDef {
  id: string;
  name: string;
  category: SpriteCategory;
  role: string;
  interactiveHint?: string;
  frames: string[][];
}

// Soft Pastel Chibi Pixel Palette with gentle dark-plum outline (#3B2F4A)
export const PALETTE: Record<string, string> = {
  '.': 'transparent',
  'O': '#3B2F4A', // Dark plum outline (kid-friendly soft contrast)
  'W': '#FFFFFF', // Pure white (shirt, eye highlights, milk)
  'C': '#FFF4E6', // Cream / warm off-white
  'S': '#FFE0C8', // Fair warm chibi skin
  's': '#F4C2A1', // Skin shadow / blush contour
  'P': '#FF9EB5', // Sakura pink / cheek blush / ribbon light
  'p': '#FF6B8B', // Coral sakura / bow tie / heart
  'R': '#F87171', // Soft strawberry red
  'r': '#DC2626', // Deeper berry red
  'H': '#7C5446', // Warm chestnut brown hair
  'h': '#5A3A30', // Deep brown hair shadow
  'E': '#3A2D4C', // Eye iris / dark hair
  'B': '#7DD3FC', // Sky blue pastel (sailor collar / cyber)
  'b': '#38BDF8', // Sky blue mid
  'N': '#6384C6', // Soft navy / denim pastel (skirt/shorts)
  'n': '#49639E', // Deeper pastel navy
  'Y': '#FDE047', // Butter yellow (safety cap / star / ? block)
  'y': '#F59E0B', // Warm amber gold shadow
  'G': '#86EFAC', // Mint grass green
  'g': '#4ADE80', // Fresh mint shadow
  'T': '#6EE7B7', // Chalkboard / emerald mint
  't': '#2E7D6B', // Deep chalkboard green
  'L': '#D8B4FE', // Pastel lavender (server/slime/cardigan)
  'l': '#A855F7', // Mid lavender purple
  'M': '#E8C39E', // Warm wood light
  'm': '#C6996E', // Warm wood shadow
  'K': '#CBD5E1', // Soft cool silver / metal
  'k': '#94A3B8', // Mid cool gray / shadow
  'A': '#FDBA74', // Peach / orange pastel (Mochi spots / juice)
  'a': '#FB923C', // Apricot orange
};

const SEASON_FOLIAGE_SWAPS: Record<SeasonId, Record<string, string>> = {
  semi: {},
  panas: {
    'G': '#4ADE80',
    'g': '#16A34A',
    'T': '#34D399',
    't': '#15803D',
    'P': '#FDE047',
    'p': '#F59E0B',
  },
  gugur: {
    'G': '#FDBA74',
    'g': '#FB923C',
    'T': '#FDE047',
    't': '#D97706',
    'P': '#FB7185',
    'p': '#EA580C',
  },
  hujan: {
    'G': '#5EEAD4',
    'g': '#0D9488',
    'T': '#2DD4BF',
    't': '#115E59',
    'P': '#93C5FD',
    'p': '#3B82F6',
  },
};

const canvasCache = new Map<string, HTMLCanvasElement>();

export function getSpriteDimensions(grid?: string[]): { width: number; height: number } {
  if (!grid || grid.length === 0) return { width: 1, height: 1 };
  const height = grid.length;
  const width = grid.reduce((max, row) => Math.max(max, row.length), 0);
  return { width, height };
}

export function renderSpriteToCanvas(
  sprite: PixelSpriteDef,
  frameIndex = 0,
  scale = 1,
  seasonId: SeasonId = 'semi',
  adaptSeason = false
): HTMLCanvasElement {
  const frameCount = sprite.frames.length || 1;
  const rawIndex = Number.isFinite(frameIndex) ? Math.floor(frameIndex) : 0;
  const safeFrame = ((rawIndex % frameCount) + frameCount) % frameCount;
  const effectiveSeason = adaptSeason ? seasonId : 'semi';
  const cacheKey = `${sprite.id}:${safeFrame}:${scale}:${effectiveSeason}`;
  const existing = canvasCache.get(cacheKey);
  if (existing) return existing;

  const grid = sprite.frames[safeFrame] || [];
  const { width, height } = getSpriteDimensions(grid);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width * scale);
  canvas.height = Math.max(1, height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  const swaps = adaptSeason ? SEASON_FOLIAGE_SWAPS[seasonId] : {};

  for (let y = 0; y < height; y++) {
    const row = grid[y] || '';
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const color = swaps[ch] || PALETTE[ch];
      if (!color || color === 'transparent') continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }

  canvasCache.set(cacheKey, canvas);
  return canvas;
}

export function spriteToDataUrl(sprite: PixelSpriteDef, frameIndex = 0, scale = 4): string {
  const canvas = renderSpriteToCanvas(sprite, frameIndex, scale);
  return canvas.toDataURL('image/png');
}

export function downloadSpritePng(sprite: PixelSpriteDef, frameIndex = 0, scale = 8): void {
  const canvas = renderSpriteToCanvas(sprite, frameIndex, scale);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const frameSuffix = sprite.frames.length > 1 ? `_frame${frameIndex + 1}` : '';
  link.download = `${sprite.id}${frameSuffix}_${scale}x.png`;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadCategorySheetPng(
  categoryName: string,
  sprites: PixelSpriteDef[],
  scale = 4
): void {
  if (sprites.length === 0) return;
  const cols = Math.min(4, sprites.length);
  const rows = Math.ceil(sprites.length / cols);
  const cellW = 52 * scale;
  const cellH = 52 * scale;

  const sheet = document.createElement('canvas');
  sheet.width = cols * cellW;
  sheet.height = rows * cellH;
  const ctx = sheet.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  sprites.forEach((sprite, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const frameCanvas = renderSpriteToCanvas(sprite, 0, scale);
    const drawX = Math.floor(col * cellW + (cellW - frameCanvas.width) / 2);
    const drawY = Math.floor(row * cellH + (cellH - frameCanvas.height) / 2);
    ctx.drawImage(frameCanvas, drawX, drawY);
  });

  const link = document.createElement('a');
  link.download = `kira_sheet_${categoryName.toLowerCase()}_${scale}x.png`;
  link.href = sheet.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
