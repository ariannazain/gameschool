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

function posMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function drawDetailedBackdrop(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cameraX: number,
  time: number,
  weatherId: WeatherId = 'surya',
  weatherSkyTint = 'rgba(0,0,0,0)',
  seasonId: SeasonId = 'semi',
  cameraY = 0,
  viewW = VIEWPORT_W,
  viewH = VIEWPORT_H,
  padY = 0
): void {
  if (level.isOutdoor) {
    drawOutdoorBackdrop(ctx, level, cameraX, cameraY, time, weatherId, weatherSkyTint, seasonId, viewW, viewH, padY);
  } else {
    drawIndoorBackdrop(ctx, level, cameraX, cameraY, time, weatherId, weatherSkyTint, seasonId, viewW, viewH, padY);
  }
}

function drawOutdoorBackdrop(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cameraX: number,
  cameraY: number,
  time: number,
  weatherId: WeatherId,
  weatherSkyTint: string,
  seasonId: SeasonId,
  viewW: number,
  viewH: number,
  padY: number
): void {
  // 1. Stepped Pixel-Art Sky Bands (Zenith -> Horizon), smoothly shifting deeper at high altitude
  const skyBands = 6;
  const isCustomFloor = Boolean(level.customTerrain);
  const hasEmptyFloor = isCustomFloor && (level.terrainTiles || []).length === 0;
  const skyH = viewH;
  const bandH = Math.ceil(skyH / skyBands);
  const altitudeRatio = Math.min(1, Math.max(0, -cameraY / 1600));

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

  const baseZenith =
    weatherId === 'kabut_semar'
      ? '#4C3B75'
      : weatherId === 'dewi_sri'
        ? '#7BB8DC'
        : mixHex(level.skyColor, seasonZenithMix, seasonId === 'semi' ? 0.28 : 0.36);
  const baseHorizon =
    weatherId === 'surya'
      ? mixHex(level.skyColor, seasonId === 'gugur' ? '#FED7AA' : '#FEF3C7', 0.48)
      : weatherId === 'kabut_semar'
        ? mixHex(level.skyColor, '#DDD6FE', 0.35)
        : mixHex(level.skyColor, seasonHorizonMix, 0.45);

  const zenithTarget =
    altitudeRatio > 0 ? mixHex(baseZenith, '#1E1B4B', altitudeRatio * 0.65) : baseZenith;
  const horizonTarget =
    altitudeRatio > 0 ? mixHex(baseHorizon, baseZenith, altitudeRatio * 0.55) : baseHorizon;

  for (let i = 0; i < skyBands; i++) {
    const ratio = i / (skyBands - 1);
    ctx.fillStyle = mixHex(zenithTarget, horizonTarget, ratio);
    ctx.fillRect(0, i * bandH, viewW, bandH + 1);
  }

  // Subtle weather sky wash
  ctx.fillStyle = weatherSkyTint;
  ctx.fillRect(0, 0, viewW, skyH);

  // 2. Twinkling Stars (visible in twilight Kabut Semar OR high up in the sky!)
  const starVisibility =
    weatherId === 'kabut_semar'
      ? 1
      : cameraY < -220
        ? Math.min(1, (-cameraY - 220) / 700)
        : 0;
  if (starVisibility > 0.04) {
    const starSpanX = viewW;
    const starSpanY = Math.max(260, Math.round(viewH * 0.62));
    for (let s = 0; s < 34; s++) {
      const sx = posMod(s * 97 + 29 - cameraX * 0.04, starSpanX);
      const sy = posMod(s * 53 + 17 - cameraY * 0.06, starSpanY);
      const alpha = starVisibility * (0.4 + 0.55 * Math.sin(time * 3.2 + s * 1.3));
      ctx.fillStyle = `rgba(255, 250, 210, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), s % 3 === 0 ? 3 : 2, s % 3 === 0 ? 3 : 2);
    }
  }

  // 3. Stepped Pixel Sun or Crescent Moon
  const celestialX = Math.round(viewW * 0.78 - posMod(cameraX * 0.03, 140));
  const celestialY = Math.round(66 + padY * 0.45 - Math.max(-160, Math.min(260, cameraY * 0.04)));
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
    for (let sx = 40; sx < viewW; sx += 230) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 68, 0);
      ctx.lineTo(sx + 165, viewH);
      ctx.lineTo(sx + 48, viewH);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 4. Infinite 2D Layers of Detailed Fluffy Pixel Clouds (wraps both horizontally and vertically!)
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

  const cloudYWrap = Math.max(280, Math.round(viewH * 0.65));
  const cloudCols1 = Math.ceil(viewW / 240) + 2;
  for (let row = 0; row < 2; row++) {
    const cy1 = posMod(44 + padY * 0.4 + row * 135 - cameraY * 0.12, cloudYWrap) - 20;
    for (let i = -1; i < cloudCols1; i++) {
      const ox = i * 240 - posMod(cameraX * 0.1 + time * 7 + row * 95, 240);
      drawPixelCloud(ox, cy1 + (i % 2) * 24, 1, cloudShadow);
    }
  }
  const cloudCols2 = Math.ceil(viewW / 310) + 2;
  for (let row = 0; row < 2; row++) {
    const cy2 = posMod(102 + padY * 0.4 + row * 150 - cameraY * 0.2, cloudYWrap) - 20;
    for (let i = -1; i < cloudCols2; i++) {
      const ox = i * 310 + 90 - posMod(cameraX * 0.18 + time * 11 + row * 130, 310);
      drawPixelCloud(ox, cy2 + (i % 2) * 20, 1.25, cloudShadow);
    }
  }

  // 5. Distant Mountain Ridges & Temple Silhouette (0.14x parallax X & Y)
  const mountainShiftY = padY - cameraY * 0.16;
  if (mountainShiftY < viewH + 60 && mountainShiftY > -420) {
    const farColor =
      weatherId === 'kabut_semar'
        ? '#9381C2'
        : seasonId === 'gugur'
          ? mixHex(level.wallAccentColor, '#EA580C', 0.35)
          : seasonId === 'hujan'
            ? mixHex(level.wallAccentColor, '#475569', 0.42)
            : mixHex(level.wallAccentColor, '#818CF8', 0.32);
    const ridgeSpan = 360;
    for (let mx = -ridgeSpan; mx < viewW + ridgeSpan; mx += ridgeSpan) {
      const ox = Math.round(mx - posMod(cameraX * 0.14, ridgeSpan));
      const baseM = Math.round(mountainShiftY);
      ctx.fillStyle = farColor;
      ctx.fillRect(ox + 10, baseM + 250, 160, 134);
      ctx.fillRect(ox + 36, baseM + 224, 108, 28);
      ctx.fillRect(ox + 64, baseM + 202, 52, 24);
      ctx.fillRect(ox + 210, baseM + 268, 76, 116);
      ctx.fillRect(ox + 224, baseM + 246, 48, 24);
      ctx.fillRect(ox + 236, baseM + 226, 24, 22);
      ctx.fillRect(ox + 244, baseM + 212, 8, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(ox + 68, baseM + 202, 44, 8);
    }
  }

  // 6. Midground Rolling Hills, Seasonal Foliage Canopy & School Fence (0.28x parallax)
  const hillShiftY = padY - cameraY * 0.28;
  if (hillShiftY < viewH + 60 && hillShiftY > -420) {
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
    const baseH = Math.round(hillShiftY);
    for (let hx = -hillSpan; hx < viewW + hillSpan; hx += hillSpan) {
      const ox = Math.round(hx - posMod(cameraX * 0.28, hillSpan));
      ctx.fillStyle = hillLight;
      ctx.fillRect(ox, baseH + 288, 230, 96);
      ctx.fillRect(ox + 28, baseH + 264, 174, 26);
      ctx.fillRect(ox + 64, baseH + 248, 98, 18);

      ctx.fillStyle = hillBase;
      ctx.fillRect(ox + 130, baseH + 308, 175, 76);
      ctx.fillRect(ox + 158, baseH + 288, 118, 22);

      ctx.fillStyle = hillPalette.bushTop;
      ctx.fillRect(ox + 44, baseH + 316, 36, 22);
      ctx.fillRect(ox + 52, baseH + 306, 20, 12);
      ctx.fillStyle = hillPalette.bushBot;
      ctx.fillRect(ox + 48, baseH + 328, 28, 10);
    }
  }

  // Sub-ground cavern / deep atmosphere fill when camera pans below GROUND_Y
  const groundScreenY = Math.round(GROUND_Y - cameraY + padY);
  if (groundScreenY < viewH && !hasEmptyFloor) {
    ctx.fillStyle = mixHex(level.floorAccentColor, '#3B2F4A', 0.25);
    ctx.fillRect(0, Math.max(0, groundScreenY), viewW, viewH - Math.max(0, groundScreenY));
  }

  // 7. Distant Picket Fence / Horizon Trim right above ground (skip when full canvas has no floor)
  if (!hasEmptyFloor && groundScreenY > 0 && groundScreenY < viewH + 30) {
    const fenceSpan = 48;
    const fOff = Math.round(posMod(cameraX * 0.52, fenceSpan));
    ctx.fillStyle = 'rgba(255, 253, 249, 0.72)';
    ctx.fillRect(0, groundScreenY - 14, viewW, 3);
    ctx.fillRect(0, groundScreenY - 6, viewW, 3);
    for (let fx = -fenceSpan; fx < viewW + fenceSpan; fx += 24) {
      ctx.fillRect(fx - fOff, groundScreenY - 20, 6, 20);
    }
  }

  // Tiny distant pixel birds gliding across sky (repeats seamlessly at any altitude)
  if (weatherId !== 'dewi_sri' && seasonId !== 'hujan') {
    ctx.fillStyle = '#49639E';
    for (let b = 0; b < 3; b++) {
      const bx = Math.round(posMod(b * 240 + time * 28 - cameraX * 0.12, viewW + 80) - 40);
      const by = Math.round(
        posMod(82 + padY * 0.5 + b * 48 - cameraY * 0.15, Math.max(200, viewH - 80)) + Math.sin(time * 5 + b) * 3
      );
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
  cameraY: number,
  time: number,
  weatherId: WeatherId,
  weatherSkyTint: string,
  seasonId: SeasonId,
  viewW: number,
  viewH: number,
  padY: number
): void {
  // 1. Infinite 2D Wall Base + Vertical/Horizontal Seamless Wallpaper Pattern
  const wallTop = level.skyColor;
  const wallMid = mixHex(level.skyColor, level.wallAccentColor, 0.35);
  const splitY = Math.round(276 - cameraY + padY);
  ctx.fillStyle = wallTop;
  ctx.fillRect(0, 0, viewW, viewH);
  if (splitY > 0 && splitY - 86 < viewH) {
    ctx.fillStyle = wallMid;
    ctx.fillRect(0, Math.max(0, splitY - 86), viewW, Math.min(86, viewH));
  }

  const styleKey = level.backdropStyle || level.id;
  const patStep = 48;
  const patOffX = Math.round(posMod(cameraX * 0.55, patStep));
  const patOffY = Math.round(posMod((cameraY - padY) * 0.55, patStep));
  if (styleKey === 'lab') {
    ctx.fillStyle = 'rgba(99, 132, 198, 0.10)';
    for (let x = -patStep; x < viewW + patStep; x += patStep) {
      ctx.fillRect(x - patOffX, 0, 2, viewH);
    }
    for (let y = -patStep; y < viewH + patStep; y += patStep) {
      ctx.fillRect(0, y - patOffY, viewW, 2);
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    for (let x = -patStep; x < viewW + patStep; x += patStep * 2) {
      for (let y = -patStep; y < viewH + patStep; y += patStep * 2) {
        ctx.fillRect(x - patOffX - 2, y - patOffY - 2, 6, 6);
      }
    }
  } else if (styleKey === 'kantin') {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.08)';
    for (let x = -patStep; x < viewW + patStep; x += patStep) {
      for (let y = -patStep; y < viewH + patStep; y += patStep) {
        ctx.fillRect(x - patOffX, y - patOffY, 22, 22);
        ctx.fillRect(x - patOffX + 24, y - patOffY + 24, 22, 22);
      }
    }
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    for (let x = -patStep; x < viewW + patStep; x += patStep) {
      ctx.fillRect(x - patOffX, 0, 18, viewH);
    }
  }

  // 2. Ceiling Cornice Trim + Hanging Pastel Lamps (repeats vertically every 440px in tall spaces)
  const trimDark = mixHex(level.wallAccentColor, '#3B2F4A', 0.22);
  const floorBandSpan = 440;
  const lampSpan = 220;
  const lampOff = Math.round(posMod(cameraX * 0.55, lampSpan));
  const minBand = Math.floor((cameraY - padY) / floorBandSpan);
  const maxBand = Math.ceil((cameraY - padY + viewH) / floorBandSpan);

  for (let band = minBand; band <= maxBand; band++) {
    const bandTop = Math.round(band * floorBandSpan - cameraY + padY);
    ctx.fillStyle = level.wallAccentColor;
    ctx.fillRect(0, bandTop, viewW, 24);
    ctx.fillStyle = trimDark;
    ctx.fillRect(0, bandTop + 24, viewW, 5);

    for (let lx = -lampSpan; lx < viewW + lampSpan; lx += lampSpan) {
      const px = lx - lampOff + 100;
      ctx.fillStyle = '#49639E';
      ctx.fillRect(px + 13, bandTop + 24, 2, 16);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(px + 4, bandTop + 40, 20, 10);
      ctx.fillStyle = '#FFFBEB';
      ctx.fillRect(px + 8, bandTop + 50, 12, 4);

      const glowAlpha = weatherId === 'kabut_semar' ? 0.22 : 0.11;
      ctx.fillStyle = `rgba(253, 224, 71, ${glowAlpha})`;
      ctx.beginPath();
      ctx.moveTo(px + 6, bandTop + 52);
      ctx.lineTo(px + 22, bandTop + 52);
      ctx.lineTo(px + 54, bandTop + 190);
      ctx.lineTo(px - 26, bandTop + 190);
      ctx.closePath();
      ctx.fill();

      const fx = px + 96;
      ctx.fillStyle = '#C6996E';
      ctx.fillRect(fx, bandTop + 86, 46, 56);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(fx + 4, bandTop + 90, 38, 48);
      ctx.fillStyle = styleKey === 'lab' ? '#7DD3FC' : '#FF9EB5';
      ctx.fillRect(fx + 10, bandTop + 98, 26, 18);
      ctx.fillStyle = '#86EFAC';
      ctx.fillRect(fx + 10, bandTop + 120, 26, 12);
    }
  }

  // 3. Distant Background Windows showing live sky tint + sunbeams
  const winSpan = 340;
  const winOff = Math.round(posMod(cameraX * 0.55, winSpan));
  const winBaseY = Math.round(76 + padY - cameraY * 0.65);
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
  if (winBaseY < viewH + 40 && winBaseY > -180) {
    for (let wx = -winSpan; wx < viewW + winSpan; wx += winSpan) {
      const x = wx - winOff + 48;
      ctx.fillStyle = '#C6996E';
      ctx.fillRect(x, winBaseY, 68, 92);
      ctx.fillStyle = windowSky;
      ctx.fillRect(x + 6, winBaseY + 6, 56, 80);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 12 + Math.round(Math.sin(time * 0.5) * 4), winBaseY + 24, 24, 8);
      ctx.fillRect(x + 34, winBaseY + 44, 18, 7);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(x + 32, winBaseY + 6, 4, 80);
      ctx.fillRect(x + 6, winBaseY + 44, 56, 4);
      if (weatherId === 'surya' || seasonId === 'panas') {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
        ctx.beginPath();
        ctx.moveTo(x + 6, winBaseY + 86);
        ctx.lineTo(x + 62, winBaseY + 86);
        ctx.lineTo(x + 110, winBaseY + 308);
        ctx.lineTo(x + 28, winBaseY + 308);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // 4. Wainscoting Lower Wall Panels + Architectural Pillars
  const isCustomFloor = Boolean(level.customTerrain);
  const hasEmptyFloor = isCustomFloor && (level.terrainTiles || []).length === 0;
  const wallBottom = Math.round((isCustomFloor ? viewH : GROUND_Y + padY) - cameraY);
  const wainscotTop = Math.round(276 - cameraY + padY);
  if (wallBottom > wainscotTop && wainscotTop < viewH) {
    ctx.fillStyle = level.wallAccentColor;
    ctx.fillRect(0, wainscotTop, viewW, wallBottom - wainscotTop);
    ctx.fillStyle = mixHex(level.wallAccentColor, '#FFFFFF', 0.5);
    ctx.fillRect(0, wainscotTop - 4, viewW, 5);
    ctx.fillStyle = trimDark;
    ctx.fillRect(0, wainscotTop + 1, viewW, 3);
  }

  const panelSpan = 160;
  const pOff = Math.round(posMod(cameraX * 0.55, panelSpan));
  for (let px = -panelSpan; px < viewW + panelSpan; px += panelSpan) {
    const x = px - pOff;
    ctx.fillStyle = mixHex(level.wallAccentColor, '#FFFFFF', 0.25);
    ctx.fillRect(x, 0, 14, viewH);
    ctx.fillStyle = 'rgba(59, 47, 74, 0.10)';
    ctx.fillRect(x + 14, 0, 3, viewH);

    if (wainscotTop < viewH && wainscotTop + 90 > 0) {
      ctx.fillStyle = mixHex(level.wallAccentColor, '#3B2F4A', 0.08);
      ctx.fillRect(x + 26, wainscotTop + 16, 120, 74);
      ctx.fillStyle = mixHex(level.wallAccentColor, '#FFFFFF', 0.22);
      ctx.fillRect(x + 30, wainscotTop + 20, 112, 66);
    }
  }

  const groundScreenY = Math.round(GROUND_Y - cameraY + padY);
  if (!hasEmptyFloor && groundScreenY > 0 && groundScreenY < viewH + 20) {
    ctx.fillStyle = trimDark;
    ctx.fillRect(0, groundScreenY - 10, viewW, 10);
  }

  // Apply subtle weather tint indoors (e.g. twilight glow near windows)
  ctx.fillStyle = weatherSkyTint;
  ctx.fillRect(0, 0, viewW, viewH);
}
