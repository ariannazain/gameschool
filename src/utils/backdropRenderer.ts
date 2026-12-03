import { GROUND_Y, LevelConfig, VIEWPORT_H, VIEWPORT_W } from '../game/levels';
import { SeasonId, WeatherId } from '../game/rpgTypes';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return { r: r || 220, g: g || 235, b: b || 250 };
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return { r: 221, g: 242, b: 253 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function mixHex(hexA: string, hexB: string, ratio: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratio));
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function drawDetailedBackdrop(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cameraX: number,
  time: number,
  weatherId: WeatherId = 'surya',
  weatherSkyTint = 'rgba(0,0,0,0)',
  seasonId: SeasonId = 'semi'
): void {
  if (level.isOutdoor) {
    drawOutdoorBackdrop(ctx, level, cameraX, time, weatherId, weatherSkyTint, seasonId);
  } else {
    drawIndoorBackdrop(ctx, level, cameraX, time, weatherId, weatherSkyTint, seasonId);
  }
}

function drawOutdoorBackdrop(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cameraX: number,
  time: number,
  weatherId: WeatherId,
  weatherSkyTint: string,
  seasonId: SeasonId
): void {
  // 1. Stepped Pixel-Art Sky Bands (Zenith -> Horizon) adapted by Season & Weather
  const skyBands = 6;
  const skyH = GROUND_Y;
  const bandH = Math.ceil(skyH / skyBands);
  const seasonZenithMix =
    seasonId === 'panas'
      ? '#38BDF8'
      : seasonId === 'gugur'
        ? '#FB923C'
        : seasonId === 'hujan'
          ? '#64748B'
          : '#60A5FA';
  const seasonHorizonMix =
    seasonId === 'panas'
      ? '#FEF08A'
      : seasonId === 'gugur'
        ? '#FED7AA'
        : seasonId === 'hujan'
          ? '#CBD5E1'
          : '#FFFFFF';

  const zenithTarget =
    weatherId === 'kabut_semar'
      ? '#4C3B75'
      : weatherId === 'dewi_sri'
        ? '#7BB8DC'
        : mixHex(level.skyColor, seasonZenithMix, seasonId === 'semi' ? 0.28 : 0.36);
  const horizonTarget =
    weatherId === 'surya'
      ? mixHex(level.skyColor, seasonId === 'gugur' ? '#FED7AA' : '#FEF3C7', 0.48)
      : weatherId === 'kabut_semar'
        ? mixHex(level.skyColor, '#DDD6FE', 0.35)
        : mixHex(level.skyColor, seasonHorizonMix, 0.45);

  for (let i = 0; i < skyBands; i++) {
    const ratio = i / (skyBands - 1);
    ctx.fillStyle = mixHex(zenithTarget, horizonTarget, ratio);
    ctx.fillRect(0, i * bandH, VIEWPORT_W, bandH + 1);
  }

  // Subtle weather sky wash
  ctx.fillStyle = weatherSkyTint;
  ctx.fillRect(0, 0, VIEWPORT_W, skyH);

  // 2. Twinkling Stars (visible in twilight Kabut Semar)
  if (weatherId === 'kabut_semar') {
    for (let s = 0; s < 26; s++) {
      const sx = ((s * 97 + 29) % (VIEWPORT_W - 20)) + 10;
      const sy = ((s * 53 + 17) % 150) + 14;
      const alpha = 0.4 + 0.55 * Math.sin(time * 3.2 + s * 1.3);
      ctx.fillStyle = `rgba(255, 250, 210, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, s % 3 === 0 ? 3 : 2, s % 3 === 0 ? 3 : 2);
    }
  }

  // 3. Stepped Pixel Sun or Crescent Moon
  const celestialX = Math.round(VIEWPORT_W * 0.78 - (cameraX * 0.04) % 120);
  const celestialY = weatherId === 'kabut_semar' ? 68 : 66;
  if (weatherId === 'kabut_semar') {
    ctx.fillStyle = 'rgba(254, 240, 138, 0.20)';
    ctx.fillRect(celestialX - 24, celestialY - 24, 48, 48);
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(celestialX - 12, celestialY - 12, 24, 24);
    ctx.fillStyle = mixHex(zenithTarget, horizonTarget, 0.15);
    ctx.fillRect(celestialX - 4, celestialY - 10, 14, 18);
  } else {
    const sunAlpha = weatherId === 'dewi_sri' || seasonId === 'hujan' ? 0.35 : 1;
    ctx.save();
    ctx.globalAlpha = sunAlpha;
    ctx.fillStyle = seasonId === 'gugur' ? 'rgba(251, 146, 60, 0.25)' : 'rgba(253, 224, 71, 0.22)';
    ctx.fillRect(celestialX - 28, celestialY - 28, 56, 56);
    ctx.fillStyle = 'rgba(253, 224, 71, 0.42)';
    ctx.fillRect(celestialX - 20, celestialY - 20, 40, 40);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(celestialX - 14, celestialY - 14, 28, 28);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(celestialX - 8, celestialY - 8, 16, 16);
    ctx.restore();
  }

  // Sunbeams during Bathara Surya or Panas
  if (weatherId === 'surya' || seasonId === 'panas') {
    ctx.fillStyle = seasonId === 'panas' ? 'rgba(253, 224, 71, 0.14)' : 'rgba(253, 224, 71, 0.11)';
    for (let sx = 40; sx < VIEWPORT_W; sx += 230) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 68, 0);
      ctx.lineTo(sx + 165, GROUND_Y);
      ctx.lineTo(sx + 48, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 4. Two Layers of Detailed Fluffy Pixel Clouds
  const drawPixelCloud = (x: number, y: number, scale: number, shadowCol: string) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = shadowCol;
    ctx.fillRect(rx + 4 * scale, ry + 10 * scale, 48 * scale, 6 * scale);
    ctx.fillStyle = seasonId === 'hujan' ? '#E2E8F0' : '#FFFFFF';
    ctx.fillRect(rx, ry + 6 * scale, 52 * scale, 8 * scale);
    ctx.fillRect(rx + 8 * scale, ry + 2 * scale, 34 * scale, 6 * scale);
    ctx.fillRect(rx + 16 * scale, ry - 2 * scale, 18 * scale, 4 * scale);
  };

  const cloudShadow =
    seasonId === 'hujan'
      ? 'rgba(148, 163, 184, 0.72)'
      : seasonId === 'gugur'
        ? 'rgba(253, 186, 116, 0.65)'
        : 'rgba(186, 230, 253, 0.7)';

  for (let i = -1; i < 5; i++) {
    const ox = i * 240 - ((cameraX * 0.1 + time * 7) % 240);
    drawPixelCloud(ox, 44 + (i % 2) * 28, 1, cloudShadow);
  }
  for (let i = -1; i < 4; i++) {
    const ox = i * 310 + 90 - ((cameraX * 0.18 + time * 11) % 310);
    drawPixelCloud(ox, 102 + (i % 2) * 22, 1.25, cloudShadow);
  }

  // 5. Distant Mountain Ridges & Temple Silhouette (0.14x parallax)
  const farColor =
    weatherId === 'kabut_semar'
      ? '#9381C2'
      : seasonId === 'gugur'
        ? mixHex(level.wallAccentColor, '#EA580C', 0.35)
        : seasonId === 'hujan'
          ? mixHex(level.wallAccentColor, '#475569', 0.42)
          : mixHex(level.wallAccentColor, '#818CF8', 0.32);
  const ridgeSpan = 360;
  for (let mx = -ridgeSpan; mx < VIEWPORT_W + ridgeSpan; mx += ridgeSpan) {
    const ox = Math.round(mx - ((cameraX * 0.14) % ridgeSpan));
    ctx.fillStyle = farColor;
    // Left volcanic mountain silhouette
    ctx.fillRect(ox + 10, 250, 160, 134);
    ctx.fillRect(ox + 36, 224, 108, 28);
    ctx.fillRect(ox + 64, 202, 52, 24);
    // Distant Candi Spire silhouette
    ctx.fillRect(ox + 210, 268, 76, 116);
    ctx.fillRect(ox + 224, 246, 48, 24);
    ctx.fillRect(ox + 236, 226, 24, 22);
    ctx.fillRect(ox + 244, 212, 8, 16);
    // Snow/mist cap highlight
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(ox + 68, 202, 44, 8);
  }

  // 6. Midground Rolling Hills, Seasonal Foliage Canopy & School Fence (0.28x parallax)
  const hillPalette =
    seasonId === 'panas'
      ? { base: '#4ADE80', light: '#86EFAC', bushTop: '#FEF08A', bushBot: '#FACC15' }
      : seasonId === 'gugur'
        ? { base: '#FDBA74', light: '#FED7AA', bushTop: '#FB923C', bushBot: '#EA580C' }
        : seasonId === 'hujan'
          ? { base: '#2DD4BF', light: '#5EEAD4', bushTop: '#93C5FD', bushBot: '#38BDF8' }
          : { base: '#A7F3D0', light: '#C7F2D9', bushTop: '#FBCFE8', bushBot: '#F9A8D4' };
  const hillBase = weatherId === 'kabut_semar' ? '#86EFAC' : hillPalette.base;
  const hillLight = weatherId === 'kabut_semar' ? '#6EE7B7' : hillPalette.light;
  const hillSpan = 280;
  for (let hx = -hillSpan; hx < VIEWPORT_W + hillSpan; hx += hillSpan) {
    const ox = Math.round(hx - ((cameraX * 0.28) % hillSpan));
    ctx.fillStyle = hillLight;
    ctx.fillRect(ox, 288, 230, 96);
    ctx.fillRect(ox + 28, 264, 174, 26);
    ctx.fillRect(ox + 64, 248, 98, 18);

    ctx.fillStyle = hillBase;
    ctx.fillRect(ox + 130, 308, 175, 76);
    ctx.fillRect(ox + 158, 288, 118, 22);

    // Distant seasonal blossom bush cluster
    ctx.fillStyle = hillPalette.bushTop;
    ctx.fillRect(ox + 44, 316, 36, 22);
    ctx.fillRect(ox + 52, 306, 20, 12);
    ctx.fillStyle = hillPalette.bushBot;
    ctx.fillRect(ox + 48, 328, 28, 10);
  }

  // 7. Distant Picket Fence / Horizon Trim right above ground
  const fenceSpan = 48;
  const fOff = Math.round((cameraX * 0.52) % fenceSpan);
  ctx.fillStyle = 'rgba(255, 253, 249, 0.72)';
  ctx.fillRect(0, GROUND_Y - 14, VIEWPORT_W, 3);
  ctx.fillRect(0, GROUND_Y - 6, VIEWPORT_W, 3);
  for (let fx = -fenceSpan; fx < VIEWPORT_W + fenceSpan; fx += 24) {
    ctx.fillRect(fx - fOff, GROUND_Y - 20, 6, 20);
  }

  // Tiny distant pixel birds gliding across sky
  if (weatherId !== 'dewi_sri' && seasonId !== 'hujan') {
    ctx.fillStyle = '#49639E';
    for (let b = 0; b < 3; b++) {
      const bx = Math.round(((b * 240 + time * 28 - cameraX * 0.12) % (VIEWPORT_W + 80)) - 40);
      const by = 82 + b * 24 + Math.round(Math.sin(time * 5 + b) * 3);
      const wing = Math.sin(time * 9 + b) > 0 ? -2 : 2;
      ctx.fillRect(bx, by, 4, 2);
      ctx.fillRect(bx - 4, by + wing, 4, 2);
      ctx.fillRect(bx + 4, by + wing, 4, 2);
    }
  }
}

function drawIndoorBackdrop(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cameraX: number,
  time: number,
  weatherId: WeatherId,
  weatherSkyTint: string,
  seasonId: SeasonId
): void {
  // 1. Upper Wall Base + Subtle Vertical Wallpaper / Pattern
  const wallTop = level.skyColor;
  const wallMid = mixHex(level.skyColor, level.wallAccentColor, 0.35);
  ctx.fillStyle = wallTop;
  ctx.fillRect(0, 0, VIEWPORT_W, 276);
  ctx.fillStyle = wallMid;
  ctx.fillRect(0, 190, VIEWPORT_W, 86);

  // Subtle wallpaper pattern based on backdropStyle or stage id
  const styleKey = level.backdropStyle || level.id;
  const patStep = 48;
  const patOff = Math.round((cameraX * 0.55) % patStep);
  if (styleKey === 'lab') {
    // Sleek cyber blueprint grid & tiny pulsing nodes
    ctx.fillStyle = 'rgba(99, 132, 198, 0.10)';
    for (let x = -patStep; x < VIEWPORT_W + patStep; x += patStep) {
      ctx.fillRect(x - patOff, 32, 2, 244);
    }
    for (let y = 56; y < 276; y += 48) {
      ctx.fillRect(0, y, VIEWPORT_W, 2);
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    for (let x = -patStep; x < VIEWPORT_W + patStep; x += patStep * 2) {
      ctx.fillRect(x - patOff - 2, 102, 6, 6);
      ctx.fillRect(x - patOff + 46, 198, 6, 6);
    }
  } else if (styleKey === 'kantin') {
    // Cozy warm pastel mosaic tiles
    ctx.fillStyle = 'rgba(251, 146, 60, 0.08)';
    for (let x = -patStep; x < VIEWPORT_W + patStep; x += patStep) {
      ctx.fillRect(x - patOff, 40, 22, 22);
      ctx.fillRect(x - patOff + 24, 64, 22, 22);
      ctx.fillRect(x - patOff, 112, 22, 22);
      ctx.fillRect(x - patOff + 24, 136, 22, 22);
    }
  } else {
    // Soft classroom vertical pastel stripes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    for (let x = -patStep; x < VIEWPORT_W + patStep; x += patStep) {
      ctx.fillRect(x - patOff, 32, 18, 244);
    }
  }

  // 2. Ceiling Cornice Trim + Hanging Pastel Lamps / Pennants
  const trimDark = mixHex(level.wallAccentColor, '#3B2F4A', 0.22);
  ctx.fillStyle = level.wallAccentColor;
  ctx.fillRect(0, 0, VIEWPORT_W, 24);
  ctx.fillStyle = trimDark;
  ctx.fillRect(0, 24, VIEWPORT_W, 5);

  const lampSpan = 220;
  const lampOff = Math.round((cameraX * 0.55) % lampSpan);
  for (let lx = -lampSpan; lx < VIEWPORT_W + lampSpan; lx += lampSpan) {
    const px = lx - lampOff + 100;
    // Cord
    ctx.fillStyle = '#49639E';
    ctx.fillRect(px + 13, 24, 2, 16);
    // Warm lampshade
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(px + 4, 40, 20, 10);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(px + 8, 50, 12, 4);
    // Soft radial ceiling light cone
    const glowAlpha = weatherId === 'kabut_semar' ? 0.22 : 0.11;
    ctx.fillStyle = `rgba(253, 224, 71, ${glowAlpha})`;
    ctx.beginPath();
    ctx.moveTo(px + 6, 52);
    ctx.lineTo(px + 22, 52);
    ctx.lineTo(px + 54, 190);
    ctx.lineTo(px - 26, 190);
    ctx.closePath();
    ctx.fill();

    // Decorative framed poster between lamps
    const fx = px + 96;
    ctx.fillStyle = '#C6996E';
    ctx.fillRect(fx, 86, 46, 56);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(fx + 4, 90, 38, 48);
    ctx.fillStyle = styleKey === 'lab' ? '#7DD3FC' : '#FF9EB5';
    ctx.fillRect(fx + 10, 98, 26, 18);
    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(fx + 10, 120, 26, 12);
  }

  // 3. Distant Background Windows showing live sky tint + sunbeams
  const winSpan = 340;
  const winOff = Math.round((cameraX * 0.55) % winSpan);
  const windowSky =
    weatherId === 'kabut_semar'
      ? '#6D5B97'
      : seasonId === 'gugur'
        ? '#FDBA74'
        : seasonId === 'hujan'
          ? '#94A3B8'
          : seasonId === 'panas'
            ? '#7DD3FC'
            : '#BAE6FD';
  for (let wx = -winSpan; wx < VIEWPORT_W + winSpan; wx += winSpan) {
    const x = wx - winOff + 48;
    // Window frame
    ctx.fillStyle = '#C6996E';
    ctx.fillRect(x, 76, 68, 92);
    ctx.fillStyle = windowSky;
    ctx.fillRect(x + 6, 82, 56, 80);
    // Tiny clouds outside window
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 12 + Math.round(Math.sin(time * 0.5) * 4), 100, 24, 8);
    ctx.fillRect(x + 34, 120, 18, 7);
    // Window crossbars
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(x + 32, 82, 4, 80);
    ctx.fillRect(x + 6, 120, 56, 4);
    // Diagonal sunbeam into room
    if (weatherId === 'surya' || seasonId === 'panas') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
      ctx.beginPath();
      ctx.moveTo(x + 6, 162);
      ctx.lineTo(x + 62, 162);
      ctx.lineTo(x + 110, GROUND_Y);
      ctx.lineTo(x + 28, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 4. Wainscoting Lower Wall Panels + Architectural Pillars
  ctx.fillStyle = level.wallAccentColor;
  ctx.fillRect(0, 276, VIEWPORT_W, GROUND_Y - 276);
  // Chair rail moulding
  ctx.fillStyle = mixHex(level.wallAccentColor, '#FFFFFF', 0.5);
  ctx.fillRect(0, 272, VIEWPORT_W, 5);
  ctx.fillStyle = trimDark;
  ctx.fillRect(0, 277, VIEWPORT_W, 3);

  // Recessed wainscoting rectangles & vertical pillars
  const panelSpan = 160;
  const pOff = Math.round((cameraX * 0.55) % panelSpan);
  for (let px = -panelSpan; px < VIEWPORT_W + panelSpan; px += panelSpan) {
    const x = px - pOff;
    // Vertical wall pillar
    ctx.fillStyle = mixHex(level.wallAccentColor, '#FFFFFF', 0.25);
    ctx.fillRect(x, 29, 14, GROUND_Y - 29);
    ctx.fillStyle = 'rgba(59, 47, 74, 0.10)';
    ctx.fillRect(x + 14, 29, 3, GROUND_Y - 29);

    // Wainscot recessed panel
    ctx.fillStyle = mixHex(level.wallAccentColor, '#3B2F4A', 0.08);
    ctx.fillRect(x + 26, 292, 120, 74);
    ctx.fillStyle = mixHex(level.wallAccentColor, '#FFFFFF', 0.22);
    ctx.fillRect(x + 30, 296, 112, 66);
  }

  // Baseboard right above floor
  ctx.fillStyle = trimDark;
  ctx.fillRect(0, GROUND_Y - 10, VIEWPORT_W, 10);

  // Apply subtle weather tint indoors (e.g. twilight glow near windows)
  ctx.fillStyle = weatherSkyTint;
  ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);
}
