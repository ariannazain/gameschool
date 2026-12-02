import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Backpack,
  BookOpen,
  Camera,
  CloudRain,
  Compass,
  Flame,
  Hammer,
  Hand,
  Heart,
  ScrollText,
  Sparkles,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  GROUND_Y,
  LEVELS,
  PIXEL_SCALE,
  PropPlacement,
  StageId,
  VIEWPORT_H,
  VIEWPORT_W,
} from '../game/levels';
import { getSpriteDimensions, renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { soundFX } from '../audio/chiptune';
import { MiniChallengeModal } from './MiniChallengeModal';
import { ReliefPuzzleModal } from './ReliefPuzzleModal';
import {
  ADAT_OUTFITS,
  CONSUMABLE_ITEMS,
  CRAFT_RECIPES,
  ConsumableId,
  LOCAL_LEGENDS,
  LocalLegendDef,
  MAIN_QUEST_STEPS,
  MATERIALS_INFO,
  MaterialId,
  PlayerRpgState,
  ReliefPuzzleDef,
  STAGE_WAYPOINTS,
  WEATHER_DATA,
  WEATHER_ORDER,
  WeatherId,
} from '../game/rpgTypes';
import { drawKiraWithEquipment } from '../utils/kiraOverlayRenderer';
import { PixelSpritePreview } from './PixelSpritePreview';

interface PlatformerCanvasProps {
  stageId: StageId;
  spawnOverride?: { x: number; nonce: number; label?: string } | null;
  rpgState: PlayerRpgState;
  muted: boolean;
  externalPaused: boolean;
  onToggleMute: () => void;
  onGainRewards: (stars: number, exp: number, label?: string) => void;
  onGainMeditationExp: (amount: number) => void;
  onGainMaterial: (id: MaterialId, qty?: number) => void;
  onSolveRelief: (puzzle: ReliefPuzzleDef) => void;
  onDiscoverSecret: (legend: LocalLegendDef) => void;
  onDiscoverWaypoint: (waypointId: string, waypointName: string) => void;
  onCollectConsumable: (id: ConsumableId, qty?: number) => void;
  onSideQuestProgress: (targetType: 'inspect' | 'stomp' | 'collect', targetKey: string) => void;
  onOpenNpc: (npcId: string) => void;
  onOpenQuests: () => void;
  onOpenFastTravel: () => void;
  onOpenSkillMap: () => void;
  onOpenWardrobe: () => void;
  onOpenCraft: () => void;
  onOpenLegend: () => void;
  onCapturePhoto: (snapshotUrl: string, weatherName: string) => void;
  onUseConsumable: (id: ConsumableId) => boolean;
  onStageComplete: (stageScore: number) => void;
  onBackToMap: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
  gravity?: number;
}

interface AmbientLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  swayPhase: number;
  color: string;
  size: number;
}

interface ActiveEnemy {
  id: string;
  spriteId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minX: number;
  maxX: number;
  speed: number;
  dir: 1 | -1;
  alive: boolean;
}

const DANCE_NAMES = [
  'Tari Sembah Angin',
  'Tari Kipas Melati',
  'Tari Gelombang Nusantara',
];

export function PlatformerCanvas({
  stageId,
  spawnOverride,
  rpgState,
  muted,
  externalPaused,
  onToggleMute,
  onGainRewards,
  onGainMeditationExp,
  onGainMaterial,
  onSolveRelief,
  onDiscoverSecret,
  onDiscoverWaypoint,
  onCollectConsumable,
  onSideQuestProgress,
  onOpenNpc,
  onOpenQuests,
  onOpenFastTravel,
  onOpenSkillMap,
  onOpenWardrobe,
  onOpenCraft,
  onOpenLegend,
  onCapturePhoto,
  onUseConsumable,
  onStageComplete,
  onBackToMap,
}: PlatformerCanvasProps) {
  const level = LEVELS[stageId];
  const mainQuest = MAIN_QUEST_STEPS.find((m) => m.stageId === stageId);
  const stageLegend = LOCAL_LEGENDS.find((l) => l.stageId === stageId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hasExtraHeart = rpgState.unlockedSkills.includes('extra_heart');
  const maxHearts = hasExtraHeart ? 4 : 3;

  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(maxHearts);
  const [missionDone, setMissionDone] = useState(false);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [showReliefModal, setShowReliefModal] = useState(false);
  const [nearbyProp, setNearbyProp] = useState<PropPlacement | null>(null);
  const [dialogueBanner, setDialogueBanner] = useState<{ title: string; text: string } | null>({
    title: mainQuest?.title || level.title,
    text: level.introHint,
  });
  const [stageCleared, setStageCleared] = useState(false);
  const [speedBuffSec, setSpeedBuffSec] = useState(0);
  const [shieldBuffSec, setShieldBuffSec] = useState(0);
  const [weatherId, setWeatherId] = useState<WeatherId>('surya');
  const [meditatingUi, setMeditatingUi] = useState(false);
  const [comboLabel, setComboLabel] = useState<string | null>(null);

  const keysRef = useRef({
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
  });
  const rpgRef = useRef(rpgState);
  useEffect(() => {
    rpgRef.current = rpgState;
  }, [rpgState]);

  const maxHeartsRef = useRef(maxHearts);
  useEffect(() => {
    maxHeartsRef.current = maxHearts;
    setHearts((h) => Math.min(maxHearts, Math.max(h, hasExtraHeart ? h + 1 : h)));
  }, [maxHearts, hasExtraHeart]);

  const missionDoneRef = useRef(false);
  const pausedRef = useRef(false);
  const stageClearedRef = useRef(false);
  const scoreRef = useRef(0);
  const heartsRef = useRef(maxHearts);
  const inspectedIdsRef = useRef<Set<string>>(new Set());
  const speedBuffRef = useRef(0);
  const shieldBuffRef = useRef(0);
  const weatherRef = useRef<WeatherId>('surya');

  useEffect(() => {
    missionDoneRef.current = missionDone;
  }, [missionDone]);

  useEffect(() => {
    pausedRef.current = showMissionModal || showReliefModal || stageCleared || externalPaused;
  }, [showMissionModal, showReliefModal, stageCleared, externalPaused]);

  const simRef = useRef<{
    player: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      w: number;
      h: number;
      facing: 1 | -1;
      onGround: boolean;
      coyote: number;
      airJumpsLeft: number;
      invuln: number;
      walkTimer: number;
      meditating: boolean;
      medTick: number;
      danceStep: 0 | 1 | 2 | 3;
      danceTimer: number;
      comboResetTimer: number;
    };
    mochi: {
      x: number;
      y: number;
      facing: 1 | -1;
      walkTimer: number;
    };
    cameraX: number;
    blocks: Array<{
      id: string;
      spriteId: 'tile_blok_bata' | 'tile_blok_tanya';
      x: number;
      y: number;
      used: boolean;
      bumpY: number;
      rewardText?: string;
      rewardConsumable?: ConsumableId;
    }>;
    collectibles: Array<{
      id: string;
      spriteId: string;
      x: number;
      y: number;
      w: number;
      h: number;
      points: number;
      consumableId?: ConsumableId;
      questTag?: string;
      collected: boolean;
    }>;
    enemies: ActiveEnemy[];
    particles: Particle[];
    leaves: AmbientLeaf[];
    rainDrops: Array<{ x: number; y: number; speed: number; len: number }>;
    fireflies: Array<{ x: number; y: number; phase: number }>;
    weatherTimer: number;
    time: number;
    nearbyPropId: string | null;
    inWater: boolean;
  } | null>(null);

  // Initialize stage
  useEffect(() => {
    const startX = spawnOverride ? spawnOverride.x : level.spawnX;
    setScore(0);
    scoreRef.current = 0;
    const initHearts = rpgRef.current.unlockedSkills.includes('extra_heart') ? 4 : 3;
    setHearts(initHearts);
    heartsRef.current = initHearts;
    setMissionDone(false);
    missionDoneRef.current = false;
    setShowMissionModal(false);
    setShowReliefModal(false);
    setStageCleared(false);
    stageClearedRef.current = false;
    setNearbyProp(null);
    setMeditatingUi(false);
    setComboLabel(null);
    inspectedIdsRef.current = new Set();
    speedBuffRef.current = 0;
    shieldBuffRef.current = 0;
    setSpeedBuffSec(0);
    setShieldBuffSec(0);
    weatherRef.current = 'surya';
    setWeatherId('surya');
    setDialogueBanner({
      title: spawnOverride?.label ? `Fast Travel: ${spawnOverride.label}` : mainQuest?.title || level.title,
      text: level.introHint,
    });

    const leaves: AmbientLeaf[] = Array.from({ length: level.isOutdoor ? 28 : 12 }).map(() => ({
      x: Math.random() * level.worldWidth,
      y: Math.random() * (GROUND_Y - 20),
      vx: -12 + Math.random() * 24,
      vy: 18 + Math.random() * 22,
      swayPhase: Math.random() * Math.PI * 2,
      color: ['#FF9EB5', '#FBCFE8', '#86EFAC', '#FDE68A'][Math.floor(Math.random() * 4)],
      size: 4 + Math.floor(Math.random() * 3),
    }));

    const rainDrops = Array.from({ length: 48 }).map(() => ({
      x: Math.random() * VIEWPORT_W,
      y: Math.random() * VIEWPORT_H,
      speed: 340 + Math.random() * 140,
      len: 10 + Math.random() * 8,
    }));

    const fireflies = Array.from({ length: 24 }).map(() => ({
      x: Math.random() * level.worldWidth,
      y: 150 + Math.random() * 210,
      phase: Math.random() * Math.PI * 2,
    }));

    simRef.current = {
      player: {
        x: startX,
        y: GROUND_Y - 66,
        vx: 0,
        vy: 0,
        w: 40,
        h: 66,
        facing: 1,
        onGround: true,
        coyote: 0,
        airJumpsLeft: 0,
        invuln: 0,
        walkTimer: 0,
        meditating: false,
        medTick: 0,
        danceStep: 0,
        danceTimer: 0,
        comboResetTimer: 0,
      },
      mochi: {
        x: Math.max(24, startX - 54),
        y: GROUND_Y - 42,
        facing: 1,
        walkTimer: 0,
      },
      cameraX: Math.max(0, Math.min(level.worldWidth - VIEWPORT_W, startX - VIEWPORT_W * 0.36)),
      blocks: level.blocks.map((b) => ({ ...b, used: false, bumpY: 0 })),
      collectibles: level.collectibles.map((c) => {
        const spr = SPRITE_MAP[c.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 12, height: 12 };
        return {
          ...c,
          w: dims.width * PIXEL_SCALE,
          h: dims.height * PIXEL_SCALE,
          collected: false,
        };
      }),
      enemies: level.enemies.map((e) => {
        const spr = SPRITE_MAP[e.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 14 };
        return {
          ...e,
          w: dims.width * PIXEL_SCALE - 8,
          h: dims.height * PIXEL_SCALE - 6,
          dir: 1,
          alive: true,
        };
      }),
      particles: [],
      leaves,
      rainDrops,
      fireflies,
      weatherTimer: 0,
      time: 0,
      nearbyPropId: null,
      inWater: false,
    };
  }, [level, mainQuest?.title]);

  useEffect(() => {
    if (!spawnOverride || !simRef.current) return;
    simRef.current.player.x = spawnOverride.x;
    simRef.current.player.y = GROUND_Y - simRef.current.player.h;
    simRef.current.player.vx = 0;
    simRef.current.player.vy = 0;
    simRef.current.player.meditating = false;
    setMeditatingUi(false);
    simRef.current.mochi.x = Math.max(20, spawnOverride.x - 54);
    simRef.current.mochi.y = GROUND_Y - 42;
    setDialogueBanner({
      title: `Fast Travel: ${spawnOverride.label || level.title}`,
      text: 'Kira dan Mochi berpindah cepat ke lokasi ini!',
    });
  }, [spawnOverride, level.title]);

  const addScoreAndExp = useCallback(
    (pts: number, baseExp: number) => {
      const capBonus = rpgRef.current.equippedHead === 'yellow_cap' ? 1.15 : 1;
      const weather = WEATHER_DATA[weatherRef.current];
      const finalPts = Math.round(pts * weather.dropMult);
      const finalExp = Math.round(baseExp * capBonus * (weatherRef.current === 'kabut_semar' ? 1.25 : 1));
      scoreRef.current += finalPts;
      setScore(scoreRef.current);
      if (finalPts > 0 || finalExp > 0) {
        onGainRewards(finalPts, finalExp);
      }
    },
    [onGainRewards]
  );

  const spawnBurst = useCallback((cx: number, cy: number, colors: string[], count = 10) => {
    const sim = simRef.current;
    if (!sim) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 140;
      sim.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 90,
        life: 0.45 + Math.random() * 0.25,
        color: colors[i % colors.length],
        size: 5 + Math.floor(Math.random() * 4),
      });
    }
  }, []);

  const checkSecretSpotTrigger = useCallback(
    (action: 'dance' | 'meditate') => {
      const sim = simRef.current;
      if (!sim || !stageLegend) return;
      const cur = rpgRef.current;
      if (!cur.readLegends.includes(stageLegend.id)) return;
      if (cur.discoveredSecrets.includes(stageLegend.id)) return;
      if (stageLegend.requiredAction !== action) return;

      const dist = Math.abs(sim.player.x + sim.player.w / 2 - stageLegend.secretX);
      if (dist <= 95) {
        soundFX.stageClear();
        spawnBurst(stageLegend.secretX, GROUND_Y - 40, ['#FDE047', '#FF9EB5', '#86EFAC', '#7DD3FC'], 22);
        onDiscoverSecret(stageLegend);
        const mat = MATERIALS_INFO[stageLegend.rewardMaterial.id];
        setDialogueBanner({
          title: `RAHASIA LEGENDA TERBUKA!`,
          text: `${stageLegend.title}: +${stageLegend.rewardMaterial.qty} ${mat.name} & +${stageLegend.rewardStars} Bintang!`,
        });
      }
    },
    [onDiscoverSecret, spawnBurst, stageLegend]
  );

  // Toggle Meditation ('C' / Button)
  const toggleMeditation = useCallback(() => {
    if (pausedRef.current || !simRef.current) return;
    const p = simRef.current.player;
    if (!p.onGround) return;
    const nextMed = !p.meditating;
    p.meditating = nextMed;
    p.medTick = 0.2;
    if (nextMed) {
      p.vx = 0;
      soundFX.interact();
      checkSecretSpotTrigger('meditate');
    }
    setMeditatingUi(nextMed);
  }, [checkSecretSpotTrigger]);

  // 3-Step Traditional Dance Attack Combo ('F' / Button)
  const triggerDanceCombo = useCallback(() => {
    if (pausedRef.current || !simRef.current) return;
    const sim = simRef.current;
    const p = sim.player;
    const curRpg = rpgRef.current;

    p.meditating = false;
    setMeditatingUi(false);

    const hasTariAngin = curRpg.unlockedSkills.includes('tari_angin');
    const hasTeratai = curRpg.unlockedSkills.includes('gelombang_teratai');
    const nextStep = (p.comboResetTimer > 0 ? ((p.danceStep % 3) + 1) : 1) as 1 | 2 | 3;

    p.danceStep = nextStep;
    p.danceTimer = 0.28;
    p.comboResetTimer = hasTariAngin ? 1.25 : 0.85;
    p.vx = p.facing * (nextStep === 3 ? 190 : 120);

    soundFX.stomp();
    setComboLabel(`${DANCE_NAMES[nextStep - 1]} · x${nextStep}`);

    // Weapon & weather stats
    const recipe = CRAFT_RECIPES.find((r) => r.id === curRpg.equippedWeapon);
    const adat = ADAT_OUTFITS.find((a) => a.id === curRpg.equippedAdat) || ADAT_OUTFITS[0];
    const weather = WEATHER_DATA[weatherRef.current];
    const range = (recipe?.attackRange ?? 64) + (hasTariAngin ? 22 : 0) + (nextStep === 3 ? 20 : 0);
    const powerMult = (recipe?.attackPower ?? 1.0) * (1 + adat.dancePowerBonus) * weather.combatPowerMult;

    const hitCx = p.x + p.w / 2 + p.facing * (range * 0.52);
    const hitCy = p.y + p.h * 0.5;
    const colors =
      nextStep === 3
        ? ['#FDE047', '#FF6B8B', '#D8B4FE', '#86EFAC']
        : nextStep === 2
          ? ['#FF9EB5', '#FDE047']
          : ['#86EFAC', '#7DD3FC'];
    spawnBurst(hitCx, hitCy, colors, nextStep === 3 ? 16 : 9);

    // Push nearby falling leaves with dance wind!
    for (const lf of sim.leaves) {
      const dx = lf.x - (p.x + p.w / 2);
      const dy = lf.y - (p.y + p.h / 2);
      if (Math.hypot(dx, dy) < range + 45) {
        lf.vx = p.facing * 140 + (Math.random() - 0.5) * 60;
        lf.vy = -80 - Math.random() * 60;
      }
    }

    if (nextStep === 3 && hasTeratai) {
      onGainMeditationExp(10);
    }

    // Check enemy hits
    let hitCount = 0;
    for (const e of sim.enemies) {
      if (!e.alive) continue;
      const ex = e.x + e.w / 2;
      const ey = e.y + e.h / 2;
      if (Math.abs(ex - hitCx) <= range * 0.78 && Math.abs(ey - hitCy) <= 68) {
        e.alive = false;
        hitCount += 1;
        const pts = Math.round((45 + nextStep * 15) * powerMult);
        addScoreAndExp(pts, 20 + nextStep * 5);
        onSideQuestProgress('stomp', e.spriteId);
        spawnBurst(ex, ey, ['#FDE047', '#D8B4FE', '#FF9EB5'], 14);

        // Drop a legendary material aligned with current Javanese weather!
        const dropChance = 0.42 * weather.dropMult;
        if (Math.random() < dropChance) {
          const matMap: Record<WeatherId, MaterialId> = {
            surya: 'batu_surya',
            dewi_sri: 'kristal_tirta',
            bayu: 'bambu_angin',
            kabut_semar: 'mutiara_malam',
          };
          const dropMat = matMap[weatherRef.current];
          onGainMaterial(dropMat, 1);
          setDialogueBanner({
            title: `Material Legendaris Jatuh!`,
            text: `Tarian kombo x${nextStep} menjatuhkan +1 ${MATERIALS_INFO[dropMat].name}!`,
          });
        }
      }
    }
    if (hitCount > 0) soundFX.coin();

    checkSecretSpotTrigger('dance');
  }, [
    addScoreAndExp,
    checkSecretSpotTrigger,
    onGainMaterial,
    onGainMeditationExp,
    onSideQuestProgress,
    spawnBurst,
  ]);

  // Clear combo label gently
  useEffect(() => {
    if (!comboLabel) return;
    const t = setTimeout(() => setComboLabel(null), 1300);
    return () => clearTimeout(t);
  }, [comboLabel]);

  const handleUseItemInStage = useCallback(
    (cid: ConsumableId) => {
      if (cid === 'kantin_bento' && heartsRef.current >= maxHeartsRef.current) {
        setDialogueBanner({
          title: 'Hati Sudah Penuh!',
          text: 'Nyawa Kira masih penuh. Simpan Bento untuk nanti ya!',
        });
        return;
      }
      const ok = onUseConsumable(cid);
      if (!ok) return;

      soundFX.correct();
      const sim = simRef.current;
      if (sim) {
        spawnBurst(
          sim.player.x + sim.player.w / 2,
          sim.player.y + sim.player.h / 2,
          ['#86EFAC', '#FDE047', '#FF9EB5'],
          14
        );
      }

      if (cid === 'kantin_bento') {
        const nextH = Math.min(maxHeartsRef.current, heartsRef.current + 1);
        heartsRef.current = nextH;
        setHearts(nextH);
        setDialogueBanner({ title: 'Nyam! Bento Sehat', text: '+1 Hati Nyawa dipulihkan!' });
      } else if (cid === 'kantin_susu') {
        setDialogueBanner({ title: 'Susu Stroberi Segar', text: 'Kira mendapat +35 EXP instan!' });
      } else if (cid === 'kantin_jus') {
        speedBuffRef.current = 12;
        setSpeedBuffSec(12);
        setDialogueBanner({ title: 'Jus Jeruk Energi!', text: 'Kecepatan lari super aktif 12 detik!' });
      } else if (cid === 'perisai_jimat') {
        shieldBuffRef.current = 10;
        setShieldBuffSec(10);
        setDialogueBanner({ title: 'Jimat Perisai Aktif!', text: 'Kira terlindungi selama 10 detik!' });
      }
    },
    [onUseConsumable, spawnBurst]
  );

  const triggerInteract = useCallback(() => {
    if (pausedRef.current) return;
    const sim = simRef.current;
    if (!sim || !sim.nearbyPropId) return;

    const prop = level.props.find((p) => p.id === sim.nearbyPropId);
    if (!prop) return;

    soundFX.interact();

    if (prop.npcId) {
      onOpenNpc(prop.npcId);
      return;
    }

    if (prop.isMissionTrigger && !missionDoneRef.current) {
      setShowMissionModal(true);
      return;
    }

    if (prop.isReliefTrigger) {
      setShowReliefModal(true);
      return;
    }

    if (prop.isMeditationPad) {
      toggleMeditation();
      return;
    }

    if (prop.interactTitle || prop.interactText) {
      setDialogueBanner({
        title: prop.interactTitle || 'Info Ruangan',
        text: prop.interactText || 'Benda ini bisa diperiksa!',
      });
    }

    if (!inspectedIdsRef.current.has(prop.id)) {
      inspectedIdsRef.current.add(prop.id);
      if (prop.questTag) {
        onSideQuestProgress('inspect', prop.questTag);
      }
      if (prop.interactReward) {
        addScoreAndExp(prop.interactReward, 12);
        soundFX.coin();
        const spr = SPRITE_MAP[prop.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 16 };
        spawnBurst(
          prop.x + (dims.width * PIXEL_SCALE) / 2,
          prop.y,
          ['#FDE047', '#FF9EB5', '#7DD3FC'],
          10
        );
      }
    }
  }, [addScoreAndExp, level.props, onOpenNpc, onSideQuestProgress, spawnBurst, toggleMeditation]);

  // Keyboard Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (!keysRef.current.jump) keysRef.current.jumpPressed = true;
        keysRef.current.jump = true;
        if ([' ', 'ArrowUp'].includes(e.key)) e.preventDefault();
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
        triggerInteract();
      } else if (e.key === 'f' || e.key === 'F') {
        triggerDanceCombo();
      } else if (e.key === 'c' || e.key === 'C') {
        toggleMeditation();
      } else if (e.key === 'm' || e.key === 'M') {
        onOpenFastTravel();
      } else if (e.key === 'q' || e.key === 'Q') {
        onOpenQuests();
      } else if (e.key === 'k' || e.key === 'K') {
        onOpenSkillMap();
      } else if (e.key === 'b' || e.key === 'B') {
        onOpenWardrobe();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        keysRef.current.jump = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    onOpenFastTravel,
    onOpenQuests,
    onOpenSkillMap,
    onOpenWardrobe,
    toggleMeditation,
    triggerDanceCombo,
    triggerInteract,
  ]);

  // Main 60fps Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const drawSprite = (
      ctx: CanvasRenderingContext2D,
      spriteId: string,
      frameIdx: number,
      x: number,
      y: number,
      flipX = false
    ) => {
      const spr = SPRITE_MAP[spriteId];
      if (!spr) return;
      const spriteCanvas = renderSpriteToCanvas(spr, frameIdx, PIXEL_SCALE);
      ctx.save();
      if (flipX) {
        ctx.translate(Math.round(x + spriteCanvas.width), Math.round(y));
        ctx.scale(-1, 1);
        ctx.drawImage(spriteCanvas, 0, 0);
      } else {
        ctx.drawImage(spriteCanvas, Math.round(x), Math.round(y));
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.04, Math.max(0.001, rawDt));

      const sim = simRef.current;
      const canvas = canvasRef.current;
      if (!sim || !canvas) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      ctx.imageSmoothingEnabled = false;

      const curRpg = rpgRef.current;
      const hasDoubleJump = curRpg.unlockedSkills.includes('double_jump');
      const hasSwiftStep = curRpg.unlockedSkills.includes('swift_step');
      const hasMagnet = curRpg.unlockedSkills.includes('star_magnet');
      const hasAuraStomp = curRpg.unlockedSkills.includes('aura_stomp');
      const hasGlide = curRpg.unlockedSkills.includes('sakura_glide');
      const hasMeditasiDalam = curRpg.unlockedSkills.includes('meditasi_dalam');
      const hasGlasses = curRpg.equippedGlasses === 'cyber_glasses';
      const weather = WEATHER_DATA[weatherRef.current];
      const adat = ADAT_OUTFITS.find((a) => a.id === curRpg.equippedAdat) || ADAT_OUTFITS[0];
      const weapon = CRAFT_RECIPES.find((w) => w.id === curRpg.equippedWeapon);

      if (!pausedRef.current) {
        sim.time += dt;
        const p = sim.player;

        // Dynamic Javanese Weather rotation every 32 seconds
        sim.weatherTimer += dt;
        if (sim.weatherTimer >= 32) {
          sim.weatherTimer = 0;
          const idx = WEATHER_ORDER.indexOf(weatherRef.current);
          const nextWeather = WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
          weatherRef.current = nextWeather;
          setWeatherId(nextWeather);
          const nw = WEATHER_DATA[nextWeather];
          setDialogueBanner({
            title: `Cuaca Mitologi: ${nw.name}`,
            text: nw.effectText,
          });
        }

        // Dance & Buff timers
        if (p.danceTimer > 0) {
          p.danceTimer = Math.max(0, p.danceTimer - dt);
          if (p.danceTimer === 0) p.danceStep = 0;
        }
        if (p.comboResetTimer > 0) {
          p.comboResetTimer = Math.max(0, p.comboResetTimer - dt);
        }
        if (speedBuffRef.current > 0) speedBuffRef.current = Math.max(0, speedBuffRef.current - dt);
        if (shieldBuffRef.current > 0) shieldBuffRef.current = Math.max(0, shieldBuffRef.current - dt);

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.25) {
          hudSyncAccum = 0;
          setSpeedBuffSec(Math.ceil(speedBuffRef.current));
          setShieldBuffSec(Math.ceil(shieldBuffRef.current));
        }

        // Horizontal movement (breaks meditation if moved or jumped)
        const moveDir = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
        if ((moveDir !== 0 || keysRef.current.jumpPressed) && p.meditating) {
          p.meditating = false;
          setMeditatingUi(false);
        }

        // Active Meditation EXP Absorption
        if (p.meditating && p.onGround) {
          p.medTick -= dt;
          if (p.medTick <= 0) {
            p.medTick = 0.85;
            const onPadma = level.props.some(
              (pr) => pr.isMeditationPad && Math.abs(p.x + p.w / 2 - (pr.x + 33)) < 48
            );
            const padMult = onPadma ? 2.0 : 1.0;
            const skillMult = hasMeditasiDalam ? 1.5 : 1.0;
            const equipMult = 1 + adat.meditationBonus + (weapon?.meditationBonus ?? 0);
            const medGain = Math.round(6 * padMult * skillMult * equipMult * weather.meditationExpMult);
            onGainMeditationExp(medGain);
            spawnBurst(
              p.x + p.w / 2,
              p.y + p.h - 10,
              onPadma ? ['#FF9EB5', '#FDE047', '#FFFFFF'] : ['#FBCFE8', '#D8B4FE'],
              4
            );
          }
        }

        let speed = 265 * weather.speedMult * (1 + adat.speedBonus);
        if (hasSwiftStep) speed *= 1.22;
        if (curRpg.equippedHead === 'cat_ears') speed *= 1.1;
        if (speedBuffRef.current > 0) speed *= 1.32;

        if (moveDir !== 0 && p.danceTimer <= 0.12) {
          p.vx = moveDir * speed;
          p.facing = moveDir as 1 | -1;
          p.walkTimer += dt * (speed / 28);
          if ((hasSwiftStep || speedBuffRef.current > 0) && p.onGround && Math.random() < 0.2) {
            sim.particles.push({
              x: p.x + p.w / 2,
              y: p.y + p.h - 4,
              vx: -p.facing * 35,
              vy: -25,
              life: 0.28,
              color: speedBuffRef.current > 0 ? '#FDE047' : '#86EFAC',
              size: 4,
            });
          }
        } else if (p.danceTimer <= 0) {
          p.vx *= 0.72;
          if (Math.abs(p.vx) < 8) p.vx = 0;
        }

        // Coyote & Jump
        if (p.onGround) {
          p.coyote = 0.12;
          p.airJumpsLeft = hasDoubleJump ? 1 : 0;
        } else {
          p.coyote = Math.max(0, p.coyote - dt);
        }

        if (keysRef.current.jumpPressed) {
          if (p.coyote > 0) {
            p.vy = -620;
            p.onGround = false;
            p.coyote = 0;
            soundFX.jump();
            spawnBurst(p.x + p.w / 2, p.y + p.h, ['#FFFFFF', '#DDF2FD'], 5);
          } else if (p.airJumpsLeft > 0) {
            p.airJumpsLeft -= 1;
            p.vy = -575;
            soundFX.jump();
            spawnBurst(p.x + p.w / 2, p.y + p.h, ['#7DD3FC', '#FDE047', '#FF9EB5'], 8);
          }
        }
        keysRef.current.jumpPressed = false;

        if (!keysRef.current.jump && p.vy < -240) {
          p.vy += 1200 * dt;
        }

        if (hasGlide && keysRef.current.jump && p.vy > 70) {
          p.vy = 115;
          if (Math.random() < 0.22) {
            sim.particles.push({
              x: p.x + Math.random() * p.w,
              y: p.y + 12,
              vx: -20 + Math.random() * 40,
              vy: 20,
              life: 0.4,
              color: '#FF9EB5',
              size: 4,
            });
          }
        } else {
          p.vy = Math.min(820, p.vy + 1550 * dt);
        }

        // Move X
        p.x += p.vx * dt;
        p.x = Math.max(8, Math.min(level.worldWidth - p.w - 8, p.x));

        const blockSize = 16 * PIXEL_SCALE;
        for (const b of sim.blocks) {
          if (
            p.x < b.x + blockSize &&
            p.x + p.w > b.x &&
            p.y < b.y + blockSize &&
            p.y + p.h > b.y
          ) {
            if (p.vx > 0) p.x = b.x - p.w;
            else if (p.vx < 0) p.x = b.x + blockSize;
          }
        }

        // Move Y
        const prevBottom = p.y + p.h;
        p.y += p.vy * dt;
        p.onGround = false;

        if (p.y + p.h >= GROUND_Y) {
          p.y = GROUND_Y - p.h;
          p.vy = 0;
          p.onGround = true;
        }

        for (const b of sim.blocks) {
          if (
            p.x + 4 < b.x + blockSize &&
            p.x + p.w - 4 > b.x &&
            p.y < b.y + blockSize &&
            p.y + p.h > b.y
          ) {
            if (p.vy > 0 && prevBottom <= b.y + 12) {
              p.y = b.y - p.h;
              p.vy = 0;
              p.onGround = true;
            } else if (p.vy < 0 && p.y >= b.y + blockSize - 16) {
              p.y = b.y + blockSize;
              p.vy = 60;
              b.bumpY = -10;
              if (b.spriteId === 'tile_blok_tanya' && !b.used) {
                b.used = true;
                soundFX.coin();
                addScoreAndExp(30, 15);
                if (b.rewardConsumable) {
                  onCollectConsumable(b.rewardConsumable, 1);
                }
                spawnBurst(b.x + 24, b.y, ['#FDE047', '#FFFFFF', '#FF9EB5'], 10);
                if (b.rewardText) {
                  setDialogueBanner({
                    title: b.rewardConsumable
                      ? `Kotak Pintar · Dapat ${CONSUMABLE_ITEMS[b.rewardConsumable].name}!`
                      : 'Kotak Pintar (?)',
                    text: b.rewardText,
                  });
                }
              } else {
                soundFX.bump();
              }
            }
          }
          if (b.bumpY < 0) {
            b.bumpY = Math.min(0, b.bumpY + 60 * dt);
          }
        }

        // One-way platforms
        if (p.vy >= 0) {
          for (const prop of level.props) {
            if (!prop.platformTop) continue;
            const spr = SPRITE_MAP[prop.spriteId];
            if (!spr) continue;
            const dims = getSpriteDimensions(spr.frames[0]);
            const pw = dims.width * PIXEL_SCALE;
            const surfaceY = prop.y + (prop.platformOffsetY || 0);
            if (
              p.x + p.w - 8 > prop.x + 6 &&
              p.x + 8 < prop.x + pw - 6 &&
              prevBottom <= surfaceY + 10 &&
              p.y + p.h >= surfaceY
            ) {
              p.y = surfaceY - p.h;
              p.vy = 0;
              p.onGround = true;
            }
          }
        }

        if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);

        // Living Flowing Water Splash Detection
        const waterZone = level.waterZones?.find(
          (wz) => p.x + p.w * 0.5 >= wz.x && p.x + p.w * 0.5 <= wz.x + wz.width
        );
        const nowInWater = Boolean(waterZone && p.y + p.h >= GROUND_Y - 12);
        if (nowInWater && (!sim.inWater || (Math.abs(p.vx) > 30 && Math.random() < 0.24))) {
          sim.particles.push({
            x: p.x + p.w / 2 + (Math.random() - 0.5) * 18,
            y: GROUND_Y - 6,
            vx: -p.vx * 0.25 + (Math.random() - 0.5) * 70,
            vy: -130 - Math.random() * 70,
            life: 0.42,
            color: '#BAE6FD',
            size: 5,
          });
        }
        sim.inWater = nowInWater;

        // Interactive Falling Leaves / Sakura Petals blown by weather & Kira's motion
        const windX = weatherRef.current === 'bayu' ? 48 : weatherRef.current === 'dewi_sri' ? 14 : 8;
        for (const lf of sim.leaves) {
          lf.swayPhase += dt * 2.5;
          const dx = lf.x - (p.x + p.w / 2);
          const dy = lf.y - (p.y + p.h / 2);
          if (Math.hypot(dx, dy) < 52 && Math.abs(p.vx) > 30) {
            lf.vx += Math.sign(p.vx) * 140 * dt;
            lf.vy -= 90 * dt;
          }
          lf.x += (lf.vx + windX + Math.sin(lf.swayPhase) * 18) * dt;
          lf.y += lf.vy * dt;
          lf.vx *= 0.96;
          lf.vy = Math.min(48, lf.vy + 35 * dt);
          if (lf.y > GROUND_Y + 4 || lf.x > level.worldWidth + 30 || lf.x < -30) {
            lf.x = Math.random() * level.worldWidth;
            lf.y = -12;
            lf.vx = -10 + Math.random() * 20;
            lf.vy = 18 + Math.random() * 22;
          }
        }

        // Rain drops during Hujan Dewi Sri
        if (weatherRef.current === 'dewi_sri') {
          for (const rd of sim.rainDrops) {
            rd.x -= 60 * dt;
            rd.y += rd.speed * dt;
            if (rd.y > GROUND_Y) {
              rd.y = -15;
              rd.x = Math.random() * (VIEWPORT_W + 80);
            }
          }
        }

        // Collectibles
        const bagStarBonus = curRpg.equippedBag === 'randoseru_pink' ? 5 : 0;
        const bagExpBonus = curRpg.equippedBag === 'randoseru_sky' ? 10 : 0;

        for (const c of sim.collectibles) {
          if (c.collected) continue;
          if (hasMagnet) {
            const dx = p.x + p.w / 2 - (c.x + c.w / 2);
            const dy = p.y + p.h / 2 - (c.y + c.h / 2);
            const dist = Math.hypot(dx, dy);
            if (dist < 160 && dist > 1) {
              c.x += (dx / dist) * 240 * dt;
              c.y += (dy / dist) * 240 * dt;
            }
          }

          if (
            p.x < c.x + c.w &&
            p.x + p.w > c.x &&
            p.y < c.y + c.h &&
            p.y + p.h > c.y
          ) {
            c.collected = true;
            addScoreAndExp(c.points + bagStarBonus, 12 + bagExpBonus);
            if (c.consumableId) onCollectConsumable(c.consumableId, 1);
            if (c.questTag) onSideQuestProgress('collect', c.questTag);
            soundFX.coin();
            spawnBurst(c.x + c.w / 2, c.y + c.h / 2, ['#FDE047', '#FF9EB5', '#86EFAC'], 8);
          }
        }

        // Enemies
        for (const e of sim.enemies) {
          if (!e.alive) continue;
          e.x += e.dir * e.speed * dt;
          if (e.x <= e.minX) {
            e.x = e.minX;
            e.dir = 1;
          } else if (e.x >= e.maxX) {
            e.x = e.maxX;
            e.dir = -1;
          }

          if (
            p.x < e.x + e.w &&
            p.x + p.w > e.x &&
            p.y < e.y + e.h &&
            p.y + p.h > e.y
          ) {
            if (p.vy > 0 && prevBottom <= e.y + e.h * 0.58) {
              e.alive = false;
              p.vy = -450;
              addScoreAndExp(50, hasAuraStomp ? 45 : 20);
              onSideQuestProgress('stomp', e.spriteId);
              soundFX.stomp();
              spawnBurst(e.x + e.w / 2, e.y + e.h / 2, ['#D8B4FE', '#FDE047', '#FFFFFF'], 12);
            } else if (p.invuln <= 0 && shieldBuffRef.current <= 0 && p.danceTimer <= 0) {
              soundFX.wrong();
              p.invuln = 1.5;
              p.vy = -320;
              p.vx = p.x < e.x ? -220 : 220;
              const nextHearts = heartsRef.current - 1;
              if (nextHearts <= 0) {
                heartsRef.current = maxHeartsRef.current;
                setHearts(maxHeartsRef.current);
                p.x = level.spawnX;
                p.y = GROUND_Y - p.h;
                setDialogueBanner({
                  title: 'Semangat Kira!',
                  text: 'Hati-hati ya! Yuk lanjut lagi dari pintu ruangan, Mochi menemanimu.',
                });
              } else {
                heartsRef.current = nextHearts;
                setHearts(nextHearts);
              }
            }
          }
        }

        // Waypoints
        for (const wp of STAGE_WAYPOINTS) {
          if (wp.stageId !== stageId) continue;
          if (!curRpg.discoveredWaypoints.includes(wp.id) && Math.abs(p.x - wp.x) < 65) {
            onDiscoverWaypoint(wp.id, wp.name);
          }
        }

        // Mochi companion
        const targetMochiX = p.x - p.facing * 54;
        const dxMochi = targetMochiX - sim.mochi.x;
        if (Math.abs(dxMochi) > 6) {
          sim.mochi.x += dxMochi * Math.min(1, dt * 5.2);
          sim.mochi.facing = dxMochi >= 0 ? 1 : -1;
          sim.mochi.walkTimer += dt * 8;
        } else {
          sim.mochi.facing = p.facing;
        }
        const targetMochiY = p.onGround ? GROUND_Y - 42 : Math.min(GROUND_Y - 42, p.y + 24);
        sim.mochi.y += (targetMochiY - sim.mochi.y) * Math.min(1, dt * 6);

        // Closest interactive prop
        const playerCenter = p.x + p.w / 2;
        let closest: PropPlacement | null = null;
        let closestDist = hasGlasses ? 105 : 74;
        for (const prop of level.props) {
          if (!prop.interactText && !prop.isMissionTrigger && !prop.isReliefTrigger && !prop.isMeditationPad && !prop.npcId) continue;
          const spr = SPRITE_MAP[prop.spriteId];
          const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 16 };
          const propCenter = prop.x + (dims.width * PIXEL_SCALE) / 2;
          const dist = Math.abs(playerCenter - propCenter);
          if (dist < closestDist && Math.abs(p.y + p.h - (prop.y + dims.height * PIXEL_SCALE)) < 115) {
            closestDist = dist;
            closest = prop;
          }
        }
        if ((closest?.id || null) !== sim.nearbyPropId) {
          sim.nearbyPropId = closest?.id || null;
          setNearbyProp(closest);
        }

        // Goal Flag
        if (p.x + p.w >= level.goalX && p.x <= level.goalX + 48 && !stageClearedRef.current) {
          if (missionDoneRef.current) {
            stageClearedRef.current = true;
            setStageCleared(true);
            soundFX.stageClear();
            spawnBurst(level.goalX + 20, GROUND_Y - 70, ['#FDE047', '#FF9EB5', '#7DD3FC', '#86EFAC'], 22);
            setTimeout(() => {
              onStageComplete(scoreRef.current + 100);
            }, 1350);
          } else {
            p.x = level.goalX - p.w - 8;
            setDialogueBanner({
              title: 'Selesaikan Misi Utama Dulu!',
              text: `Periksa "${level.missionName}" terlebih dahulu sebelum melewati Bendera Finish!`,
            });
          }
        }

        // Particles
        for (let i = sim.particles.length - 1; i >= 0; i--) {
          const pt = sim.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += (pt.gravity ?? 400) * dt;
          pt.life -= dt;
          if (pt.life <= 0) sim.particles.splice(i, 1);
        }

        // Camera
        const targetCamX = Math.max(
          0,
          Math.min(level.worldWidth - VIEWPORT_W, p.x - VIEWPORT_W * 0.36)
        );
        sim.cameraX += (targetCamX - sim.cameraX) * Math.min(1, dt * 8);
      }

      // ================== RENDER ==================
      ctx.fillStyle = level.skyColor;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

      // Sky Weather Tint
      ctx.fillStyle = weather.skyTint;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

      if (level.isOutdoor) {
        // Sunbeams during Bathara Surya
        if (weatherRef.current === 'surya') {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
          for (let sx = 60; sx < VIEWPORT_W; sx += 220) {
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.lineTo(sx + 75, 0);
            ctx.lineTo(sx + 165, GROUND_Y);
            ctx.lineTo(sx + 40, GROUND_Y);
            ctx.closePath();
            ctx.fill();
          }
        }

        ctx.fillStyle = '#C7F2D9';
        for (let hx = -100; hx < VIEWPORT_W + 300; hx += 280) {
          const ox = hx - ((sim.cameraX * 0.25) % 280);
          ctx.fillRect(Math.round(ox), 285, 220, 100);
          ctx.fillRect(Math.round(ox + 30), 260, 160, 30);
        }
        ctx.fillStyle = '#FFFFFF';
        for (let cx = 40; cx < VIEWPORT_W + 260; cx += 240) {
          const ox = cx - ((sim.cameraX * 0.15 + sim.time * 10) % 240);
          ctx.fillRect(Math.round(ox), 56, 72, 20);
          ctx.fillRect(Math.round(ox + 16), 44, 40, 16);
        }
      } else {
        ctx.fillStyle = level.wallAccentColor;
        ctx.fillRect(0, 290, VIEWPORT_W, GROUND_Y - 290);
        ctx.fillStyle = '#E2D4EA';
        ctx.fillRect(0, 286, VIEWPORT_W, 4);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        for (let wx = 0; wx < VIEWPORT_W + 160; wx += 160) {
          const ox = wx - ((sim.cameraX * 0.5) % 160);
          ctx.fillRect(Math.round(ox), 40, 6, 246);
        }
      }

      ctx.save();
      ctx.translate(-Math.round(sim.cameraX), 0);

      // Ground tiles (skip top grass surface slightly on river zones, or render river over!)
      const tileSize = 16 * PIXEL_SCALE;
      const startTile = Math.floor(sim.cameraX / tileSize) * tileSize;
      for (let gx = startTile; gx < sim.cameraX + VIEWPORT_W + tileSize; gx += tileSize) {
        drawSprite(ctx, level.groundTileId, 0, gx, GROUND_Y);
        ctx.fillStyle = level.floorAccentColor;
        ctx.fillRect(gx, GROUND_Y + tileSize, tileSize, VIEWPORT_H - (GROUND_Y + tileSize));
      }

      // Flowing Pixel River Water Zones
      if (level.waterZones) {
        for (const wz of level.waterZones) {
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(wz.x, GROUND_Y - 6, wz.width, 26);
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(wz.x, GROUND_Y + 8, wz.width, 16);
          // Animated flowing surface wave highlights
          ctx.fillStyle = '#E0F2FE';
          for (let wx = wz.x + 6; wx < wz.x + wz.width - 14; wx += 26) {
            const flow = ((wx + sim.time * 42) % wz.width);
            const drawX = wz.x + flow;
            if (drawX + 12 < wz.x + wz.width) {
              ctx.fillRect(Math.round(drawX), GROUND_Y - 4 + Math.round(Math.sin(sim.time * 4 + wx) * 1.5), 12, 3);
            }
          }
        }
      }

      // Fast Travel Waypoints
      for (const wp of STAGE_WAYPOINTS) {
        if (wp.stageId !== stageId) continue;
        const disc = curRpg.discoveredWaypoints.includes(wp.id) || wp.id.endsWith('-awal');
        ctx.fillStyle = disc ? '#38BDF8' : '#CBD5E1';
        ctx.fillRect(wp.x + 12, GROUND_Y - 24, 4, 24);
        ctx.fillRect(wp.x + 6, GROUND_Y - 28, 16, 10);
      }

      // Background props
      for (const prop of level.props) {
        if (prop.layer !== 'bg') continue;
        drawSprite(ctx, prop.spriteId, Math.floor(sim.time * 2.5), prop.x, prop.y);
      }

      // Secret Legend Chest / Marker if read in Kitab Legenda Lokal
      if (stageLegend && curRpg.readLegends.includes(stageLegend.id)) {
        const solvedSecret = curRpg.discoveredSecrets.includes(stageLegend.id);
        drawSprite(
          ctx,
          'env_peti_rahasia',
          solvedSecret ? 1 : Math.floor(sim.time * 3) % 2,
          stageLegend.secretX - 24,
          GROUND_Y - 14 * PIXEL_SCALE
        );
        if (!solvedSecret) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
          ctx.beginPath();
          ctx.arc(stageLegend.secretX, GROUND_Y - 24, 28 + Math.sin(sim.time * 5) * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Midground props & NPCs + Lantern radial lighting
      for (const prop of level.props) {
        if (prop.layer !== 'mid') continue;
        if (prop.isLantern) {
          const glowRadius = weatherRef.current === 'kabut_semar' ? 95 : 54;
          const grad = ctx.createRadialGradient(prop.x + 21, prop.y + 22, 6, prop.x + 21, prop.y + 22, glowRadius);
          grad.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
          grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(prop.x + 21, prop.y + 22, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        drawSprite(ctx, prop.spriteId, Math.floor(sim.time * 2.5), prop.x, prop.y);

        const isMission = prop.isMissionTrigger && !missionDoneRef.current;
        const isRelief = prop.isReliefTrigger && !curRpg.solvedReliefs.includes(`relief-${stageId}`);
        const isNpc = Boolean(prop.npcId);
        if (sim.nearbyPropId === prop.id || isMission || isRelief || isNpc) {
          const spr = SPRITE_MAP[prop.spriteId];
          const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 16 };
          const cx = prop.x + (dims.width * PIXEL_SCALE) / 2;
          const bob = Math.sin(sim.time * 5) * 4;
          const badgeColor = isMission
            ? '#FF6B8B'
            : isRelief
              ? '#A855F7'
              : isNpc
                ? '#FDE047'
                : '#38BDF8';
          const textColor = isNpc ? '#3B2F4A' : '#FFFFFF';
          const label = isMission
            ? 'MISI!'
            : isRelief
              ? 'RELIEF'
              : sim.nearbyPropId === prop.id
                ? 'E'
                : isNpc
                  ? '...'
                  : 'E';

          const bw = isMission || isRelief ? 48 : 26;
          ctx.fillStyle = badgeColor;
          ctx.fillRect(Math.round(cx - bw / 2), Math.round(prop.y - 26 + bob), bw, 18);
          ctx.strokeStyle = '#3B2F4A';
          ctx.lineWidth = 2;
          ctx.strokeRect(Math.round(cx - bw / 2), Math.round(prop.y - 26 + bob), bw, 18);
          ctx.fillStyle = textColor;
          ctx.font = 'bold 10px Silkscreen, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, Math.round(cx), Math.round(prop.y - 13 + bob));
        }
      }

      // Blocks
      for (const b of sim.blocks) {
        const spriteKey = b.used ? 'tile_blok_bata' : b.spriteId;
        const frame = b.spriteId === 'tile_blok_tanya' && !b.used ? Math.floor(sim.time * 3) : 0;
        drawSprite(ctx, spriteKey, frame, b.x, b.y + b.bumpY);
      }

      // Collectibles
      for (const c of sim.collectibles) {
        if (c.collected) continue;
        const bob = Math.sin(sim.time * 4 + c.x * 0.02) * 4;
        drawSprite(ctx, c.spriteId, Math.floor(sim.time * 4), c.x, c.y + bob);
      }

      // Goal Flag
      drawSprite(ctx, 'item_bendera_finish', Math.floor(sim.time * 3), level.goalX, GROUND_Y - 34 * PIXEL_SCALE);

      // Enemies
      for (const e of sim.enemies) {
        if (!e.alive) continue;
        drawSprite(ctx, e.spriteId, Math.floor(sim.time * 4), e.x - 4, e.y - 4, e.dir < 0);
      }

      // Mochi Companion
      const mochiFrame = Math.abs(sim.player.vx) > 25 ? Math.floor(sim.mochi.walkTimer) % 2 : 0;
      drawSprite(
        ctx,
        'char_mochi',
        sim.player.onGround ? mochiFrame : 2,
        sim.mochi.x,
        sim.mochi.y,
        sim.mochi.facing < 0
      );

      // Kira Player with Traditional Attire, Weapon, Meditation & Dance Pose
      const p = sim.player;
      const blinkHide = p.invuln > 0 && Math.floor(p.invuln * 14) % 2 === 0;
      if (!blinkHide) {
        let kiraFrame = 0;
        if (stageClearedRef.current || p.meditating) kiraFrame = 4;
        else if (!p.onGround || p.danceStep > 0) kiraFrame = 3;
        else if (Math.abs(p.vx) > 25) kiraFrame = 1 + (Math.floor(p.walkTimer) % 2);

        // Traditional Dance Swing Arc Visual
        if (p.danceStep > 0) {
          ctx.save();
          ctx.strokeStyle =
            p.danceStep === 3
              ? 'rgba(253, 224, 71, 0.85)'
              : p.danceStep === 2
                ? 'rgba(255, 107, 139, 0.78)'
                : 'rgba(134, 239, 172, 0.78)';
          ctx.lineWidth = p.danceStep === 3 ? 6 : 4;
          ctx.beginPath();
          const arcX = p.x + p.w / 2 + p.facing * 18;
          const arcY = p.y + p.h * 0.45;
          const radius = 34 + p.danceStep * 10;
          if (p.facing > 0) {
            ctx.arc(arcX, arcY, radius, -Math.PI * 0.45, Math.PI * 0.45);
          } else {
            ctx.arc(arcX, arcY, radius, Math.PI * 0.55, Math.PI * 1.45);
          }
          ctx.stroke();
          ctx.restore();
        }

        drawKiraWithEquipment(
          ctx,
          kiraFrame,
          p.x - 10,
          p.y - 6,
          PIXEL_SCALE,
          p.facing < 0,
          {
            makeup: curRpg.equippedMakeup,
            head: curRpg.equippedHead,
            glasses: curRpg.equippedGlasses,
            bag: curRpg.equippedBag,
            adat: curRpg.equippedAdat,
            weapon: curRpg.equippedWeapon,
          },
          speedBuffRef.current > 0,
          shieldBuffRef.current > 0,
          p.meditating,
          p.danceStep
        );
      }

      // Interactive Falling Leaves / Sakura Petals
      for (const lf of sim.leaves) {
        if (lf.x < sim.cameraX - 20 || lf.x > sim.cameraX + VIEWPORT_W + 20) continue;
        ctx.fillStyle = lf.color;
        ctx.fillRect(Math.round(lf.x), Math.round(lf.y), lf.size, Math.max(3, lf.size - 1));
      }

      // Fireflies during Kabut Semar
      if (weatherRef.current === 'kabut_semar') {
        for (const ff of sim.fireflies) {
          if (ff.x < sim.cameraX - 20 || ff.x > sim.cameraX + VIEWPORT_W + 20) continue;
          const alpha = 0.4 + 0.5 * Math.sin(sim.time * 4 + ff.phase);
          ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
          ctx.fillRect(Math.round(ff.x), Math.round(ff.y + Math.sin(sim.time * 2 + ff.phase) * 8), 4, 4);
        }
      }

      // Particles
      for (const pt of sim.particles) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }

      ctx.restore();

      // Rain Overlay (screen-space for crispness)
      if (weatherRef.current === 'dewi_sri') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
        ctx.lineWidth = 2;
        for (const rd of sim.rainDrops) {
          ctx.beginPath();
          ctx.moveTo(rd.x, rd.y);
          ctx.lineTo(rd.x - 4, rd.y + rd.len);
          ctx.stroke();
        }
      }

      // Ambient Weather Lighting Wash
      ctx.fillStyle = weather.ambientOverlay;
      ctx.fillRect(0, 0, VIEWPORT_W, VIEWPORT_H);

      // Guided Mission Direction Arrow on Canvas Edge
      const missionProp = level.props.find((pr) => pr.isMissionTrigger);
      const targetWorldX = !missionDoneRef.current && missionProp ? missionProp.x : level.goalX;
      const targetScreenX = targetWorldX - sim.cameraX;
      if (targetScreenX > VIEWPORT_W - 24 || targetScreenX < 24) {
        const goRight = targetScreenX > VIEWPORT_W / 2;
        const boxX = goRight ? VIEWPORT_W - 148 : 12;
        ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
        ctx.fillRect(boxX, 12, 136, 26);
        ctx.strokeStyle = '#3B2F4A';
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, 12, 136, 26);
        ctx.fillStyle = !missionDoneRef.current ? '#FF6B8B' : '#16A34A';
        ctx.font = 'bold 11px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          !missionDoneRef.current
            ? goRight
              ? 'MISI UTAMA ->'
              : '<- MISI UTAMA'
            : goRight
              ? 'FINISH ->'
              : '<- FINISH',
          boxX + 68,
          29
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    addScoreAndExp,
    level,
    onCollectConsumable,
    onDiscoverWaypoint,
    onGainMeditationExp,
    onGainMaterial,
    onSideQuestProgress,
    onStageComplete,
    spawnBurst,
    stageId,
    stageLegend,
  ]);

  useEffect(() => {
    if (!dialogueBanner) return;
    const t = setTimeout(() => setDialogueBanner(null), 4500);
    return () => clearTimeout(t);
  }, [dialogueBanner]);

  const weatherInfo = WEATHER_DATA[weatherId];
  const WeatherIcon =
    weatherId === 'surya'
      ? Sun
      : weatherId === 'dewi_sri'
        ? CloudRain
        : weatherId === 'bayu'
          ? Wind
          : Sparkles;

  return (
    <div className="flex flex-col gap-2.5 w-full max-w-5xl mx-auto">
      {/* Compact Mario-style Game Header */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 bg-[#FFFDF9]">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={onBackToMap}
            className="pixel-btn bg-[#F3EDF7] hover:bg-[#E7DDF0] px-2.5 py-1.5 rounded-xl text-[11px] font-pixel flex items-center gap-1"
            title="Kembali ke Peta Dunia"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            MAP
          </button>

          <div className="flex items-center gap-1" title="Nyawa Kira">
            {Array.from({ length: maxHearts }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 md:w-5 md:h-5 ${
                  i < hearts ? 'fill-[#FF6B8B] text-[#3B2F4A]' : 'fill-[#E5E7EB] text-[#94A3B8]'
                }`}
              />
            ))}
          </div>

          <span className="font-pixel text-[11px] text-[#49639E] tabular-nums">
            LVL {rpgState.level} · MED {rpgState.meditationLevel}
          </span>

          <div className="flex items-center gap-1 font-pixel text-xs text-[#B45309] tabular-nums">
            <Star className="w-4 h-4 fill-[#FDE047] text-[#3B2F4A]" />
            <span>{score}</span>
          </div>

          {/* Dynamic Javanese Weather Badge */}
          <span
            className={`px-2 py-1 rounded-lg border border-[#3B2F4A]/30 font-pixel text-[9px] flex items-center gap-1 ${weatherInfo.badgeBg}`}
            title={weatherInfo.effectText}
          >
            <WeatherIcon className="w-3 h-3" />
            <span className="hidden md:inline">{weatherInfo.deity.toUpperCase()}</span>
          </span>

          {(speedBuffSec > 0 || shieldBuffSec > 0) && (
            <span className="font-pixel text-[10px] text-[#0284C7] tabular-nums">
              {speedBuffSec > 0 ? `CEPAT ${speedBuffSec}s ` : ''}
              {shieldBuffSec > 0 ? `PERISAI ${shieldBuffSec}s` : ''}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={onOpenQuests}
            className="pixel-btn bg-[#FEF3C7] hover:bg-[#FDE68A] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Buku Misi (Q)"
          >
            <ScrollText className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">MISI</span>
          </button>
          <button
            onClick={onOpenFastTravel}
            className="pixel-btn bg-[#DDF2FD] hover:bg-[#BAE6FD] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Fast Travel (M)"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">PETA</span>
          </button>
          <button
            onClick={onOpenSkillMap}
            className="pixel-btn bg-[#DCFCE7] hover:bg-[#BBF7D0] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Skill Map (K)"
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">SKILL</span>
            {rpgState.skillPoints > 0 && <span className="text-[#D97706]">({rpgState.skillPoints})</span>}
          </button>
          <button
            onClick={onOpenWardrobe}
            className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Busana Adat, Rias & Tas (B)"
          >
            <Backpack className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">TAS</span>
          </button>
          <button
            onClick={onOpenCraft}
            className="pixel-btn bg-[#FED7AA] hover:bg-[#FDBA74] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Kerajinan Pusaka Tari"
          >
            <Hammer className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">TEMPA</span>
          </button>
          <button
            onClick={onOpenLegend}
            className="pixel-btn bg-[#E9D5FF] hover:bg-[#D8B4FE] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Kitab Legenda Lokal"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">KITAB</span>
          </button>
          <button
            onClick={() => {
              if (!canvasRef.current) return;
              soundFX.interact();
              onCapturePhoto(canvasRef.current.toDataURL('image/png'), weatherInfo.name);
            }}
            className="pixel-btn bg-white hover:bg-[#FFF0F5] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
            title="Mode Foto Budaya"
          >
            <Camera className="w-3.5 h-3.5 text-[#FF6B8B]" />
          </button>
          <button
            onClick={onToggleMute}
            className="pixel-btn bg-white hover:bg-[#F3EDF7] p-1.5 rounded-xl"
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main 16:9 Mario Pixel Viewport */}
      <div className="relative pixel-panel rounded-2xl overflow-hidden bg-[#FFF8ED]">
        <canvas
          ref={canvasRef}
          width={VIEWPORT_W}
          height={VIEWPORT_H}
          className="w-full h-auto block pixelated"
        />

        {/* Minimal Floating Objective Tag inside Top-Left of Game Screen */}
        <div className="absolute top-3 left-3 bg-[#FFFDF9]/90 border-2 border-[#3B2F4A] rounded-xl px-3 py-1 font-pixel text-[10px] md:text-[11px] pointer-events-none">
          {missionDone
            ? `STAGE ${level.stageNumber} · MENUJU BENDERA FINISH`
            : `STAGE ${level.stageNumber} · CARI ${level.missionName.toUpperCase()}`}
        </div>

        {/* Floating Dance Combo or Meditation Feedback */}
        {(comboLabel || meditatingUi) && (
          <div className="absolute top-12 left-3 bg-[#3B2F4A]/90 text-[#FDE047] border-2 border-[#FDE047] rounded-xl px-3 py-1 font-pixel text-[10px] pointer-events-none">
            {meditatingUi ? 'MEDITASI AKTIF · MENYERAP EXP...' : comboLabel}
          </div>
        )}

        {/* Classic RPG/Mario Pop-up Speech Box Inside Bottom of Canvas */}
        {dialogueBanner && !stageCleared && (
          <div className="absolute inset-x-3 bottom-3 bg-[#FFFDF9]/95 border-3 border-[#3B2F4A] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
            <div className="min-w-0">
              <p className="font-pixel text-[10px] text-[#FF6B8B]">{dialogueBanner.title}</p>
              <p className="text-xs md:text-sm font-bold text-[#3B2F4A] leading-snug">
                {dialogueBanner.text}
              </p>
            </div>
            <button
              onClick={() => setDialogueBanner(null)}
              className="shrink-0 w-7 h-7 rounded-lg border-2 border-[#3B2F4A] bg-[#FFE4EC] flex items-center justify-center"
              aria-label="Tutup pesan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {stageCleared && (
          <div className="absolute inset-0 bg-[#3B2F4A]/45 flex items-center justify-center p-4">
            <div className="pixel-panel rounded-2xl px-8 py-6 text-center bg-[#FFFDF9] space-y-2">
              <div className="flex justify-center">
                <Sparkles className="w-10 h-10 text-[#F59E0B]" />
              </div>
              <p className="font-pixel text-sm text-[#16A34A]">STAGE {level.stageNumber} SELESAI!</p>
              <h3 className="font-display text-2xl font-bold">Kira & Mochi Hebat!</h3>
            </div>
          </div>
        )}
      </div>

      {/* Sleek Arcade Control & Quick-Item Dock */}
      <div className="pixel-panel rounded-2xl p-2.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2 select-none">
        {/* Left: D-Pad */}
        <div className="flex items-center gap-2">
          <button
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            className="pixel-btn w-12 h-12 md:w-13 md:h-13 rounded-xl bg-[#F3EDF7] active:bg-[#E2D4EA] flex items-center justify-center"
            aria-label="Jalan Kiri"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            className="pixel-btn w-12 h-12 md:w-13 md:h-13 rounded-xl bg-[#F3EDF7] active:bg-[#E2D4EA] flex items-center justify-center"
            aria-label="Jalan Kanan"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>

        {/* Center: Compact Quick-Use Item Slots */}
        <div className="flex items-center gap-1.5">
          {(Object.keys(CONSUMABLE_ITEMS) as ConsumableId[]).map((cid) => {
            const item = CONSUMABLE_ITEMS[cid];
            const qty = rpgState.inventory[cid] || 0;
            return (
              <button
                key={cid}
                disabled={qty <= 0}
                onClick={() => handleUseItemInStage(cid)}
                title={`${item.name}: ${item.effectText}`}
                className="relative w-11 h-11 rounded-xl border-2 border-[#3B2F4A] bg-white hover:bg-[#F0FDF4] disabled:opacity-40 flex items-center justify-center"
              >
                <PixelSpritePreview sprite={SPRITE_MAP[item.spriteId]} scale={1} animate={false} />
                <span className="absolute -bottom-1 -right-1 bg-[#FDE047] border border-[#3B2F4A] rounded px-1 font-pixel text-[9px] leading-tight">
                  {qty}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Meditation (C), Dance Combo (F), Interact (E), Jump */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={toggleMeditation}
            title="Meditasi (Tombol C)"
            className={`pixel-btn h-12 px-3 rounded-xl font-pixel text-[11px] flex items-center gap-1 ${
              meditatingUi ? 'bg-[#FBCFE8] ring-2 ring-[#DB2777]' : 'bg-[#F3E8FF]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#DB2777]" />
            <span className="hidden sm:inline">MEDITASI</span>
          </button>
          <button
            onClick={triggerDanceCombo}
            title="Kombo Tari Nusantara (Tombol F)"
            className="pixel-btn h-12 px-3 rounded-xl bg-[#FED7AA] hover:bg-[#FDBA74] font-pixel text-[11px] flex items-center gap-1"
          >
            <Flame className="w-4 h-4 text-[#C2410C]" />
            TARI
          </button>
          <button
            onClick={triggerInteract}
            disabled={!nearbyProp}
            className={`pixel-btn h-12 px-3 rounded-xl font-pixel text-[11px] flex items-center gap-1 ${
              nearbyProp ? 'bg-[#7DD3FC] animate-pulse' : 'bg-[#E5E7EB] opacity-45'
            }`}
          >
            <Hand className="w-4 h-4" />
            {nearbyProp?.npcId ? 'NGOBROL' : nearbyProp?.isReliefTrigger ? 'RELIEF' : 'PERIKSA'}
          </button>
          <button
            onPointerDown={() => {
              if (!keysRef.current.jump) keysRef.current.jumpPressed = true;
              keysRef.current.jump = true;
            }}
            onPointerUp={() => {
              keysRef.current.jump = false;
            }}
            onPointerLeave={() => {
              keysRef.current.jump = false;
            }}
            className="pixel-btn h-12 px-4 rounded-xl bg-[#FDE047] active:bg-[#FACC15] font-pixel text-[11px] flex items-center gap-1"
            aria-label="Lompat"
          >
            <ArrowUp className="w-4 h-4" />
            LOMPAT
          </button>
        </div>
      </div>

      {/* Cyber-Safety Mini-Challenge Modal */}
      {showMissionModal && (
        <MiniChallengeModal
          stageId={stageId}
          onClose={() => setShowMissionModal(false)}
          onSuccess={(bonus) => {
            setMissionDone(true);
            missionDoneRef.current = true;
            setShowMissionModal(false);
            addScoreAndExp(bonus, mainQuest?.rewardExp || 90);
            soundFX.stageClear();
            setDialogueBanner({
              title: 'Misi Ruangan Berhasil!',
              text: `Keren! Kamu mendapat +${bonus} Bintang & EXP. Sekarang lari ke Bendera Finish di ujung kanan!`,
            });
          }}
        />
      )}

      {/* Temple Relief Environmental Puzzle Modal */}
      {showReliefModal && (
        <ReliefPuzzleModal
          stageId={stageId}
          alreadySolved={rpgState.solvedReliefs.includes(`relief-${stageId}`)}
          onSolve={(puzzle) => {
            onSolveRelief(puzzle);
            setDialogueBanner({
              title: 'Relief Candi Terpecahkan!',
              text: `Mendapat +${puzzle.rewardMaterial.qty} ${MATERIALS_INFO[puzzle.rewardMaterial.id].name} & +${puzzle.rewardMedExp} EXP Meditasi!`,
            });
          }}
          onClose={() => setShowReliefModal(false)}
        />
      )}
    </div>
  );
}
