import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Backpack,
  BookOpen,
  Camera,
  CheckCircle2,
  CloudRain,
  Compass,
  Flag,
  Flame,
  Hammer,
  Hand,
  Heart,
  KeyRound,
  Layers,
  Leaf,
  Paintbrush,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  BossCollectibleDrop,
  BossSpriteId,
  DEFAULT_BOSS_DROPS,
  getEffectiveScale,
  GROUND_GRID_ROW,
  GROUND_Y,
  LEVELS,
  LevelConfig,
  PIXEL_SCALE,
  PropPlacement,
  PuzzlePlacement,
  StageId,
  TILE_GRID_SIZE,
  VIEWPORT_H,
  VIEWPORT_W,
} from '../game/levels';
import { getSpriteDimensions, renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { soundFX } from '../audio/chiptune';
import { MiniChallengeModal } from './MiniChallengeModal';
import { ReliefPuzzleModal } from './ReliefPuzzleModal';
import { PuzzleModal } from './PuzzleModal';
import {
  ADAT_OUTFITS,
  CONSUMABLE_ITEMS,
  CRAFT_RECIPES,
  ConsumableId,
  CustomNpcOverride,
  getResolvedKiraName,
  getResolvedMainQuest,
  getResolvedMochiName,
  getResolvedStageCards,
  LOCAL_LEGENDS,
  LocalLegendDef,
  MATERIALS_INFO,
  MaterialId,
  PlayerRpgState,
  ReliefPuzzleDef,
  SEASON_DATA,
  SEASON_ORDER,
  SeasonId,
  SideQuestDef,
  SKILL_NODES,
  SkillId,
  STAGE_WAYPOINTS,
  WEATHER_DATA,
  WEATHER_ORDER,
  WeatherId,
} from '../game/rpgTypes';
import { drawKiraWithEquipment } from '../utils/kiraOverlayRenderer';
import { drawDetailedBackdrop } from '../utils/backdropRenderer';
import {
  buildSolidTerrainSet,
  drawLivingSprite,
  drawTerrainGrid,
  findSafeSurfaceY,
  isFoliageSwaySprite,
  isSeasonAdaptedSprite,
  resolveSeasonForLevel,
} from '../utils/seasonMotion';
import { PixelSpritePreview } from './PixelSpritePreview';
import { InlineNpcChat } from './InlineNpcChat';

interface PlatformerCanvasProps {
  stageId: StageId;
  customLevel?: LevelConfig;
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
  onAcceptSideQuest: (questId: string) => void;
  onClaimSideQuest: (quest: SideQuestDef) => void;
  onSaveNpcOverride?: (npcId: string, override: CustomNpcOverride | null) => void;
  onOpenQuests: () => void;
  onOpenFastTravel: () => void;
  onOpenSkillMap: () => void;
  onOpenWardrobe: () => void;
  onOpenCraft: () => void;
  onOpenLegend: () => void;
  onOpenEditor: () => void;
  onCapturePhoto: (snapshotUrl: string, weatherName: string) => void;
  onUseConsumable: (id: ConsumableId) => boolean;
  onCollectTrophy?: (trophyId: string, name: string) => void;
  onRecordSurvivalTime?: (sec: number) => void;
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
  freeRoam?: boolean;
  portalId?: string;
}

interface NearbyAnimalUi {
  id: string;
  name: string;
  spriteId: string;
  behavior: 'tameable' | 'nuisance';
  tamed: boolean;
  buffType?: 'speed' | 'regen' | 'magnet' | 'dance';
}

interface TamedPetUi {
  id: string;
  name: string;
  spriteId: string;
  buffType?: 'speed' | 'regen' | 'magnet' | 'dance';
  careCooldown: number;
}

const DANCE_NAMES = [
  'Tari Sembah Angin',
  'Tari Kipas Melati',
  'Tari Gelombang Nusantara',
];

export function PlatformerCanvas({
  stageId,
  customLevel,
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
  onAcceptSideQuest,
  onClaimSideQuest,
  onSaveNpcOverride,
  onOpenQuests,
  onOpenFastTravel,
  onOpenSkillMap,
  onOpenWardrobe,
  onOpenCraft,
  onOpenLegend,
  onOpenEditor,
  onCapturePhoto,
  onUseConsumable,
  onCollectTrophy,
  onRecordSurvivalTime,
  onStageComplete,
  onBackToMap,
}: PlatformerCanvasProps) {
  const level = customLevel ?? LEVELS[stageId];
  const isSurvivalMode = level.gameMode === 'survival';
  const missionPropDef = level.props.find((pr) => pr.isMissionTrigger);
  const hasMissionProp = Boolean(missionPropDef) && !isSurvivalMode;
  const missionTargetSpriteId = missionPropDef?.spriteId || 'kelas_kotak_rahasia';
  const mainQuest = getResolvedMainQuest(stageId, rpgState);
  const kiraName = getResolvedKiraName(rpgState);
  const mochiName = getResolvedMochiName(rpgState);
  const stageLegend = LOCAL_LEGENDS.find((l) => l.stageId === stageId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hasExtraHeart = rpgState.unlockedSkills.includes('extra_heart');
  const maxHearts = hasExtraHeart ? 4 : 3;

  const [restartNonce, setRestartNonce] = useState(0);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(maxHearts);
  const [missionDone, setMissionDone] = useState(!hasMissionProp);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [showReliefModal, setShowReliefModal] = useState(false);
  const [activePuzzleModal, setActivePuzzleModal] = useState<PuzzlePlacement | null>(null);
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [nearbyProp, setNearbyProp] = useState<PropPlacement | null>(null);
  const [nearbyPuzzle, setNearbyPuzzle] = useState<PuzzlePlacement | null>(null);
  const [nearbyAnimal, setNearbyAnimal] = useState<NearbyAnimalUi | null>(null);
  const [tamedPetsUi, setTamedPetsUi] = useState<TamedPetUi[]>([]);
  const [keyCountUi, setKeyCountUi] = useState(0);
  const [activeBossHud, setActiveBossHud] = useState<{
    name: string;
    hp: number;
    maxHp: number;
    spriteId: string;
  } | null>(null);
  const [dialogueBanner, setDialogueBanner] = useState<{ title: string; text: string } | null>({
    title: mainQuest?.title || level.title,
    text: level.introHint,
  });
  const [stageCleared, setStageCleared] = useState(false);
  const [survivalOver, setSurvivalOver] = useState(false);
  const [survivalSecUi, setSurvivalSecUi] = useState(0);
  const [survivalWaveUi, setSurvivalWaveUi] = useState(1);
  const [enemiesDefeatedUi, setEnemiesDefeatedUi] = useState(0);
  const [speedBuffSec, setSpeedBuffSec] = useState(0);
  const [shieldBuffSec, setShieldBuffSec] = useState(0);
  const [mudSlowUi, setMudSlowUi] = useState(false);
  const [skillCooldowns, setSkillCooldowns] = useState<Partial<Record<SkillId, number>>>({});
  const [weatherId, setWeatherId] = useState<WeatherId>(
    level.weatherMode && level.weatherMode !== 'auto' ? level.weatherMode : 'surya'
  );
  const [seasonId, setSeasonId] = useState<SeasonId>(() => resolveSeasonForLevel(level, 0));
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
  const survivalOverRef = useRef(false);
  const scoreRef = useRef(0);
  const heartsRef = useRef(maxHearts);
  const inspectedIdsRef = useRef<Set<string>>(new Set());
  const speedBuffRef = useRef(0);
  const shieldBuffRef = useRef(0);
  const magnetBuffRef = useRef(0);
  const glideTimerRef = useRef(0);
  const skillCooldownsRef = useRef<Partial<Record<SkillId, number>>>({});
  const weatherRef = useRef<WeatherId>('surya');
  const seasonRef = useRef<SeasonId>(resolveSeasonForLevel(level, 0));

  useEffect(() => {
    missionDoneRef.current = missionDone;
  }, [missionDone]);

  useEffect(() => {
    pausedRef.current =
      showMissionModal ||
      showReliefModal ||
      activePuzzleModal !== null ||
      activeNpcId !== null ||
      stageCleared ||
      survivalOver ||
      externalPaused;
  }, [
    showMissionModal,
    showReliefModal,
    activePuzzleModal,
    activeNpcId,
    stageCleared,
    survivalOver,
    externalPaused,
  ]);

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
      scale: number;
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
      scale: number;
      points: number;
      consumableId?: ConsumableId;
      questTag?: string;
      isKey?: boolean;
      trophyId?: string;
      bonusText?: string;
      collected: boolean;
    }>;
    enemies: Array<ActiveEnemy & { scale: number; vy: number }>;
    movingPlatforms: Array<{
      id: string;
      spriteId: string;
      startX: number;
      startY: number;
      endX: number;
      endY: number;
      x: number;
      y: number;
      w: number;
      h: number;
      scale: number;
      speed: number;
      progress: number;
      dir: 1 | -1;
    }>;
    hazards: Array<{
      id: string;
      spriteId: string;
      x: number;
      y: number;
      w: number;
      h: number;
      scale: number;
      disabledBySwitchId?: string;
      disabled: boolean;
    }>;
    puzzles: Array<
      PuzzlePlacement & {
        w: number;
        h: number;
        scale: number;
        solved: boolean;
      }
    >;
    gates: Array<{
      id: string;
      spriteId: string;
      label?: string;
      x: number;
      y: number;
      w: number;
      h: number;
      scale: number;
      open: boolean;
    }>;
    portals: Array<{
      id: string;
      spriteId: string;
      x: number;
      y: number;
      w: number;
      h: number;
      scale: number;
      spawnPool: string[];
      intervalSec: number;
      maxAlive: number;
      freeRoam: boolean;
      timer: number;
    }>;
    animals: Array<{
      id: string;
      spriteId: string;
      name: string;
      x: number;
      y: number;
      baseY: number;
      minX: number;
      maxX: number;
      speed: number;
      w: number;
      h: number;
      scale: number;
      behavior: 'tameable' | 'nuisance';
      buffType?: 'speed' | 'regen' | 'magnet' | 'dance';
      dir: 1 | -1;
      tamed: boolean;
      careCooldown: number;
      regenTimer: number;
      moodTimer: number;
      stunnedTimer: number;
      phase: number;
    }>;
    bosses: Array<{
      id: string;
      spriteId: BossSpriteId;
      name: string;
      x: number;
      y: number;
      baseY: number;
      minX: number;
      maxX: number;
      w: number;
      h: number;
      scale: number;
      hp: number;
      maxHp: number;
      speed: number;
      attackStyle: 'hop_slam' | 'spam_shot';
      rewardStars: number;
      dropCollectible?: BossCollectibleDrop;
      dir: 1 | -1;
      vy: number;
      alive: boolean;
      hurtTimer: number;
      attackTimer: number;
    }>;
    bossProjectiles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      life: number;
      color: string;
    }>;
    solidTerrain: Set<string>;
    swayImpulses: Record<string, number>;
    keysCount: number;
    particles: Particle[];
    leaves: AmbientLeaf[];
    rainDrops: Array<{ x: number; y: number; speed: number; len: number }>;
    fireflies: Array<{ x: number; y: number; phase: number }>;
    weatherTimer: number;
    seasonTimer: number;
    survivalElapsed: number;
    survivalWave: number;
    enemiesDefeated: number;
    mudSlowTimer: number;
    time: number;
    nearbyPropId: string | null;
    nearbyPuzzleId: string | null;
    nearbyAnimalId: string | null;
    inWater: boolean;
  } | null>(null);

  // Initialize stage
  useEffect(() => {
    const startX = spawnOverride ? spawnOverride.x : level.spawnX;
    const startY = findSafeSurfaceY(level, startX + 20, 66);
    setScore(0);
    scoreRef.current = 0;
    const initHearts = rpgRef.current.unlockedSkills.includes('extra_heart') ? 4 : 3;
    setHearts(initHearts);
    heartsRef.current = initHearts;
    setMissionDone(!hasMissionProp);
    missionDoneRef.current = !hasMissionProp;
    setShowMissionModal(false);
    setShowReliefModal(false);
    setActivePuzzleModal(null);
    setActiveNpcId(null);
    setStageCleared(false);
    stageClearedRef.current = false;
    setSurvivalOver(false);
    survivalOverRef.current = false;
    setSurvivalSecUi(0);
    setSurvivalWaveUi(1);
    setEnemiesDefeatedUi(0);
    setMudSlowUi(false);
    setNearbyProp(null);
    setNearbyPuzzle(null);
    setNearbyAnimal(null);
    setTamedPetsUi([]);
    setKeyCountUi(0);
    setActiveBossHud(null);
    setMeditatingUi(false);
    setComboLabel(null);
    inspectedIdsRef.current = new Set();
    speedBuffRef.current = 0;
    shieldBuffRef.current = 0;
    magnetBuffRef.current = 0;
    glideTimerRef.current = 0;
    skillCooldownsRef.current = {};
    setSkillCooldowns({});
    setSpeedBuffSec(0);
    setShieldBuffSec(0);
    const initialWeather: WeatherId =
      level.weatherMode && level.weatherMode !== 'auto' ? level.weatherMode : 'surya';
    weatherRef.current = initialWeather;
    setWeatherId(initialWeather);
    const initialSeason = resolveSeasonForLevel(level, 0);
    seasonRef.current = initialSeason;
    setSeasonId(initialSeason);
    setDialogueBanner({
      title: spawnOverride?.label
        ? `Fast Travel: ${spawnOverride.label}`
        : level.customWorldId
          ? level.title
          : mainQuest?.title || level.title,
      text: level.introHint,
    });

    const leafPalette = SEASON_DATA[initialSeason].particleColors;
    const leaves: AmbientLeaf[] = Array.from({ length: level.isOutdoor ? 30 : 12 }).map(() => ({
      x: Math.random() * level.worldWidth,
      y: Math.random() * (GROUND_Y - 20),
      vx: -12 + Math.random() * 24,
      vy: 18 + Math.random() * 22,
      swayPhase: Math.random() * Math.PI * 2,
      color: leafPalette[Math.floor(Math.random() * leafPalette.length)],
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

    const solidTerrain = buildSolidTerrainSet(level);

    simRef.current = {
      player: {
        x: startX,
        y: startY,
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
        y: Math.max(40, startY + 24),
        facing: 1,
        walkTimer: 0,
      },
      cameraX: Math.max(0, Math.min(level.worldWidth - VIEWPORT_W, startX - VIEWPORT_W * 0.36)),
      blocks: level.blocks.map((b) => ({
        ...b,
        scale: getEffectiveScale(b),
        used: false,
        bumpY: 0,
      })),
      collectibles: level.collectibles.map((c) => {
        const spr = SPRITE_MAP[c.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 12, height: 12 };
        const sc = getEffectiveScale(c);
        return {
          ...c,
          scale: sc,
          w: dims.width * sc,
          h: dims.height * sc,
          isKey: c.isKey || c.spriteId === 'item_kunci_emas',
          collected: false,
        };
      }),
      enemies: level.enemies.map((e) => {
        const spr = SPRITE_MAP[e.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 14 };
        const sc = getEffectiveScale(e);
        return {
          ...e,
          scale: sc,
          w: Math.max(14, dims.width * sc - 8),
          h: Math.max(14, dims.height * sc - 6),
          dir: 1,
          alive: true,
          vy: 0,
        };
      }),
      movingPlatforms: (level.movingPlatforms ?? []).map((mp) => {
        const spr = SPRITE_MAP[mp.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 28, height: 12 };
        const sc = getEffectiveScale(mp);
        return {
          id: mp.id,
          spriteId: mp.spriteId,
          startX: mp.x,
          startY: mp.y,
          endX: mp.endX,
          endY: mp.endY,
          x: mp.x,
          y: mp.y,
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          speed: Math.max(20, mp.speed || 80),
          progress: 0,
          dir: 1,
        };
      }),
      hazards: (level.hazards ?? []).map((hz) => {
        const spr = SPRITE_MAP[hz.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 12 };
        const sc = getEffectiveScale(hz);
        return {
          id: hz.id,
          spriteId: hz.spriteId,
          x: hz.x,
          y: hz.y,
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          disabledBySwitchId: hz.disabledBySwitchId,
          disabled: false,
        };
      }),
      puzzles: (level.puzzles ?? []).map((pz) => {
        const spr = SPRITE_MAP[pz.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 18, height: 18 };
        const sc = getEffectiveScale(pz);
        return {
          ...pz,
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          solved: false,
        };
      }),
      gates: (level.gates ?? []).map((gt) => {
        const spr = SPRITE_MAP[gt.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 32 };
        const sc = getEffectiveScale(gt);
        return {
          id: gt.id,
          spriteId: gt.spriteId,
          label: gt.label,
          x: gt.x,
          y: gt.y,
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          open: false,
        };
      }),
      portals: (level.portals ?? []).map((pt, idx) => {
        const spr = SPRITE_MAP[pt.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 22, height: 28 };
        const sc = getEffectiveScale(pt);
        return {
          id: pt.id,
          spriteId: pt.spriteId,
          x: pt.x,
          y: pt.y,
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          spawnPool: pt.spawnPool?.length ? pt.spawnPool : ['enemy_goblin_siber', 'enemy_glitch_slime'],
          intervalSec: Math.max(3, pt.intervalSec || 7),
          maxAlive: Math.max(1, pt.maxAlive || 3),
          freeRoam: pt.freeRoam ?? true,
          timer: 1.5 + idx * 0.8,
        };
      }),
      animals: (level.animals ?? []).map((an, idx) => {
        const spr = SPRITE_MAP[an.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 14 };
        const sc = getEffectiveScale(an);
        return {
          id: an.id,
          spriteId: an.spriteId,
          name: an.name,
          x: an.x,
          y: an.y,
          baseY: an.y,
          minX: an.minX,
          maxX: an.maxX,
          speed: an.speed || 55,
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          behavior: an.behavior,
          buffType: an.buffType,
          dir: idx % 2 === 0 ? 1 : -1,
          tamed: false,
          careCooldown: 0,
          regenTimer: 12,
          moodTimer: 0,
          stunnedTimer: 0,
          phase: idx * 1.4,
        };
      }),
      bosses: (level.bosses ?? []).map((bs) => {
        const spr = SPRITE_MAP[bs.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 28, height: 24 };
        const sc = getEffectiveScale(bs);
        return {
          id: bs.id,
          spriteId: bs.spriteId,
          name: bs.name,
          x: bs.x,
          y: bs.y,
          baseY: bs.y,
          minX: bs.minX,
          maxX: bs.maxX,
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          hp: Math.max(1, bs.maxHp),
          maxHp: Math.max(1, bs.maxHp),
          speed: bs.speed || 90,
          attackStyle: bs.attackStyle,
          rewardStars: bs.rewardStars || 120,
          dropCollectible: bs.dropCollectible ?? DEFAULT_BOSS_DROPS[bs.spriteId],
          dir: -1,
          vy: 0,
          alive: true,
          hurtTimer: 0,
          attackTimer: 1.8,
        };
      }),
      bossProjectiles: [],
      solidTerrain,
      swayImpulses: {},
      keysCount: 0,
      particles: [],
      leaves,
      rainDrops,
      fireflies,
      weatherTimer: 0,
      seasonTimer: 0,
      survivalElapsed: 0,
      survivalWave: 1,
      enemiesDefeated: 0,
      mudSlowTimer: 0,
      time: 0,
      nearbyPropId: null,
      nearbyPuzzleId: null,
      nearbyAnimalId: null,
      inWater: false,
    };
  }, [hasMissionProp, level, mainQuest?.title, restartNonce, spawnOverride]);

  useEffect(() => {
    if (!spawnOverride || !simRef.current) return;
    const safeY = findSafeSurfaceY(level, spawnOverride.x + 20, simRef.current.player.h);
    simRef.current.player.x = spawnOverride.x;
    simRef.current.player.y = safeY;
    simRef.current.player.vx = 0;
    simRef.current.player.vy = 0;
    simRef.current.player.meditating = false;
    setMeditatingUi(false);
    simRef.current.mochi.x = Math.max(20, spawnOverride.x - 54);
    simRef.current.mochi.y = Math.max(40, safeY + 24);
    setDialogueBanner({
      title: `Fast Travel: ${spawnOverride.label || level.title}`,
      text: `${kiraName} dan ${mochiName} berpindah cepat ke lokasi ini!`,
    });
  }, [kiraName, level, mochiName, spawnOverride]);

  const addScoreAndExp = useCallback(
    (pts: number, baseExp: number) => {
      const capBonus = rpgRef.current.equippedHead === 'yellow_cap' ? 1.15 : 1;
      const trophyStarBonus = rpgRef.current.bossTrophies?.includes('mahkota_glitch') ? 1.15 : 1;
      const season = SEASON_DATA[seasonRef.current];
      const weather = WEATHER_DATA[weatherRef.current];
      const finalPts = Math.round(pts * weather.dropMult * season.starMult * trophyStarBonus);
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

  const handleBossDefeated = useCallback(
    (bs: NonNullable<typeof simRef.current>['bosses'][number], reason: string) => {
      const sim = simRef.current;
      if (!sim || !bs.alive) return;
      bs.alive = false;
      sim.enemiesDefeated += 1;
      soundFX.stageClear();
      addScoreAndExp(bs.rewardStars, 120);
      const bx = bs.x + bs.w / 2;
      const by = bs.y + bs.h / 2;
      spawnBurst(bx, by, ['#FDE047', '#FF9EB5', '#86EFAC', '#7DD3FC'], 28);

      const drop = bs.dropCollectible ?? DEFAULT_BOSS_DROPS[bs.spriteId];
      if (drop) {
        const dropSpr = SPRITE_MAP[drop.spriteId];
        const dims = dropSpr ? getSpriteDimensions(dropSpr.frames[0]) : { width: 14, height: 14 };
        const sc = 3;
        const dropX = Math.max(24, Math.min(level.worldWidth - 60, bx - (dims.width * sc) / 2));
        const safeDropY = findSafeSurfaceY(level, dropX + 20, dims.height * sc + 8);
        sim.collectibles.push({
          id: `trophy-drop-${bs.id}-${Date.now()}`,
          spriteId: drop.spriteId,
          x: dropX,
          y: Math.min(bs.y + bs.h - dims.height * sc - 4, safeDropY),
          w: dims.width * sc,
          h: dims.height * sc,
          scale: sc,
          points: drop.points,
          trophyId: drop.trophyId,
          bonusText: `${drop.name} (${drop.bonusDesc})`,
          collected: false,
        });
      }

      setDialogueBanner({
        title: `BOSS DIKALAHKAN!`,
        text: `${bs.name} ${reason} +${bs.rewardStars} Bintang & menjatuhkan ${drop?.name || 'Trofi Boss'}!`,
      });
    },
    [addScoreAndExp, level, spawnBurst]
  );

  const careForPet = useCallback(
    (animalId: string, action: 'tame' | 'pet' | 'feed') => {
      const sim = simRef.current;
      if (!sim || pausedRef.current) return;
      const an = sim.animals.find((a) => a.id === animalId);
      if (!an || an.behavior !== 'tameable') return;

      if (action === 'tame' && !an.tamed) {
        an.tamed = true;
        an.moodTimer = 10;
        an.careCooldown = 2;
        soundFX.stageClear();
        addScoreAndExp(30, 25);
        spawnBurst(an.x + an.w / 2, an.y, ['#FF6B8B', '#FF9EB5', '#FDE047', '#FFFFFF'], 18);
        setDialogueBanner({
          title: `${an.name} Berhasil Dijinakkan!`,
          text: `Sekarang ${an.name} menjadi pendamping setiamu! Kamu bisa mengelus atau memberinya makan.`,
        });
      } else if (an.tamed && an.careCooldown <= 0) {
        an.careCooldown = action === 'feed' ? 6 : 4;
        an.moodTimer = action === 'feed' ? 14 : 9;
        soundFX.coin();
        onGainRewards(action === 'feed' ? 15 : 8, action === 'feed' ? 14 : 8);
        if (action === 'feed' && heartsRef.current < maxHeartsRef.current && an.buffType === 'regen') {
          const nextH = Math.min(maxHeartsRef.current, heartsRef.current + 1);
          heartsRef.current = nextH;
          setHearts(nextH);
        }
        spawnBurst(
          an.x + an.w / 2,
          an.y,
          action === 'feed' ? ['#86EFAC', '#FDE047', '#FF9EB5'] : ['#FF9EB5', '#FBCFE8', '#FFFFFF'],
          12
        );
        setDialogueBanner({
          title: action === 'feed' ? `${an.name} Kenyang & Senang!` : `${an.name} Terlihat Bahagia!`,
          text:
            action === 'feed'
              ? `Bonus energi ${an.name} meningkat selama 14 detik!`
              : `Elusan lembut membuat ${an.name} semakin semangat menemanimu!`,
        });
      }
    },
    [addScoreAndExp, onGainRewards, spawnBurst]
  );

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

  // 3-Step Traditional Dance Attack Combo ('F' / Button) + Cooldown-based Skill Effects
  const triggerDanceCombo = useCallback(() => {
    if (pausedRef.current || !simRef.current) return;
    const sim = simRef.current;
    const p = sim.player;
    const curRpg = rpgRef.current;

    p.meditating = false;
    setMeditatingUi(false);

    const hasTariAngin =
      curRpg.unlockedSkills.includes('tari_angin') &&
      (skillCooldownsRef.current.tari_angin ?? 0) <= 0;
    const hasTeratai =
      curRpg.unlockedSkills.includes('gelombang_teratai') &&
      (skillCooldownsRef.current.gelombang_teratai ?? 0) <= 0;
    const nextStep = (p.comboResetTimer > 0 ? ((p.danceStep % 3) + 1) : 1) as 1 | 2 | 3;

    p.danceStep = nextStep;
    p.danceTimer = 0.28;
    p.comboResetTimer =
      (hasTariAngin ? 1.25 : 0.85) * (curRpg.bossTrophies?.includes('bros_ratu') ? 1.15 : 1);
    p.vx = p.facing * (nextStep === 3 ? 190 : 120);

    if (hasTariAngin) {
      skillCooldownsRef.current.tari_angin =
        SKILL_NODES.find((s) => s.id === 'tari_angin')?.cooldownSec ?? 3;
    }

    soundFX.stomp();
    setComboLabel(`${DANCE_NAMES[nextStep - 1]} · x${nextStep}`);

    // Weapon, season, companion & weather stats
    const recipe = CRAFT_RECIPES.find((r) => r.id === curRpg.equippedWeapon);
    const adat = ADAT_OUTFITS.find((a) => a.id === curRpg.equippedAdat) || ADAT_OUTFITS[0];
    const weather = WEATHER_DATA[weatherRef.current];
    const season = SEASON_DATA[seasonRef.current];
    const petDanceBonus = sim.animals.some((a) => a.tamed && a.buffType === 'dance') ? 0.25 : 0;
    const trophyAttackMult = curRpg.bossTrophies?.includes('mahkota_obsidian') ? 1.25 : 1;
    const range = (recipe?.attackRange ?? 64) + (hasTariAngin ? 36 : 0) + (nextStep === 3 ? 20 : 0);
    const powerMult =
      (recipe?.attackPower ?? 1.0) *
      (1 + adat.dancePowerBonus + petDanceBonus) *
      weather.combatPowerMult *
      season.danceMult *
      trophyAttackMult;

    const hitCx = p.x + p.w / 2 + p.facing * (range * 0.52);
    const hitCy = p.y + p.h * 0.5;
    const colors =
      nextStep === 3
        ? ['#FDE047', '#FF6B8B', '#D8B4FE', '#86EFAC']
        : nextStep === 2
          ? ['#FF9EB5', '#FDE047']
          : ['#86EFAC', '#7DD3FC'];
    spawnBurst(hitCx, hitCy, colors, nextStep === 3 ? 16 : 9);

    // Push nearby falling leaves & sway nearby foliage props with dance wind!
    for (const lf of sim.leaves) {
      const dx = lf.x - (p.x + p.w / 2);
      const dy = lf.y - (p.y + p.h / 2);
      if (Math.hypot(dx, dy) < range + 45) {
        lf.vx = p.facing * 140 + (Math.random() - 0.5) * 60;
        lf.vy = -80 - Math.random() * 60;
      }
    }
    for (const pr of level.props) {
      if (isFoliageSwaySprite(pr.spriteId) && Math.abs(pr.x - p.x) < range + 90) {
        sim.swayImpulses[pr.id] = p.facing * 0.22;
      }
    }

    if (nextStep === 3 && hasTeratai) {
      skillCooldownsRef.current.gelombang_teratai =
        SKILL_NODES.find((s) => s.id === 'gelombang_teratai')?.cooldownSec ?? 6;
      onGainMeditationExp(12);
      spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ['#FDE047', '#FBCFE8', '#7DD3FC'], 20);
    }

    // Check enemy hits
    let hitCount = 0;
    for (const e of sim.enemies) {
      if (!e.alive) continue;
      const ex = e.x + e.w / 2;
      const ey = e.y + e.h / 2;
      const inTerataiRadius =
        nextStep === 3 && hasTeratai && Math.hypot(ex - (p.x + p.w / 2), ey - (p.y + p.h / 2)) <= 145;
      if (
        inTerataiRadius ||
        (Math.abs(ex - hitCx) <= range * 0.78 && Math.abs(ey - hitCy) <= 68)
      ) {
        e.alive = false;
        sim.enemiesDefeated += 1;
        hitCount += 1;
        const pts = Math.round((45 + nextStep * 15) * powerMult);
        addScoreAndExp(pts, 20 + nextStep * 5);
        onSideQuestProgress('stomp', e.spriteId);
        spawnBurst(ex, ey, ['#FDE047', '#D8B4FE', '#FF9EB5'], 14);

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

    // Shoo away nuisance animals with Dance Combo!
    for (const an of sim.animals) {
      if (an.behavior !== 'nuisance' || an.stunnedTimer > 0) continue;
      const ax = an.x + an.w / 2;
      const ay = an.y + an.h / 2;
      if (Math.abs(ax - hitCx) <= range * 0.85 && Math.abs(ay - hitCy) <= 72) {
        an.stunnedTimer = 8;
        hitCount += 1;
        addScoreAndExp(25, 12);
        spawnBurst(ax, ay, ['#FDE047', '#FFFFFF', '#86EFAC'], 10);
      }
    }

    // Destroy nearby boss projectiles with dance swing!
    for (let i = sim.bossProjectiles.length - 1; i >= 0; i--) {
      const pr = sim.bossProjectiles[i];
      if (Math.hypot(pr.x - hitCx, pr.y - hitCy) <= range * 0.9) {
        spawnBurst(pr.x, pr.y, ['#FDE047', '#FFFFFF', pr.color], 6);
        sim.bossProjectiles.splice(i, 1);
      }
    }

    // Check Boss hits via Dance Combo
    for (const bs of sim.bosses) {
      if (!bs.alive || bs.hurtTimer > 0) continue;
      const bx = bs.x + bs.w / 2;
      const by = bs.y + bs.h / 2;
      const inTerataiRadius =
        nextStep === 3 && hasTeratai && Math.hypot(bx - (p.x + p.w / 2), by - (p.y + p.h / 2)) <= 155;
      if (
        inTerataiRadius ||
        (Math.abs(bx - hitCx) <= range * 0.88 && Math.abs(by - hitCy) <= 82)
      ) {
        const dmg = nextStep === 3 || inTerataiRadius ? 2 : 1;
        bs.hp = Math.max(0, bs.hp - dmg);
        bs.hurtTimer = 0.42;
        hitCount += 1;
        spawnBurst(bx, by, ['#FDE047', '#FF6B8B', '#FFFFFF'], 16);
        if (bs.hp <= 0) {
          handleBossDefeated(bs, 'berhasil dihentikan dengan Tarian Nusantara!');
        } else {
          soundFX.stomp();
        }
      }
    }

    if (hitCount > 0) soundFX.coin();

    checkSecretSpotTrigger('dance');
  }, [
    addScoreAndExp,
    checkSecretSpotTrigger,
    handleBossDefeated,
    level.props,
    onGainMaterial,
    onGainMeditationExp,
    onSideQuestProgress,
    spawnBurst,
  ]);

  // Active Skill Bar Trigger (every skill has its own cooldown!)
  const activateSkill = useCallback(
    (skillId: SkillId) => {
      if (pausedRef.current || !simRef.current) return;
      const curRpg = rpgRef.current;
      if (!curRpg.unlockedSkills.includes(skillId)) return;
      if ((skillCooldownsRef.current[skillId] ?? 0) > 0) return;

      const sim = simRef.current;
      const p = sim.player;
      const def = SKILL_NODES.find((s) => s.id === skillId);
      const cd = def?.cooldownSec ?? 5;

      if (skillId === 'double_jump') {
        p.vy = -590;
        p.onGround = false;
        soundFX.jump();
        spawnBurst(p.x + p.w / 2, p.y + p.h, ['#7DD3FC', '#FDE047'], 10);
        skillCooldownsRef.current[skillId] = cd;
      } else if (skillId === 'swift_step') {
        speedBuffRef.current = Math.max(speedBuffRef.current, 2.5);
        setSpeedBuffSec(Math.ceil(speedBuffRef.current));
        soundFX.interact();
        spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ['#86EFAC', '#FDE047'], 12);
        skillCooldownsRef.current[skillId] = cd;
      } else if (skillId === 'meditasi_dalam') {
        onGainMeditationExp(18);
        shieldBuffRef.current = Math.max(shieldBuffRef.current, 2.5);
        setShieldBuffSec(Math.ceil(shieldBuffRef.current));
        soundFX.correct();
        spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ['#FBCFE8', '#D8B4FE', '#FFFFFF'], 14);
        skillCooldownsRef.current[skillId] = cd;
      } else if (skillId === 'star_magnet') {
        magnetBuffRef.current = 3.5;
        soundFX.coin();
        spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ['#FDE047', '#FFFFFF'], 14);
        skillCooldownsRef.current[skillId] = cd;
      } else if (skillId === 'extra_heart') {
        if (heartsRef.current < maxHeartsRef.current) {
          const nextH = Math.min(maxHeartsRef.current, heartsRef.current + 1);
          heartsRef.current = nextH;
          setHearts(nextH);
          soundFX.correct();
          spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ['#FF6B8B', '#FDE047'], 14);
          skillCooldownsRef.current[skillId] = cd;
        } else {
          shieldBuffRef.current = Math.max(shieldBuffRef.current, 3);
          setShieldBuffSec(Math.ceil(shieldBuffRef.current));
          soundFX.interact();
          skillCooldownsRef.current[skillId] = Math.round(cd * 0.5);
        }
      } else if (skillId === 'tari_angin') {
        triggerDanceCombo();
        skillCooldownsRef.current[skillId] = cd;
      } else if (skillId === 'aura_stomp') {
        p.vy = -340;
        soundFX.stomp();
        spawnBurst(p.x + p.w / 2, p.y + p.h, ['#D8B4FE', '#FDE047'], 18);
        for (const e of sim.enemies) {
          if (!e.alive) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) <= 165) {
            e.alive = false;
            sim.enemiesDefeated += 1;
            addScoreAndExp(60, 40);
            onSideQuestProgress('stomp', e.spriteId);
            spawnBurst(e.x + e.w / 2, e.y + e.h / 2, ['#D8B4FE', '#FFFFFF'], 12);
          }
        }
        for (const bs of sim.bosses) {
          if (!bs.alive || bs.hurtTimer > 0) continue;
          if (Math.hypot(bs.x + bs.w / 2 - (p.x + p.w / 2), bs.y + bs.h / 2 - (p.y + p.h / 2)) <= 175) {
            bs.hp = Math.max(0, bs.hp - 2);
            bs.hurtTimer = 0.45;
            spawnBurst(bs.x + bs.w / 2, bs.y + bs.h / 2, ['#D8B4FE', '#FDE047'], 18);
            if (bs.hp <= 0) {
              handleBossDefeated(bs, 'terpental oleh Aura Hentak!');
            }
          }
        }
        skillCooldownsRef.current[skillId] = cd;
      } else if (skillId === 'gelombang_teratai') {
        soundFX.stageClear();
        onGainMeditationExp(12);
        spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ['#FDE68A', '#FF9EB5', '#86EFAC'], 24);
        for (const e of sim.enemies) {
          if (!e.alive) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) <= 185) {
            e.alive = false;
            sim.enemiesDefeated += 1;
            addScoreAndExp(70, 35);
            onSideQuestProgress('stomp', e.spriteId);
            spawnBurst(e.x + e.w / 2, e.y + e.h / 2, ['#FDE047', '#FF9EB5'], 12);
          }
        }
        for (const bs of sim.bosses) {
          if (!bs.alive || bs.hurtTimer > 0) continue;
          if (Math.hypot(bs.x + bs.w / 2 - (p.x + p.w / 2), bs.y + bs.h / 2 - (p.y + p.h / 2)) <= 195) {
            bs.hp = Math.max(0, bs.hp - 2);
            bs.hurtTimer = 0.45;
            spawnBurst(bs.x + bs.w / 2, bs.y + bs.h / 2, ['#FDE047', '#FF9EB5'], 18);
            if (bs.hp <= 0) {
              handleBossDefeated(bs, 'ditaklukkan Gelombang Teratai!');
            }
          }
        }
        skillCooldownsRef.current[skillId] = cd;
      } else if (skillId === 'sakura_glide') {
        p.vy = -260;
        p.onGround = false;
        soundFX.jump();
        spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ['#FF9EB5', '#FDBA74'], 14);
        skillCooldownsRef.current[skillId] = cd;
      }

      setSkillCooldowns({ ...skillCooldownsRef.current });
    },
    [addScoreAndExp, handleBossDefeated, onGainMeditationExp, onSideQuestProgress, spawnBurst, triggerDanceCombo]
  );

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
    if (!sim) return;

    if (sim.nearbyAnimalId) {
      const an = sim.animals.find((a) => a.id === sim.nearbyAnimalId);
      if (an && an.behavior === 'tameable') {
        careForPet(an.id, an.tamed ? 'pet' : 'tame');
        return;
      }
    }

    if (sim.nearbyPuzzleId) {
      const pz = sim.puzzles.find((item) => item.id === sim.nearbyPuzzleId);
      if (pz && pz.spriteId === 'puzzle_prasasti') {
        soundFX.interact();
        setActivePuzzleModal(pz);
        return;
      }
    }

    if (!sim.nearbyPropId) return;

    const prop = level.props.find((p) => p.id === sim.nearbyPropId);
    if (!prop) return;

    soundFX.interact();

    if (prop.npcId) {
      setDialogueBanner(null);
      setActiveNpcId(prop.npcId);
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
        const sc = getEffectiveScale(prop);
        spawnBurst(
          prop.x + (dims.width * sc) / 2,
          prop.y,
          ['#FDE047', '#FF9EB5', '#7DD3FC'],
          10
        );
      }
    }
  }, [addScoreAndExp, level.props, onSideQuestProgress, spawnBurst, toggleMeditation]);

  // Keyboard Listeners
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      const tag = (target as HTMLElement | null)?.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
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
      if (isTypingTarget(e.target)) return;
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
      flipX = false,
      scale = PIXEL_SCALE
    ) => {
      const spr = SPRITE_MAP[spriteId];
      if (!spr) return;
      const spriteCanvas = renderSpriteToCanvas(spr, frameIdx, scale);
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
      const season = SEASON_DATA[seasonRef.current];
      const adat = ADAT_OUTFITS.find((a) => a.id === curRpg.equippedAdat) || ADAT_OUTFITS[0];
      const weapon = CRAFT_RECIPES.find((w) => w.id === curRpg.equippedWeapon);

      const applyPlayerDamage = (reasonTitle: string, reasonText: string, forceFall = false) => {
        if (!forceFall && (sim.player.invuln > 0 || shieldBuffRef.current > 0)) return;
        soundFX.wrong();
        sim.player.invuln = 1.5;
        if (!forceFall) {
          sim.player.vy = -330;
        }
        const nextHearts = heartsRef.current - 1;
        if (nextHearts <= 0) {
          if (level.gameMode === 'survival') {
            heartsRef.current = 0;
            setHearts(0);
            survivalOverRef.current = true;
            setSurvivalOver(true);
            setSurvivalSecUi(Math.floor(sim.survivalElapsed));
            setEnemiesDefeatedUi(sim.enemiesDefeated);
            onRecordSurvivalTime?.(Math.floor(sim.survivalElapsed));
          } else {
            heartsRef.current = maxHeartsRef.current;
            setHearts(maxHeartsRef.current);
            sim.player.x = level.spawnX;
            sim.player.y = findSafeSurfaceY(level, level.spawnX + 20, sim.player.h);
            sim.player.vx = 0;
            sim.player.vy = 0;
            setDialogueBanner({ title: reasonTitle, text: reasonText });
          }
        } else {
          heartsRef.current = nextHearts;
          setHearts(nextHearts);
          if (forceFall) {
            sim.player.x = level.spawnX;
            sim.player.y = findSafeSurfaceY(level, level.spawnX + 20, sim.player.h);
            sim.player.vx = 0;
            sim.player.vy = 0;
          }
        }
      };

      if (!pausedRef.current) {
        sim.time += dt;
        const p = sim.player;

        if (level.gameMode === 'survival') {
          sim.survivalElapsed += dt;
          const nextWave = 1 + Math.floor(sim.survivalElapsed / 30);
          if (nextWave > sim.survivalWave) {
            sim.survivalWave = nextWave;
            setSurvivalWaveUi(nextWave);
            setDialogueBanner({
              title: `Gelombang Survival #${nextWave}!`,
              text: `Portal monster semakin aktif! Bertahanlah bersama pendampingmu!`,
            });
          }
        }

        // Dynamic Javanese Weather rotation every 32 seconds (only when weatherMode is 'auto' or unset)
        if (!level.weatherMode || level.weatherMode === 'auto') {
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
        }

        // Dynamic 4-Season rotation every 45 seconds when seasonMode === 'auto'
        if (!level.seasonMode || level.seasonMode === 'auto') {
          sim.seasonTimer += dt;
          if (sim.seasonTimer >= 45) {
            sim.seasonTimer = 0;
            const idx = SEASON_ORDER.indexOf(seasonRef.current);
            const nextSeason = SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
            seasonRef.current = nextSeason;
            setSeasonId(nextSeason);
            const ns = SEASON_DATA[nextSeason];
            for (let li = 0; li < sim.leaves.length; li++) {
              sim.leaves[li].color = ns.particleColors[li % ns.particleColors.length];
            }
            setDialogueBanner({
              title: `Pergantian Musim: ${ns.name}`,
              text: ns.desc,
            });
          }
        }

        // Dance & Buff timers
        if (p.danceTimer > 0) {
          p.danceTimer = Math.max(0, p.danceTimer - dt);
          if (p.danceTimer === 0) p.danceStep = 0;
        }
        if (p.comboResetTimer > 0) {
          p.comboResetTimer = Math.max(0, p.comboResetTimer - dt);
        }
        if (sim.mudSlowTimer > 0) sim.mudSlowTimer = Math.max(0, sim.mudSlowTimer - dt);
        if (speedBuffRef.current > 0) speedBuffRef.current = Math.max(0, speedBuffRef.current - dt);
        if (shieldBuffRef.current > 0) shieldBuffRef.current = Math.max(0, shieldBuffRef.current - dt);
        if (magnetBuffRef.current > 0) magnetBuffRef.current = Math.max(0, magnetBuffRef.current - dt);

        // Decay foliage sway impulses smoothly
        for (const pid of Object.keys(sim.swayImpulses)) {
          sim.swayImpulses[pid] *= Math.max(0, 1 - dt * 4.5);
          if (Math.abs(sim.swayImpulses[pid]) < 0.002) {
            delete sim.swayImpulses[pid];
          }
        }

        // Tick all skill cooldowns smoothly
        const cds = skillCooldownsRef.current;
        for (const k of Object.keys(cds) as SkillId[]) {
          const val = cds[k];
          if (typeof val === 'number' && val > 0) {
            cds[k] = Math.max(0, val - dt);
          }
        }

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.2) {
          hudSyncAccum = 0;
          setSpeedBuffSec(Math.ceil(speedBuffRef.current));
          setShieldBuffSec(Math.ceil(shieldBuffRef.current));
          setMudSlowUi(sim.mudSlowTimer > 0);
          setSkillCooldowns({ ...skillCooldownsRef.current });
          if (level.gameMode === 'survival') {
            setSurvivalSecUi(Math.floor(sim.survivalElapsed));
            setSurvivalWaveUi(sim.survivalWave);
            setEnemiesDefeatedUi(sim.enemiesDefeated);
          }
          setTamedPetsUi(
            sim.animals
              .filter((a) => a.tamed)
              .map((a) => ({
                id: a.id,
                name: a.name,
                spriteId: a.spriteId,
                buffType: a.buffType,
                careCooldown: Math.ceil(a.careCooldown),
              }))
          );

          const nearBoss = sim.bosses.find(
            (bs) => bs.alive && Math.abs(bs.x + bs.w / 2 - (p.x + p.w / 2)) <= 620
          );
          if (nearBoss) {
            setActiveBossHud({
              name: nearBoss.name,
              hp: nearBoss.hp,
              maxHp: nearBoss.maxHp,
              spriteId: nearBoss.spriteId,
            });
          } else {
            setActiveBossHud(null);
          }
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
            const trophyMedMult = curRpg.bossTrophies?.includes('kristal_rimba') ? 1.25 : 1.0;
            const equipMult = 1 + adat.meditationBonus + (weapon?.meditationBonus ?? 0);
            const medGain = Math.round(
              6 * padMult * skillMult * equipMult * weather.meditationExpMult * season.meditationMult * trophyMedMult
            );
            onGainMeditationExp(medGain);
            spawnBurst(
              p.x + p.w / 2,
              p.y + p.h - 10,
              onPadma ? ['#FF9EB5', '#FDE047', '#FFFFFF'] : ['#FBCFE8', '#D8B4FE'],
              4
            );
          }
        }

        const tamedSpeedPet = sim.animals.some((a) => a.tamed && a.buffType === 'speed');
        const petHappyBoost = sim.animals.some((a) => a.tamed && a.moodTimer > 0) ? 1.1 : 1;
        const trophySpeedMult = curRpg.bossTrophies?.includes('permata_gurun') ? 1.15 : 1;
        let speed =
          265 *
          weather.speedMult *
          season.speedMult *
          (1 + adat.speedBonus) *
          (tamedSpeedPet ? 1.18 : 1) *
          petHappyBoost *
          trophySpeedMult;
        if (hasSwiftStep) speed *= 1.22;
        if (curRpg.equippedHead === 'cat_ears') speed *= 1.1;
        if (speedBuffRef.current > 0) speed *= 1.32;
        if (sim.mudSlowTimer > 0) speed *= 0.45;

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

        // Coyote, Double Jump & Sakura Glide (with cooldowns!)
        if (p.onGround) {
          p.coyote = 0.12;
          p.airJumpsLeft = hasDoubleJump ? 1 : 0;
          glideTimerRef.current = 0;
        } else {
          p.coyote = Math.max(0, p.coyote - dt);
        }

        const jumpPower = sim.mudSlowTimer > 0 ? -430 : -620;
        if (keysRef.current.jumpPressed) {
          if (p.coyote > 0) {
            p.vy = jumpPower;
            p.onGround = false;
            p.coyote = 0;
            soundFX.jump();
            spawnBurst(p.x + p.w / 2, p.y + p.h, ['#FFFFFF', '#DDF2FD'], 5);
          } else if (p.airJumpsLeft > 0 && (skillCooldownsRef.current.double_jump ?? 0) <= 0) {
            p.airJumpsLeft -= 1;
            p.vy = -575;
            skillCooldownsRef.current.double_jump =
              SKILL_NODES.find((s) => s.id === 'double_jump')?.cooldownSec ?? 1.5;
            soundFX.jump();
            spawnBurst(p.x + p.w / 2, p.y + p.h, ['#7DD3FC', '#FDE047', '#FF9EB5'], 8);
          }
        }
        keysRef.current.jumpPressed = false;

        if (!keysRef.current.jump && p.vy < -240) {
          p.vy += 1200 * dt;
        }

        const canGlide =
          hasGlide &&
          keysRef.current.jump &&
          p.vy > 70 &&
          (skillCooldownsRef.current.sakura_glide ?? 0) <= 0;

        if (canGlide) {
          p.vy = 115;
          glideTimerRef.current += dt;
          if (glideTimerRef.current >= 2.2) {
            glideTimerRef.current = 0;
            skillCooldownsRef.current.sakura_glide =
              SKILL_NODES.find((s) => s.id === 'sakura_glide')?.cooldownSec ?? 3;
          }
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
          if (glideTimerRef.current > 0 && !keysRef.current.jump) {
            glideTimerRef.current = 0;
            skillCooldownsRef.current.sakura_glide =
              SKILL_NODES.find((s) => s.id === 'sakura_glide')?.cooldownSec ?? 3;
          }
          p.vy = Math.min(820, p.vy + 1550 * dt);
        }

        // Climbable Vines + Brush-Sway reactivity on living foliage!
        for (const prop of level.props) {
          const spr = SPRITE_MAP[prop.spriteId];
          if (!spr) continue;
          const dims = getSpriteDimensions(spr.frames[0]);
          const sc = getEffectiveScale(prop);
          const pw = dims.width * sc;
          const ph = dims.height * sc;
          const overlapsProp =
            p.x + p.w > prop.x + 4 &&
            p.x < prop.x + pw - 4 &&
            p.y + p.h > prop.y + 4 &&
            p.y < prop.y + ph - 4;
          if (overlapsProp) {
            if (isFoliageSwaySprite(prop.spriteId) && Math.abs(p.vx) > 25) {
              sim.swayImpulses[prop.id] = Math.sign(p.vx) * 0.14;
            }
            if (prop.isClimbableVine || prop.spriteId === 'env_tanaman_merambat') {
              if (keysRef.current.jump) {
                p.vy = -195;
                p.onGround = false;
                p.airJumpsLeft = hasDoubleJump ? 1 : 0;
                sim.swayImpulses[prop.id] = Math.sin(sim.time * 9) * 0.12;
              } else if (p.vy > 85) {
                p.vy = 85;
              }
            }
          }
        }

        // Move X
        p.x += p.vx * dt;
        p.x = Math.max(8, Math.min(level.worldWidth - p.w - 8, p.x));

        // 48x48 Custom Terrain Horizontal Tile Collision
        if (level.customTerrain && sim.solidTerrain.size > 0) {
          const minGx = Math.floor(p.x / TILE_GRID_SIZE);
          const maxGx = Math.floor((p.x + p.w - 1) / TILE_GRID_SIZE);
          const minGy = Math.floor((p.y + 6) / TILE_GRID_SIZE);
          const maxGy = Math.floor((p.y + p.h - 6) / TILE_GRID_SIZE);
          for (let gx = minGx; gx <= maxGx; gx++) {
            for (let gy = minGy; gy <= maxGy; gy++) {
              if (!sim.solidTerrain.has(`${gx},${gy}`)) continue;
              const tx = gx * TILE_GRID_SIZE;
              if (p.vx > 0) {
                p.x = tx - p.w;
                p.vx = 0;
              } else if (p.vx < 0) {
                p.x = tx + TILE_GRID_SIZE;
                p.vx = 0;
              }
            }
          }
        }

        for (const b of sim.blocks) {
          const blockSize = 16 * b.scale;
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

        // Closed Gates horizontal collision + auto-unlock if player carries Golden Key!
        for (const gt of sim.gates) {
          if (gt.open) continue;
          const nearGate =
            p.x + p.w + 18 > gt.x &&
            p.x - 18 < gt.x + gt.w &&
            p.y < gt.y + gt.h &&
            p.y + p.h > gt.y;
          if (nearGate && sim.keysCount > 0) {
            sim.keysCount -= 1;
            setKeyCountUi(sim.keysCount);
            gt.open = true;
            soundFX.stageClear();
            spawnBurst(gt.x + gt.w / 2, gt.y + gt.h / 2, ['#FDE047', '#FFFFFF', '#86EFAC'], 18);
            setDialogueBanner({
              title: 'Gerbang Terbuka!',
              text: `${gt.label || 'Gerbang Terkunci'} dibuka menggunakan Kunci Emas!`,
            });
            continue;
          }
          if (p.x < gt.x + gt.w && p.x + p.w > gt.x && p.y < gt.y + gt.h && p.y + p.h > gt.y) {
            if (p.vx > 0) p.x = gt.x - p.w;
            else if (p.vx < 0) p.x = gt.x + gt.w;
            else p.x = gt.x - p.w;
          }
        }

        // Move Y
        const prevBottom = p.y + p.h;
        p.y += p.vy * dt;
        p.onGround = false;

        if (level.customTerrain) {
          const minGx = Math.floor((p.x + 4) / TILE_GRID_SIZE);
          const maxGx = Math.floor((p.x + p.w - 4) / TILE_GRID_SIZE);
          const minGy = Math.floor(p.y / TILE_GRID_SIZE);
          const maxGy = Math.floor((p.y + p.h) / TILE_GRID_SIZE);
          for (let gx = minGx; gx <= maxGx; gx++) {
            for (let gy = minGy; gy <= maxGy; gy++) {
              if (!sim.solidTerrain.has(`${gx},${gy}`)) continue;
              const ty = gy * TILE_GRID_SIZE;
              if (p.vy >= 0 && prevBottom <= ty + 14) {
                p.y = ty - p.h;
                p.vy = 0;
                p.onGround = true;
              } else if (p.vy < 0 && p.y >= ty + TILE_GRID_SIZE - 16) {
                p.y = ty + TILE_GRID_SIZE;
                p.vy = 40;
              }
            }
          }
          // Fall into Jurang (Pit)
          if (p.y > VIEWPORT_H + 45) {
            applyPlayerDamage(
              'Awas Jurang!',
              `${kiraName} terjatuh ke jurang! Lompat lebih tinggi melewati celah lantai.`,
              true
            );
          }
        } else if (p.y + p.h >= GROUND_Y) {
          p.y = GROUND_Y - p.h;
          p.vy = 0;
          p.onGround = true;
        }

        for (const b of sim.blocks) {
          const blockSize = 16 * b.scale;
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
                spawnBurst(b.x + blockSize / 2, b.y, ['#FDE047', '#FFFFFF', '#FF9EB5'], 10);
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

        // One-way platforms (scaled proportionally with prop pixelScale)
        if (p.vy >= 0) {
          for (const prop of level.props) {
            if (!prop.platformTop) continue;
            const spr = SPRITE_MAP[prop.spriteId];
            if (!spr) continue;
            const dims = getSpriteDimensions(spr.frames[0]);
            const sc = getEffectiveScale(prop);
            const pw = dims.width * sc;
            const surfaceY = prop.y + (prop.platformOffsetY || 0) * (sc / PIXEL_SCALE);
            if (
              p.x + p.w - 8 > prop.x + 6 &&
              p.x + 8 < prop.x + pw - 6 &&
              prevBottom <= surfaceY + 10 &&
              p.y + p.h >= surfaceY
            ) {
              p.y = surfaceY - p.h;
              if (prop.spriteId === 'lapangan_trampolin') {
                p.vy = -820;
                p.onGround = false;
                soundFX.jump();
                spawnBurst(p.x + p.w / 2, surfaceY, ['#FF9EB5', '#7DD3FC', '#FDE047'], 12);
              } else {
                p.vy = 0;
                p.onGround = true;
              }
            }
          }
        }

        // Moving Platforms update + smooth player carry
        for (const mp of sim.movingPlatforms) {
          const oldX = mp.x;
          const oldY = mp.y;
          const totalDist = Math.max(1, Math.hypot(mp.endX - mp.startX, mp.endY - mp.startY));
          mp.progress += (mp.speed * dt * mp.dir) / totalDist;
          if (mp.progress >= 1) {
            mp.progress = 1;
            mp.dir = -1;
          } else if (mp.progress <= 0) {
            mp.progress = 0;
            mp.dir = 1;
          }
          mp.x = mp.startX + (mp.endX - mp.startX) * mp.progress;
          mp.y = mp.startY + (mp.endY - mp.startY) * mp.progress;
          const dx = mp.x - oldX;
          if (
            p.vy >= 0 &&
            p.x + p.w - 6 > mp.x + 2 &&
            p.x + 6 < mp.x + mp.w - 2 &&
            prevBottom <= oldY + 14 &&
            p.y + p.h >= mp.y - 2
          ) {
            p.y = mp.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.x = Math.max(8, Math.min(level.worldWidth - p.w - 8, p.x + dx));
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

        // Interactive Falling Leaves / Seasonal Petals blown by weather & Kira's motion
        const windX =
          weatherRef.current === 'bayu'
            ? 48
            : seasonRef.current === 'gugur'
              ? 30
              : weatherRef.current === 'dewi_sri'
                ? 14
                : 8;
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
            lf.color = season.particleColors[Math.floor(Math.random() * season.particleColors.length)];
          }
        }

        // Rain drops during Hujan Dewi Sri or Musim Hujan
        if (weatherRef.current === 'dewi_sri' || seasonRef.current === 'hujan') {
          for (const rd of sim.rainDrops) {
            rd.x -= 60 * dt;
            rd.y += rd.speed * dt;
            if (rd.y > GROUND_Y) {
              rd.y = -15;
              rd.x = Math.random() * (VIEWPORT_W + 80);
            }
          }
        }

        // Collectibles (with active/passive Magnet + Tamed Pet Magnet + Boss Trophies!)
        const bagStarBonus = curRpg.equippedBag === 'randoseru_pink' ? 5 : 0;
        const bagExpBonus = curRpg.equippedBag === 'randoseru_sky' ? 10 : 0;
        const hasPetMagnet = sim.animals.some((a) => a.tamed && a.buffType === 'magnet');
        const magnetRange =
          (magnetBuffRef.current > 0 ? 275 : hasMagnet ? 155 : 0) + (hasPetMagnet ? 130 : 0);
        const magnetSpeed = magnetBuffRef.current > 0 ? 340 : 230;

        for (const c of sim.collectibles) {
          if (c.collected) continue;
          if (magnetRange > 0) {
            const dx = p.x + p.w / 2 - (c.x + c.w / 2);
            const dy = p.y + p.h / 2 - (c.y + c.h / 2);
            const dist = Math.hypot(dx, dy);
            if (dist < magnetRange && dist > 1) {
              c.x += (dx / dist) * magnetSpeed * dt;
              c.y += (dy / dist) * magnetSpeed * dt;
            }
          }

          if (
            p.x < c.x + c.w &&
            p.x + p.w > c.x &&
            p.y < c.y + c.h &&
            p.y + p.h > c.y
          ) {
            c.collected = true;
            addScoreAndExp(c.points + bagStarBonus, c.trophyId ? 65 : 12 + bagExpBonus);
            if (c.trophyId) {
              onCollectTrophy?.(c.trophyId, c.bonusText || c.trophyId);
              soundFX.stageClear();
              spawnBurst(c.x + c.w / 2, c.y + c.h / 2, ['#FDE047', '#FFFFFF', '#FF9EB5'], 22);
              setDialogueBanner({
                title: 'TROFI BOSS DIKOLEKSI!',
                text: `${c.bonusText || c.trophyId} tersimpan di Tas Koleksimu!`,
              });
            } else {
              if (c.isKey) {
                sim.keysCount += 1;
                setKeyCountUi(sim.keysCount);
                setDialogueBanner({
                  title: 'Kunci Emas Didapat!',
                  text: 'Dekati Gerbang Terkunci untuk membukanya secara otomatis!',
                });
              }
              if (c.consumableId) onCollectConsumable(c.consumableId, 1);
              if (c.questTag) onSideQuestProgress('collect', c.questTag);
              soundFX.coin();
              spawnBurst(c.x + c.w / 2, c.y + c.h / 2, ['#FDE047', '#FF9EB5', '#86EFAC'], 8);
            }
          }
        }

        // Monster Portals: auto-spawn free-roaming enemies!
        for (const pt of sim.portals) {
          pt.timer -= dt;
          const waveExtra = level.gameMode === 'survival' ? Math.floor((sim.survivalWave - 1) / 2) : 0;
          const activeFromPortal = sim.enemies.filter((e) => e.alive && e.portalId === pt.id).length;
          if (pt.timer <= 0) {
            pt.timer = Math.max(2.5, pt.intervalSec - waveExtra * 0.4);
            if (activeFromPortal < pt.maxAlive + waveExtra) {
              const chosenId = pt.spawnPool[Math.floor(Math.random() * pt.spawnPool.length)] || 'enemy_goblin_siber';
              const eSpr = SPRITE_MAP[chosenId];
              const dims = eSpr ? getSpriteDimensions(eSpr.frames[0]) : { width: 16, height: 14 };
              const sc = PIXEL_SCALE;
              const spawnW = Math.max(14, dims.width * sc - 8);
              const spawnH = Math.max(14, dims.height * sc - 6);
              const spawnX = Math.max(24, Math.min(level.worldWidth - spawnW - 24, pt.x + pt.w / 2 - spawnW / 2));
              const spawnY = Math.min(pt.y + pt.h - spawnH, findSafeSurfaceY(level, spawnX + spawnW / 2, spawnH));
              sim.enemies.push({
                id: `portal-mob-${pt.id}-${Date.now()}-${Math.floor(Math.random() * 999)}`,
                spriteId: chosenId,
                x: spawnX,
                y: spawnY,
                w: spawnW,
                h: spawnH,
                scale: sc,
                minX: 32,
                maxX: Math.max(180, level.worldWidth - spawnW - 32),
                speed: 62 + Math.random() * 32 + waveExtra * 6,
                dir: p.x < spawnX ? -1 : 1,
                alive: true,
                freeRoam: pt.freeRoam,
                portalId: pt.id,
                vy: 0,
              });
              spawnBurst(pt.x + pt.w / 2, pt.y + pt.h / 2, ['#A855F7', '#D8B4FE', '#FDE047'], 10);
            }
          }
        }

        // Enemies (patrol + free-roam AI + terrain gravity)
        for (const e of sim.enemies) {
          if (!e.alive) continue;
          if (e.freeRoam) {
            const distToP = p.x - e.x;
            if (Math.abs(distToP) < 420 && Math.abs(distToP) > 24 && Math.random() < 0.04) {
              e.dir = distToP > 0 ? 1 : -1;
            }
            const nextX = e.x + e.dir * e.speed * dt;
            if (nextX <= 24 || nextX >= level.worldWidth - e.w - 24) {
              e.dir = (e.dir * -1) as 1 | -1;
            } else {
              e.x = nextX;
            }
            if (level.customTerrain) {
              const targetY = findSafeSurfaceY(level, e.x + e.w / 2, e.h);
              if (e.y < targetY - 2) {
                e.vy = Math.min(500, e.vy + 1100 * dt);
                e.y = Math.min(targetY, e.y + e.vy * dt);
              } else {
                e.y = targetY;
                e.vy = 0;
              }
            }
          } else {
            e.x += e.dir * e.speed * dt;
            if (e.x <= e.minX) {
              e.x = e.minX;
              e.dir = 1;
            } else if (e.x >= e.maxX) {
              e.x = e.maxX;
              e.dir = -1;
            }
          }

          if (
            p.x < e.x + e.w &&
            p.x + p.w > e.x &&
            p.y < e.y + e.h &&
            p.y + p.h > e.y
          ) {
            if (p.vy > 0 && prevBottom <= e.y + e.h * 0.58) {
              e.alive = false;
              sim.enemiesDefeated += 1;
              p.vy = -450;
              const auraReady = hasAuraStomp && (skillCooldownsRef.current.aura_stomp ?? 0) <= 0;
              if (auraReady) {
                skillCooldownsRef.current.aura_stomp =
                  SKILL_NODES.find((s) => s.id === 'aura_stomp')?.cooldownSec ?? 4;
              }
              addScoreAndExp(50, auraReady ? 45 : 20);
              onSideQuestProgress('stomp', e.spriteId);
              soundFX.stomp();
              spawnBurst(e.x + e.w / 2, e.y + e.h / 2, ['#D8B4FE', '#FDE047', '#FFFFFF'], auraReady ? 18 : 12);
            } else if (p.invuln <= 0 && shieldBuffRef.current <= 0 && p.danceTimer <= 0) {
              p.vx = p.x < e.x ? -220 : 220;
              applyPlayerDamage(
                `Semangat ${getResolvedKiraName(curRpg)}!`,
                `Hati-hati ya! Yuk lanjut lagi dari pintu ruangan, ${getResolvedMochiName(curRpg)} menemanimu.`
              );
            }
          }
        }

        // Wildlife: Tameable Animals & Nuisance Critters
        let tamedRank = 0;
        let closestAnimal: NearbyAnimalUi | null = null;
        let closestAnimalDist = 86;
        for (const an of sim.animals) {
          if (an.careCooldown > 0) an.careCooldown = Math.max(0, an.careCooldown - dt);
          if (an.moodTimer > 0) an.moodTimer = Math.max(0, an.moodTimer - dt);
          if (an.stunnedTimer > 0) an.stunnedTimer = Math.max(0, an.stunnedTimer - dt);

          if (an.behavior === 'tameable' && an.tamed) {
            const targetX = p.x - p.facing * (84 + tamedRank * 36);
            tamedRank += 1;
            const dxA = targetX - an.x;
            if (Math.abs(dxA) > 8) {
              an.x += dxA * Math.min(1, dt * 4.5);
              an.dir = dxA >= 0 ? 1 : -1;
            } else {
              an.dir = p.facing;
            }
            const hoverTargetY =
              an.spriteId === 'animal_pipit'
                ? p.y + 8 + Math.sin(sim.time * 4.5 + an.phase) * 9
                : findSafeSurfaceY(level, an.x + an.w / 2, an.h);
            an.y += (hoverTargetY - an.y) * Math.min(1, dt * 6);

            // Regen companion restores 1 heart periodically
            if (an.buffType === 'regen') {
              an.regenTimer -= dt * (an.moodTimer > 0 ? 1.4 : 1);
              if (an.regenTimer <= 0) {
                an.regenTimer = 18;
                if (heartsRef.current < maxHeartsRef.current) {
                  const nextH = Math.min(maxHeartsRef.current, heartsRef.current + 1);
                  heartsRef.current = nextH;
                  setHearts(nextH);
                  spawnBurst(p.x + p.w / 2, p.y, ['#86EFAC', '#FF9EB5', '#FFFFFF'], 10);
                }
              }
            }
          } else {
            // Wild patrol / buzz
            const spdMult = an.stunnedTimer > 0 ? 0.35 : 1;
            an.x += an.dir * an.speed * spdMult * dt;
            if (an.x <= an.minX) {
              an.x = an.minX;
              an.dir = 1;
            } else if (an.x >= an.maxX) {
              an.x = an.maxX;
              an.dir = -1;
            }
            if (an.spriteId === 'animal_lebah_siber' || an.spriteId === 'animal_pipit') {
              an.y = an.baseY + Math.sin(sim.time * 5.2 + an.phase) * 14;
            } else if (level.customTerrain) {
              an.y = findSafeSurfaceY(level, an.x + an.w / 2, an.h);
            }
          }

          if (an.behavior === 'tameable') {
            const distA = Math.hypot(
              p.x + p.w / 2 - (an.x + an.w / 2),
              p.y + p.h / 2 - (an.y + an.h / 2)
            );
            if (distA < closestAnimalDist) {
              closestAnimalDist = distA;
              closestAnimal = {
                id: an.id,
                name: an.name,
                spriteId: an.spriteId,
                behavior: an.behavior,
                tamed: an.tamed,
                buffType: an.buffType,
              };
            }
          } else if (
            an.stunnedTimer <= 0 &&
            p.x < an.x + an.w &&
            p.x + p.w > an.x &&
            p.y < an.y + an.h &&
            p.y + p.h > an.y
          ) {
            if (p.vy > 0 && prevBottom <= an.y + an.h * 0.58) {
              an.stunnedTimer = 8;
              p.vy = -420;
              addScoreAndExp(25, 12);
              soundFX.stomp();
              spawnBurst(an.x + an.w / 2, an.y + an.h / 2, ['#FDE047', '#86EFAC', '#FFFFFF'], 10);
            } else if (p.invuln <= 0 && shieldBuffRef.current <= 0 && p.danceTimer <= 0) {
              an.stunnedTimer = 2.5;
              p.invuln = 0.85;
              p.vy = -240;
              p.vx = p.x < an.x ? -180 : 180;
              scoreRef.current = Math.max(0, scoreRef.current - 5);
              setScore(scoreRef.current);
              soundFX.bump();
              setDialogueBanner({
                title: `${an.name} Mengganggu!`,
                text: `Hewan pengganggu mengambil 5 Bintang! Lompati atau gunakan Tari (F) untuk mengusirnya.`,
              });
            }
          }
        }
        if (closestAnimal?.id !== sim.nearbyAnimalId) {
          sim.nearbyAnimalId = closestAnimal?.id || null;
          setNearbyAnimal(closestAnimal);
        }

        // Floor switches & Environmental Hazards (Ranjau, Lumpur Lambat, Lava, Api, Duri)
        for (const pz of sim.puzzles) {
          if (pz.spriteId === 'puzzle_saklar' && !pz.solved) {
            if (
              p.x + p.w > pz.x &&
              p.x < pz.x + pz.w &&
              p.y + p.h >= pz.y &&
              p.y < pz.y + pz.h
            ) {
              pz.solved = true;
              soundFX.correct();
              spawnBurst(pz.x + pz.w / 2, pz.y, ['#86EFAC', '#FDE047', '#FFFFFF'], 14);
              if (pz.unlocksGateId) {
                const targetGate = sim.gates.find((g) => g.id === pz.unlocksGateId);
                if (targetGate) targetGate.open = true;
              }
              for (const hz of sim.hazards) {
                if (hz.disabledBySwitchId === pz.id || pz.disablesHazards) {
                  hz.disabled = true;
                }
              }
              setDialogueBanner({
                title: 'Saklar Kristal Aktif!',
                text: 'Ranjau dinonaktifkan dan gerbang terbuka!',
              });
            }
          }
        }

        for (const hz of sim.hazards) {
          if (hz.disabled) continue;
          const padX = Math.min(8, hz.w * 0.16);
          const padY = Math.min(6, hz.h * 0.18);
          if (
            p.x + p.w - 4 > hz.x + padX &&
            p.x + 4 < hz.x + hz.w - padX &&
            p.y + p.h > hz.y + padY &&
            p.y + 8 < hz.y + hz.h
          ) {
            if (hz.spriteId === 'hazard_lumpur_lambat') {
              sim.mudSlowTimer = 0.25;
              if (Math.abs(p.vx) > 25 && Math.random() < 0.28) {
                sim.particles.push({
                  x: p.x + p.w / 2 + (Math.random() - 0.5) * 16,
                  y: p.y + p.h - 4,
                  vx: -p.vx * 0.2,
                  vy: -70 - Math.random() * 40,
                  life: 0.32,
                  color: '#7C5446',
                  size: 4,
                });
              }
            } else if (p.invuln <= 0 && shieldBuffRef.current <= 0) {
              p.vx = p.x < hz.x ? -200 : 200;
              applyPlayerDamage(
                hz.spriteId === 'hazard_lava' || hz.spriteId === 'hazard_api'
                  ? 'Awas Panas Membara!'
                  : 'Hati-hati Rintangan!',
                `Yuk lompati rintangan dengan hati-hati, ${getResolvedMochiName(curRpg)} mendukungmu!`
              );
            }
          }
        }

        // Boss AI & Projectiles
        for (const bs of sim.bosses) {
          if (!bs.alive) continue;
          if (bs.hurtTimer > 0) bs.hurtTimer = Math.max(0, bs.hurtTimer - dt);

          bs.x += bs.dir * bs.speed * dt;
          if (bs.x <= bs.minX) {
            bs.x = bs.minX;
            bs.dir = 1;
          } else if (bs.x >= bs.maxX) {
            bs.x = bs.maxX;
            bs.dir = -1;
          }

          if (bs.attackStyle === 'hop_slam') {
            bs.attackTimer -= dt;
            if (bs.y >= bs.baseY && bs.attackTimer <= 0) {
              bs.vy = -420;
              bs.attackTimer = 2.1 + Math.random() * 0.9;
            }
            if (bs.y < bs.baseY || bs.vy < 0) {
              bs.vy += 1200 * dt;
              bs.y += bs.vy * dt;
              if (bs.y >= bs.baseY) {
                bs.y = bs.baseY;
                bs.vy = 0;
                spawnBurst(bs.x + bs.w / 2, bs.y + bs.h, ['#D8B4FE', '#FDE047'], 8);
              }
            }
          } else {
            // spam_shot boss floats and fires warning orbs when player is nearby
            bs.y = bs.baseY + Math.sin(sim.time * 3.2) * 18;
            bs.attackTimer -= dt;
            const distToP = Math.abs(bs.x + bs.w / 2 - (p.x + p.w / 2));
            if (bs.attackTimer <= 0 && distToP < 540) {
              bs.attackTimer = 2.25;
              const aimDir = p.x + p.w / 2 < bs.x + bs.w / 2 ? -1 : 1;
              sim.bossProjectiles.push({
                x: bs.x + bs.w / 2,
                y: bs.y + bs.h * 0.55,
                vx: aimDir * 195,
                vy: 15,
                r: 7,
                life: 3.2,
                color: '#FF6B8B',
              });
            }
          }

          // Player vs Boss collision
          if (
            p.x < bs.x + bs.w &&
            p.x + p.w > bs.x &&
            p.y < bs.y + bs.h &&
            p.y + p.h > bs.y
          ) {
            if (p.vy > 0 && prevBottom <= bs.y + bs.h * 0.55 && bs.hurtTimer <= 0) {
              const dmg = hasAuraStomp ? 2 : 1;
              bs.hp = Math.max(0, bs.hp - dmg);
              bs.hurtTimer = 0.45;
              p.vy = -520;
              spawnBurst(bs.x + bs.w / 2, bs.y + bs.h / 2, ['#FDE047', '#D8B4FE', '#FFFFFF'], 16);
              if (bs.hp <= 0) {
                handleBossDefeated(bs, 'berhasil dikalahkan!');
              } else {
                soundFX.stomp();
              }
            } else if (
              bs.hurtTimer <= 0 &&
              p.invuln <= 0 &&
              shieldBuffRef.current <= 0 &&
              p.danceTimer <= 0
            ) {
              p.vx = p.x < bs.x ? -240 : 240;
              applyPlayerDamage(
                `Semangat Lawan ${bs.name}!`,
                `Gunakan lompatan dari atas atau Kombo Tari (F) saat Boss mendekat!`
              );
            }
          }
        }

        // Boss projectiles update & hit check
        for (let i = sim.bossProjectiles.length - 1; i >= 0; i--) {
          const pr = sim.bossProjectiles[i];
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
          pr.life -= dt;
          if (pr.life <= 0 || pr.y > VIEWPORT_H) {
            sim.bossProjectiles.splice(i, 1);
            continue;
          }
          if (
            p.x < pr.x + pr.r &&
            p.x + p.w > pr.x - pr.r &&
            p.y < pr.y + pr.r &&
            p.y + p.h > pr.y - pr.r
          ) {
            sim.bossProjectiles.splice(i, 1);
            if (p.invuln <= 0 && shieldBuffRef.current <= 0 && p.danceTimer <= 0) {
              applyPlayerDamage(
                'Awas Serangan Boss!',
                'Tangkis bola energi Boss dengan Kombo Tari (F)!'
              );
            }
          }
        }

        // Waypoints (campaign stages only)
        if (!level.customWorldId) {
          for (const wp of STAGE_WAYPOINTS) {
            if (wp.stageId !== stageId) continue;
            if (!curRpg.discoveredWaypoints.includes(wp.id) && Math.abs(p.x - wp.x) < 65) {
              onDiscoverWaypoint(wp.id, wp.name);
            }
          }
        }

        // Mochi companion (surface-aware on custom terrain!)
        const targetMochiX = p.x - p.facing * 54;
        const dxMochi = targetMochiX - sim.mochi.x;
        if (Math.abs(dxMochi) > 6) {
          sim.mochi.x += dxMochi * Math.min(1, dt * 5.2);
          sim.mochi.facing = dxMochi >= 0 ? 1 : -1;
          sim.mochi.walkTimer += dt * 8;
        } else {
          sim.mochi.facing = p.facing;
        }
        const mochiSurfaceY = findSafeSurfaceY(level, sim.mochi.x + 20, 42);
        const targetMochiY = p.onGround ? mochiSurfaceY : Math.min(mochiSurfaceY, p.y + 24);
        sim.mochi.y += (targetMochiY - sim.mochi.y) * Math.min(1, dt * 6);

        // Closest interactive prop & puzzle (accounts for custom pixelScale!)
        const playerCenter = p.x + p.w / 2;
        let closest: PropPlacement | null = null;
        let closestDist = hasGlasses ? 105 : 74;
        for (const prop of level.props) {
          if (!prop.interactText && !prop.isMissionTrigger && !prop.isReliefTrigger && !prop.isMeditationPad && !prop.npcId) continue;
          const spr = SPRITE_MAP[prop.spriteId];
          const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 16 };
          const sc = getEffectiveScale(prop);
          const propHalfW = (dims.width * sc) / 2;
          const propCenter = prop.x + propHalfW;
          const dist = Math.abs(playerCenter - propCenter);
          const reach = closestDist + Math.max(0, propHalfW - 24);
          if (dist < reach && Math.abs(p.y + p.h - (prop.y + dims.height * sc)) < Math.max(115, dims.height * sc + 30)) {
            closestDist = dist;
            closest = prop;
          }
        }
        if ((closest?.id || null) !== sim.nearbyPropId) {
          sim.nearbyPropId = closest?.id || null;
          setNearbyProp(closest);
        }

        let closestPuzzle: PuzzlePlacement | null = null;
        let closestPuzDist = hasGlasses ? 105 : 78;
        for (const pz of sim.puzzles) {
          if (pz.spriteId !== 'puzzle_prasasti') continue;
          const puzCenter = pz.x + pz.w / 2;
          const dist = Math.abs(playerCenter - puzCenter);
          if (dist < closestPuzDist + Math.max(0, pz.w / 2 - 20) && Math.abs(p.y + p.h - (pz.y + pz.h)) < 120) {
            closestPuzDist = dist;
            closestPuzzle = pz;
          }
        }
        if ((closestPuzzle?.id || null) !== sim.nearbyPuzzleId) {
          sim.nearbyPuzzleId = closestPuzzle?.id || null;
          setNearbyPuzzle(closestPuzzle);
        }

        // Goal Flag (disabled in open-world Survival mode)
        if (
          level.gameMode !== 'survival' &&
          p.x + p.w >= level.goalX &&
          p.x <= level.goalX + 48 &&
          !stageClearedRef.current
        ) {
          if (missionDoneRef.current || !level.props.some((pr) => pr.isMissionTrigger)) {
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
      drawDetailedBackdrop(
        ctx,
        level,
        sim.cameraX,
        sim.time,
        weatherRef.current,
        weather.skyTint,
        seasonRef.current
      );

      ctx.save();
      ctx.translate(-Math.round(sim.cameraX), 0);

      // Ground tiles: custom 48x48 Mario terrain OR classic flat campaign ground
      if (level.customTerrain) {
        drawTerrainGrid(ctx, level, sim.cameraX, sim.time, seasonRef.current);
      } else {
        const tileSize = 16 * PIXEL_SCALE;
        const startTile = Math.floor(sim.cameraX / tileSize) * tileSize;
        const groundSpr = SPRITE_MAP[level.groundTileId];
        const groundCanvas = groundSpr
          ? renderSpriteToCanvas(
              groundSpr,
              0,
              PIXEL_SCALE,
              seasonRef.current,
              isSeasonAdaptedSprite(level.groundTileId)
            )
          : null;
        for (let gx = startTile; gx < sim.cameraX + VIEWPORT_W + tileSize; gx += tileSize) {
          if (groundCanvas) {
            ctx.drawImage(groundCanvas, Math.round(gx), GROUND_Y);
          }
          ctx.fillStyle = level.floorAccentColor;
          ctx.fillRect(gx, GROUND_Y + tileSize, tileSize, VIEWPORT_H - (GROUND_Y + tileSize));
        }
      }

      // Flowing Pixel River Water Zones
      if (level.waterZones) {
        for (const wz of level.waterZones) {
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(wz.x, GROUND_Y - 6, wz.width, 26);
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(wz.x, GROUND_Y + 8, wz.width, 16);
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

      // Fast Travel Waypoints (campaign stages only)
      if (!level.customWorldId) {
        for (const wp of STAGE_WAYPOINTS) {
          if (wp.stageId !== stageId) continue;
          const disc = curRpg.discoveredWaypoints.includes(wp.id) || wp.id.endsWith('-awal');
          ctx.fillStyle = disc ? '#38BDF8' : '#CBD5E1';
          ctx.fillRect(wp.x + 12, GROUND_Y - 24, 4, 24);
          ctx.fillRect(wp.x + 6, GROUND_Y - 28, 16, 10);
        }
      }

      // Background living props (seasonal + swaying foliage)
      for (const prop of level.props) {
        if (prop.layer !== 'bg') continue;
        drawLivingSprite(ctx, prop.spriteId, Math.floor(sim.time * 2.5), prop.x, prop.y, {
          scale: getEffectiveScale(prop),
          seasonId: seasonRef.current,
          time: sim.time,
          swayImpulse: sim.swayImpulses[prop.id] || 0,
        });
      }

      // Secret Legend Chest / Marker if read in Kitab Legenda Lokal (campaign stages only)
      if (!level.customWorldId && stageLegend && curRpg.readLegends.includes(stageLegend.id)) {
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

      // Midground props & NPCs + Lantern radial lighting + Living Sway + Icon-only indicators
      for (const prop of level.props) {
        if (prop.layer !== 'mid') continue;
        const sc = getEffectiveScale(prop);
        const spr = SPRITE_MAP[prop.spriteId];
        const dims = spr ? getSpriteDimensions(spr.frames[0]) : { width: 16, height: 16 };
        const cx = prop.x + (dims.width * sc) / 2;

        if (prop.isLantern) {
          const glowRadius = weatherRef.current === 'kabut_semar' ? 95 : 54;
          const cy = prop.y + (dims.height * sc) * 0.45;
          const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, glowRadius);
          grad.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
          grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        drawLivingSprite(ctx, prop.spriteId, Math.floor(sim.time * 2.5), prop.x, prop.y, {
          scale: sc,
          seasonId: seasonRef.current,
          time: sim.time,
          swayImpulse: sim.swayImpulses[prop.id] || 0,
        });

        const isMission = prop.isMissionTrigger && !missionDoneRef.current && level.gameMode !== 'survival';
        const isRelief = prop.isReliefTrigger && !curRpg.solvedReliefs.includes(`relief-${stageId}`);
        const isNpc = Boolean(prop.npcId);
        if (sim.nearbyPropId === prop.id || isMission || isRelief || isNpc) {
          const bob = Math.sin(sim.time * 5) * 4;
          const bx = Math.round(cx - 15);
          const by = Math.round(prop.y - 30 + bob);
          const bw = 30;
          const bh = 24;

          ctx.fillStyle = isMission
            ? '#FF6B8B'
            : isRelief
              ? '#A855F7'
              : isNpc
                ? '#FDE047'
                : '#38BDF8';
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeStyle = '#3B2F4A';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.fillStyle = '#3B2F4A';
          ctx.fillRect(Math.round(cx - 3), by + bh, 6, 3);

          if (isMission) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(bx + 6, by + 5, 11, 14);
            ctx.fillStyle = '#FDE047';
            ctx.fillRect(bx + 12, by + 3, 12, 14);
            ctx.strokeStyle = '#3B2F4A';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(bx + 12, by + 3, 12, 14);
            ctx.fillStyle = '#FF6B8B';
            ctx.fillRect(bx + 16, by + 8, 4, 4);
          } else if (isRelief) {
            ctx.fillStyle = '#FDE047';
            ctx.fillRect(bx + 11, by + 4, 8, 16);
            ctx.fillRect(bx + 7, by + 8, 16, 8);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(bx + 13, by + 10, 4, 4);
          } else if (isNpc) {
            ctx.fillStyle = '#3B2F4A';
            const dotPulse = Math.floor(sim.time * 4) % 3;
            for (let d = 0; d < 3; d++) {
              ctx.fillRect(bx + 6 + d * 7, by + (d === dotPulse ? 9 : 11), 4, 4);
            }
          } else {
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.strokeRect(bx + 8, by + 5, 9, 9);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(bx + 16, by + 13, 6, 3);
          }
        }
      }

      // Monster Portals (pulsing magic aura + animated portal)
      for (const pt of sim.portals) {
        const pcx = pt.x + pt.w / 2;
        const pcy = pt.y + pt.h / 2;
        const auraR = Math.max(pt.w, pt.h) * (0.55 + Math.sin(sim.time * 4) * 0.06);
        const grad = ctx.createRadialGradient(pcx, pcy, 4, pcx, pcy, auraR);
        grad.addColorStop(0, 'rgba(168, 85, 247, 0.36)');
        grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pcx, pcy, auraR, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, pt.spriteId, Math.floor(sim.time * 4), pt.x, pt.y, false, pt.scale);
      }

      // Moving Platforms
      for (const mp of sim.movingPlatforms) {
        drawSprite(ctx, mp.spriteId, Math.floor(sim.time * 2), mp.x, mp.y, false, mp.scale);
      }

      // Hazards / Ranjau / Lumpur / Lava / Api
      for (const hz of sim.hazards) {
        if (hz.disabled) {
          ctx.save();
          ctx.globalAlpha = 0.25;
          drawSprite(ctx, hz.spriteId, 0, hz.x, hz.y + 4, false, hz.scale);
          ctx.restore();
        } else {
          drawSprite(ctx, hz.spriteId, Math.floor(sim.time * 5), hz.x, hz.y, false, hz.scale);
        }
      }

      // Puzzles & Floor Switches
      for (const pz of sim.puzzles) {
        if (pz.spriteId === 'puzzle_saklar') {
          drawSprite(ctx, pz.spriteId, pz.solved ? 1 : 0, pz.x, pz.y, false, pz.scale);
        } else {
          drawSprite(ctx, pz.spriteId, Math.floor(sim.time * 2), pz.x, pz.y, false, pz.scale);
          if (!pz.solved) {
            const bob = Math.sin(sim.time * 5) * 4;
            const bx = Math.round(pz.x + pz.w / 2 - 13);
            const by = Math.round(pz.y - 26 + bob);
            ctx.fillStyle = '#FDE047';
            ctx.fillRect(bx, by, 26, 20);
            ctx.strokeStyle = '#3B2F4A';
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, by, 26, 20);
            ctx.fillStyle = '#3B2F4A';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('?', bx + 13, by + 14);
          }
        }
      }

      // Locked / Opened Gates
      for (const gt of sim.gates) {
        if (gt.open) {
          ctx.save();
          ctx.globalAlpha = 0.28;
          drawSprite(ctx, gt.spriteId, 1, gt.x, gt.y, false, gt.scale);
          ctx.restore();
        } else {
          drawSprite(ctx, gt.spriteId, Math.floor(sim.time * 2), gt.x, gt.y, false, gt.scale);
        }
      }

      // Blocks
      for (const b of sim.blocks) {
        const spriteKey = b.used ? 'tile_blok_bata' : b.spriteId;
        const frame = b.spriteId === 'tile_blok_tanya' && !b.used ? Math.floor(sim.time * 3) : 0;
        drawSprite(ctx, spriteKey, frame, b.x, b.y + b.bumpY, false, b.scale);
      }

      // Collectibles (including Boss Trophy drops with golden halo)
      for (const c of sim.collectibles) {
        if (c.collected) continue;
        const bob = Math.sin(sim.time * 4 + c.x * 0.02) * 4;
        if (c.trophyId) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
          ctx.beginPath();
          ctx.arc(c.x + c.w / 2, c.y + c.h / 2 + bob, 24 + Math.sin(sim.time * 6) * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        drawSprite(ctx, c.spriteId, Math.floor(sim.time * 4), c.x, c.y + bob, false, c.scale);
      }

      // Goal Flag (shown in Mission mode only)
      if (level.gameMode !== 'survival') {
        const flagBaseY = findSafeSurfaceY(level, level.goalX + 18, 34 * PIXEL_SCALE);
        drawSprite(ctx, 'item_bendera_finish', Math.floor(sim.time * 3), level.goalX, flagBaseY);
      }

      // Wildlife (Tameable companions + Nuisance critters)
      for (const an of sim.animals) {
        const animSpeed = an.tamed ? 5 : 4;
        const bob =
          an.tamed && an.moodTimer > 0 ? Math.abs(Math.sin(sim.time * 8 + an.phase)) * -4 : 0;
        if (an.stunnedTimer > 0) {
          ctx.save();
          ctx.globalAlpha = 0.45;
          drawSprite(ctx, an.spriteId, Math.floor(sim.time * animSpeed), an.x, an.y + bob, an.dir < 0, an.scale);
          ctx.restore();
        } else {
          drawSprite(ctx, an.spriteId, Math.floor(sim.time * animSpeed), an.x, an.y + bob, an.dir < 0, an.scale);
        }
        // Cute indicator above tamed/nearby tameable animal
        if (an.tamed) {
          const hx = Math.round(an.x + an.w / 2 - 4);
          const hy = Math.round(an.y - 12 + bob);
          ctx.fillStyle = an.moodTimer > 0 ? '#FF6B8B' : '#FF9EB5';
          ctx.fillRect(hx, hy, 4, 4);
          ctx.fillRect(hx + 5, hy, 4, 4);
          ctx.fillRect(hx + 1, hy + 3, 7, 4);
          ctx.fillRect(hx + 3, hy + 6, 3, 2);
        } else if (sim.nearbyAnimalId === an.id) {
          const bx = Math.round(an.x + an.w / 2 - 12);
          const by = Math.round(an.y - 26 + Math.sin(sim.time * 5) * 3);
          ctx.fillStyle = '#DCFCE7';
          ctx.fillRect(bx, by, 24, 18);
          ctx.strokeStyle = '#3B2F4A';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, 24, 18);
          ctx.fillStyle = '#FF6B8B';
          ctx.fillRect(bx + 8, by + 5, 8, 8);
        }
      }

      // Enemies
      for (const e of sim.enemies) {
        if (!e.alive) continue;
        drawSprite(ctx, e.spriteId, Math.floor(sim.time * 4), e.x - 4, e.y - 4, e.dir < 0, e.scale);
      }

      // Bosses + floating HP mini-bar
      for (const bs of sim.bosses) {
        if (!bs.alive) continue;
        const flashHide = bs.hurtTimer > 0 && Math.floor(bs.hurtTimer * 20) % 2 === 0;
        if (!flashHide) {
          drawSprite(ctx, bs.spriteId, Math.floor(sim.time * 4), bs.x, bs.y, bs.dir < 0, bs.scale);
        }
        const barW = Math.max(54, bs.w * 0.85);
        const barX = Math.round(bs.x + (bs.w - barW) / 2);
        const barY = Math.round(bs.y - 14);
        ctx.fillStyle = '#3B2F4A';
        ctx.fillRect(barX - 2, barY - 2, barW + 4, 9);
        ctx.fillStyle = '#FEE2E2';
        ctx.fillRect(barX, barY, barW, 5);
        ctx.fillStyle = '#FF6B8B';
        ctx.fillRect(barX, barY, Math.round(barW * (bs.hp / bs.maxHp)), 5);
      }

      // Boss Projectiles
      for (const pr of sim.bossProjectiles) {
        ctx.fillStyle = '#3B2F4A';
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(pr.x - 2), Math.round(pr.y - 2), 3, 3);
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

      // Interactive Falling Leaves / Seasonal Petals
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
      if (weatherRef.current === 'dewi_sri' || seasonRef.current === 'hujan') {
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

      // Icon-Only Guided Mission Direction Marker on Canvas Edge (Mission mode only)
      if (level.gameMode !== 'survival') {
        const missionProp = level.props.find((pr) => pr.isMissionTrigger);
        const targetWorldX = !missionDoneRef.current && missionProp ? missionProp.x : level.goalX;
        const targetScreenX = targetWorldX - sim.cameraX;
        if (targetScreenX > VIEWPORT_W - 24 || targetScreenX < 24) {
          const goRight = targetScreenX > VIEWPORT_W / 2;
          const boxX = goRight ? VIEWPORT_W - 76 : 12;
          const targetSprId = !missionDoneRef.current && missionProp ? missionProp.spriteId : 'item_bendera_finish';
          const spr = SPRITE_MAP[targetSprId];

          ctx.fillStyle = !missionDoneRef.current ? 'rgba(255, 240, 245, 0.94)' : 'rgba(220, 252, 231, 0.94)';
          ctx.fillRect(boxX, 12, 64, 34);
          ctx.strokeStyle = '#3B2F4A';
          ctx.lineWidth = 2;
          ctx.strokeRect(boxX, 12, 64, 34);

          if (spr) {
            const iconCanvas = renderSpriteToCanvas(spr, 0, 1);
            const iconX = goRight ? boxX + 8 : boxX + 30;
            const scaleRatio = Math.min(22 / iconCanvas.width, 22 / iconCanvas.height, 1);
            const dw = Math.max(10, Math.round(iconCanvas.width * scaleRatio));
            const dh = Math.max(10, Math.round(iconCanvas.height * scaleRatio));
            ctx.drawImage(iconCanvas, iconX, 12 + Math.round((34 - dh) / 2), dw, dh);
          }

          ctx.fillStyle = !missionDoneRef.current ? '#FF6B8B' : '#16A34A';
          const arrowX = goRight ? boxX + 40 : boxX + 10;
          const ay = 26;
          ctx.fillRect(arrowX, ay, 10, 6);
          if (goRight) {
            ctx.fillRect(arrowX + 8, ay - 4, 4, 14);
            ctx.fillRect(arrowX + 12, ay - 1, 3, 8);
          } else {
            ctx.fillRect(arrowX - 2, ay - 4, 4, 14);
            ctx.fillRect(arrowX - 5, ay - 1, 3, 8);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    addScoreAndExp,
    handleBossDefeated,
    kiraName,
    level,
    onCollectConsumable,
    onCollectTrophy,
    onDiscoverWaypoint,
    onGainMeditationExp,
    onGainMaterial,
    onRecordSurvivalTime,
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
  const seasonInfo = SEASON_DATA[seasonId];
  const WeatherIcon =
    weatherId === 'surya'
      ? Sun
      : weatherId === 'dewi_sri'
        ? CloudRain
        : weatherId === 'bayu'
          ? Wind
          : Sparkles;
  const formatTimeMmSs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-2.5 w-full max-w-5xl mx-auto">
      {/* Compact Mario-style Game Header */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 bg-[#FFFDF9]">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              if (isSurvivalMode && simRef.current) {
                onRecordSurvivalTime?.(Math.floor(simRef.current.survivalElapsed));
              }
              onBackToMap();
            }}
            className="pixel-btn bg-[#F3EDF7] hover:bg-[#E7DDF0] px-2.5 py-1.5 rounded-xl text-[11px] font-pixel flex items-center gap-1 whitespace-nowrap shrink-0"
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

          <span className="font-pixel text-[11px] text-[#49639E] tabular-nums whitespace-nowrap">
            LVL {rpgState.level} · MED {rpgState.meditationLevel}
          </span>

          <div className="flex items-center gap-1 font-pixel text-xs text-[#B45309] tabular-nums">
            <Star className="w-4 h-4 fill-[#FDE047] text-[#3B2F4A]" />
            <span>{score}</span>
          </div>

          {isSurvivalMode && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#DCFCE7] border border-[#3B2F4A]/50 font-pixel text-[9px] text-[#166534] tabular-nums whitespace-nowrap">
              <span>SURVIVAL</span>
              <span>· W{survivalWaveUi}</span>
              <span>· {formatTimeMmSs(survivalSecUi)}</span>
              <button
                onClick={() => {
                  if (simRef.current) {
                    onRecordSurvivalTime?.(Math.floor(simRef.current.survivalElapsed));
                  }
                  onBackToMap();
                }}
                className="ml-1 px-1.5 py-0.5 rounded bg-white border border-[#3B2F4A]/40 hover:bg-[#FEF3C7] text-[#3B2F4A]"
              >
                SELESAI
              </button>
            </div>
          )}

          {(keyCountUi > 0 || (level.gates?.length ?? 0) > 0) && (
            <div
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FEF3C7] border border-[#3B2F4A]/40 font-pixel text-[10px] text-[#B45309] tabular-nums"
              title="Kunci Emas Gerbang"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#D97706]" />
              <span>{keyCountUi}</span>
            </div>
          )}

          {/* Dynamic 4-Season Badge */}
          <span
            className="px-2 py-1 rounded-lg border border-[#3B2F4A]/30 font-pixel text-[9px] flex items-center gap-1 whitespace-nowrap"
            style={{ backgroundColor: seasonInfo.badgeBg }}
            title={`${seasonInfo.name}: ${seasonInfo.desc}`}
          >
            <Leaf className="w-3 h-3 text-[#15803D]" />
            <span className="hidden md:inline">{seasonInfo.shortLabel.toUpperCase()}</span>
          </span>

          {/* Dynamic Javanese Weather Badge */}
          <span
            className={`px-2 py-1 rounded-lg border border-[#3B2F4A]/30 font-pixel text-[9px] flex items-center gap-1 ${weatherInfo.badgeBg}`}
            title={weatherInfo.effectText}
          >
            <WeatherIcon className="w-3 h-3" />
            <span className="hidden md:inline">{weatherInfo.deity.toUpperCase()}</span>
          </span>

          {(speedBuffSec > 0 || shieldBuffSec > 0 || mudSlowUi) && (
            <span className="font-pixel text-[10px] text-[#0284C7] tabular-nums whitespace-nowrap">
              {speedBuffSec > 0 ? `CEPAT ${speedBuffSec}s ` : ''}
              {shieldBuffSec > 0 ? `PERISAI ${shieldBuffSec}s ` : ''}
              {mudSlowUi ? `LUMPUR ` : ''}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={onOpenQuests}
            className="pixel-btn bg-[#FEF3C7] hover:bg-[#FDE68A] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Buku Misi (Q)"
          >
            <ScrollText className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">MISI</span>
          </button>
          <button
            onClick={onOpenFastTravel}
            className="pixel-btn bg-[#DDF2FD] hover:bg-[#BAE6FD] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Fast Travel (M)"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">PETA</span>
          </button>
          <button
            onClick={onOpenSkillMap}
            className="pixel-btn bg-[#DCFCE7] hover:bg-[#BBF7D0] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Skill Map (K)"
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">SKILL</span>
            {rpgState.skillPoints > 0 && <span className="text-[#D97706]">({rpgState.skillPoints})</span>}
          </button>
          <button
            onClick={onOpenWardrobe}
            className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Busana Adat, Trofi & Tas (B)"
          >
            <Backpack className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">TAS</span>
          </button>
          <button
            onClick={onOpenCraft}
            className="pixel-btn bg-[#FED7AA] hover:bg-[#FDBA74] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Kerajinan Pusaka Tari"
          >
            <Hammer className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">TEMPA</span>
          </button>
          <button
            onClick={onOpenLegend}
            className="pixel-btn bg-[#E9D5FF] hover:bg-[#D8B4FE] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Kitab Legenda Lokal"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">KITAB</span>
          </button>
          <button
            onClick={onOpenEditor}
            className="pixel-btn bg-[#CCFBF1] hover:bg-[#99F6E4] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Studio Dunia Kreasiku"
          >
            <Paintbrush className="w-3.5 h-3.5 text-[#0F766E]" />
            <span className="hidden lg:inline">EDIT</span>
          </button>
          <button
            onClick={() => {
              if (!canvasRef.current) return;
              soundFX.interact();
              onCapturePhoto(canvasRef.current.toDataURL('image/png'), `${seasonInfo.shortLabel} · ${weatherInfo.name}`);
            }}
            className="pixel-btn bg-white hover:bg-[#FFF0F5] px-2 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Mode Foto Budaya"
          >
            <Camera className="w-3.5 h-3.5 text-[#FF6B8B]" />
          </button>
          <button
            onClick={onToggleMute}
            className="pixel-btn bg-white hover:bg-[#F3EDF7] p-1.5 rounded-xl shrink-0"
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

        {/* Visual Icon-Only Mission Status Badge inside Top-Left of Game Screen */}
        {!isSurvivalMode && (
          <div
            className={`absolute top-3 left-3 border-2 border-[#3B2F4A] rounded-xl px-2.5 py-1.5 flex items-center gap-2 pointer-events-none shadow-sm ${
              missionDone || !hasMissionProp ? 'bg-[#DCFCE7]/95' : 'bg-[#FFFDF9]/95'
            }`}
            title={
              missionDone || !hasMissionProp
                ? `Menuju Bendera Finish`
                : `${mainQuest.targetName}`
            }
          >
            <span className="w-5 h-5 rounded-md bg-[#3B2F4A] text-white font-pixel text-[10px] flex items-center justify-center">
              {level.customWorldId ? '★' : level.stageNumber}
            </span>
            {missionDone || !hasMissionProp ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                <ArrowRight className="w-3.5 h-3.5 text-[#3B2F4A]" />
                <Flag className="w-4 h-4 text-[#16A34A]" />
              </>
            ) : (
              <>
                <Layers className="w-4 h-4 text-[#FF6B8B]" />
                <ArrowRight className="w-3.5 h-3.5 text-[#3B2F4A]" />
                {SPRITE_MAP[missionTargetSpriteId] ? (
                  <div className="w-6 h-6 flex items-center justify-center overflow-hidden">
                    <PixelSpritePreview
                      sprite={SPRITE_MAP[missionTargetSpriteId]}
                      scale={1}
                      animate={false}
                      className="max-h-6 w-auto"
                    />
                  </div>
                ) : (
                  <Star className="w-4 h-4 fill-[#FDE047] text-[#3B2F4A]" />
                )}
              </>
            )}
          </div>
        )}

        {/* Non-Hue-Only Boss HP Bar HUD */}
        {activeBossHud && !stageCleared && !survivalOver && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#FFFDF9]/95 border-3 border-[#3B2F4A] rounded-2xl px-3.5 py-2 flex items-center gap-3 shadow-md pointer-events-none min-w-[230px]">
            <ShieldAlert className="w-5 h-5 text-[#E11D48] shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-pixel text-[10px] text-[#3B2F4A] truncate">
                  {activeBossHud.name.toUpperCase()}
                </span>
                <span className="font-pixel text-[10px] text-[#E11D48] tabular-nums shrink-0">
                  HP {activeBossHud.hp}/{activeBossHud.maxHp}
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#FEE2E2] border border-[#3B2F4A] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FF6B8B] transition-all"
                  style={{ width: `${Math.round((activeBossHud.hp / activeBossHud.maxHp) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Floating Dance Combo or Meditation Feedback */}
        {(comboLabel || meditatingUi) && (
          <div className="absolute top-13 left-3 bg-[#3B2F4A]/90 text-[#FDE047] border-2 border-[#FDE047] rounded-xl px-3 py-1 font-pixel text-[10px] pointer-events-none">
            {meditatingUi ? 'MEDITASI AKTIF · MENYERAP EXP...' : comboLabel}
          </div>
        )}

        {/* Classic RPG/Mario Pop-up Speech Box Inside Bottom of Canvas */}
        {dialogueBanner && !stageCleared && !survivalOver && (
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
              <p className="font-pixel text-sm text-[#16A34A]">
                {level.customWorldId ? 'DUNIA KREASIKU SELESAI!' : `STAGE ${level.stageNumber} SELESAI!`}
              </p>
              <h3 className="font-display text-2xl font-bold">{kiraName} & {mochiName} Hebat!</h3>
            </div>
          </div>
        )}

        {/* Survival Mode Summary Overlay */}
        {survivalOver && (
          <div className="absolute inset-0 bg-[#3B2F4A]/60 flex items-center justify-center p-4">
            <div className="pixel-panel rounded-2xl px-6 py-5 text-center bg-[#FFFDF9] space-y-3 max-w-md w-full">
              <div className="flex justify-center">
                <Trophy className="w-10 h-10 text-[#F59E0B]" />
              </div>
              <p className="font-pixel text-xs text-[#E11D48]">SURVIVAL BERAKHIR</p>
              <h3 className="font-display text-2xl font-bold text-[#3B2F4A]">
                Hebat {kiraName}!
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center bg-[#F3EDF7] rounded-xl p-2.5 border-2 border-[#3B2F4A]">
                <div>
                  <p className="font-pixel text-[8px] text-[#64748B]">WAKTU</p>
                  <p className="font-pixel text-xs text-[#3B2F4A] tabular-nums">{formatTimeMmSs(survivalSecUi)}</p>
                </div>
                <div>
                  <p className="font-pixel text-[8px] text-[#64748B]">GELOMBANG</p>
                  <p className="font-pixel text-xs text-[#16A34A] tabular-nums">W{survivalWaveUi}</p>
                </div>
                <div>
                  <p className="font-pixel text-[8px] text-[#64748B]">MUSUH</p>
                  <p className="font-pixel text-xs text-[#D97706] tabular-nums">{enemiesDefeatedUi}</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  onClick={() => setRestartNonce((n) => n + 1)}
                  className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-4 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  MAIN LAGI
                </button>
                <button
                  onClick={onBackToMap}
                  className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] px-4 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  KE PETA
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Inline Non-Popup NPC Conversation Box with Selectable Player Responses */}
      {activeNpcId && !stageCleared && !survivalOver && (
        <InlineNpcChat
          npcId={activeNpcId}
          rpgState={rpgState}
          onAcceptSideQuest={onAcceptSideQuest}
          onClaimSideQuest={onClaimSideQuest}
          onSaveNpcOverride={onSaveNpcOverride}
          onClose={() => setActiveNpcId(null)}
        />
      )}

      {/* Tamed Companion Care Dock (Elus & Beri Makan!) */}
      {tamedPetsUi.length > 0 && !stageCleared && !survivalOver && (
        <div className="pixel-panel rounded-2xl px-3 py-2 bg-[#FFFDF9] flex items-center gap-2 overflow-x-auto">
          <span className="font-pixel text-[10px] text-[#DB2777] shrink-0 flex items-center gap-1 whitespace-nowrap">
            <Heart className="w-3.5 h-3.5 fill-[#FF6B8B] text-[#3B2F4A]" /> PENDAMPING
          </span>
          {tamedPetsUi.map((pet) => {
            const onCd = pet.careCooldown > 0;
            const buffLabel =
              pet.buffType === 'speed'
                ? '+Lari'
                : pet.buffType === 'regen'
                  ? '+Hati'
                  : pet.buffType === 'magnet'
                    ? '+Magnet'
                    : '+Tari';
            return (
              <div
                key={pet.id}
                className="flex items-center gap-2 bg-[#FFF0F5] border-2 border-[#3B2F4A] rounded-xl px-2.5 py-1 shrink-0"
              >
                {SPRITE_MAP[pet.spriteId] && (
                  <PixelSpritePreview sprite={SPRITE_MAP[pet.spriteId]} scale={1.5} animate={false} />
                )}
                <div className="leading-tight">
                  <p className="font-pixel text-[9px] text-[#3B2F4A] whitespace-nowrap">{pet.name}</p>
                  <p className="text-[10px] font-bold text-[#16A34A] whitespace-nowrap">{buffLabel}</p>
                </div>
                <button
                  disabled={onCd}
                  onClick={() => careForPet(pet.id, 'pet')}
                  className="pixel-btn bg-[#FBCFE8] hover:bg-[#F9A8D4] disabled:opacity-45 px-2 py-1 rounded-lg font-pixel text-[8px] whitespace-nowrap shrink-0"
                >
                  {onCd ? `${pet.careCooldown}s` : 'ELUS'}
                </button>
                <button
                  disabled={onCd}
                  onClick={() => careForPet(pet.id, 'feed')}
                  className="pixel-btn bg-[#DCFCE7] hover:bg-[#86EFAC] disabled:opacity-45 px-2 py-1 rounded-lg font-pixel text-[8px] whitespace-nowrap shrink-0"
                >
                  {onCd ? `${pet.careCooldown}s` : 'BERI MAKAN'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Active Skill Cooldown Bar (All unlocked skills have cooldowns!) */}
      {rpgState.unlockedSkills.length > 0 && (
        <div className="pixel-panel rounded-2xl px-3 py-2 bg-[#FFFDF9] flex items-center gap-2 overflow-x-auto">
          <span className="font-pixel text-[10px] text-[#49639E] shrink-0 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-[#F59E0B]" /> SKILL
          </span>
          {rpgState.unlockedSkills.map((sid) => {
            const def = SKILL_NODES.find((s) => s.id === sid);
            if (!def) return null;
            const rem = skillCooldowns[sid] ?? 0;
            const onCd = rem > 0.05;
            const pct = Math.min(100, Math.round((rem / def.cooldownSec) * 100));
            return (
              <button
                key={sid}
                onClick={() => activateSkill(sid)}
                disabled={onCd}
                title={`${def.name} (CD ${def.cooldownSec}d): ${def.shortDesc}`}
                className={`relative overflow-hidden shrink-0 px-2.5 py-1.5 rounded-xl border-2 border-[#3B2F4A] font-pixel text-[9px] flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  onCd ? 'bg-[#E5E7EB] text-[#64748B] cursor-not-allowed' : `${def.color} hover:brightness-95 text-[#3B2F4A]`
                }`}
              >
                {onCd && (
                  <span
                    className="absolute inset-y-0 left-0 bg-[#3B2F4A]/20 pointer-events-none"
                    style={{ width: `${pct}%` }}
                  />
                )}
                <span className="relative z-10">{def.name.split(' ').slice(0, 2).join(' ').toUpperCase()}</span>
                <span className="relative z-10 px-1 rounded bg-white/85 border border-[#3B2F4A]/30 tabular-nums">
                  {onCd ? `${rem.toFixed(1)}s` : `${def.cooldownSec}s`}
                </span>
              </button>
            );
          })}
        </div>
      )}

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
            className={`pixel-btn h-12 px-3 rounded-xl font-pixel text-[11px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              meditatingUi ? 'bg-[#FBCFE8] ring-2 ring-[#DB2777]' : 'bg-[#F3E8FF]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#DB2777]" />
            <span className="hidden sm:inline">MEDITASI</span>
          </button>
          <button
            onClick={triggerDanceCombo}
            title="Kombo Tari Nusantara (Tombol F)"
            className="pixel-btn h-12 px-3 rounded-xl bg-[#FED7AA] hover:bg-[#FDBA74] font-pixel text-[11px] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Flame className="w-4 h-4 text-[#C2410C]" />
            TARI
          </button>
          <button
            onClick={triggerInteract}
            disabled={!nearbyProp && !nearbyPuzzle && !nearbyAnimal}
            className={`pixel-btn h-12 px-3 rounded-xl font-pixel text-[11px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              nearbyProp || nearbyPuzzle || nearbyAnimal
                ? 'bg-[#7DD3FC] ring-2 ring-[#FDE047]'
                : 'bg-[#E5E7EB] opacity-45'
            }`}
          >
            <Hand className="w-4 h-4" />
            {nearbyAnimal
              ? nearbyAnimal.tamed
                ? 'ELUS'
                : 'JINAKKAN'
              : nearbyPuzzle
                ? 'TEKA-TEKI'
                : nearbyProp?.npcId
                  ? 'NGOBROL'
                  : nearbyProp?.isReliefTrigger
                    ? 'RELIEF'
                    : 'PERIKSA'}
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
            className="pixel-btn h-12 px-4 rounded-xl bg-[#FDE047] active:bg-[#FACC15] font-pixel text-[11px] flex items-center gap-1 whitespace-nowrap shrink-0"
            aria-label="Lompat"
          >
            <ArrowUp className="w-4 h-4" />
            LOMPAT
          </button>
        </div>
      </div>

      {/* Cyber-Safety Draw Card Mini-Challenge Modal */}
      {showMissionModal && (
        <MiniChallengeModal
          stageId={stageId}
          cards={getResolvedStageCards(stageId, rpgState)}
          onClose={() => setShowMissionModal(false)}
          onSuccess={(bonus) => {
            setMissionDone(true);
            missionDoneRef.current = true;
            setShowMissionModal(false);
            addScoreAndExp(bonus, mainQuest?.rewardExp || 90);
            soundFX.stageClear();
            setDialogueBanner({
              title: 'Misi Kartu Berhasil!',
              text: `Keren ${kiraName}! Kamu mendapat +${bonus} Bintang & EXP. Sekarang lari ke Bendera Finish di ujung kanan!`,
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

      {/* Gate Puzzle Modal (Tugu Teka-Teki) */}
      {activePuzzleModal && (
        <PuzzleModal
          puzzle={activePuzzleModal}
          alreadySolved={Boolean(
            simRef.current?.puzzles.find((p) => p.id === activePuzzleModal.id)?.solved
          )}
          onSolve={(pz) => {
            const sim = simRef.current;
            if (sim) {
              const targetPz = sim.puzzles.find((item) => item.id === pz.id);
              if (targetPz && !targetPz.solved) {
                targetPz.solved = true;
                if (pz.unlocksGateId) {
                  const targetGate = sim.gates.find((g) => g.id === pz.unlocksGateId);
                  if (targetGate) targetGate.open = true;
                }
                if (pz.disablesHazards) {
                  for (const hz of sim.hazards) hz.disabled = true;
                }
                addScoreAndExp(pz.rewardStars ?? 50, 35);
                spawnBurst(pz.x + 25, pz.y, ['#FDE047', '#86EFAC', '#FFFFFF'], 18);
                setDialogueBanner({
                  title: 'Teka-Teki Terpecahkan!',
                  text: `Gerbang terbuka! +${pz.rewardStars ?? 50} Bintang!`,
                });
              }
            }
          }}
          onClose={() => setActivePuzzleModal(null)}
        />
      )}
    </div>
  );
}
