export type StaticMotionStyle =
  | 'breeze_foliage'
  | 'grass_tile'
  | 'water_drip'
  | 'food_steam'
  | 'clock_tick'
  | 'flag_wave'
  | 'swing_motion'
  | 'screen_glow'
  | 'window_shimmer'
  | 'oneway_pulse'
  | 'wood_glint'
  | 'stone_glint'
  | 'sand_drift'
  | 'weapon_sparkle'
  | 'prop_shimmer';

function cloneGrid(grid: string[]): string[][] {
  return grid.map((row) => row.split(''));
}

function swapPixel(cells: string[][], x: number, y: number, ch: string) {
  if (y < 0 || y >= cells.length) return;
  if (x < 0 || x >= cells[y].length) return;
  cells[y][x] = ch;
}

function getBounds(cells: string[][]): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity;
  let maxX = -1;
  let minY = Infinity;
  let maxY = -1;
  for (let y = 0; y < cells.length; y++) {
    for (let x = 0; x < cells[y].length; x++) {
      if (cells[y][x] !== '.') {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, maxX, minY, maxY };
}

/**
 * Menghasilkan frame animasi ke-2 yang konsisten & rapi untuk sprite piksel tunggal
 * sehingga 100% aset memiliki gerakan piksel nyata selain gerakan prosedural kanvas.
 */
export function generateMotionFrame2(baseGrid: string[], style: StaticMotionStyle): string[] {
  const cells = cloneGrid(baseGrid);
  const h = cells.length;
  const w = cells[0]?.length || 0;
  const { minX, maxX, minY, maxY } = getBounds(cells);

  switch (style) {
    case 'breeze_foliage': {
      // Geser sedikit piksel kanopi atas & kilau daun/bunga
      const midY = Math.floor((minY + maxY) / 2);
      for (let y = minY; y <= midY; y++) {
        const rowCopy = [...cells[y]];
        const shift = y % 2 === 0 ? 1 : 0;
        for (let x = 0; x < w; x++) {
          const ch = rowCopy[x];
          if (ch === 'P' && x % 3 === 0) cells[y][x] = 'p';
          else if (ch === 'p' && x % 3 === 0) cells[y][x] = 'W';
          else if (ch === 'G' && x % 4 === 1) cells[y][x] = 'g';
          else if (shift && x + 1 < w && rowCopy[x] !== '.' && rowCopy[x + 1] === '.') {
            // Biarkan outline stabil, beri kilau lembut
          }
        }
      }
      // Tambahkan kelopak/kilau melayang lembut di sudut kosong atas
      if (minY >= 1 && minX < w - 2) {
        if (cells[minY][minX] === '.') swapPixel(cells, minX, minY, 'P');
        if (cells[minY + 1]?.[maxX] === '.') swapPixel(cells, maxX, minY + 1, 'W');
      }
      break;
    }

    case 'grass_tile': {
      // Gelombang ujung rumput di baris teratas tile
      for (let y = 0; y < Math.min(5, h); y++) {
        for (let x = 0; x < w; x++) {
          const ch = cells[y][x];
          if (ch === 'G' && (x + y) % 3 === 0) cells[y][x] = 'g';
          else if (ch === 'g' && (x + y) % 3 === 1) cells[y][x] = 'G';
          else if (ch === 'T' && (x + y) % 4 === 0) cells[y][x] = 'G';
        }
      }
      break;
    }

    case 'sand_drift': {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (cells[y][x] === 'Y' && (x + y) % 4 === 0) cells[y][x] = 'C';
          else if (cells[y][x] === 'A' && (x + y) % 5 === 0) cells[y][x] = 'Y';
        }
      }
      break;
    }

    case 'water_drip': {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (cells[y][x] === 'B') cells[y][x] = (x + y) % 2 === 0 ? 'W' : 'b';
          else if (cells[y][x] === 'b') cells[y][x] = 'B';
        }
      }
      // Tetes air kecil berkilau di bagian bawah keran/wastafel
      const dripY = Math.min(h - 1, maxY);
      const midX = Math.floor((minX + maxX) / 2);
      if (cells[dripY]?.[midX] === '.') swapPixel(cells, midX, dripY, 'B');
      break;
    }

    case 'food_steam': {
      // Uap hangat / kilau segar pada makanan & minuman kantin
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (cells[y][x] === 'W' && (x + y) % 3 === 0) cells[y][x] = 'C';
          else if (cells[y][x] === 'Y' && (x + y) % 3 === 0) cells[y][x] = 'W';
        }
      }
      if (minY > 0) {
        const cx = Math.floor((minX + maxX) / 2);
        if (cells[0][cx] === '.') swapPixel(cells, cx, 0, 'W');
        if (cells[1]?.[cx + 1] === '.') swapPixel(cells, cx + 1, 1, 'C');
      }
      break;
    }

    case 'clock_tick': {
      // Ubah jarum jam / titik tengah jam dinding
      const cy = Math.floor((minY + maxY) / 2);
      const cx = Math.floor((minX + maxX) / 2);
      for (let y = Math.max(0, cy - 3); y <= Math.min(h - 1, cy + 3); y++) {
        for (let x = Math.max(0, cx - 3); x <= Math.min(w - 1, cx + 3); x++) {
          if (cells[y][x] === 'O' && (x !== cx || y !== cy)) {
            cells[y][x] = 'W';
          }
        }
      }
      swapPixel(cells, cx, cy, 'r');
      swapPixel(cells, cx + 1, cy, 'O');
      swapPixel(cells, cx + 2, cy, 'O');
      swapPixel(cells, cx, cy + 1, 'O');
      break;
    }

    case 'flag_wave': {
      // Riak bendera / kain jaring gawang / tirai
      for (let y = minY; y <= Math.min(maxY, minY + Math.floor((maxY - minY) * 0.55)); y++) {
        for (let x = minX; x <= maxX; x++) {
          const ch = cells[y][x];
          if (ch === 'R') cells[y][x] = (x + y) % 2 === 0 ? 'r' : 'p';
          else if (ch === 'W' && (x + y) % 3 === 0) cells[y][x] = 'C';
          else if (ch === 'P' && (x + y) % 2 === 0) cells[y][x] = 'W';
        }
      }
      break;
    }

    case 'swing_motion': {
      // Ayunan / perosotan / ring basket bergerak ringan
      const lowerStart = Math.floor((minY + maxY) / 2);
      for (let y = lowerStart; y <= maxY; y++) {
        for (let x = w - 2; x >= 1; x--) {
          if (
            (cells[y][x] === 'P' || cells[y][x] === 'Y' || cells[y][x] === 'A' || cells[y][x] === 'R') &&
            cells[y][x + 1] === 'C'
          ) {
            cells[y][x + 1] = cells[y][x];
          }
        }
      }
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (cells[y][x] === 'Y' && (x + y) % 3 === 0) cells[y][x] = 'W';
        }
      }
      break;
    }

    case 'screen_glow': {
      // Layar proyektor, vending machine, papan tulis, jadwal, kios, papan prestasi
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const ch = cells[y][x];
          if (ch === 'T' && (x + y) % 5 === 0) cells[y][x] = 'G';
          else if (ch === 'B' && (x + y) % 4 === 0) cells[y][x] = 'W';
          else if (ch === 'b' && (x + y) % 4 === 0) cells[y][x] = 'B';
          else if (ch === 'Y' && (x + y) % 3 === 0) cells[y][x] = 'W';
          else if (ch === 'p' && (x + y) % 3 === 0) cells[y][x] = 'Y';
        }
      }
      break;
    }

    case 'window_shimmer': {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (cells[y][x] === 'B' && (x + y) % 3 === 0) cells[y][x] = 'W';
          else if (cells[y][x] === 'W' && (x + y) % 5 === 0) cells[y][x] = 'B';
        }
      }
      break;
    }

    case 'oneway_pulse': {
      // Panah arah ke atas pada platform satu arah berpendar terang
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (cells[y][x] === 'B') cells[y][x] = 'Y';
          else if (cells[y][x] === 'W') cells[y][x] = 'B';
          else if (cells[y][x] === 'C' && x % 4 === 0) cells[y][x] = 'W';
        }
      }
      break;
    }

    case 'wood_glint': {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (cells[y][x] === 'M' && (x * 2 + y) % 7 === 0) cells[y][x] = 'C';
        }
      }
      break;
    }

    case 'stone_glint': {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (cells[y][x] === 'K' && (x + y * 2) % 6 === 0) cells[y][x] = 'W';
          else if (cells[y][x] === 'C' && (x + y * 2) % 7 === 0) cells[y][x] = 'W';
        }
      }
      break;
    }

    case 'weapon_sparkle': {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          if (cells[y][x] === 'P' && (x + y) % 3 === 0) cells[y][x] = 'W';
          else if (cells[y][x] === 'B' && (x + y) % 3 === 0) cells[y][x] = 'W';
          else if (cells[y][x] === 'Y') cells[y][x] = 'W';
        }
      }
      if (minY > 0 && cells[0][Math.max(0, minX)] === '.') swapPixel(cells, minX, 0, 'Y');
      if (cells[1]?.[Math.min(w - 1, maxX)] === '.') swapPixel(cells, maxX, 1, 'W');
      break;
    }

    case 'prop_shimmer':
    default: {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const ch = cells[y][x];
          if (ch === 'Y' && (x + y) % 3 === 0) cells[y][x] = 'W';
          else if (ch === 'B' && (x + y) % 4 === 0) cells[y][x] = 'W';
          else if (ch === 'P' && (x + y) % 5 === 0) cells[y][x] = 'W';
          else if (ch === 'K' && (x + y) % 6 === 0) cells[y][x] = 'W';
          else if (ch === 'C' && (x + y) % 7 === 0) cells[y][x] = 'W';
        }
      }
      break;
    }
  }

  return cells.map((r) => r.join(''));
}
