import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  BookMarked,
  Bug,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Copy,
  Eraser,
  Flag,
  FlaskConical,
  Gamepad2,
  Grid,
  Grid3X3,
  Infinity as InfinityIcon,
  KeyRound,
  LassoSelect,
  Layers,
  LogOut,
  Map as MapIcon,
  Maximize2,
  MessageSquare,
  MonitorSmartphone,
  MousePointer,
  Music,
  PackageCheck,
  Paintbrush,
  PaintBucket,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  Undo2,
  UserCheck,
  Users,
  Video,
  Wand2,
  Waves,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  DisplayOrientationMode,
  getOrientationShortLabel,
  loadDeveloperPin,
  saveDeveloperPin,
} from '../utils/studioNavigation';
import {
  AnimalPlacement,
  BiomeTileType,
  BossSpriteId,
  CheckpointPlacement,
  CustomObjectPlacement,
  DEFAULT_BOSS_DROPS,
  DoorPlacement,
  EnemySpriteId,
  GROUND_GRID_ROW,
  GROUND_Y,
  HazardMotionPattern,
  HazardSpriteId,
  LEVELS,
  LevelConfig,
  LevelRulesConfig,
  LogicChannelId,
  MovingPlatformSpriteId,
  ObjectLayer,
  PIXEL_SCALE,
  PlatformBlockSpriteId,
  STAGE_ORDER,
  SeasonMode,
  StageId,
  SwitchPlacement,
  TILE_GRID_SIZE,
  TerrainTile,
  TriggerZonePlacement,
  VIEWPORT_H,
  VIEWPORT_W,
  WarpPlacement,
  WarpSpriteId,
  WinConditionType,
  getEffectiveScale,
} from '../game/levels';
import {
  CanvasHandleDef,
  DragOrigin,
  ObjectClipboardData,
  OrderedEntityInfo,
  SelectionRef,
  applyHandleDrag,
  buildDragOrigins,
  copyEntitiesToClipboard,
  countClipboardItems,
  deleteEntitiesFromLevel,
  ensureUnlimitedWidth,
  expandSelectionWithGroups,
  getEntityControlHandles,
  getGroupMembers,
  getItemDims,
  getOrderedEntities,
  getSelectionBounds,
  getSelectionRect,
  indexById,
  isSelectableEntity,
  moveSelectionFromOrigins,
  pasteClipboardEntities,
  reorderEntitiesZ,
  selectionKey,
  setEntitiesGroup,
  setEntitiesLayer,
} from '../utils/editorEntities';
import {
  BIOME_BRUSH_OPTIONS,
  CustomWorldEntry,
  EDITOR_PALETTE,
  EditorPaletteCategory,
  EditorPaletteItem,
  GROUND_TILE_OPTIONS,
  SKY_THEME_PRESETS,
  WORLD_TEMPLATES,
  WorldTemplateDef,
  buildDefaultTerrainTiles,
  cloneLevelConfig,
  createWorldFromTemplate,
} from '../game/customLevels';
import {
  COVER_THEMES,
  CoverThemeId,
  GameProjectEntry,
  HERO_OUTFIT_TINTS,
  ProjectHudMode,
  createDefaultGameProject,
} from '../game/gameProjects';
import {
  CustomSpriteDef,
  CUSTOM_SPRITE_ROLE_LABELS,
  renderCustomSpriteToCanvas,
} from '../game/customSprites';
import { ValidationIssue, validateLevelConfig } from '../game/levelValidator';
import {
  ADAT_OUTFITS,
  BOSS_TROPHIES,
  CustomNpcOverride,
  CustomStageMissionData,
  DEFAULT_STAGE_CARDS,
  HEAD_ACCESSORIES,
  MissionCardItem,
  NPC_PROFILES,
  PlayerRpgState,
  SIDE_QUESTS,
  SideQuestDef,
  getResolvedKiraName,
  getResolvedMainQuest,
  getResolvedMochiName,
  getResolvedNpcProfile,
  getResolvedSideQuest,
  getResolvedStageCards,
} from '../game/rpgTypes';
import { renderSpriteToCanvas } from '../assets/pixelPalette';
import { SPRITE_MAP } from '../assets/schoolSprites';
import { PixelSpritePreview } from './PixelSpritePreview';
import { PixelArtEditorModal } from './PixelArtEditorModal';
import { PlatformerCanvas } from './PlatformerCanvas';
import { drawDetailedBackdrop } from '../utils/backdropRenderer';
import {
  drawLivingSprite,
  drawTerrainGrid,
  findSafeSurfaceY,
  resolveSeasonForLevel,
} from '../utils/seasonMotion';
import { BGM_PRESETS, BgmPresetId, soundFX } from '../audio/chiptune';

interface EnvironmentEditorProps {
  initialStage: StageId;
  customLevels: Partial<Record<StageId, LevelConfig>>;
  customWorlds?: CustomWorldEntry[];
  initialCustomWorldId?: string | null;
  gameProjects?: GameProjectEntry[];
  customSprites?: CustomSpriteDef[];
  rpgState: PlayerRpgState;
  onSaveStageLevel: (stageId: StageId, level: LevelConfig) => void;
  onResetStageLevel: (stageId: StageId) => void;
  onSaveAndPlay: (stageId: StageId, level: LevelConfig) => void;
  onSaveCustomWorld?: (entry: CustomWorldEntry) => void;
  onDeleteCustomWorld?: (worldId: string) => void;
  onPlayCustomWorld?: (entry: CustomWorldEntry) => void;
  onSaveGameProject?: (proj: GameProjectEntry) => void;
  onDeleteGameProject?: (projectId: string) => void;
  onOpenGameProjectCover?: (proj: GameProjectEntry) => void;
  onSaveCustomSprite?: (sprite: CustomSpriteDef) => void;
  onDeleteCustomSprite?: (spriteId: string) => void;
  onExportProjectCartridge?: (proj: GameProjectEntry) => void;
  onUpdateHeroNames: (kiraName: string, mochiName: string) => void;
  onSaveNpcOverride: (npcId: string, override: CustomNpcOverride | null) => void;
  onSaveMainQuest: (stageId: StageId, data: CustomStageMissionData | null) => void;
  onSaveSideQuest: (questId: string, data: Partial<SideQuestDef> | null) => void;
  onBack: () => void;
  onSwitchToGamer?: () => void;
  isPortrait?: boolean;
  orientationMode?: DisplayOrientationMode;
  onCycleOrientation?: () => void;
  initialTab?: StudioTab;
  initialOpenTemplateModal?: boolean;
  deepLinkNonce?: number;
}

type EditorMode =
  | 'select'
  | 'place'
  | 'biome_segment'
  | 'tile_grid'
  | 'area_copy'
  | 'erase';

export type StudioTab = 'palette' | 'layers' | 'rules' | 'theme' | 'characters' | 'missions' | 'projects';

interface AreaBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface AreaClipboardData {
  widthPx: number;
  heightPx: number;
  cols: number;
  rows: number;
  terrainTiles: TerrainTile[];
  props: LevelConfig['props'];
  blocks: LevelConfig['blocks'];
  collectibles: LevelConfig['collectibles'];
  enemies: LevelConfig['enemies'];
  hazards: NonNullable<LevelConfig['hazards']>;
  movingPlatforms: NonNullable<LevelConfig['movingPlatforms']>;
  puzzles: NonNullable<LevelConfig['puzzles']>;
  gates: NonNullable<LevelConfig['gates']>;
  portals: NonNullable<LevelConfig['portals']>;
  animals: NonNullable<LevelConfig['animals']>;
  bosses: NonNullable<LevelConfig['bosses']>;
  checkpoints: NonNullable<LevelConfig['checkpoints']>;
  warps: NonNullable<LevelConfig['warps']>;
  switches: NonNullable<LevelConfig['switches']>;
  doors: NonNullable<LevelConfig['doors']>;
  triggerZones: NonNullable<LevelConfig['triggerZones']>;
  customObjects: NonNullable<LevelConfig['customObjects']>;
}

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25] as const;
const SNAP_STEPS = [0, 12, 24, 48] as const;

const PALETTE_CATEGORIES: EditorPaletteCategory[] = [
  'Candi & Alam',
  'Pohon & Tanaman',
  'Platform & Blok',
  'Mekanik Platformer',
  'Logika & Pemicu',
  'Rintangan & Ranjau',
  'Teka-Teki & Gerbang',
  'Item & Koleksi',
  'Kelas',
  'Lapangan',
  'Kantin & Lab',
  'Karakter & NPC',
  'Gangguan Siber',
  'Portal & Boss',
  'Hewan & Pendamping',
];

const ALL_ENEMY_POOL_OPTIONS: Array<{ id: EnemySpriteId; label: string }> = [
  { id: 'enemy_goblin_siber', label: 'Goblin Rimba' },
  { id: 'enemy_slime_api', label: 'Slime Api' },
  { id: 'enemy_kelelawar_kabut', label: 'Kelelawar Kabut' },
  { id: 'enemy_glitch_slime', label: 'Glitch Slime' },
  { id: 'enemy_phish_drone', label: 'Drone Phishing' },
  { id: 'enemy_trollum', label: 'Awan Trollum' },
  { id: 'enemy_spam_bot', label: 'Bot Spam Mini' },
];

const NPC_IDS = Object.keys(NPC_PROFILES);

function CustomSpriteThumb({
  sprite,
  scale = 2,
}: {
  sprite: CustomSpriteDef;
  scale?: number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    const rendered = renderCustomSpriteToCanvas(sprite, 0, scale);
    ctx.drawImage(rendered, 0, 0);
  }, [sprite, scale]);
  return (
    <canvas
      ref={ref}
      width={16 * scale}
      height={16 * scale}
      className="pixelated block"
    />
  );
}

export function EnvironmentEditor({
  initialStage,
  customLevels,
  customWorlds = [],
  initialCustomWorldId = null,
  gameProjects = [],
  customSprites = [],
  rpgState,
  onSaveStageLevel,
  onResetStageLevel,
  onSaveAndPlay,
  onSaveCustomWorld,
  onDeleteCustomWorld,
  onPlayCustomWorld,
  onSaveGameProject,
  onDeleteGameProject,
  onOpenGameProjectCover,
  onSaveCustomSprite,
  onDeleteCustomSprite,
  onExportProjectCartridge,
  onUpdateHeroNames,
  onSaveNpcOverride,
  onSaveMainQuest,
  onSaveSideQuest,
  onBack,
  onSwitchToGamer,
  isPortrait = false,
  orientationMode = 'auto',
  onCycleOrientation,
  initialTab = 'palette',
  initialOpenTemplateModal = false,
  deepLinkNonce = 0,
}: EnvironmentEditorProps) {
  const initialWorldEntry = initialCustomWorldId
    ? customWorlds.find((w) => w.id === initialCustomWorldId) || null
    : null;

  const [activeWorldId, setActiveWorldId] = useState<string | null>(
    initialWorldEntry ? initialWorldEntry.id : null
  );
  const [activeTemplateId, setActiveTemplateId] = useState<string>(
    initialWorldEntry ? initialWorldEntry.templateId : 'kosong'
  );
  const [customWorldName, setCustomWorldName] = useState<string>(
    initialWorldEntry ? initialWorldEntry.name : ''
  );
  const [showCreateWorldModal, setShowCreateWorldModal] = useState(initialOpenTemplateModal);
  const [newWorldNameInput, setNewWorldNameInput] = useState('');
  const [newWorldTemplate, setNewWorldTemplate] = useState<WorldTemplateDef['id']>('kosong');
  const [newWorldEmptyFloor, setNewWorldEmptyFloor] = useState(false);

  const [stageId, setStageId] = useState<StageId>(initialStage);
  const [draft, setDraft] = useState<LevelConfig>(() =>
    cloneLevelConfig(
      initialWorldEntry ? initialWorldEntry.level : (customLevels[initialStage] ?? LEVELS[initialStage])
    )
  );
  const [mode, setMode] = useState<EditorMode>('select');
  const [studioTab, setStudioTab] = useState<StudioTab>(initialTab);
  const [paletteCat, setPaletteCat] = useState<EditorPaletteCategory>('Candi & Alam');
  const [activeBrush, setActiveBrush] = useState<EditorPaletteItem>(EDITOR_PALETTE[0]);
  const [placingCustomSpriteId, setPlacingCustomSpriteId] = useState<string | null>(null);
  const [brushScale, setBrushScale] = useState<number>(PIXEL_SCALE);
  const [activeBiomeBrush, setActiveBiomeBrush] = useState<BiomeTileType | 'pit'>('grass');
  const [tileEraseSubmode, setTileEraseSubmode] = useState(false);

  // Area Copy-Paste state
  const [areaBox, setAreaBox] = useState<AreaBox | null>(null);
  const [areaClipboard, setAreaClipboard] = useState<AreaClipboardData | null>(null);
  const [pasteMode, setPasteMode] = useState(false);

  const [selectedItems, setSelectedItems] = useState<SelectionRef[]>([]);
  const [objectClipboard, setObjectClipboard] = useState<ObjectClipboardData | null>(null);
  const [layerFilter, setLayerFilter] = useState<'all' | ObjectLayer | 'grouped'>('all');
  const [selectMarqueeBox, setSelectMarqueeBox] = useState<AreaBox | null>(null);
  const selection: SelectionRef | null = selectedItems.length === 1 ? selectedItems[0] : null;
  const setSelection = (sel: SelectionRef | null) => {
    setSelectedItems(sel ? [sel] : []);
  };
  const [snapStep, setSnapStep] = useState<(typeof SNAP_STEPS)[number]>(12);
  const snapGrid = snapStep > 0;
  const [zoom, setZoom] = useState<number>(1);
  const [cameraX, setCameraX] = useState(0);
  const [cameraY, setCameraY] = useState(0);
  const [cameraFollowChar, setCameraFollowChar] = useState<boolean>(() => {
    const initLvl = initialWorldEntry
      ? initialWorldEntry.level
      : (customLevels[initialStage] ?? LEVELS[initialStage]);
    return initLvl.cameraFollow ?? true;
  });
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [quickPlayMode, setQuickPlayMode] = useState<'none' | 'spawn' | 'camera'>('none');
  const [quickPlayDebug, setQuickPlayDebug] = useState(false);
  const [playtestNonce, setPlaytestNonce] = useState(1);
  const [showPixelArtModal, setShowPixelArtModal] = useState(false);
  const [showValidatorDrawer, setShowValidatorDrawer] = useState(false);
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [bgmPreviewing, setBgmPreviewing] = useState(false);
  const [devPinInput, setDevPinInput] = useState(() => loadDeveloperPin());
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapDraggingRef = useRef(false);

  useEffect(() => {
    return () => {
      soundFX.stopBgm();
    };
  }, []);

  useEffect(() => {
    if (deepLinkNonce > 0) {
      setStudioTab(initialTab);
      if (initialOpenTemplateModal) {
        setShowCreateWorldModal(true);
      }
    }
  }, [deepLinkNonce, initialOpenTemplateModal, initialTab]);

  // Game Project Builder State
  const [activeProjectId, setActiveProjectId] = useState<string | null>(
    () => gameProjects[0]?.id ?? null
  );
  const [projectForm, setProjectForm] = useState<GameProjectEntry>(() => {
    if (gameProjects[0]) {
      return {
        ...gameProjects[0],
        hero: { ...gameProjects[0].hero },
        stages: gameProjects[0].stages.map((s) => ({ ...s })),
      };
    }
    return createDefaultGameProject(
      'Petualangan Baruku',
      getResolvedKiraName(rpgState),
      customWorlds[0] ? [customWorlds[0].id] : []
    );
  });

  // Undo / Redo History Stacks (capped at 40 snapshots)
  const historyPastRef = useRef<LevelConfig[]>([]);
  const historyFutureRef = useRef<LevelConfig[]>([]);
  const [historyCounts, setHistoryCounts] = useState({ past: 0, future: 0 });
  const draftRef = useRef<LevelConfig>(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  const syncHistoryCounts = () => {
    setHistoryCounts({
      past: historyPastRef.current.length,
      future: historyFutureRef.current.length,
    });
  };

  const resetHistory = () => {
    historyPastRef.current = [];
    historyFutureRef.current = [];
    syncHistoryCounts();
  };

  const pushUndoSnapshot = (snapshot?: LevelConfig) => {
    const snap = cloneLevelConfig(snapshot ?? draftRef.current);
    historyPastRef.current = [...historyPastRef.current.slice(-39), snap];
    historyFutureRef.current = [];
    syncHistoryCounts();
  };

  const handleUndo = () => {
    if (historyPastRef.current.length === 0) return;
    soundFX.interact();
    const prevSnap = historyPastRef.current[historyPastRef.current.length - 1];
    historyPastRef.current = historyPastRef.current.slice(0, -1);
    historyFutureRef.current = [cloneLevelConfig(draftRef.current), ...historyFutureRef.current].slice(
      0,
      40
    );
    draftRef.current = prevSnap;
    setDraft(prevSnap);
    setSelectedItems([]);
    syncHistoryCounts();
    setStatusToast('Undo diterapkan!');
  };

  const handleRedo = () => {
    if (historyFutureRef.current.length === 0) return;
    soundFX.interact();
    const nextSnap = historyFutureRef.current[0];
    historyFutureRef.current = historyFutureRef.current.slice(1);
    historyPastRef.current = [...historyPastRef.current.slice(-39), cloneLevelConfig(draftRef.current)];
    draftRef.current = nextSnap;
    setDraft(nextSnap);
    setSelectedItems([]);
    syncHistoryCounts();
    setStatusToast('Redo diterapkan!');
  };

  // Character & Dialog Editor State
  const [kiraNameInput, setKiraNameInput] = useState(() => getResolvedKiraName(rpgState));
  const [mochiNameInput, setMochiNameInput] = useState(() => getResolvedMochiName(rpgState));
  const [selectedNpcKey, setSelectedNpcKey] = useState<string>(NPC_IDS[0]);
  const resolvedNpc = getResolvedNpcProfile(selectedNpcKey, rpgState) || NPC_PROFILES[NPC_IDS[0]];
  const [npcNameInput, setNpcNameInput] = useState(resolvedNpc.name);
  const [npcRoleInput, setNpcRoleInput] = useState(resolvedNpc.role);
  const [npcGreetingInput, setNpcGreetingInput] = useState(resolvedNpc.greetings[0] || '');
  const [npcTopicsInput, setNpcTopicsInput] = useState<Array<{ label: string; reply: string }>>(
    resolvedNpc.chatTopics.map((t) => ({ ...t }))
  );

  // Mission & Draw Card Editor State
  const resolvedMain = getResolvedMainQuest(stageId, rpgState);
  const [mqTitle, setMqTitle] = useState(resolvedMain.title);
  const [mqObjective, setMqObjective] = useState(resolvedMain.objective);
  const [mqTarget, setMqTarget] = useState(resolvedMain.targetName);
  const [mqExp, setMqExp] = useState(resolvedMain.rewardExp);
  const [mqStars, setMqStars] = useState(resolvedMain.rewardStars);
  const [stageCards, setStageCards] = useState<MissionCardItem[]>(() =>
    getResolvedStageCards(stageId, rpgState).map((c) => ({ ...c }))
  );
  const [selectedSideId, setSelectedSideId] = useState(SIDE_QUESTS[0].id);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverWorldRef = useRef<{ x: number; y: number } | null>(null);
  const terrainPaintingRef = useRef<boolean>(false);
  const lastPaintedCellRef = useRef<string | null>(null);
  const marqueeStartRef = useRef<{ x: number; y: number } | null>(null);
  const selectMarqueeStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragStartSnapshotRef = useRef<LevelConfig | null>(null);
  const dragDidMutateRef = useRef<boolean>(false);
  const activeHandleRef = useRef<CanvasHandleDef | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startWx: number;
    startWy: number;
    origins: DragOrigin[];
  } | null>(null);

  const loadNpcIntoForm = (nid: string) => {
    setSelectedNpcKey(nid);
    const prof = getResolvedNpcProfile(nid, rpgState) || NPC_PROFILES[nid];
    if (prof) {
      setNpcNameInput(prof.name);
      setNpcRoleInput(prof.role);
      setNpcGreetingInput(prof.greetings[0] || '');
      setNpcTopicsInput(prof.chatTopics.map((t) => ({ ...t })));
    }
  };

  const loadMissionIntoForm = (sid: StageId) => {
    const mq = getResolvedMainQuest(sid, rpgState);
    setMqTitle(mq.title);
    setMqObjective(mq.objective);
    setMqTarget(mq.targetName);
    setMqExp(mq.rewardExp);
    setMqStars(mq.rewardStars);
    setStageCards(getResolvedStageCards(sid, rpgState).map((c) => ({ ...c })));
  };

  const switchStage = (nextStage: StageId) => {
    soundFX.interact();
    const nextLvl = cloneLevelConfig(customLevels[nextStage] ?? LEVELS[nextStage]);
    setActiveWorldId(null);
    setStageId(nextStage);
    draftRef.current = nextLvl;
    setDraft(nextLvl);
    resetHistory();
    setSelection(null);
    setAreaBox(null);
    setPasteMode(false);
    setCameraX(0);
    setCameraY(0);
    setCameraFollowChar(nextLvl.cameraFollow ?? true);
    loadMissionIntoForm(nextStage);
  };

  const switchToCustomWorld = (entry: CustomWorldEntry) => {
    soundFX.interact();
    const nextLvl = cloneLevelConfig(entry.level);
    setActiveWorldId(entry.id);
    setActiveTemplateId(entry.templateId);
    setCustomWorldName(entry.name);
    draftRef.current = nextLvl;
    setDraft(nextLvl);
    resetHistory();
    setSelection(null);
    setAreaBox(null);
    setPasteMode(false);
    setCameraX(0);
    setCameraY(0);
    setCameraFollowChar(nextLvl.cameraFollow ?? true);
  };

  const buildCurrentWorldEntry = (): CustomWorldEntry => {
    const cleanName = customWorldName.trim() || draft.title || 'Dunia Kreasiku';
    return {
      id: activeWorldId || `world-${Date.now().toString(36)}`,
      name: cleanName,
      templateId: activeTemplateId,
      updatedAt: Date.now(),
      level: {
        ...draft,
        customWorldId: activeWorldId || draft.customWorldId,
        title: cleanName,
      },
    };
  };

  const handleCreateNewWorld = () => {
    soundFX.stageClear();
    const created = createWorldFromTemplate(newWorldTemplate, newWorldNameInput);
    if (newWorldEmptyFloor) {
      created.level = {
        ...created.level,
        customTerrain: true,
        terrainTiles: [],
        waterZones: [],
      };
    }
    onSaveCustomWorld?.(created);
    setActiveWorldId(created.id);
    setActiveTemplateId(created.templateId);
    setCustomWorldName(created.name);
    const clonedCreated = cloneLevelConfig(created.level);
    draftRef.current = clonedCreated;
    setDraft(clonedCreated);
    resetHistory();
    setSelection(null);
    setAreaBox(null);
    setPasteMode(false);
    setCameraX(0);
    setCameraY(0);
    setCameraFollowChar(created.level.cameraFollow ?? true);
    setShowCreateWorldModal(false);
    setNewWorldNameInput('');
    setNewWorldEmptyFloor(false);
    setStatusToast(
      newWorldEmptyFloor
        ? `Dunia full canvas "${created.name}" siap tanpa lantai awal!`
        : `Dunia baru "${created.name}" siap dikreasikan!`
    );
  };

  useEffect(() => {
    if (!statusToast) return;
    const t = setTimeout(() => setStatusToast(null), 2800);
    return () => clearTimeout(t);
  }, [statusToast]);

  const panCameraTo = (rawNextX: number, rawNextY = cameraY) => {
    const nextCamX = draft.unlimitedSpace
      ? Math.round(rawNextX)
      : Math.max(0, Math.round(rawNextX));
    const nextCamY = draft.unlimitedSpace
      ? Math.round(rawNextY)
      : Math.min(0, Math.round(rawNextY));

    if (draft.unlimitedWorld || draft.unlimitedSpace) {
      const minNeededWidth = nextCamX + VIEWPORT_W + 480;
      if (minNeededWidth > draft.worldWidth) {
        setDraft((prev) => ({
          ...prev,
          worldWidth: Math.max(prev.worldWidth, minNeededWidth),
        }));
      }
      setCameraX(nextCamX);
    } else {
      setCameraX(Math.min(Math.max(0, draft.worldWidth - VIEWPORT_W), nextCamX));
    }
    setCameraY(nextCamY);
  };

  const followCharacterCamera = (nextDraft: LevelConfig) => {
    const spawnTop =
      typeof nextDraft.spawnY === 'number'
        ? nextDraft.spawnY
        : findSafeSurfaceY(nextDraft, nextDraft.spawnX, 66);
    const targetX = Math.round(nextDraft.spawnX + 20 - VIEWPORT_W / 2);
    const targetY = Math.round(spawnTop + 33 - VIEWPORT_H / 2);
    panCameraTo(
      nextDraft.unlimitedSpace ? targetX : Math.max(0, targetX),
      nextDraft.unlimitedSpace ? targetY : Math.min(0, targetY)
    );
  };

  const snapVal = (v: number) => (snapStep > 0 ? Math.round(v / snapStep) * snapStep : Math.round(v));

  const ensureCustomTerrainLevel = (lvl: LevelConfig): LevelConfig => {
    if (lvl.customTerrain) {
      return { ...lvl, terrainTiles: lvl.terrainTiles ? [...lvl.terrainTiles] : [] };
    }
    return {
      ...lvl,
      customTerrain: true,
      terrainTiles: buildDefaultTerrainTiles(lvl),
    };
  };

  const paintTerrainAt = (wx: number, wy: number, paintMode: 'biome_segment' | 'tile_grid') => {
    const rawGx = Math.floor(wx / TILE_GRID_SIZE);
    const maxCols = Math.max(1, Math.ceil(draft.worldWidth / TILE_GRID_SIZE));
    const gx = draft.unlimitedSpace
      ? rawGx
      : draft.unlimitedWorld
        ? Math.max(0, rawGx)
        : Math.max(0, Math.min(maxCols - 1, rawGx));
    const rawGy = Math.floor(wy / TILE_GRID_SIZE);
    const gy = draft.unlimitedSpace ? rawGy : Math.min(9, rawGy);
    const cellKey = paintMode === 'biome_segment' ? `seg-${gx}` : `tile-${gx}-${gy}`;
    if (lastPaintedCellRef.current === cellKey) return;
    lastPaintedCellRef.current = cellKey;

    setDraft((prev) => {
      const base0 = ensureCustomTerrainLevel(prev);
      const base = {
        ...base0,
        worldWidth: ensureUnlimitedWidth(base0, (gx + 1) * TILE_GRID_SIZE),
      };
      const currentTiles = base.terrainTiles || [];

      if (paintMode === 'biome_segment') {
        const minClearRow = activeBiomeBrush === 'waterfall' || activeBiomeBrush === 'pit' ? 5 : GROUND_GRID_ROW;
        const filtered = currentTiles.filter(
          (t) => !(t.gx === gx && t.gy >= minClearRow && t.gy <= GROUND_GRID_ROW + 1)
        );
        if (activeBiomeBrush === 'pit') {
          return { ...base, terrainTiles: filtered };
        }
        if (activeBiomeBrush === 'waterfall') {
          const added: TerrainTile[] = [];
          for (let r = 5; r <= GROUND_GRID_ROW + 1; r++) {
            added.push({ gx, gy: r, tileType: 'waterfall' });
          }
          return { ...base, terrainTiles: [...filtered, ...added] };
        }
        const subBiome: BiomeTileType = activeBiomeBrush === 'grass' ? 'dirt' : activeBiomeBrush;
        return {
          ...base,
          terrainTiles: [
            ...filtered,
            { gx, gy: GROUND_GRID_ROW, tileType: activeBiomeBrush },
            { gx, gy: GROUND_GRID_ROW + 1, tileType: subBiome },
          ],
        };
      }

      // Single 48x48 grid block mode
      const filtered = currentTiles.filter((t) => !(t.gx === gx && t.gy === gy));
      if (tileEraseSubmode || activeBiomeBrush === 'pit') {
        return { ...base, terrainTiles: filtered };
      }
      return {
        ...base,
        terrainTiles: [...filtered, { gx, gy, tileType: activeBiomeBrush }],
      };
    });
  };

  const eraseTerrainAt = (wx: number, wy: number, wholeColumn = false) => {
    const rawGx = Math.floor(wx / TILE_GRID_SIZE);
    const maxCols = Math.max(1, Math.ceil(draft.worldWidth / TILE_GRID_SIZE));
    const gx = draft.unlimitedSpace
      ? rawGx
      : draft.unlimitedWorld
        ? Math.max(0, rawGx)
        : Math.max(0, Math.min(maxCols - 1, rawGx));
    const rawGy = Math.floor(wy / TILE_GRID_SIZE);
    const gy = draft.unlimitedSpace ? rawGy : Math.min(9, rawGy);
    const cellKey = wholeColumn ? `erase-col-${gx}` : `erase-${gx}-${gy}`;
    if (lastPaintedCellRef.current === cellKey) return;
    lastPaintedCellRef.current = cellKey;

    soundFX.bump();
    setDraft((prev) => {
      const base = ensureCustomTerrainLevel(prev);
      const currentTiles = base.terrainTiles || [];
      const nextTiles = wholeColumn
        ? currentTiles.filter((t) => t.gx !== gx)
        : currentTiles.filter((t) => !(t.gx === gx && t.gy === gy));
      return {
        ...base,
        terrainTiles: nextTiles,
      };
    });
  };

  // ==================== AREA COPY & PASTE ====================
  const copySelectedArea = () => {
    if (!areaBox) {
      setStatusToast('Seret kotak area pada kanvas terlebih dahulu!');
      return;
    }
    const minX = Math.min(areaBox.x1, areaBox.x2);
    const maxX = Math.max(areaBox.x1, areaBox.x2);
    const minY = Math.min(areaBox.y1, areaBox.y2);
    const maxY = Math.max(areaBox.y1, areaBox.y2);

    const startGx = Math.floor(minX / TILE_GRID_SIZE);
    const endGx = Math.floor(maxX / TILE_GRID_SIZE);
    const startGy = Math.floor(minY / TILE_GRID_SIZE);
    const endGy = draft.unlimitedSpace
      ? Math.floor(maxY / TILE_GRID_SIZE)
      : Math.min(9, Math.floor(maxY / TILE_GRID_SIZE));

    const snapOriginX = startGx * TILE_GRID_SIZE;
    const snapOriginY = startGy * TILE_GRID_SIZE;

    const sourceLevel = ensureCustomTerrainLevel(draft);
    const copiedTiles: TerrainTile[] = (sourceLevel.terrainTiles || [])
      .filter((t) => t.gx >= startGx && t.gx <= endGx && t.gy >= startGy && t.gy <= endGy)
      .map((t) => ({ gx: t.gx - startGx, gy: t.gy - startGy, tileType: t.tileType }));

    const insideBox = (x: number, y: number, spriteId: string, scale?: number) => {
      const dims = getItemDims(spriteId, scale ?? PIXEL_SCALE);
      const cx = x + dims.w / 2;
      const cy = y + dims.h / 2;
      return cx >= minX && cx <= maxX && cy >= minY && cy <= maxY;
    };

    const clip: AreaClipboardData = {
      widthPx: Math.max(TILE_GRID_SIZE, (endGx - startGx + 1) * TILE_GRID_SIZE),
      heightPx: Math.max(TILE_GRID_SIZE, (endGy - startGy + 1) * TILE_GRID_SIZE),
      cols: endGx - startGx + 1,
      rows: endGy - startGy + 1,
      terrainTiles: copiedTiles,
      props: draft.props
        .filter((p) => insideBox(p.x, p.y, p.spriteId, getEffectiveScale(p)))
        .map((p) => ({ ...p, x: p.x - snapOriginX, y: p.y - snapOriginY })),
      blocks: draft.blocks
        .filter((b) => insideBox(b.x, b.y, b.spriteId, getEffectiveScale(b)))
        .map((b) => ({ ...b, x: b.x - snapOriginX, y: b.y - snapOriginY })),
      collectibles: draft.collectibles
        .filter((c) => insideBox(c.x, c.y, c.spriteId, getEffectiveScale(c)))
        .map((c) => ({ ...c, x: c.x - snapOriginX, y: c.y - snapOriginY })),
      enemies: draft.enemies
        .filter((e) => insideBox(e.x, e.y, e.spriteId, getEffectiveScale(e)))
        .map((e) => ({
          ...e,
          x: e.x - snapOriginX,
          y: e.y - snapOriginY,
          minX: e.minX - snapOriginX,
          maxX: e.maxX - snapOriginX,
        })),
      hazards: (draft.hazards || [])
        .filter((h) => insideBox(h.x, h.y, h.spriteId, getEffectiveScale(h)))
        .map((h) => ({ ...h, x: h.x - snapOriginX, y: h.y - snapOriginY })),
      movingPlatforms: (draft.movingPlatforms || [])
        .filter((m) => insideBox(m.x, m.y, m.spriteId, getEffectiveScale(m)))
        .map((m) => ({
          ...m,
          x: m.x - snapOriginX,
          y: m.y - snapOriginY,
          endX: m.endX - snapOriginX,
          endY: m.endY - snapOriginY,
        })),
      puzzles: (draft.puzzles || [])
        .filter((pz) => insideBox(pz.x, pz.y, pz.spriteId, getEffectiveScale(pz)))
        .map((pz) => ({
          ...pz,
          x: pz.x - snapOriginX,
          y: pz.y - snapOriginY,
          choices: pz.choices ? [...pz.choices] : undefined,
        })),
      gates: (draft.gates || [])
        .filter((g) => insideBox(g.x, g.y, g.spriteId, getEffectiveScale(g)))
        .map((g) => ({ ...g, x: g.x - snapOriginX, y: g.y - snapOriginY })),
      portals: (draft.portals || [])
        .filter((pt) => insideBox(pt.x, pt.y, pt.spriteId, getEffectiveScale(pt)))
        .map((pt) => ({ ...pt, x: pt.x - snapOriginX, y: pt.y - snapOriginY, spawnPool: [...pt.spawnPool] })),
      animals: (draft.animals || [])
        .filter((an) => insideBox(an.x, an.y, an.spriteId, getEffectiveScale(an)))
        .map((an) => ({
          ...an,
          x: an.x - snapOriginX,
          y: an.y - snapOriginY,
          minX: an.minX - snapOriginX,
          maxX: an.maxX - snapOriginX,
        })),
      bosses: (draft.bosses || [])
        .filter((bs) => insideBox(bs.x, bs.y, bs.spriteId, getEffectiveScale(bs)))
        .map((bs) => ({
          ...bs,
          x: bs.x - snapOriginX,
          y: bs.y - snapOriginY,
          minX: bs.minX - snapOriginX,
          maxX: bs.maxX - snapOriginX,
          dropCollectible: bs.dropCollectible ? { ...bs.dropCollectible } : undefined,
        })),
      checkpoints: (draft.checkpoints || [])
        .filter((cp) => insideBox(cp.x, cp.y, cp.spriteId, getEffectiveScale(cp)))
        .map((cp) => ({ ...cp, x: cp.x - snapOriginX, y: cp.y - snapOriginY })),
      warps: (draft.warps || [])
        .filter((wp) => insideBox(wp.x, wp.y, wp.spriteId, getEffectiveScale(wp)))
        .map((wp) => ({ ...wp, x: wp.x - snapOriginX, y: wp.y - snapOriginY, targetWarpId: undefined })),
      switches: (draft.switches || [])
        .filter((sw) => insideBox(sw.x, sw.y, sw.spriteId, getEffectiveScale(sw)))
        .map((sw) => ({ ...sw, x: sw.x - snapOriginX, y: sw.y - snapOriginY })),
      doors: (draft.doors || [])
        .filter((dr) => insideBox(dr.x, dr.y, dr.spriteId, getEffectiveScale(dr)))
        .map((dr) => ({ ...dr, x: dr.x - snapOriginX, y: dr.y - snapOriginY })),
      triggerZones: (draft.triggerZones || [])
        .filter((tz) => {
          const cx = tz.x + (tz.width || 96) / 2;
          const cy = tz.y + (tz.height || 96) / 2;
          return cx >= minX && cx <= maxX && cy >= minY && cy <= maxY;
        })
        .map((tz) => ({ ...tz, x: tz.x - snapOriginX, y: tz.y - snapOriginY })),
      customObjects: (draft.customObjects || [])
        .filter((co) => {
          const sz = 16 * getEffectiveScale(co);
          const cx = co.x + sz / 2;
          const cy = co.y + sz / 2;
          return cx >= minX && cx <= maxX && cy >= minY && cy <= maxY;
        })
        .map((co) => ({
          ...co,
          x: co.x - snapOriginX,
          y: co.y - snapOriginY,
          minX: typeof co.minX === 'number' ? co.minX - snapOriginX : undefined,
          maxX: typeof co.maxX === 'number' ? co.maxX - snapOriginX : undefined,
        })),
    };

    const objTotal =
      clip.props.length +
      clip.blocks.length +
      clip.collectibles.length +
      clip.enemies.length +
      clip.hazards.length +
      clip.movingPlatforms.length +
      clip.puzzles.length +
      clip.gates.length +
      clip.portals.length +
      clip.animals.length +
      clip.bosses.length +
      clip.checkpoints.length +
      clip.warps.length +
      clip.switches.length +
      clip.doors.length +
      clip.triggerZones.length +
      clip.customObjects.length;

    setAreaClipboard(clip);
    setPasteMode(true);
    soundFX.coin();
    setStatusToast(
      `Disalin: ${clip.terrainTiles.length} blok lantai & ${objTotal} objek! Klik kanvas untuk Tempel.`
    );
  };

  const pasteAreaAt = (wx: number, wy: number) => {
    if (!areaClipboard) return;
    const targetGx = draft.unlimitedSpace
      ? Math.floor(wx / TILE_GRID_SIZE)
      : Math.max(0, Math.floor(wx / TILE_GRID_SIZE));
    const targetGy = draft.unlimitedSpace
      ? Math.floor(wy / TILE_GRID_SIZE)
      : Math.min(9, Math.floor(wy / TILE_GRID_SIZE));
    const destOriginX = targetGx * TILE_GRID_SIZE;
    const destOriginY = targetGy * TILE_GRID_SIZE;
    const stampUid = `${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;

    soundFX.correct();
    pushUndoSnapshot();
    setDraft((prev) => {
      const base0 = ensureCustomTerrainLevel(prev);
      const neededWidth = destOriginX + areaClipboard.widthPx + 120;
      const base = {
        ...base0,
        worldWidth: ensureUnlimitedWidth(base0, neededWidth),
      };
      const maxCols = Math.ceil(base.worldWidth / TILE_GRID_SIZE);
      const tileMap = new Map<string, TerrainTile>();
      for (const existing of base.terrainTiles || []) {
        tileMap.set(`${existing.gx},${existing.gy}`, existing);
      }
      for (const t of areaClipboard.terrainTiles) {
        const ngx = targetGx + t.gx;
        const ngy = targetGy + t.gy;
        if (base.unlimitedSpace || (ngx >= 0 && (base.unlimitedWorld || ngx < maxCols) && ngy <= 9)) {
          tileMap.set(`${ngx},${ngy}`, { gx: ngx, gy: ngy, tileType: t.tileType });
        }
      }
      const clampDestX = (raw: number, pad: number) =>
        base.unlimitedSpace
          ? raw
          : base.unlimitedWorld
            ? Math.max(0, raw)
            : Math.max(0, Math.min(base.worldWidth - pad, raw));
      const clampDestY = (raw: number, pad: number) =>
        base.unlimitedSpace ? raw : Math.min(VIEWPORT_H - pad, raw);

      return {
        ...base,
        terrainTiles: Array.from(tileMap.values()),
        props: [
          ...base.props,
          ...areaClipboard.props.map((p, i) => ({
            ...p,
            id: `cp-p-${stampUid}-${i}`,
            x: clampDestX(destOriginX + p.x, 32),
            y: clampDestY(destOriginY + p.y, 24),
          })),
        ],
        blocks: [
          ...base.blocks,
          ...areaClipboard.blocks.map((b, i) => ({
            ...b,
            id: `cp-b-${stampUid}-${i}`,
            x: clampDestX(destOriginX + b.x, 32),
            y: clampDestY(destOriginY + b.y, 24),
          })),
        ],
        collectibles: [
          ...base.collectibles,
          ...areaClipboard.collectibles.map((c, i) => ({
            ...c,
            id: `cp-c-${stampUid}-${i}`,
            x: clampDestX(destOriginX + c.x, 24),
            y: clampDestY(destOriginY + c.y, 24),
          })),
        ],
        enemies: [
          ...base.enemies,
          ...areaClipboard.enemies.map((e, i) => ({
            ...e,
            id: `cp-e-${stampUid}-${i}`,
            x: clampDestX(destOriginX + e.x, 32),
            y: clampDestY(destOriginY + e.y, 24),
            minX: base.unlimitedSpace ? destOriginX + e.minX : Math.max(0, destOriginX + e.minX),
            maxX:
              base.unlimitedSpace || base.unlimitedWorld
                ? destOriginX + e.maxX
                : Math.min(base.worldWidth - 20, destOriginX + e.maxX),
          })),
        ],
        hazards: [
          ...(base.hazards || []),
          ...areaClipboard.hazards.map((h, i) => ({
            ...h,
            id: `cp-h-${stampUid}-${i}`,
            x: clampDestX(destOriginX + h.x, 24),
            y: clampDestY(destOriginY + h.y, 20),
          })),
        ],
        movingPlatforms: [
          ...(base.movingPlatforms || []),
          ...areaClipboard.movingPlatforms.map((m, i) => ({
            ...m,
            id: `cp-m-${stampUid}-${i}`,
            x: clampDestX(destOriginX + m.x, 48),
            y: clampDestY(destOriginY + m.y, 24),
            endX: clampDestX(destOriginX + m.endX, 48),
            endY: clampDestY(destOriginY + m.endY, 24),
          })),
        ],
        puzzles: [
          ...(base.puzzles || []),
          ...areaClipboard.puzzles.map((pz, i) => ({
            ...pz,
            id: `cp-pz-${stampUid}-${i}`,
            x: clampDestX(destOriginX + pz.x, 32),
            y: clampDestY(destOriginY + pz.y, 24),
          })),
        ],
        gates: [
          ...(base.gates || []),
          ...areaClipboard.gates.map((g, i) => ({
            ...g,
            id: `cp-g-${stampUid}-${i}`,
            x: clampDestX(destOriginX + g.x, 32),
            y: clampDestY(destOriginY + g.y, 24),
          })),
        ],
        portals: [
          ...(base.portals || []),
          ...areaClipboard.portals.map((pt, i) => ({
            ...pt,
            id: `cp-pt-${stampUid}-${i}`,
            x: clampDestX(destOriginX + pt.x, 48),
            y: clampDestY(destOriginY + pt.y, 24),
          })),
        ],
        animals: [
          ...(base.animals || []),
          ...areaClipboard.animals.map((an, i) => ({
            ...an,
            id: `cp-an-${stampUid}-${i}`,
            x: clampDestX(destOriginX + an.x, 32),
            y: clampDestY(destOriginY + an.y, 24),
            minX: base.unlimitedSpace ? destOriginX + an.minX : Math.max(0, destOriginX + an.minX),
            maxX:
              base.unlimitedSpace || base.unlimitedWorld
                ? destOriginX + an.maxX
                : Math.min(base.worldWidth - 20, destOriginX + an.maxX),
          })),
        ],
        bosses: [
          ...(base.bosses || []),
          ...areaClipboard.bosses.map((bs, i) => ({
            ...bs,
            id: `cp-bs-${stampUid}-${i}`,
            x: clampDestX(destOriginX + bs.x, 48),
            y: clampDestY(destOriginY + bs.y, 24),
            minX: base.unlimitedSpace ? destOriginX + bs.minX : Math.max(0, destOriginX + bs.minX),
            maxX:
              base.unlimitedSpace || base.unlimitedWorld
                ? destOriginX + bs.maxX
                : Math.min(base.worldWidth - 20, destOriginX + bs.maxX),
          })),
        ],
        checkpoints: [
          ...(base.checkpoints || []),
          ...(areaClipboard.checkpoints || []).map((cp, i) => ({
            ...cp,
            id: `cp-cp-${stampUid}-${i}`,
            x: clampDestX(destOriginX + cp.x, 24),
            y: clampDestY(destOriginY + cp.y, 24),
          })),
        ],
        warps: [
          ...(base.warps || []),
          ...(areaClipboard.warps || []).map((wp, i) => ({
            ...wp,
            id: `cp-wp-${stampUid}-${i}`,
            x: clampDestX(destOriginX + wp.x, 36),
            y: clampDestY(destOriginY + wp.y, 36),
          })),
        ],
        switches: [
          ...(base.switches || []),
          ...(areaClipboard.switches || []).map((sw, i) => ({
            ...sw,
            id: `cp-sw-${stampUid}-${i}`,
            x: clampDestX(destOriginX + sw.x, 36),
            y: clampDestY(destOriginY + sw.y, 36),
          })),
        ],
        doors: [
          ...(base.doors || []),
          ...(areaClipboard.doors || []).map((dr, i) => ({
            ...dr,
            id: `cp-dr-${stampUid}-${i}`,
            x: clampDestX(destOriginX + dr.x, 36),
            y: clampDestY(destOriginY + dr.y, 48),
          })),
        ],
        triggerZones: [
          ...(base.triggerZones || []),
          ...(areaClipboard.triggerZones || []).map((tz, i) => ({
            ...tz,
            id: `cp-tz-${stampUid}-${i}`,
            x: clampDestX(destOriginX + tz.x, tz.width || 96),
            y: clampDestY(destOriginY + tz.y, tz.height || 96),
          })),
        ],
        customObjects: [
          ...(base.customObjects || []),
          ...(areaClipboard.customObjects || []).map((co, i) => ({
            ...co,
            id: `cp-co-${stampUid}-${i}`,
            x: clampDestX(destOriginX + co.x, 32),
            y: clampDestY(destOriginY + co.y, 32),
            minX: typeof co.minX === 'number' ? clampDestX(destOriginX + co.minX, 32) : undefined,
            maxX: typeof co.maxX === 'number' ? clampDestX(destOriginX + co.maxX, 32) : undefined,
          })),
        ],
      };
    });
    setStatusToast('Area berhasil ditempel ke lokasi baru!');
  };

  // ==================== LIVE EDITOR CANVAS RENDER LOOP ====================
  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const drawLegacySpr = (
      ctx: CanvasRenderingContext2D,
      spriteId: string,
      frame: number,
      x: number,
      y: number,
      alpha = 1,
      scale = PIXEL_SCALE
    ) => {
      const spr = SPRITE_MAP[spriteId];
      if (!spr) return;
      const c = renderSpriteToCanvas(spr, frame, scale);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(c, Math.round(x), Math.round(y));
      ctx.restore();
    };

    const render = (now: number) => {
      const t = Math.max(0, (now - start) / 1000);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const activeSeason = resolveSeasonForLevel(draft, t);
          const previewWeather =
            draft.weatherMode && draft.weatherMode !== 'auto' ? draft.weatherMode : 'surya';

          // 1. Seasonal Detailed Parallax Backdrop (infinite 2D parallax!)
          drawDetailedBackdrop(ctx, draft, cameraX, t, previewWeather, 'rgba(0,0,0,0)', activeSeason, cameraY);

          const viewWorldW = VIEWPORT_W / zoom;
          const viewWorldH = VIEWPORT_H / zoom;

          ctx.save();
          ctx.scale(zoom, zoom);

          // 2. Terrain Grid (rendered in scaled viewport space)
          if (draft.customTerrain) {
            drawTerrainGrid(ctx, draft, cameraX, t, activeSeason, cameraY, zoom);
          }

          ctx.save();
          ctx.translate(-Math.round(cameraX), -Math.round(cameraY));

          // Legacy flat ground fallback when customTerrain is off
          if (!draft.customTerrain) {
            const tileSize = TILE_GRID_SIZE;
            const startTile = Math.floor(cameraX / tileSize) * tileSize;
            const floorBottom = Math.max(viewWorldH, cameraY + viewWorldH + 40);
            for (let gx = startTile; gx < cameraX + viewWorldW + tileSize; gx += tileSize) {
              if (!draft.unlimitedSpace && (gx < 0 || gx >= draft.worldWidth)) continue;
              drawLivingSprite(ctx, draft.groundTileId, 0, gx, GROUND_Y, {
                scale: PIXEL_SCALE,
                seasonId: activeSeason,
                time: t,
              });
              ctx.fillStyle = draft.floorAccentColor;
              ctx.fillRect(
                gx,
                GROUND_Y + tileSize,
                tileSize,
                Math.max(0, floorBottom - (GROUND_Y + tileSize))
              );
            }
          } else if ((draft.terrainTiles || []).length > 0) {
            // Pit (jurang) warning markers only when floor tiles exist elsewhere
            const solidCols = new Set<number>();
            for (const tile of draft.terrainTiles || []) {
              if (tile.tileType !== 'waterfall' && tile.gy >= GROUND_GRID_ROW) {
                solidCols.add(tile.gx);
              }
            }
            const startGx = Math.floor(cameraX / TILE_GRID_SIZE);
            const endGx = Math.ceil((cameraX + viewWorldW) / TILE_GRID_SIZE);
            const maxCol = Math.ceil(draft.worldWidth / TILE_GRID_SIZE);
            for (let gx = startGx; gx <= endGx; gx++) {
              if (!draft.unlimitedSpace && (gx < 0 || (!draft.unlimitedWorld && gx >= maxCol))) continue;
              if (!solidCols.has(gx)) {
                ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
                ctx.fillRect(gx * TILE_GRID_SIZE + 4, GROUND_Y + 48, TILE_GRID_SIZE - 8, 6);
              }
            }
          }

          // Optional Editor Grid Overlay (covers any X and Y in 360°!)
          const showFullGrid =
            snapGrid || mode === 'biome_segment' || mode === 'tile_grid' || mode === 'area_copy';
          if (showFullGrid) {
            const gridInterval =
              mode === 'tile_grid' || mode === 'biome_segment' || mode === 'area_copy'
                ? TILE_GRID_SIZE
                : snapStep > 0
                  ? snapStep
                  : TILE_GRID_SIZE;
            ctx.strokeStyle =
              mode === 'tile_grid' || mode === 'biome_segment' || mode === 'area_copy'
                ? 'rgba(59, 47, 74, 0.16)'
                : gridInterval === 48
                  ? 'rgba(59, 47, 74, 0.12)'
                  : 'rgba(59, 47, 74, 0.05)';
            ctx.lineWidth = 1 / zoom;
            const startGridX = Math.floor(cameraX / gridInterval) * gridInterval;
            const endGridX = cameraX + viewWorldW + gridInterval;
            const startGridY = Math.floor(cameraY / gridInterval) * gridInterval;
            const endGridY = cameraY + viewWorldH + gridInterval;
            for (let gx = startGridX; gx < endGridX; gx += gridInterval) {
              ctx.beginPath();
              ctx.moveTo(gx, startGridY);
              ctx.lineTo(gx, endGridY);
              ctx.stroke();
            }
            for (let gy = startGridY; gy < endGridY; gy += gridInterval) {
              ctx.beginPath();
              ctx.moveTo(startGridX, gy);
              ctx.lineTo(endGridX, gy);
              ctx.stroke();
            }
            // Highlight base Mario ground line (GROUND_Y = 384)
            ctx.strokeStyle = 'rgba(22, 163, 74, 0.38)';
            ctx.lineWidth = 2 / zoom;
            ctx.beginPath();
            ctx.moveTo(startGridX, GROUND_Y);
            ctx.lineTo(endGridX, GROUND_Y);
            ctx.stroke();
          }

          const selectedKeySet = new Set(selectedItems.map(selectionKey));

          // Water Zones
          (draft.waterZones || []).forEach((wz, idx) => {
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(wz.x, GROUND_Y - 6, wz.width, 26);
            ctx.fillStyle = '#0284C7';
            ctx.fillRect(wz.x, GROUND_Y + 8, wz.width, 16);
            if (selectedKeySet.has(`water:${idx}`)) {
              ctx.strokeStyle = '#FDE047';
              ctx.lineWidth = 3;
              ctx.strokeRect(wz.x - 2, GROUND_Y - 8, wz.width + 4, 34);
            }
          });

          // World End Boundary Line (auto-extends in Unlimited mode)
          ctx.strokeStyle = draft.unlimitedWorld ? '#0F766E' : '#FF6B8B';
          ctx.lineWidth = 3 / zoom;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(draft.worldWidth, Math.min(0, cameraY));
          ctx.lineTo(draft.worldWidth, Math.max(VIEWPORT_H, cameraY + viewWorldH));
          ctx.stroke();
          ctx.setLineDash([]);
          if (draft.unlimitedWorld) {
            ctx.fillStyle = '#0F766E';
            ctx.fillRect(draft.worldWidth - 138, 8, 134, 18);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('∞ MELUAS OTOMATIS', draft.worldWidth - 71, 20);
          }

          const orderedEntities = getOrderedEntities(draft);
          const propsById = indexById<LevelConfig['props'][number]>(draft.props);
          const mpById = indexById<NonNullable<LevelConfig['movingPlatforms']>[number]>(
            draft.movingPlatforms || []
          );
          const pzById = indexById<NonNullable<LevelConfig['puzzles']>[number]>(draft.puzzles || []);
          const gtById = indexById<NonNullable<LevelConfig['gates']>[number]>(draft.gates || []);
          const ptById = indexById<NonNullable<LevelConfig['portals']>[number]>(draft.portals || []);
          const anById = indexById<NonNullable<LevelConfig['animals']>[number]>(draft.animals || []);
          const enById = indexById<LevelConfig['enemies'][number]>(draft.enemies);
          const bsById = indexById<NonNullable<LevelConfig['bosses']>[number]>(draft.bosses || []);
          const hzById = indexById<NonNullable<LevelConfig['hazards']>[number]>(draft.hazards || []);
          const wpById = indexById<NonNullable<LevelConfig['warps']>[number]>(draft.warps || []);
          const cpById = indexById<NonNullable<LevelConfig['checkpoints']>[number]>(
            draft.checkpoints || []
          );
          const swById = indexById<SwitchPlacement>(draft.switches || []);
          const drById = indexById<DoorPlacement>(draft.doors || []);
          const tzById = indexById<TriggerZonePlacement>(draft.triggerZones || []);
          const coById = indexById<CustomObjectPlacement>(draft.customObjects || []);
          const customSpriteMap = new Map(customSprites.map((s) => [s.id, s]));

          const renderOrderedEntity = (ent: OrderedEntityInfo) => {
            const isSel = selectedKeySet.has(selectionKey(ent.sel));
            if (ent.kind === 'movingPlatform') {
              const mp = mpById[ent.id];
              if (!mp) return;
              ctx.strokeStyle = 'rgba(14, 165, 233, 0.7)';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 4]);
              ctx.beginPath();
              ctx.moveTo(mp.x + ent.w / 2, mp.y + ent.h / 2);
              ctx.lineTo(mp.endX + ent.w / 2, mp.endY + ent.h / 2);
              ctx.stroke();
              ctx.setLineDash([]);
              drawLegacySpr(ctx, mp.spriteId, 0, mp.endX, mp.endY, 0.3, ent.scale);
              drawLivingSprite(ctx, mp.spriteId, Math.floor(t * 2), mp.x, mp.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
            } else if (ent.kind === 'puzzle') {
              const pz = pzById[ent.id];
              if (!pz) return;
              if (pz.unlocksGateId) {
                const targetGate = gtById[pz.unlocksGateId];
                if (targetGate) {
                  const gd = getItemDims(targetGate.spriteId, getEffectiveScale(targetGate));
                  ctx.strokeStyle = 'rgba(22, 163, 74, 0.7)';
                  ctx.lineWidth = 2;
                  ctx.setLineDash([4, 4]);
                  ctx.beginPath();
                  ctx.moveTo(pz.x + ent.w / 2, pz.y + ent.h / 2);
                  ctx.lineTo(targetGate.x + gd.w / 2, targetGate.y + gd.h / 2);
                  ctx.stroke();
                  ctx.setLineDash([]);
                }
              }
              drawLivingSprite(ctx, pz.spriteId, 0, pz.x, pz.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
            } else if (ent.kind === 'portal') {
              const pt = ptById[ent.id];
              if (!pt) return;
              drawLivingSprite(ctx, pt.spriteId, Math.floor(t * 5), pt.x, pt.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              ctx.fillStyle = '#7E22CE';
              ctx.fillRect(pt.x, pt.y - 16, Math.max(54, ent.w), 14);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 8px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`PORTAL ${pt.intervalSec}s`, pt.x + Math.max(54, ent.w) / 2, pt.y - 6);
            } else if (ent.kind === 'animal') {
              const an = anById[ent.id];
              if (!an) return;
              ctx.strokeStyle =
                an.behavior === 'tameable' ? 'rgba(22, 163, 74, 0.5)' : 'rgba(234, 88, 12, 0.55)';
              ctx.lineWidth = 2;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(an.minX, an.y + ent.h / 2);
              ctx.lineTo(an.maxX + ent.w, an.y + ent.h / 2);
              ctx.stroke();
              ctx.setLineDash([]);
              drawLivingSprite(ctx, an.spriteId, Math.floor(t * 3), an.x, an.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
                bobY: Math.sin(t * 4 + an.x * 0.05) * 1.5,
              });
              ctx.fillStyle = an.behavior === 'tameable' ? '#16A34A' : '#EA580C';
              ctx.fillRect(an.x, an.y - 14, Math.max(46, ent.w), 12);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 8px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(
                an.behavior === 'tameable' ? 'JINAK' : 'JAHIL',
                an.x + Math.max(46, ent.w) / 2,
                an.y - 5
              );
            } else if (ent.kind === 'enemy') {
              const en = enById[ent.id];
              if (!en) return;
              if (!en.freeRoam) {
                ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
                ctx.lineWidth = 2;
                ctx.setLineDash([4, 3]);
                ctx.beginPath();
                ctx.moveTo(en.minX, en.y + ent.h / 2);
                ctx.lineTo(en.maxX + ent.w, en.y + ent.h / 2);
                ctx.stroke();
                ctx.setLineDash([]);
              }
              drawLivingSprite(ctx, en.spriteId, Math.floor(t * 3), en.x, en.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              if (en.freeRoam) {
                ctx.fillStyle = '#7E22CE';
                ctx.fillRect(en.x, en.y - 13, Math.max(42, ent.w), 11);
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 7px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('ROAM', en.x + Math.max(42, ent.w) / 2, en.y - 5);
              }
            } else if (ent.kind === 'boss') {
              const bs = bsById[ent.id];
              if (!bs) return;
              ctx.strokeStyle = 'rgba(225, 29, 72, 0.65)';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 3]);
              ctx.beginPath();
              ctx.moveTo(bs.minX, bs.y + ent.h / 2);
              ctx.lineTo(bs.maxX + ent.w, bs.y + ent.h / 2);
              ctx.stroke();
              ctx.setLineDash([]);
              drawLivingSprite(ctx, bs.spriteId, Math.floor(t * 3), bs.x, bs.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              ctx.fillStyle = '#3B2F4A';
              ctx.fillRect(bs.x, bs.y - 16, Math.max(68, ent.w), 14);
              ctx.fillStyle = '#FFE4EC';
              ctx.font = 'bold 9px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`BOSS ${bs.maxHp}HP`, bs.x + Math.max(68, ent.w) / 2, bs.y - 6);
            } else if (ent.kind === 'prop') {
              const prop = propsById[ent.id];
              if (!prop) return;
              drawLivingSprite(ctx, prop.spriteId, Math.floor(t * 2), prop.x, prop.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              if (prop.isMissionTrigger) {
                ctx.fillStyle = '#FF6B8B';
                ctx.fillRect(prop.x + ent.w / 2 - 12, prop.y - 22, 24, 18);
                ctx.strokeStyle = '#3B2F4A';
                ctx.lineWidth = 2;
                ctx.strokeRect(prop.x + ent.w / 2 - 12, prop.y - 22, 24, 18);
                ctx.fillStyle = '#FDE047';
                ctx.font = 'bold 12px Silkscreen, monospace';
                ctx.textAlign = 'center';
                ctx.fillText('★', prop.x + ent.w / 2, prop.y - 9);
              }
              if (prop.isClimbableVine) {
                ctx.fillStyle = '#16A34A';
                ctx.fillRect(prop.x, prop.y - 14, 48, 13);
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 8px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('PANJAT', prop.x + 24, prop.y - 5);
              }
            } else if (ent.kind === 'collectible') {
              drawLivingSprite(ctx, ent.spriteId, Math.floor(t * 3), ent.x, ent.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
                bobY: Math.sin(t * 3.5 + ent.x * 0.04) * 3,
              });
            } else if (ent.kind === 'hazard') {
              const hz = hzById[ent.id];
              drawLivingSprite(ctx, ent.spriteId, Math.floor(t * 4), ent.x, ent.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              if (hz?.motionPattern && hz.motionPattern !== 'static') {
                const range = Math.max(24, hz.motionRange ?? 64);
                const cx = ent.x + ent.w / 2;
                const cy = ent.y + ent.h / 2;
                ctx.save();
                ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
                ctx.lineWidth = 2;
                ctx.setLineDash([4, 3]);
                if (hz.motionPattern === 'vertical_bounce') {
                  ctx.beginPath();
                  ctx.moveTo(cx, cy - range);
                  ctx.lineTo(cx, cy + range);
                  ctx.stroke();
                } else if (hz.motionPattern === 'horizontal_patrol') {
                  ctx.beginPath();
                  ctx.moveTo(cx - range, cy);
                  ctx.lineTo(cx + range, cy);
                  ctx.stroke();
                } else if (hz.motionPattern === 'circular_orbit') {
                  ctx.beginPath();
                  ctx.arc(cx, cy, range, 0, Math.PI * 2);
                  ctx.stroke();
                }
                ctx.restore();
              }
            } else if (ent.kind === 'checkpoint') {
              const cp = cpById[ent.id];
              drawLivingSprite(ctx, ent.spriteId, Math.floor(t * 3), ent.x, ent.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              ctx.fillStyle = '#16A34A';
              ctx.fillRect(ent.x, ent.y - 14, Math.max(46, ent.w), 12);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 8px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(
                (cp?.label || 'CEKPOIN').slice(0, 8),
                ent.x + Math.max(46, ent.w) / 2,
                ent.y - 5
              );
            } else if (ent.kind === 'warp') {
              const wp = wpById[ent.id];
              drawLivingSprite(ctx, ent.spriteId, Math.floor(t * 4), ent.x, ent.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              ctx.fillStyle = '#0284C7';
              ctx.fillRect(ent.x, ent.y - 15, Math.max(48, ent.w), 13);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 8px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(
                `WARP:${(wp?.warpCode || 'A').slice(0, 4)}`,
                ent.x + Math.max(48, ent.w) / 2,
                ent.y - 5
              );
            } else if (ent.kind === 'switch') {
              const sw = swById[ent.id];
              drawLivingSprite(ctx, ent.spriteId, 0, ent.x, ent.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              ctx.fillStyle = '#EA580C';
              ctx.fillRect(ent.x, ent.y - 14, Math.max(44, ent.w), 12);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 8px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(
                `CH:${sw?.channelId || 'A'}`,
                ent.x + Math.max(44, ent.w) / 2,
                ent.y - 5
              );
            } else if (ent.kind === 'door') {
              const dr = drById[ent.id];
              drawLivingSprite(ctx, ent.spriteId, 0, ent.x, ent.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
              ctx.fillStyle = dr?.openBy === 'key' ? '#D97706' : '#7C3AED';
              ctx.fillRect(ent.x, ent.y - 14, Math.max(54, ent.w), 12);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 8px monospace';
              ctx.textAlign = 'center';
              const tag =
                dr?.openBy === 'key'
                  ? `KUNCI:${(dr.keyColor || 'gold').slice(0, 4).toUpperCase()}`
                  : `PINTU:${dr?.channelId || 'A'}`;
              ctx.fillText(tag, ent.x + Math.max(54, ent.w) / 2, ent.y - 5);
            } else if (ent.kind === 'triggerZone') {
              const tz = tzById[ent.id];
              ctx.save();
              ctx.fillStyle = 'rgba(124, 58, 237, 0.16)';
              ctx.fillRect(ent.x, ent.y, ent.w, ent.h);
              ctx.strokeStyle = '#7C3AED';
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 4]);
              ctx.strokeRect(ent.x, ent.y, ent.w, ent.h);
              ctx.setLineDash([]);
              ctx.fillStyle = '#7C3AED';
              ctx.fillRect(ent.x, ent.y - 15, Math.min(120, Math.max(66, ent.w)), 14);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 8px monospace';
              ctx.textAlign = 'center';
              const tzLabel =
                tz?.actionType === 'weather_shift'
                  ? 'ZONA CUACA'
                  : tz?.actionType === 'camera_focus'
                    ? 'ZONA KAMERA'
                    : 'ZONA DIALOG';
              ctx.fillText(
                tzLabel,
                ent.x + Math.min(120, Math.max(66, ent.w)) / 2,
                ent.y - 5
              );
              ctx.restore();
            } else if (ent.kind === 'customObject') {
              const co = coById[ent.id];
              const cspr = co ? customSpriteMap.get(co.customSpriteId) : undefined;
              if (cspr) {
                const c = renderCustomSpriteToCanvas(cspr, Math.floor(t * 3), ent.scale);
                ctx.drawImage(c, Math.round(ent.x), Math.round(ent.y));
              } else {
                ctx.fillStyle = '#E2E8F0';
                ctx.fillRect(ent.x, ent.y, ent.w, ent.h);
                ctx.strokeStyle = '#3B2F4A';
                ctx.strokeRect(ent.x, ent.y, ent.w, ent.h);
              }
            } else {
              drawLivingSprite(ctx, ent.spriteId, Math.floor(t * 3), ent.x, ent.y, {
                scale: ent.scale,
                seasonId: activeSeason,
                time: t,
              });
            }

            if (isSel) {
              ctx.strokeStyle = '#FDE047';
              ctx.lineWidth = 3;
              ctx.strokeRect(ent.x - 2, ent.y - 2, ent.w + 4, ent.h + 4);
              if (ent.layer !== 'mid') {
                ctx.fillStyle = ent.layer === 'bg' ? '#0F766E' : '#DB2777';
                ctx.fillRect(ent.x - 2, ent.y + ent.h - 10, 22, 12);
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 8px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(ent.layer.toUpperCase(), ent.x + 9, ent.y + ent.h - 1);
              }
            }
          };

          // Layer Pass 1: Background ('bg')
          for (const ent of orderedEntities) {
            if (ent.layer === 'bg') renderOrderedEntity(ent);
          }

          // Layer Pass 2: Midground ('mid')
          for (const ent of orderedEntities) {
            if (ent.layer === 'mid') renderOrderedEntity(ent);
          }

          // Spawn Kira Marker (respects custom spawnY when moved vertically!)
          const kiraDims = getItemDims('char_kira', PIXEL_SCALE);
          const spawnTopY =
            typeof draft.spawnY === 'number'
              ? draft.spawnY
              : findSafeSurfaceY(draft, draft.spawnX, kiraDims.h);
          drawLegacySpr(ctx, 'char_kira', Math.floor(t * 2.5), draft.spawnX - 10, spawnTopY, 0.9, PIXEL_SCALE);
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(draft.spawnX - 6, spawnTopY - 22, 52, 16);
          ctx.strokeStyle = '#3B2F4A';
          ctx.lineWidth = 2;
          ctx.strokeRect(draft.spawnX - 6, spawnTopY - 22, 52, 16);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 9px Silkscreen, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('AWAL', draft.spawnX + 20, spawnTopY - 10);
          if (selectedKeySet.has('spawn')) {
            ctx.strokeStyle = '#FDE047';
            ctx.lineWidth = 3;
            ctx.strokeRect(draft.spawnX - 12, spawnTopY - 6, 62, kiraDims.h + 8);
          }

          // Goal Flag Marker (active in mission mode)
          if (draft.gameMode !== 'survival') {
            const flagDims = getItemDims('item_bendera_finish', PIXEL_SCALE);
            const flagY = findSafeSurfaceY(draft, draft.goalX, flagDims.h);
            drawLegacySpr(ctx, 'item_bendera_finish', Math.floor(t * 3), draft.goalX, flagY, 1, PIXEL_SCALE);
            if (selectedKeySet.has('goal')) {
              ctx.strokeStyle = '#FDE047';
              ctx.lineWidth = 3;
              ctx.strokeRect(draft.goalX - 2, flagY - 2, 52, flagDims.h + 4);
            }
          }

          // Layer Pass 3: Foreground ('fg' — rendered visibly in front of Kira & mid objects)
          for (const ent of orderedEntities) {
            if (ent.layer === 'fg') renderOrderedEntity(ent);
          }

          // Interactive Control Handles for single selected entity in Select mode
          if (mode === 'select' && selectedItems.length === 1) {
            const handles = getEntityControlHandles(draft, selectedItems[0]);
            for (const h of handles) {
              ctx.save();
              ctx.strokeStyle = h.color;
              ctx.lineWidth = 2 / zoom;
              ctx.setLineDash([4, 3]);
              ctx.beginPath();
              ctx.moveTo(h.anchorX, h.anchorY);
              ctx.lineTo(h.x, h.y);
              ctx.stroke();
              ctx.setLineDash([]);

              const r = 7.5 / zoom;
              ctx.beginPath();
              ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
              ctx.fillStyle = '#FFFFFF';
              ctx.fill();
              ctx.lineWidth = 3 / zoom;
              ctx.strokeStyle = h.color;
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(h.x, h.y, r * 0.42, 0, Math.PI * 2);
              ctx.fillStyle = '#3B2F4A';
              ctx.fill();

              ctx.fillStyle = h.color;
              ctx.fillRect(h.x - 32 / zoom, h.y - 22 / zoom, 64 / zoom, 13 / zoom);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = `bold ${Math.round(8 / zoom)}px monospace`;
              ctx.textAlign = 'center';
              ctx.fillText(h.label, h.x, h.y - 12 / zoom);
              ctx.restore();
            }
          }

          // Group / Multi-Select Purple Bounding Box
          if (selectedItems.length > 1) {
            const grpBounds = getSelectionBounds(draft, selectedItems);
            if (grpBounds) {
              ctx.save();
              ctx.strokeStyle = '#9333EA';
              ctx.lineWidth = 2.5;
              ctx.setLineDash([6, 4]);
              ctx.strokeRect(
                grpBounds.minX - 6,
                grpBounds.minY - 6,
                grpBounds.maxX - grpBounds.minX + 12,
                grpBounds.maxY - grpBounds.minY + 12
              );
              ctx.setLineDash([]);
              ctx.fillStyle = '#7E22CE';
              ctx.fillRect(grpBounds.minX - 6, grpBounds.minY - 22, 92, 15);
              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 9px monospace';
              ctx.textAlign = 'left';
              ctx.fillText(`${selectedItems.length} TERPILIH`, grpBounds.minX - 1, grpBounds.minY - 11);
              ctx.restore();
            }
          }

          // Hover Previews for Terrain, Place, and Copy-Paste modes
          if (hoverWorldRef.current) {
            const hxRaw = hoverWorldRef.current.x;
            const hyRaw = hoverWorldRef.current.y;

            if (mode === 'place') {
              const hx = snapVal(hxRaw);
              const hy = snapVal(hyRaw);
              const placingCustomSpr = placingCustomSpriteId
                ? customSpriteMap.get(placingCustomSpriteId)
                : undefined;
              if (placingCustomSpr) {
                const sz = 16 * brushScale;
                const c = renderCustomSpriteToCanvas(placingCustomSpr, 0, brushScale);
                ctx.save();
                ctx.globalAlpha = 0.7;
                ctx.drawImage(c, Math.round(hx - sz / 2), Math.round(hy - sz / 2));
                ctx.restore();
              } else if (activeBrush.kind === 'water') {
                ctx.fillStyle = 'rgba(56, 189, 248, 0.5)';
                ctx.fillRect(hx, GROUND_Y - 6, activeBrush.defaultWaterWidth || 200, 26);
              } else if (activeBrush.kind === 'triggerZone') {
                ctx.save();
                ctx.fillStyle = 'rgba(124, 58, 237, 0.2)';
                ctx.fillRect(hx - 48, hy - 48, 96, 96);
                ctx.strokeStyle = '#7C3AED';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 4]);
                ctx.strokeRect(hx - 48, hy - 48, 96, 96);
                ctx.restore();
              } else {
                const dims = getItemDims(activeBrush.spriteId, brushScale);
                drawLegacySpr(ctx, activeBrush.spriteId, 0, hx - dims.w / 2, hy - dims.h / 2, 0.65, brushScale);
              }
            } else if (mode === 'biome_segment') {
              const gx = Math.max(0, Math.floor(hxRaw / TILE_GRID_SIZE));
              const brushOpt = BIOME_BRUSH_OPTIONS.find((b) => b.id === activeBiomeBrush);
              const startRow =
                activeBiomeBrush === 'waterfall' || activeBiomeBrush === 'pit' ? 5 : GROUND_GRID_ROW;
              ctx.save();
              ctx.fillStyle = activeBiomeBrush === 'pit' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.25)';
              ctx.fillRect(
                gx * TILE_GRID_SIZE,
                startRow * TILE_GRID_SIZE,
                TILE_GRID_SIZE,
                (10 - startRow) * TILE_GRID_SIZE
              );
              ctx.strokeStyle = brushOpt?.swatch || '#38BDF8';
              ctx.lineWidth = 3;
              ctx.strokeRect(
                gx * TILE_GRID_SIZE + 1,
                startRow * TILE_GRID_SIZE + 1,
                TILE_GRID_SIZE - 2,
                (10 - startRow) * TILE_GRID_SIZE - 2
              );
              ctx.restore();
            } else if (mode === 'tile_grid') {
              const gx = draft.unlimitedSpace
                ? Math.floor(hxRaw / TILE_GRID_SIZE)
                : Math.max(0, Math.floor(hxRaw / TILE_GRID_SIZE));
              const gy = draft.unlimitedSpace
                ? Math.floor(hyRaw / TILE_GRID_SIZE)
                : Math.min(9, Math.floor(hyRaw / TILE_GRID_SIZE));
              ctx.save();
              ctx.fillStyle = tileEraseSubmode ? 'rgba(239, 68, 68, 0.35)' : 'rgba(134, 239, 172, 0.35)';
              ctx.fillRect(gx * TILE_GRID_SIZE, gy * TILE_GRID_SIZE, TILE_GRID_SIZE, TILE_GRID_SIZE);
              ctx.strokeStyle = tileEraseSubmode ? '#EF4444' : '#16A34A';
              ctx.lineWidth = 3;
              ctx.strokeRect(
                gx * TILE_GRID_SIZE + 1,
                gy * TILE_GRID_SIZE + 1,
                TILE_GRID_SIZE - 2,
                TILE_GRID_SIZE - 2
              );
              ctx.restore();
            } else if (mode === 'area_copy' && pasteMode && areaClipboard) {
              const targetGx = draft.unlimitedSpace
                ? Math.floor(hxRaw / TILE_GRID_SIZE)
                : Math.max(0, Math.floor(hxRaw / TILE_GRID_SIZE));
              const targetGy = draft.unlimitedSpace
                ? Math.floor(hyRaw / TILE_GRID_SIZE)
                : Math.min(9, Math.floor(hyRaw / TILE_GRID_SIZE));
              ctx.save();
              ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
              ctx.fillRect(
                targetGx * TILE_GRID_SIZE,
                targetGy * TILE_GRID_SIZE,
                areaClipboard.widthPx,
                areaClipboard.heightPx
              );
              ctx.strokeStyle = '#10B981';
              ctx.lineWidth = 3;
              ctx.setLineDash([6, 4]);
              ctx.strokeRect(
                targetGx * TILE_GRID_SIZE,
                targetGy * TILE_GRID_SIZE,
                areaClipboard.widthPx,
                areaClipboard.heightPx
              );
              ctx.setLineDash([]);
              ctx.restore();
            } else if (mode === 'erase') {
              const gx = draft.unlimitedSpace
                ? Math.floor(hxRaw / TILE_GRID_SIZE)
                : Math.max(0, Math.floor(hxRaw / TILE_GRID_SIZE));
              const gy = draft.unlimitedSpace
                ? Math.floor(hyRaw / TILE_GRID_SIZE)
                : Math.min(9, Math.floor(hyRaw / TILE_GRID_SIZE));
              const hasTileHere = draft.customTerrain
                ? (draft.terrainTiles || []).some((tile) => tile.gx === gx && tile.gy === gy)
                : gy >= GROUND_GRID_ROW;
              if (hasTileHere) {
                ctx.save();
                ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
                ctx.fillRect(gx * TILE_GRID_SIZE, gy * TILE_GRID_SIZE, TILE_GRID_SIZE, TILE_GRID_SIZE);
                ctx.strokeStyle = '#EF4444';
                ctx.lineWidth = 2.5;
                ctx.strokeRect(
                  gx * TILE_GRID_SIZE + 1,
                  gy * TILE_GRID_SIZE + 1,
                  TILE_GRID_SIZE - 2,
                  TILE_GRID_SIZE - 2
                );
                ctx.restore();
              }
            }
          }

          // Active Select-Mode Multi-Selection Marquee Box
          if (mode === 'select' && selectMarqueeBox) {
            const bx = Math.min(selectMarqueeBox.x1, selectMarqueeBox.x2);
            const by = Math.min(selectMarqueeBox.y1, selectMarqueeBox.y2);
            const bw = Math.max(4, Math.abs(selectMarqueeBox.x2 - selectMarqueeBox.x1));
            const bh = Math.max(4, Math.abs(selectMarqueeBox.y2 - selectMarqueeBox.y1));
            ctx.save();
            ctx.fillStyle = 'rgba(147, 51, 234, 0.14)';
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = '#7E22CE';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.strokeRect(bx, by, bw, bh);
            ctx.setLineDash([]);
            ctx.restore();
          }

          // Active Area Copy Marquee Selection Box
          if (areaBox && mode === 'area_copy' && !pasteMode) {
            const bx = Math.min(areaBox.x1, areaBox.x2);
            const by = Math.min(areaBox.y1, areaBox.y2);
            const bw = Math.max(8, Math.abs(areaBox.x2 - areaBox.x1));
            const bh = Math.max(8, Math.abs(areaBox.y2 - areaBox.y1));
            ctx.save();
            ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = '#0284C7';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([5, 4]);
            ctx.strokeRect(bx, by, bw, bh);
            ctx.setLineDash([]);
            ctx.restore();
          }

          ctx.restore();
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [
    activeBiomeBrush,
    activeBrush,
    areaBox,
    areaClipboard,
    brushScale,
    cameraX,
    cameraY,
    customSprites,
    draft,
    mode,
    pasteMode,
    placingCustomSpriteId,
    selectMarqueeBox,
    selectedItems,
    snapGrid,
    snapStep,
    tileEraseSubmode,
    zoom,
  ]);

  // Minimap Navigator Canvas Render
  useEffect(() => {
    const mini = minimapCanvasRef.current;
    if (!mini) return;
    const ctx = mini.getContext('2d');
    if (!ctx) return;

    const mw = mini.width;
    const mh = mini.height;
    const spanW = Math.max(draft.worldWidth, cameraX + VIEWPORT_W / zoom, draft.goalX + 120, 1200);
    const scaleX = mw / spanW;
    const minY = Math.min(0, cameraY, ...(draft.blocks || []).map((b) => b.y), draft.spawnY ?? 0);
    const spanH = Math.max(VIEWPORT_H, VIEWPORT_H - minY);
    const scaleY = mh / spanH;

    ctx.clearRect(0, 0, mw, mh);
    ctx.fillStyle = draft.skyColor || '#DDF2FD';
    ctx.fillRect(0, 0, mw, mh);

    // Base floor strip
    if (!draft.customTerrain) {
      ctx.fillStyle = '#86EFAC';
      ctx.fillRect(0, (GROUND_Y - minY) * scaleY, mw, 8);
    } else {
      for (const t of draft.terrainTiles || []) {
        ctx.fillStyle =
          t.tileType === 'fire'
            ? '#FB923C'
            : t.tileType === 'water' || t.tileType === 'waterfall'
              ? '#38BDF8'
              : '#4ADE80';
        ctx.fillRect(
          t.gx * TILE_GRID_SIZE * scaleX,
          (t.gy * TILE_GRID_SIZE - minY) * scaleY,
          Math.max(2, TILE_GRID_SIZE * scaleX),
          Math.max(2, TILE_GRID_SIZE * scaleY)
        );
      }
    }

    // Blocks & moving platforms
    ctx.fillStyle = '#C6996E';
    for (const b of draft.blocks) {
      ctx.fillRect(b.x * scaleX, (b.y - minY) * scaleY, Math.max(3, 48 * scaleX), 3);
    }
    ctx.fillStyle = '#0EA5E9';
    for (const mp of draft.movingPlatforms || []) {
      ctx.fillRect(mp.x * scaleX, (mp.y - minY) * scaleY, Math.max(4, 48 * scaleX), 3);
    }

    // Switches & Doors
    ctx.fillStyle = '#EA580C';
    for (const sw of draft.switches || []) {
      ctx.fillRect(sw.x * scaleX, (sw.y - minY) * scaleY, 3, 4);
    }
    ctx.fillStyle = '#7C3AED';
    for (const dr of draft.doors || []) {
      ctx.fillRect(dr.x * scaleX, (dr.y - minY) * scaleY, 3, 6);
    }

    // Spawn & Goal markers
    const spY = typeof draft.spawnY === 'number' ? draft.spawnY : GROUND_Y - 64;
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(draft.spawnX * scaleX - 2, (spY - minY) * scaleY - 2, 5, 6);

    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(draft.goalX * scaleX - 2, (GROUND_Y - 64 - minY) * scaleY, 5, 7);

    // Current Camera Viewport Rect
    const vx = cameraX * scaleX;
    const vy = (cameraY - minY) * scaleY;
    const vw = (VIEWPORT_W / zoom) * scaleX;
    const vh = (VIEWPORT_H / zoom) * scaleY;
    ctx.strokeStyle = '#3B2F4A';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
    ctx.fillRect(vx, vy, vw, vh);
    ctx.strokeRect(vx, vy, vw, vh);
  }, [cameraX, cameraY, draft, zoom]);

  const toWorldCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * VIEWPORT_W;
    const vy = ((e.clientY - rect.top) / rect.height) * VIEWPORT_H;
    return { wx: vx / zoom + cameraX, wy: vy / zoom + cameraY };
  };

  const hitTestWorld = (wx: number, wy: number): { sel: SelectionRef; objX: number; objY: number } | null => {
    const ordered = getOrderedEntities(draft);
    for (let i = ordered.length - 1; i >= 0; i--) {
      const ent = ordered[i];
      if (ent.layer !== 'fg') continue;
      if (wx >= ent.x && wx <= ent.x + ent.w && wy >= ent.y && wy <= ent.y + ent.h) {
        return { sel: ent.sel, objX: ent.x, objY: ent.y };
      }
    }

    if (draft.gameMode !== 'survival') {
      const flagDims = getItemDims('item_bendera_finish', PIXEL_SCALE);
      const flagY = findSafeSurfaceY(draft, draft.goalX, flagDims.h);
      if (wx >= draft.goalX - 6 && wx <= draft.goalX + 52 && wy >= flagY - 6 && wy <= flagY + flagDims.h + 4) {
        return { sel: { kind: 'goal' }, objX: draft.goalX, objY: flagY };
      }
    }
    const kiraDims = getItemDims('char_kira', PIXEL_SCALE);
    const spawnTopY =
      typeof draft.spawnY === 'number'
        ? draft.spawnY
        : findSafeSurfaceY(draft, draft.spawnX, kiraDims.h);
    if (wx >= draft.spawnX - 12 && wx <= draft.spawnX + 52 && wy >= spawnTopY - 22 && wy <= spawnTopY + kiraDims.h + 4) {
      return { sel: { kind: 'spawn' }, objX: draft.spawnX, objY: spawnTopY };
    }

    for (let i = ordered.length - 1; i >= 0; i--) {
      const ent = ordered[i];
      if (ent.layer === 'fg') continue;
      if (wx >= ent.x && wx <= ent.x + ent.w && wy >= ent.y && wy <= ent.y + ent.h) {
        return { sel: ent.sel, objX: ent.x, objY: ent.y };
      }
    }

    const waters = draft.waterZones || [];
    for (let i = waters.length - 1; i >= 0; i--) {
      const wz = waters[i];
      if (wx >= wz.x && wx <= wz.x + wz.width && wy >= GROUND_Y - 14 && wy <= GROUND_Y + 26) {
        return { sel: { kind: 'water', index: i }, objX: wz.x, objY: GROUND_Y };
      }
    }
    return null;
  };

  const deleteSelection = (explicitSel?: SelectionRef) => {
    const targets = explicitSel ? [explicitSel] : selectedItems;
    if (targets.length === 0) return;
    const deletable = targets.filter((s) => s.kind !== 'spawn' && s.kind !== 'goal');
    if (deletable.length === 0) {
      setStatusToast('Titik Awal & Bendera Finish tidak bisa dihapus, hanya bisa digeser!');
      return;
    }
    soundFX.bump();
    pushUndoSnapshot();
    setDraft((prev) => deleteEntitiesFromLevel(prev, deletable));
    if (explicitSel) {
      const rmKey = selectionKey(explicitSel);
      setSelectedItems((prev) => prev.filter((s) => selectionKey(s) !== rmKey));
    } else {
      setSelectedItems([]);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { wx, wy } = toWorldCoords(e);

    if (mode === 'biome_segment' || mode === 'tile_grid') {
      soundFX.interact();
      dragStartSnapshotRef.current = cloneLevelConfig(draft);
      dragDidMutateRef.current = true;
      terrainPaintingRef.current = true;
      lastPaintedCellRef.current = null;
      paintTerrainAt(wx, wy, mode);
      return;
    }

    if (mode === 'area_copy') {
      if (pasteMode && areaClipboard) {
        pasteAreaAt(wx, wy);
      } else {
        marqueeStartRef.current = { x: wx, y: wy };
        setAreaBox({ x1: wx, y1: wy, x2: wx, y2: wy });
      }
      return;
    }

    if (mode === 'erase') {
      const hit = hitTestWorld(wx, wy);
      if (hit) {
        deleteSelection(hit.sel);
      } else {
        dragStartSnapshotRef.current = cloneLevelConfig(draft);
        dragDidMutateRef.current = true;
        terrainPaintingRef.current = true;
        lastPaintedCellRef.current = null;
        eraseTerrainAt(wx, wy, e.shiftKey);
      }
      return;
    }

    if (mode === 'place') {
      soundFX.coin();
      pushUndoSnapshot();
      const uid = `${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;
      if (placingCustomSpriteId) {
        const cspr = customSprites.find((s) => s.id === placingCustomSpriteId);
        const sz = 16 * brushScale;
        const nx = draft.unlimitedSpace
          ? snapVal(wx - sz / 2)
          : draft.unlimitedWorld
            ? Math.max(8, snapVal(wx - sz / 2))
            : Math.max(8, Math.min(draft.worldWidth - sz - 8, snapVal(wx - sz / 2)));
        const rawY = wy - sz / 2;
        const surfaceTop = findSafeSurfaceY(draft, nx + sz / 2, sz);
        const nearGround = Math.abs(rawY - surfaceTop) < 26;
        const ny = nearGround
          ? surfaceTop
          : draft.unlimitedSpace
            ? snapVal(rawY)
            : Math.min(VIEWPORT_H - sz - 4, snapVal(rawY));
        const id = `cco-${uid}`;
        const minX = Math.max(20, nx - 80);
        const maxX = draft.unlimitedWorld ? nx + 80 : Math.min(draft.worldWidth - 60, nx + 80);
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + sz + 80),
          customObjects: [
            ...(prev.customObjects || []),
            {
              id,
              customSpriteId: placingCustomSpriteId,
              x: nx,
              y: ny,
              pixelScale: brushScale,
              points: cspr?.role === 'collectible' ? 30 : undefined,
              speed: cspr?.role === 'enemy' ? 65 : undefined,
              minX: cspr?.role === 'enemy' ? minX : undefined,
              maxX: cspr?.role === 'enemy' ? maxX : undefined,
            },
          ],
        }));
        setSelection({ kind: 'customObject', id });
        return;
      }

      if (activeBrush.kind === 'water') {
        const wWidth = activeBrush.defaultWaterWidth || 200;
        const nx = draft.unlimitedWorld
          ? Math.max(40, snapVal(wx))
          : Math.max(40, Math.min(draft.worldWidth - wWidth - 20, snapVal(wx)));
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + wWidth + 40),
          waterZones: [
            ...(prev.waterZones || []),
            { x: nx, width: wWidth, label: 'Sungai Buatan' },
          ],
        }));
        setSelection({ kind: 'water', index: (draft.waterZones || []).length });
        return;
      }

      const dims =
        activeBrush.kind === 'triggerZone'
          ? { w: 96, h: 96 }
          : getItemDims(activeBrush.spriteId, brushScale);
      const nx = draft.unlimitedSpace
        ? snapVal(wx - dims.w / 2)
        : draft.unlimitedWorld
          ? Math.max(8, snapVal(wx - dims.w / 2))
          : Math.max(8, Math.min(draft.worldWidth - dims.w - 8, snapVal(wx - dims.w / 2)));
      const rawY = wy - dims.h / 2;
      const surfaceTop = findSafeSurfaceY(draft, nx + dims.w / 2, dims.h);
      const nearGround = activeBrush.kind !== 'triggerZone' && Math.abs(rawY - surfaceTop) < 26;
      const ny = nearGround
        ? surfaceTop
        : draft.unlimitedSpace
          ? snapVal(rawY)
          : Math.min(VIEWPORT_H - dims.h - 4, snapVal(rawY));

      if (activeBrush.kind === 'switch') {
        const id = `csw-${uid}`;
        const sprId =
          activeBrush.spriteId === 'logic_pelat_tekan' ? 'logic_pelat_tekan' : 'logic_tuas_saklar';
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          switches: [
            ...(prev.switches || []),
            {
              id,
              spriteId: sprId,
              x: nx,
              y: ny,
              pixelScale: brushScale,
              channelId: 'A',
              mode: sprId === 'logic_pelat_tekan' ? 'hold' : 'toggle',
              label: sprId === 'logic_pelat_tekan' ? 'Pelat A' : 'Tuas A',
            },
          ],
        }));
        setSelection({ kind: 'switch', id });
      } else if (activeBrush.kind === 'door') {
        const id = `cdr-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          doors: [
            ...(prev.doors || []),
            {
              id,
              spriteId: 'logic_pintu_terkunci',
              x: nx,
              y: ny,
              pixelScale: brushScale,
              openBy: 'switch',
              channelId: 'A',
              keyColor: 'gold',
              label: 'Pintu Saluran A',
            },
          ],
        }));
        setSelection({ kind: 'door', id });
      } else if (activeBrush.kind === 'triggerZone') {
        const id = `ctz-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          triggerZones: [
            ...(prev.triggerZones || []),
            {
              id,
              spriteId: 'logic_zona_dialog',
              x: nx,
              y: ny,
              width: 96,
              height: 96,
              actionType: 'dialog',
              title: 'Catatan Petualang',
              message: 'Hati-hati di depan ada jebakan dan sakelar tersembunyi!',
              triggerOnce: true,
            },
          ],
        }));
        setSelection({ kind: 'triggerZone', id });
      } else if (activeBrush.kind === 'block') {
        const id = `cblk-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          blocks: [
            ...prev.blocks,
            {
              id,
              spriteId: activeBrush.spriteId as PlatformBlockSpriteId,
              x: nx,
              y: ny,
              pixelScale: brushScale,
              breakable: activeBrush.defaultBreakable,
              maxHits: activeBrush.defaultMaxHits,
              bouncePower: activeBrush.defaultBouncePower,
              oneWay: activeBrush.defaultOneWay,
              crumble: activeBrush.defaultCrumble,
              rewardText: activeBrush.rewardText,
            },
          ],
        }));
        setSelection({ kind: 'block', id });
      } else if (activeBrush.kind === 'checkpoint') {
        const id = `ccp-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          checkpoints: [
            ...(prev.checkpoints || []),
            {
              id,
              spriteId: 'item_checkpoint_flag',
              x: nx,
              y: ny,
              pixelScale: brushScale,
              label: `Cekpoin ${(prev.checkpoints || []).length + 1}`,
            },
          ],
        }));
        setSelection({ kind: 'checkpoint', id });
      } else if (activeBrush.kind === 'warp') {
        const id = `cwp-${uid}`;
        const existingWarps = draft.warps || [];
        const codeChar = String.fromCharCode(65 + Math.floor(existingWarps.length / 2) % 26);
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          warps: [
            ...(prev.warps || []),
            {
              id,
              spriteId: activeBrush.spriteId as WarpSpriteId,
              x: nx,
              y: ny,
              pixelScale: brushScale,
              warpCode: codeChar,
              label: `Warp ${codeChar}`,
            },
          ],
        }));
        setSelection({ kind: 'warp', id });
      } else if (activeBrush.kind === 'collectible') {
        const id = `ccol-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          collectibles: [
            ...prev.collectibles,
            {
              id,
              spriteId: activeBrush.spriteId as LevelConfig['collectibles'][number]['spriteId'],
              x: nx,
              y: ny,
              pixelScale: brushScale,
              points: activeBrush.points || 25,
              consumableId: activeBrush.consumableId,
              isKey: activeBrush.isKey,
              keyColor: activeBrush.keyColor,
            },
          ],
        }));
        setSelection({ kind: 'collectible', id });
      } else if (activeBrush.kind === 'enemy') {
        const id = `cene-${uid}`;
        const minX = Math.max(20, nx - 80);
        const maxX = draft.unlimitedWorld ? nx + 80 : Math.min(draft.worldWidth - 60, nx + 80);
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, maxX + dims.w + 80),
          enemies: [
            ...prev.enemies,
            {
              id,
              spriteId: activeBrush.spriteId as EnemySpriteId,
              x: nx,
              y: ny,
              pixelScale: brushScale,
              minX,
              maxX,
              speed: activeBrush.defaultSpeed || 65,
              freeRoam: activeBrush.defaultFreeRoam,
            },
          ],
        }));
        setSelection({ kind: 'enemy', id });
      } else if (activeBrush.kind === 'hazard') {
        const id = `chaz-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          hazards: [
            ...(prev.hazards || []),
            {
              id,
              spriteId: activeBrush.spriteId as HazardSpriteId,
              x: nx,
              y: ny,
              pixelScale: brushScale,
            },
          ],
        }));
        setSelection({ kind: 'hazard', id });
      } else if (activeBrush.kind === 'movingPlatform') {
        const id = `cmp-${uid}`;
        const endX = draft.unlimitedWorld ? nx + 160 : Math.min(draft.worldWidth - dims.w - 8, nx + 160);
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, endX + dims.w + 80),
          movingPlatforms: [
            ...(prev.movingPlatforms || []),
            {
              id,
              spriteId: activeBrush.spriteId as MovingPlatformSpriteId,
              x: nx,
              y: ny,
              endX,
              endY: ny,
              speed: activeBrush.defaultSpeed || 85,
              pixelScale: brushScale,
            },
          ],
        }));
        setSelection({ kind: 'movingPlatform', id });
      } else if (activeBrush.kind === 'gate') {
        const id = `cgate-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          gates: [
            ...(prev.gates || []),
            {
              id,
              spriteId: 'obstacle_gerbang_teka',
              x: nx,
              y: ny,
              pixelScale: brushScale,
              label: 'Gerbang Rahasia',
            },
          ],
        }));
        setSelection({ kind: 'gate', id });
      } else if (activeBrush.kind === 'puzzle') {
        const id = `cpuz-${uid}`;
        const isSwitch = activeBrush.spriteId === 'puzzle_saklar';
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          puzzles: [
            ...(prev.puzzles || []),
            isSwitch
              ? {
                  id,
                  spriteId: 'puzzle_saklar',
                  x: nx,
                  y: ny,
                  pixelScale: brushScale,
                  disablesHazards: true,
                }
              : {
                  id,
                  spriteId: 'puzzle_prasasti',
                  x: nx,
                  y: ny,
                  pixelScale: brushScale,
                  question: 'Apa langkah paling aman saat mendapat pesan aneh dari orang asing?',
                  choices: [
                    'Berikan nomor rumahmu',
                    'Abaikan dan laporkan ke orang tua/guru',
                    'Klik semua tautan hadiah',
                  ],
                  correctIndex: 1,
                  rewardStars: 50,
                },
          ],
        }));
        setSelection({ kind: 'puzzle', id });
      } else if (activeBrush.kind === 'portal') {
        const id = `cport-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          portals: [
            ...(prev.portals || []),
            {
              id,
              spriteId: 'portal_monster',
              x: nx,
              y: ny,
              pixelScale: brushScale,
              spawnPool: ['enemy_goblin_siber', 'enemy_slime_api', 'enemy_kelelawar_kabut'],
              intervalSec: 7,
              maxAlive: 4,
              freeRoam: true,
            },
          ],
        }));
        setSelection({ kind: 'portal', id });
      } else if (activeBrush.kind === 'animal') {
        const id = `canim-${uid}`;
        const minX = Math.max(20, nx - 120);
        const maxX = draft.unlimitedWorld ? nx + 120 : Math.min(draft.worldWidth - dims.w - 16, nx + 120);
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, maxX + dims.w + 80),
          animals: [
            ...(prev.animals || []),
            {
              id,
              spriteId: activeBrush.spriteId as AnimalPlacement['spriteId'],
              name: activeBrush.label.replace(/\s*\(.*?\)\s*/g, ''),
              x: nx,
              y: ny,
              minX,
              maxX,
              speed: activeBrush.defaultSpeed || 68,
              pixelScale: brushScale,
              behavior: activeBrush.animalBehavior || 'tameable',
              buffType: activeBrush.animalBuff || 'speed',
            },
          ],
        }));
        setSelection({ kind: 'animal', id });
      } else if (activeBrush.kind === 'boss') {
        const id = `cboss-${uid}`;
        const minX = Math.max(20, nx - 120);
        const maxX = draft.unlimitedWorld ? nx + 120 : Math.min(draft.worldWidth - dims.w - 16, nx + 120);
        const bossSprite = activeBrush.spriteId as BossSpriteId;
        const defaultDrop = DEFAULT_BOSS_DROPS[bossSprite];
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, maxX + dims.w + 80),
          bosses: [
            ...(prev.bosses || []),
            {
              id,
              spriteId: bossSprite,
              name: activeBrush.label.replace(/^Boss\s+/i, ''),
              x: nx,
              y: ny,
              minX,
              maxX,
              maxHp: activeBrush.defaultBossHp || 6,
              speed: activeBrush.defaultSpeed || 95,
              attackStyle: activeBrush.defaultBossStyle || 'hop_slam',
              pixelScale: brushScale,
              rewardStars: 160,
              dropCollectible: defaultDrop ? { ...defaultDrop } : undefined,
            },
          ],
        }));
        setSelection({ kind: 'boss', id });
      } else {
        const id = `cprop-${uid}`;
        setDraft((prev) => ({
          ...prev,
          worldWidth: ensureUnlimitedWidth(prev, nx + dims.w + 80),
          props: [
            ...prev.props,
            {
              id,
              spriteId: activeBrush.spriteId,
              x: nx,
              y: ny,
              layer: activeBrush.defaultLayer || 'mid',
              pixelScale: brushScale,
              platformTop: activeBrush.defaultPlatformTop,
              platformOffsetY: activeBrush.defaultPlatformOffsetY,
              isMeditationPad: activeBrush.isMeditationPad,
              isLantern: activeBrush.isLantern,
              isReliefTrigger: activeBrush.isReliefTrigger,
              isMissionTrigger: activeBrush.isMissionTrigger,
              isClimbableVine: activeBrush.isClimbableVine,
              npcId: activeBrush.npcId,
              interactTitle: activeBrush.label,
              interactText: `Objek "${activeBrush.label}" yang diatur bebas!`,
            },
          ],
        }));
        setSelection({ kind: 'prop', id });
      }
      return;
    }

    // Hit-test interactive canvas handles first when single item selected
    if (selectedItems.length === 1) {
      const handles = getEntityControlHandles(draft, selectedItems[0]);
      const hitRadius = 15 / zoom;
      const hitHandle = handles.find((h) => Math.hypot(wx - h.x, wy - h.y) <= hitRadius);
      if (hitHandle) {
        soundFX.interact();
        activeHandleRef.current = hitHandle;
        dragStartSnapshotRef.current = cloneLevelConfig(draft);
        dragDidMutateRef.current = false;
        return;
      }
    }

    const hit = hitTestWorld(wx, wy);
    if (hit) {
      soundFX.interact();
      const picked =
        e.altKey || !isSelectableEntity(hit.sel)
          ? [hit.sel]
          : expandSelectionWithGroups(draft, [hit.sel]);

      let nextSelected: SelectionRef[];
      if (e.shiftKey) {
        const currentKeys = new Set(selectedItems.map(selectionKey));
        const pickedKeys = new Set(picked.map(selectionKey));
        const allAlreadySelected = picked.every((s) => currentKeys.has(selectionKey(s)));
        if (allAlreadySelected) {
          nextSelected = selectedItems.filter((s) => !pickedKeys.has(selectionKey(s)));
        } else {
          const merged = new Map<string, SelectionRef>();
          for (const s of selectedItems) merged.set(selectionKey(s), s);
          for (const p of picked) merged.set(selectionKey(p), p);
          nextSelected = Array.from(merged.values());
        }
      } else if (selectedItems.some((s) => selectionKey(s) === selectionKey(hit.sel))) {
        nextSelected = selectedItems;
      } else {
        nextSelected = picked;
      }

      setSelectedItems(nextSelected);

      if (nextSelected.length > 0) {
        const origins = buildDragOrigins(draft, nextSelected);
        dragStartSnapshotRef.current = cloneLevelConfig(draft);
        dragDidMutateRef.current = false;
        dragStateRef.current = {
          active: origins.length > 0,
          startWx: wx,
          startWy: wy,
          origins,
        };
      }
    } else {
      if (!e.shiftKey) setSelectedItems([]);
      selectMarqueeStartRef.current = { x: wx, y: wy };
      setSelectMarqueeBox({ x1: wx, y1: wy, x2: wx, y2: wy });
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { wx, wy } = toWorldCoords(e);
    hoverWorldRef.current = { x: wx, y: wy };

    if ((mode === 'biome_segment' || mode === 'tile_grid') && terrainPaintingRef.current) {
      paintTerrainAt(wx, wy, mode);
      return;
    }

    if (mode === 'erase' && terrainPaintingRef.current) {
      eraseTerrainAt(wx, wy, e.shiftKey);
      return;
    }

    if (mode === 'area_copy' && !pasteMode && marqueeStartRef.current) {
      setAreaBox({
        x1: marqueeStartRef.current.x,
        y1: marqueeStartRef.current.y,
        x2: wx,
        y2: wy,
      });
      return;
    }

    if (mode === 'select' && selectMarqueeStartRef.current) {
      setSelectMarqueeBox({
        x1: selectMarqueeStartRef.current.x,
        y1: selectMarqueeStartRef.current.y,
        x2: wx,
        y2: wy,
      });
      return;
    }

    if (activeHandleRef.current) {
      const hdl = activeHandleRef.current;
      const sx = snapVal(wx);
      const sy = snapVal(wy);
      dragDidMutateRef.current = true;
      setDraft((prev) => applyHandleDrag(prev, hdl, sx, sy));
      return;
    }

    const drag = dragStateRef.current;
    if (!drag || !drag.active) return;

    const dx = snapVal(wx - drag.startWx);
    const dy = snapVal(wy - drag.startWy);
    if (dx !== 0 || dy !== 0) {
      dragDidMutateRef.current = true;
    }
    setDraft((prev) => moveSelectionFromOrigins(prev, drag.origins, dx, dy));
  };

  const handleCanvasMouseUp = () => {
    const draggedSpawn = Boolean(
      dragStateRef.current?.active &&
        dragStateRef.current.origins.some((o) => o.sel.kind === 'spawn')
    );
    if (mode === 'select' && selectMarqueeStartRef.current && selectMarqueeBox) {
      const bx = Math.min(selectMarqueeBox.x1, selectMarqueeBox.x2);
      const by = Math.min(selectMarqueeBox.y1, selectMarqueeBox.y2);
      const bw = Math.abs(selectMarqueeBox.x2 - selectMarqueeBox.x1);
      const bh = Math.abs(selectMarqueeBox.y2 - selectMarqueeBox.y1);
      if (bw >= 8 || bh >= 8) {
        const inside = getOrderedEntities(draft)
          .filter((ent) => ent.x + ent.w >= bx && ent.x <= bx + bw && ent.y + ent.h >= by && ent.y <= by + bh)
          .map((ent) => ent.sel);
        const expanded = expandSelectionWithGroups(draft, inside);
        if (expanded.length > 0) {
          soundFX.interact();
          setSelectedItems(expanded);
        }
      }
    }
    if (dragDidMutateRef.current && dragStartSnapshotRef.current) {
      pushUndoSnapshot(dragStartSnapshotRef.current);
    }
    if (draggedSpawn && cameraFollowChar) {
      followCharacterCamera(draft);
    }
    dragStartSnapshotRef.current = null;
    dragDidMutateRef.current = false;
    activeHandleRef.current = null;
    selectMarqueeStartRef.current = null;
    setSelectMarqueeBox(null);
    dragStateRef.current = null;
    terrainPaintingRef.current = false;
    lastPaintedCellRef.current = null;
    marqueeStartRef.current = null;
  };

  const copySelectedObjects = () => {
    const clip = copyEntitiesToClipboard(draft, selectedItems);
    if (!clip) {
      setStatusToast('Pilih minimal 1 objek (atau grup) terlebih dahulu untuk disalin!');
      return;
    }
    soundFX.interact();
    setObjectClipboard(clip);
    setStatusToast(`${countClipboardItems(clip)} objek disalin ke clipboard! Tekan TEMPEL / Ctrl+V.`);
  };

  const pasteObjectClipboard = (offsetPx = 48) => {
    if (!objectClipboard) {
      setStatusToast('Clipboard objek masih kosong! Pilih objek lalu klik SALIN (Ctrl+C).');
      return;
    }
    soundFX.coin();
    pushUndoSnapshot();
    const selBounds = getSelectionBounds(draft, selectedItems.filter(isSelectableEntity));
    const tx = selBounds ? snapVal(selBounds.minX + offsetPx) : snapVal(cameraX + 120);
    const ty = selBounds
      ? snapVal(selBounds.minY)
      : Math.round(cameraY + VIEWPORT_H * 0.5 - objectClipboard.heightPx / 2);
    const { nextLevel, pastedSelections } = pasteClipboardEntities(draft, objectClipboard, tx, ty);
    setDraft(nextLevel);
    setSelectedItems(pastedSelections);
    setStatusToast(`${pastedSelections.length} objek berhasil ditempel!`);
  };

  const duplicateSelected = () => {
    const clip = copyEntitiesToClipboard(draft, selectedItems);
    if (!clip) return;
    const bounds = getSelectionBounds(draft, selectedItems.filter(isSelectableEntity));
    if (!bounds) return;
    soundFX.coin();
    pushUndoSnapshot();
    const { nextLevel, pastedSelections } = pasteClipboardEntities(
      draft,
      clip,
      snapVal(bounds.minX + 48),
      bounds.minY
    );
    setDraft(nextLevel);
    setSelectedItems(pastedSelections);
    setStatusToast(`${pastedSelections.length} objek diduplikasi!`);
  };

  const groupSelected = () => {
    const selectable = selectedItems.filter(isSelectableEntity);
    if (selectable.length < 2) {
      setStatusToast('Pilih minimal 2 objek (tahan Shift+Klik atau seret kotak pilih) untuk digrup!');
      return;
    }
    soundFX.correct();
    pushUndoSnapshot();
    const gid = `grp-${Date.now().toString(36)}`;
    setDraft((prev) => setEntitiesGroup(prev, selectable, gid));
    setStatusToast(`${selectable.length} objek berhasil digabung menjadi 1 grup!`);
  };

  const ungroupSelected = () => {
    const selectable = selectedItems.filter(isSelectableEntity);
    if (selectable.length === 0) return;
    soundFX.interact();
    pushUndoSnapshot();
    setDraft((prev) => setEntitiesGroup(prev, selectable, undefined));
    setStatusToast('Grup objek dipisahkan kembali menjadi objek satuan.');
  };

  const jumpCameraToSelection = (sel: SelectionRef) => {
    const r = getSelectionRect(draft, sel);
    if (!r) return;
    panCameraTo(
      r.x - VIEWPORT_W / (2 * zoom) + r.w / 2,
      r.y - VIEWPORT_H / (2 * zoom) + r.h / 2
    );
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (quickPlayMode !== 'none') {
        if (e.key === 'Escape') {
          e.preventDefault();
          setQuickPlayMode('none');
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (mod && k === 'z' && e.shiftKey) {
        e.preventDefault();
        handleRedo();
      } else if (mod && k === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (mod && k === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (mod && k === 'c') {
        if (selectedItems.some(isSelectableEntity)) {
          e.preventDefault();
          copySelectedObjects();
        }
      } else if (mod && k === 'v') {
        if (objectClipboard) {
          e.preventDefault();
          pasteObjectClipboard();
        }
      } else if (mod && k === 'd') {
        if (selectedItems.some(isSelectableEntity)) {
          e.preventDefault();
          duplicateSelected();
        }
      } else if (mod && k === 'g') {
        e.preventDefault();
        groupSelected();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedItems.some((s) => s.kind !== 'spawn' && s.kind !== 'goal')) {
          e.preventDefault();
          deleteSelection();
        }
      } else if (e.key === 'Escape') {
        setSelectedItems([]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const clearTotalCanvas = () => {
    pushUndoSnapshot();
    soundFX.bump();
    setDraft((prev) => ({
      ...prev,
      customTerrain: true,
      terrainTiles: [],
      props: [],
      blocks: [],
      collectibles: [],
      enemies: [],
      hazards: [],
      movingPlatforms: [],
      puzzles: [],
      gates: [],
      portals: [],
      animals: [],
      bosses: [],
      waterZones: [],
      checkpoints: [],
      warps: [],
      switches: [],
      doors: [],
      triggerZones: [],
      customObjects: [],
    }));
    setSelection(null);
    setAreaBox(null);
    setStatusToast('Kanvas & lantai dikosongkan total! Gunakan Kuas Lantai 48×48 untuk membangun dari nol.');
  };

  const clearFloorOnly = () => {
    pushUndoSnapshot();
    soundFX.bump();
    setDraft((prev) => ({
      ...prev,
      customTerrain: true,
      terrainTiles: [],
      waterZones: [],
    }));
    setStatusToast('Semua lantai dihapus! Kanvas sekarang 100% full canvas.');
  };

  const fillBaseFloor = () => {
    pushUndoSnapshot();
    soundFX.correct();
    setDraft((prev) => ({
      ...prev,
      customTerrain: true,
      terrainTiles: buildDefaultTerrainTiles(prev),
    }));
    setStatusToast('Lantai dasar bioma diisi kembali!');
  };

  const updateEntityScale = (sel: SelectionRef, nextScale: number) => {
    pushUndoSnapshot();
    const safeScale = Math.max(1, Math.min(6, Math.round(nextScale)));
    setDraft((prev) => {
      const snapFloor = (x: number, oldY: number, oldH: number, newH: number) => {
        const surfOld = findSafeSurfaceY(prev, x, oldH);
        if (Math.abs(oldY - surfOld) <= 8) return findSafeSurfaceY(prev, x, newH);
        if (prev.unlimitedSpace) return oldY;
        return Math.min(VIEWPORT_H - newH, oldY);
      };

      if (sel.kind === 'prop') {
        return {
          ...prev,
          props: prev.props.map((pr) => {
            if (pr.id !== sel.id) return pr;
            const oldDims = getItemDims(pr.spriteId, getEffectiveScale(pr));
            const newDims = getItemDims(pr.spriteId, safeScale);
            return { ...pr, pixelScale: safeScale, y: snapFloor(pr.x, pr.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'block') {
        return {
          ...prev,
          blocks: prev.blocks.map((b) => {
            if (b.id !== sel.id) return b;
            const oldDims = getItemDims(b.spriteId, getEffectiveScale(b));
            const newDims = getItemDims(b.spriteId, safeScale);
            return { ...b, pixelScale: safeScale, y: snapFloor(b.x, b.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'collectible') {
        return {
          ...prev,
          collectibles: prev.collectibles.map((c) =>
            c.id === sel.id ? { ...c, pixelScale: safeScale } : c
          ),
        };
      }
      if (sel.kind === 'enemy') {
        return {
          ...prev,
          enemies: prev.enemies.map((en) => {
            if (en.id !== sel.id) return en;
            const oldDims = getItemDims(en.spriteId, getEffectiveScale(en));
            const newDims = getItemDims(en.spriteId, safeScale);
            return { ...en, pixelScale: safeScale, y: snapFloor(en.x, en.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'hazard') {
        return {
          ...prev,
          hazards: (prev.hazards || []).map((hz) => {
            if (hz.id !== sel.id) return hz;
            const oldDims = getItemDims(hz.spriteId, getEffectiveScale(hz));
            const newDims = getItemDims(hz.spriteId, safeScale);
            return { ...hz, pixelScale: safeScale, y: snapFloor(hz.x, hz.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'movingPlatform') {
        return {
          ...prev,
          movingPlatforms: (prev.movingPlatforms || []).map((mp) =>
            mp.id === sel.id ? { ...mp, pixelScale: safeScale } : mp
          ),
        };
      }
      if (sel.kind === 'gate') {
        return {
          ...prev,
          gates: (prev.gates || []).map((gt) => {
            if (gt.id !== sel.id) return gt;
            const oldDims = getItemDims(gt.spriteId, getEffectiveScale(gt));
            const newDims = getItemDims(gt.spriteId, safeScale);
            return { ...gt, pixelScale: safeScale, y: snapFloor(gt.x, gt.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'puzzle') {
        return {
          ...prev,
          puzzles: (prev.puzzles || []).map((pz) => {
            if (pz.id !== sel.id) return pz;
            const oldDims = getItemDims(pz.spriteId, getEffectiveScale(pz));
            const newDims = getItemDims(pz.spriteId, safeScale);
            return { ...pz, pixelScale: safeScale, y: snapFloor(pz.x, pz.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'portal') {
        return {
          ...prev,
          portals: (prev.portals || []).map((pt) => {
            if (pt.id !== sel.id) return pt;
            const oldDims = getItemDims(pt.spriteId, getEffectiveScale(pt));
            const newDims = getItemDims(pt.spriteId, safeScale);
            return { ...pt, pixelScale: safeScale, y: snapFloor(pt.x, pt.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'animal') {
        return {
          ...prev,
          animals: (prev.animals || []).map((an) => {
            if (an.id !== sel.id) return an;
            const oldDims = getItemDims(an.spriteId, getEffectiveScale(an));
            const newDims = getItemDims(an.spriteId, safeScale);
            return { ...an, pixelScale: safeScale, y: snapFloor(an.x, an.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'boss') {
        return {
          ...prev,
          bosses: (prev.bosses || []).map((bs) => {
            if (bs.id !== sel.id) return bs;
            const oldDims = getItemDims(bs.spriteId, getEffectiveScale(bs));
            const newDims = getItemDims(bs.spriteId, safeScale);
            return { ...bs, pixelScale: safeScale, y: snapFloor(bs.x, bs.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'checkpoint') {
        return {
          ...prev,
          checkpoints: (prev.checkpoints || []).map((cp) => {
            if (cp.id !== sel.id) return cp;
            const oldDims = getItemDims(cp.spriteId, getEffectiveScale(cp));
            const newDims = getItemDims(cp.spriteId, safeScale);
            return { ...cp, pixelScale: safeScale, y: snapFloor(cp.x, cp.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'warp') {
        return {
          ...prev,
          warps: (prev.warps || []).map((wp) => {
            if (wp.id !== sel.id) return wp;
            const oldDims = getItemDims(wp.spriteId, getEffectiveScale(wp));
            const newDims = getItemDims(wp.spriteId, safeScale);
            return { ...wp, pixelScale: safeScale, y: snapFloor(wp.x, wp.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'switch') {
        return {
          ...prev,
          switches: (prev.switches || []).map((sw) => {
            if (sw.id !== sel.id) return sw;
            const oldDims = getItemDims(sw.spriteId, getEffectiveScale(sw));
            const newDims = getItemDims(sw.spriteId, safeScale);
            return { ...sw, pixelScale: safeScale, y: snapFloor(sw.x, sw.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'door') {
        return {
          ...prev,
          doors: (prev.doors || []).map((dr) => {
            if (dr.id !== sel.id) return dr;
            const oldDims = getItemDims(dr.spriteId, getEffectiveScale(dr));
            const newDims = getItemDims(dr.spriteId, safeScale);
            return { ...dr, pixelScale: safeScale, y: snapFloor(dr.x, dr.y, oldDims.h, newDims.h) };
          }),
        };
      }
      if (sel.kind === 'customObject') {
        return {
          ...prev,
          customObjects: (prev.customObjects || []).map((co) => {
            if (co.id !== sel.id) return co;
            const oldSz = 16 * getEffectiveScale(co);
            const newSz = 16 * safeScale;
            return { ...co, pixelScale: safeScale, y: snapFloor(co.x, co.y, oldSz, newSz) };
          }),
        };
      }
      return prev;
    });
  };

  const selectedProp =
    selection?.kind === 'prop' ? draft.props.find((p) => p.id === selection.id) : null;
  const selectedBlock =
    selection?.kind === 'block' ? draft.blocks.find((b) => b.id === selection.id) : null;
  const selectedCollectible =
    selection?.kind === 'collectible' ? draft.collectibles.find((c) => c.id === selection.id) : null;
  const selectedEnemy =
    selection?.kind === 'enemy' ? draft.enemies.find((e) => e.id === selection.id) : null;
  const selectedHazard =
    selection?.kind === 'hazard' ? (draft.hazards || []).find((h) => h.id === selection.id) : null;
  const selectedMovingPlatform =
    selection?.kind === 'movingPlatform'
      ? (draft.movingPlatforms || []).find((m) => m.id === selection.id)
      : null;
  const selectedGate =
    selection?.kind === 'gate' ? (draft.gates || []).find((g) => g.id === selection.id) : null;
  const selectedPuzzle =
    selection?.kind === 'puzzle' ? (draft.puzzles || []).find((p) => p.id === selection.id) : null;
  const selectedPortal =
    selection?.kind === 'portal' ? (draft.portals || []).find((p) => p.id === selection.id) : null;
  const selectedAnimal =
    selection?.kind === 'animal' ? (draft.animals || []).find((a) => a.id === selection.id) : null;
  const selectedBoss =
    selection?.kind === 'boss' ? (draft.bosses || []).find((b) => b.id === selection.id) : null;
  const selectedWater =
    selection?.kind === 'water' ? (draft.waterZones || [])[selection.index] : null;
  const selectedCheckpoint =
    selection?.kind === 'checkpoint'
      ? (draft.checkpoints || []).find((c) => c.id === selection.id)
      : null;
  const selectedWarp =
    selection?.kind === 'warp' ? (draft.warps || []).find((w) => w.id === selection.id) : null;
  const selectedSwitch =
    selection?.kind === 'switch' ? (draft.switches || []).find((s) => s.id === selection.id) : null;
  const selectedDoor =
    selection?.kind === 'door' ? (draft.doors || []).find((d) => d.id === selection.id) : null;
  const selectedTriggerZone =
    selection?.kind === 'triggerZone'
      ? (draft.triggerZones || []).find((t) => t.id === selection.id)
      : null;
  const selectedCustomObject =
    selection?.kind === 'customObject'
      ? (draft.customObjects || []).find((c) => c.id === selection.id)
      : null;

  const activeSideQuest = getResolvedSideQuest(selectedSideId, rpgState) || SIDE_QUESTS[0];

  const renderScaleControl = (sel: SelectionRef, currentScale: number) => (
    <div className="bg-[#EEF8FF] border-2 border-[#3B2F4A]/30 rounded-xl p-2.5 space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="font-pixel text-[10px] text-[#49639E] flex items-center gap-1">
          <Maximize2 className="w-3.5 h-3.5" /> UKURAN PIKSEL ({currentScale}x)
        </span>
        <span className="text-[10px] font-bold text-[#16A34A]">Presisi Anti-Stretch</span>
      </div>
      <div className="grid grid-cols-6 gap-1">
        {[1, 2, 3, 4, 5, 6].map((sc) => (
          <button
            key={sc}
            onClick={() => {
              soundFX.interact();
              updateEntityScale(sel, sc);
            }}
            className={`py-1 rounded-lg font-pixel text-[10px] border ${
              currentScale === sc
                ? 'bg-[#3B2F4A] text-white border-[#3B2F4A]'
                : 'bg-white text-[#3B2F4A] border-[#CBD5E1] hover:bg-[#FEF3C7]'
            }`}
          >
            {sc}x
          </button>
        ))}
      </div>
    </div>
  );

  const orderedList = getOrderedEntities(draft);
  const selectedKeySet = new Set(selectedItems.map(selectionKey));
  const selectedSelectable = selectedItems.filter(isSelectableEntity);
  const selectedEntityInfos = orderedList.filter((e) => selectedKeySet.has(selectionKey(e.sel)));
  const activeGroupIds = Array.from(
    new Set(orderedList.map((e) => e.groupId).filter((g): g is string => Boolean(g)))
  );
  const singleEntityInfo =
    selection && isSelectableEntity(selection)
      ? orderedList.find((e) => selectionKey(e.sel) === selectionKey(selection)) || null
      : null;

  const nudgeSelection = (targets: SelectionRef[], dx: number, dy: number) => {
    const origins = buildDragOrigins(draft, targets);
    if (origins.length === 0) return;
    setDraft((prev) => moveSelectionFromOrigins(prev, origins, dx, dy));
  };

  const renderLayerGroupBox = (
    targets: SelectionRef[],
    currentLayer?: ObjectLayer,
    currentZ?: number,
    currentGroupId?: string
  ) => {
    const anyGrouped =
      Boolean(currentGroupId) || selectedEntityInfos.some((info) => Boolean(info.groupId));
    return (
      <div className="bg-[#FAF5FF] border-2 border-[#7E22CE]/30 rounded-xl p-2.5 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-1">
          <span className="font-pixel text-[10px] text-[#7E22CE] flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> LAYER & URUTAN
          </span>
          {currentZ !== undefined && (
            <span className="text-[10px] font-bold text-[#6B21A8] bg-white px-1.5 py-0.5 rounded border border-[#7E22CE]/30">
              Z: {currentZ}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1">
          {(
            [
              { id: 'bg', label: 'Belakang (BG)' },
              { id: 'mid', label: 'Tengah (MID)' },
              { id: 'fg', label: 'Depan (FG)' },
            ] as Array<{ id: ObjectLayer; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                soundFX.interact();
                setDraft((p) => setEntitiesLayer(p, targets, opt.id));
              }}
              className={`py-1 px-1 rounded-lg text-[10px] font-bold border whitespace-nowrap ${
                currentLayer === opt.id
                  ? 'bg-[#7E22CE] text-white border-[#7E22CE]'
                  : 'bg-white text-[#3B2F4A] border-[#CBD5E1] hover:bg-[#F3E8FF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-1">
          <button
            onClick={() => {
              soundFX.interact();
              setDraft((p) => reorderEntitiesZ(p, targets, 'forward'));
            }}
            className="py-1 px-1 rounded-lg bg-white border border-[#CBD5E1] hover:bg-[#F3E8FF] text-[10px] font-bold flex items-center justify-center gap-0.5 whitespace-nowrap"
            title="Naikkan 1 tingkat"
          >
            <ArrowUp className="w-3 h-3" /> Naik
          </button>
          <button
            onClick={() => {
              soundFX.interact();
              setDraft((p) => reorderEntitiesZ(p, targets, 'backward'));
            }}
            className="py-1 px-1 rounded-lg bg-white border border-[#CBD5E1] hover:bg-[#F3E8FF] text-[10px] font-bold flex items-center justify-center gap-0.5 whitespace-nowrap"
            title="Turunkan 1 tingkat"
          >
            <ArrowDown className="w-3 h-3" /> Turun
          </button>
          <button
            onClick={() => {
              soundFX.interact();
              setDraft((p) => reorderEntitiesZ(p, targets, 'front'));
            }}
            className="py-1 px-1 rounded-lg bg-white border border-[#CBD5E1] hover:bg-[#F3E8FF] text-[10px] font-bold whitespace-nowrap"
            title="Taruh paling depan di layer ini"
          >
            ⤒ Depan
          </button>
          <button
            onClick={() => {
              soundFX.interact();
              setDraft((p) => reorderEntitiesZ(p, targets, 'back'));
            }}
            className="py-1 px-1 rounded-lg bg-white border border-[#CBD5E1] hover:bg-[#F3E8FF] text-[10px] font-bold whitespace-nowrap"
            title="Taruh paling belakang di layer ini"
          >
            ⤓ Belakang
          </button>
        </div>

        {singleEntityInfo && (
          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            <label className="font-bold text-[11px]">
              Posisi X (px)
              <input
                type="number"
                value={Math.round(singleEntityInfo.x)}
                onChange={(e) => {
                  const nx = Number(e.target.value);
                  if (!Number.isFinite(nx)) return;
                  nudgeSelection([singleEntityInfo.sel], nx - singleEntityInfo.x, 0);
                }}
                className="w-full mt-0.5 px-2 py-1 rounded-lg border border-[#3B2F4A]/50 bg-white text-xs"
              />
            </label>
            <label className="font-bold text-[11px]">
              Posisi Y (px)
              <input
                type="number"
                value={Math.round(singleEntityInfo.y)}
                onChange={(e) => {
                  const ny = Number(e.target.value);
                  if (!Number.isFinite(ny)) return;
                  nudgeSelection([singleEntityInfo.sel], 0, ny - singleEntityInfo.y);
                }}
                className="w-full mt-0.5 px-2 py-1 rounded-lg border border-[#3B2F4A]/50 bg-white text-xs"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {targets.length >= 2 && (
            <button
              onClick={groupSelected}
              className="flex-1 py-1 px-2 rounded-lg bg-[#DDD6FE] hover:bg-[#C4B5FD] border border-[#3B2F4A] font-pixel text-[9px] whitespace-nowrap"
            >
              GABUNG GRUP ({targets.length})
            </button>
          )}
          {anyGrouped && (
            <button
              onClick={ungroupSelected}
              className="flex-1 py-1 px-2 rounded-lg bg-[#FFE4EC] hover:bg-[#FFCDD9] border border-[#3B2F4A] font-pixel text-[9px] whitespace-nowrap"
            >
              PISAH GRUP
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`w-full mx-auto space-y-3 pb-8 ${
        isPortrait ? 'max-w-[440px]' : ''
      }`}
    >
      {/* Studio Top Bar */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2.5 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onBack}
            className="pixel-btn min-h-[42px] bg-[#F3EDF7] hover:bg-[#E7DDF0] px-3 py-1.5 rounded-xl font-pixel text-xs flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BERANDA</span>
          </button>

          <button
            onClick={() => {
              soundFX.interact();
              setShowCreateWorldModal(true);
            }}
            className="pixel-btn min-h-[42px] bg-[#FF9EB5] hover:bg-[#F472B6] text-[#3B2F4A] px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Buat Dunia Baru dari Template"
          >
            <Wand2 className="w-4 h-4" />
            <span>BARU</span>
          </button>

          <div className="flex items-center gap-1 bg-[#F4EFF9] p-1 rounded-xl border-2 border-[#3B2F4A]/15 overflow-x-auto max-w-full">
            {STAGE_ORDER.map((sid) => (
              <button
                key={sid}
                onClick={() => switchStage(sid)}
                className={`px-2.5 py-1 rounded-lg font-pixel text-[10px] whitespace-nowrap shrink-0 ${
                  !activeWorldId && stageId === sid
                    ? 'bg-[#3B2F4A] text-white'
                    : 'text-[#5C4B6E] hover:bg-white'
                }`}
              >
                {LEVELS[sid].stageNumber}. {sid.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleUndo}
            disabled={historyCounts.past === 0}
            title="Undo (Ctrl+Z)"
            className={`pixel-btn px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              historyCounts.past > 0
                ? 'bg-white hover:bg-[#F3EDF7]'
                : 'bg-[#F3EDF7]/50 opacity-45 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-3.5 h-3.5" />
            UNDO
          </button>
          <button
            onClick={handleRedo}
            disabled={historyCounts.future === 0}
            title="Redo (Ctrl+Y)"
            className={`pixel-btn px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              historyCounts.future > 0
                ? 'bg-white hover:bg-[#F3EDF7]'
                : 'bg-[#F3EDF7]/50 opacity-45 cursor-not-allowed'
            }`}
          >
            <Redo2 className="w-3.5 h-3.5" />
            REDO
          </button>

          <button
            onClick={() => {
              soundFX.interact();
              const curIdx = SNAP_STEPS.indexOf(snapStep);
              const nextStep = SNAP_STEPS[(curIdx + 1) % SNAP_STEPS.length];
              setSnapStep(nextStep);
              setStatusToast(
                nextStep === 0
                  ? 'Mode Bebas: penempatan piksel tanpa grid'
                  : `Snap-to-Grid ${nextStep}px aktif!`
              );
            }}
            title="Ubah ketelitian Snap-to-Grid (Bebas / 12px / 24px / 48px)"
            className={`pixel-btn px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 tabular-nums ${
              snapGrid ? 'bg-[#DDF2FD]' : 'bg-white'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            {snapGrid ? `SNAP ${snapStep}px` : 'BEBAS'}
          </button>

          <button
            onClick={clearFloorOnly}
            title="Hapus semua lantai default/custom agar menjadi full canvas tanpa menghilangkan objek"
            className="pixel-btn bg-[#FED7AA] hover:bg-[#FDBA74] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Eraser className="w-3.5 h-3.5" />
            HAPUS LANTAI
          </button>

          <button
            onClick={clearTotalCanvas}
            className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            KOSONGKAN TOTAL
          </button>

          {!activeWorldId && (
            <button
              onClick={() => {
                pushUndoSnapshot();
                soundFX.interact();
                onResetStageLevel(stageId);
                setDraft(cloneLevelConfig(LEVELS[stageId]));
                setSelection(null);
                setStatusToast('Stage dikembalikan ke tata letak asli!');
              }}
              className="pixel-btn bg-white hover:bg-[#F3EDF7] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              RESET
            </button>
          )}

          {activeWorldId && onDeleteCustomWorld && (
            <button
              onClick={() => {
                soundFX.bump();
                onDeleteCustomWorld(activeWorldId);
                switchStage('kelas');
                setStatusToast('Dunia kreasi dihapus.');
              }}
              className="pixel-btn bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              HAPUS DUNIA
            </button>
          )}

          <button
            onClick={() => {
              soundFX.correct();
              if (activeWorldId && onSaveCustomWorld) {
                const entry = buildCurrentWorldEntry();
                onSaveCustomWorld(entry);
                setStatusToast(`Dunia "${entry.name}" tersimpan!`);
              } else {
                onSaveStageLevel(stageId, draft);
                setStatusToast('Perubahan lingkungan tersimpan!');
              }
            }}
            className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            SIMPAN
          </button>

          <button
            onClick={() => {
              soundFX.interact();
              const issues = validateLevelConfig(draft);
              setValidationIssues(issues);
              setShowValidatorDrawer(true);
              setStatusToast(
                issues.length === 0
                  ? 'Validasi lolos! Level siap dimainkan.'
                  : `Ditemukan ${issues.length} catatan kelayakan level.`
              );
            }}
            className="pixel-btn bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#166534] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Periksa kelayakan level"
          >
            <BadgeCheck className="w-3.5 h-3.5" />
            <span>CEK</span>
          </button>

          <button
            onClick={() => {
              soundFX.interact();
              setPlaytestNonce((n) => n + 1);
              setQuickPlayMode('spawn');
            }}
            className="pixel-btn bg-[#C4B5FD] hover:bg-[#A78BFA] text-[#3B2F4A] px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Uji coba langsung"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>TES</span>
          </button>

          {onCycleOrientation && (
            <button
              onClick={onCycleOrientation}
              className="pixel-btn bg-[#E0F2FE] hover:bg-[#BAE6FD] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
              title={`Mode Layar: ${getOrientationShortLabel(orientationMode)}`}
            >
              <MonitorSmartphone className="w-3.5 h-3.5 text-[#0369A1]" />
              <span>{getOrientationShortLabel(orientationMode)}</span>
            </button>
          )}

          {onSwitchToGamer && (
            <button
              onClick={() => {
                soundFX.interact();
                onSwitchToGamer();
              }}
              className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] text-[#9D174D] px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
              title="Kunci Workspace Studio & kembali ke Mode Gamer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>GAMER</span>
            </button>
          )}

          <button
            onClick={() => {
              soundFX.stageClear();
              if (activeWorldId && onPlayCustomWorld) {
                const entry = buildCurrentWorldEntry();
                onSaveCustomWorld?.(entry);
                onPlayCustomWorld(entry);
              } else {
                onSaveAndPlay(stageId, draft);
              }
            }}
            className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] px-4 py-1.5 rounded-xl font-pixel text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>MAIN</span>
          </button>
        </div>
      </div>

      {/* Dunia Kreasiku Selector + Mode & Season Strip */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-pixel text-[10px] text-[#FF6B8B] shrink-0">
            DUNIA KREASIKU ({customWorlds.length}):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {customWorlds.map((cw) => (
              <button
                key={cw.id}
                onClick={() => switchToCustomWorld(cw)}
                className={`px-3 py-1 rounded-xl border-2 font-bold text-xs whitespace-nowrap transition-colors ${
                  activeWorldId === cw.id
                    ? 'bg-[#FDE047] border-[#3B2F4A] text-[#3B2F4A]'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#475569] hover:bg-white'
                }`}
              >
                ★ {cw.name}
              </button>
            ))}
          </div>
          {activeWorldId && (
            <input
              type="text"
              value={customWorldName}
              onChange={(e) => setCustomWorldName(e.target.value)}
              placeholder="Nama Dunia..."
              className="px-2.5 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white text-xs font-bold w-40"
            />
          )}
        </div>

        {/* Game Mode & Season Mode Quick Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[#F4EFF9] p-1 rounded-xl border border-[#3B2F4A]/20">
            <button
              onClick={() => setDraft((p) => ({ ...p, gameMode: 'mission' }))}
              className={`px-2.5 py-1 rounded-lg font-pixel text-[10px] whitespace-nowrap ${
                (draft.gameMode || 'mission') === 'mission'
                  ? 'bg-[#3B2F4A] text-white'
                  : 'text-[#5C4B6E]'
              }`}
            >
              MODE MISI
            </button>
            <button
              onClick={() => setDraft((p) => ({ ...p, gameMode: 'survival' }))}
              className={`px-2.5 py-1 rounded-lg font-pixel text-[10px] whitespace-nowrap ${
                draft.gameMode === 'survival'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#5C4B6E]'
              }`}
            >
              MODE SURVIVAL
            </button>
          </div>

          <select
            value={draft.seasonMode || 'auto'}
            onChange={(e) =>
              setDraft((p) => ({ ...p, seasonMode: e.target.value as SeasonMode }))
            }
            className="px-2.5 py-1 rounded-xl border-2 border-[#3B2F4A]/40 bg-[#FFF8ED] text-xs font-bold"
            title="Pilihan Musim"
          >
            <option value="auto">Musim: Otomatis (4 Musim)</option>
            <option value="semi">Musim Semi Sakura</option>
            <option value="panas">Musim Panas Surya</option>
            <option value="gugur">Musim Gugur Kencana</option>
            <option value="hujan">Musim Hujan Tirta</option>
          </select>
        </div>
      </div>

      {statusToast && (
        <div className="bg-[#DCFCE7] border-2 border-[#3B2F4A] rounded-xl px-4 py-2 font-pixel text-[11px] text-[#166534] text-center">
          {statusToast}
        </div>
      )}

      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFFDF9] border-3 border-[#3B2F4A] rounded-2xl px-3.5 py-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => {
              setMode('select');
              setPasteMode(false);
            }}
            className={`pixel-btn px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              mode === 'select' ? 'bg-[#FDE047]' : 'bg-white'
            }`}
          >
            <MousePointer className="w-3.5 h-3.5" />
            PILIH & GESER
          </button>
          <button
            onClick={() => {
              setMode('place');
              setPasteMode(false);
            }}
            className={`pixel-btn px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              mode === 'place' ? 'bg-[#86EFAC]' : 'bg-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            OBJEK ({brushScale}x)
          </button>
          <button
            onClick={() => {
              setMode('biome_segment');
              setPasteMode(false);
            }}
            className={`pixel-btn px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              mode === 'biome_segment' ? 'bg-[#BAE6FD]' : 'bg-white'
            }`}
          >
            <PaintBucket className="w-3.5 h-3.5" />
            KUAS LANTAI
          </button>
          <button
            onClick={() => {
              setMode('tile_grid');
              setPasteMode(false);
            }}
            className={`pixel-btn px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              mode === 'tile_grid' ? 'bg-[#DDD6FE]' : 'bg-white'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            GRID 48×48
          </button>
          <button
            onClick={() => {
              setMode('area_copy');
            }}
            className={`pixel-btn px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              mode === 'area_copy' ? 'bg-[#FDBA74]' : 'bg-white'
            }`}
          >
            <LassoSelect className="w-3.5 h-3.5" />
            SALIN AREA
          </button>
          <button
            onClick={() => {
              setMode('erase');
              setPasteMode(false);
            }}
            className={`pixel-btn px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
              mode === 'erase' ? 'bg-[#FDA4AF]' : 'bg-white'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            HAPUS KLIK
          </button>

          {mode === 'place' && (
            <div className="flex items-center gap-1 bg-[#EEF8FF] px-2 py-1 rounded-xl border border-[#3B2F4A]/30">
              <span className="font-pixel text-[9px] text-[#49639E]">UKURAN:</span>
              {[1, 2, 3, 4, 5].map((sc) => (
                <button
                  key={sc}
                  onClick={() => setBrushScale(sc)}
                  className={`px-1.5 py-0.5 rounded font-pixel text-[10px] ${
                    brushScale === sc ? 'bg-[#3B2F4A] text-white' : 'bg-white'
                  }`}
                >
                  {sc}x
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-[#5C4B6E]">
          <button
            onClick={() => {
              setSelection({ kind: 'spawn' });
              jumpCameraToSelection({ kind: 'spawn' });
            }}
            className="px-2.5 py-1 rounded-lg border border-[#3B2F4A]/30 bg-[#EEF8FF] text-[11px] flex items-center gap-1 whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#0284C7]" /> Awal ({draft.spawnX},{' '}
            {typeof draft.spawnY === 'number' ? draft.spawnY : 'Auto'})
          </button>
          {draft.gameMode !== 'survival' && (
            <button
              onClick={() => {
                setSelection({ kind: 'goal' });
                jumpCameraToSelection({ kind: 'goal' });
              }}
              className="px-2.5 py-1 rounded-lg border border-[#3B2F4A]/30 bg-[#FEF3C7] text-[11px] flex items-center gap-1 whitespace-nowrap"
            >
              <Flag className="w-3.5 h-3.5 text-[#D97706]" /> Finish ({draft.goalX})
            </button>
          )}
        </div>
      </div>

      {/* Fast Object Copy-Paste, Grouping & Multi-Select Bar */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2 bg-[#FAF5FF] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-pixel text-[10px] text-[#7E22CE] mr-1 whitespace-nowrap">
            {selectedItems.length === 0
              ? 'PILIH OBJEK:'
              : `${selectedItems.length} TERPILIH:`}
          </span>
          <button
            disabled={selectedSelectable.length === 0}
            onClick={copySelectedObjects}
            className="pixel-btn bg-[#DDF2FD] disabled:opacity-45 px-2.5 py-1 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Salin objek/grup terpilih (Ctrl+C)"
          >
            <Copy className="w-3.5 h-3.5" /> SALIN (Ctrl+C)
          </button>
          <button
            disabled={!objectClipboard}
            onClick={() => pasteObjectClipboard()}
            className="pixel-btn bg-[#DCFCE7] disabled:opacity-45 px-2.5 py-1 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Tempel objek/grup tersalin (Ctrl+V)"
          >
            <ClipboardPaste className="w-3.5 h-3.5" /> TEMPEL
            {objectClipboard ? ` (${countClipboardItems(objectClipboard)})` : ''}
          </button>
          <button
            disabled={selectedSelectable.length === 0}
            onClick={duplicateSelected}
            className="pixel-btn bg-[#FEF3C7] disabled:opacity-45 px-2.5 py-1 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Duplikat cepat di sampingnya (Ctrl+D)"
          >
            DUPLIKAT
          </button>
          <button
            disabled={selectedSelectable.length < 2}
            onClick={groupSelected}
            className="pixel-btn bg-[#DDD6FE] disabled:opacity-45 px-2.5 py-1 rounded-xl font-pixel text-[10px] whitespace-nowrap shrink-0"
            title="Gabungkan beberapa objek menjadi 1 grup (Ctrl+G)"
          >
            GABUNG GRUP
          </button>
          <button
            disabled={!selectedEntityInfos.some((e) => Boolean(e.groupId))}
            onClick={ungroupSelected}
            className="pixel-btn bg-white disabled:opacity-45 px-2.5 py-1 rounded-xl font-pixel text-[10px] whitespace-nowrap shrink-0"
          >
            PISAH GRUP
          </button>
          <button
            disabled={selectedItems.filter((s) => s.kind !== 'spawn' && s.kind !== 'goal').length === 0}
            onClick={() => deleteSelection()}
            className="pixel-btn bg-[#FFE4EC] text-[#DC2626] disabled:opacity-45 px-2.5 py-1 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" /> HAPUS
          </button>
        </div>
        <span className="text-[11px] font-semibold text-[#5C4B6E]">
          Tips: Seret kotak di mode Pilih atau Shift+Klik untuk pilih banyak objek; Alt+Klik untuk pilih 1 bagian grup.
        </span>
      </div>

      {/* Contextual Terrain / Area Copy-Paste Sub-Toolbar */}
      {(mode === 'biome_segment' || mode === 'tile_grid') && (
        <div className="pixel-panel rounded-2xl px-3.5 py-2.5 bg-[#F0F9FF] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-pixel text-[10px] text-[#0369A1] mr-1">
              {mode === 'biome_segment' ? 'BIOMA LANTAI:' : 'BLOK 48×48:'}
            </span>
            {BIOME_BRUSH_OPTIONS.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  soundFX.interact();
                  setActiveBiomeBrush(b.id);
                  setTileEraseSubmode(false);
                }}
                className={`px-2.5 py-1 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap ${
                  activeBiomeBrush === b.id && !tileEraseSubmode
                    ? 'bg-[#3B2F4A] text-white border-[#3B2F4A]'
                    : 'bg-white text-[#3B2F4A] border-[#CBD5E1] hover:bg-[#FFFDF9]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded border border-[#3B2F4A]"
                  style={{ backgroundColor: b.swatch }}
                />
                {b.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {mode === 'tile_grid' && (
              <button
                onClick={() => setTileEraseSubmode((v) => !v)}
                className={`pixel-btn px-3 py-1 rounded-xl font-pixel text-[10px] whitespace-nowrap ${
                  tileEraseSubmode ? 'bg-[#FDA4AF]' : 'bg-white'
                }`}
              >
                {tileEraseSubmode ? 'MODE: HAPUS 1 BLOK' : 'PASANG BLOK'}
              </button>
            )}
            <button
              onClick={clearFloorOnly}
              className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] px-3 py-1 rounded-xl font-pixel text-[10px] whitespace-nowrap"
            >
              HAPUS SEMUA LANTAI
            </button>
            <button
              onClick={fillBaseFloor}
              className="pixel-btn bg-[#DCFCE7] px-3 py-1 rounded-xl font-pixel text-[10px] whitespace-nowrap"
            >
              ISI LANTAI AWAL
            </button>
          </div>
        </div>
      )}

      {mode === 'area_copy' && (
        <div className="pixel-panel rounded-2xl px-3.5 py-2.5 bg-[#FFF7ED] flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#9A3412]">
            {pasteMode
              ? 'Klik titik tujuan di kanvas untuk menempel area (blok lantai + seluruh objek)!'
              : 'Seret kotak pada kanvas untuk memilih area, lalu klik SALIN AREA.'}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPasteMode(false)}
              className={`pixel-btn px-3 py-1 rounded-xl font-pixel text-[10px] whitespace-nowrap ${
                !pasteMode ? 'bg-[#FDE047]' : 'bg-white'
              }`}
            >
              1. PILIH KOTAK
            </button>
            <button
              disabled={!areaBox}
              onClick={copySelectedArea}
              className="pixel-btn bg-[#BAE6FD] disabled:opacity-50 px-3 py-1 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" /> 2. SALIN AREA
            </button>
            <button
              disabled={!areaClipboard}
              onClick={() => setPasteMode(true)}
              className={`pixel-btn disabled:opacity-50 px-3 py-1 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap ${
                pasteMode ? 'bg-[#86EFAC]' : 'bg-white'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" /> 3. TEMPEL ({areaClipboard ? `${areaClipboard.cols}×${areaClipboard.rows}` : 'Kosong'})
            </button>
          </div>
        </div>
      )}

      {/* Main Editable 2D Canvas */}
      <div className="relative pixel-panel rounded-2xl overflow-hidden bg-[#FFF8ED]">
        <canvas
          ref={canvasRef}
          width={VIEWPORT_W}
          height={VIEWPORT_H}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={() => {
            hoverWorldRef.current = null;
            handleCanvasMouseUp();
          }}
          className={`w-full h-auto block pixelated ${
            mode === 'place' || mode === 'biome_segment' || mode === 'tile_grid' || mode === 'area_copy'
              ? 'cursor-crosshair'
              : mode === 'erase'
                ? 'cursor-not-allowed'
                : 'cursor-grab'
          }`}
        />
      </div>

      {/* 2D World Camera Scroller (Supports Unlimited Horizontal & 360° Space Mode) */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2 bg-[#FFFDF9] flex flex-wrap items-center gap-2">
        <button
          onClick={() => panCameraTo(0, 0)}
          className="pixel-btn bg-[#F3EDF7] px-2 py-1 rounded-lg font-pixel text-[10px] whitespace-nowrap shrink-0"
          title="Kembali ke titik asal (0, 0)"
        >
          0,0
        </button>
        <button
          onClick={() => panCameraTo(cameraX - 240, cameraY)}
          className="pixel-btn bg-[#F3EDF7] p-1.5 rounded-lg shrink-0"
          aria-label="Geser kamera kiri"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-[190px] flex items-center gap-2.5">
          <span className="font-pixel text-[10px] text-[#49639E] whitespace-nowrap tabular-nums">
            KAMERA X:{Math.round(cameraX)} Y:{Math.round(cameraY)} /{' '}
            {draft.unlimitedSpace
              ? '∞ 360°'
              : draft.unlimitedWorld
                ? `∞ (${draft.worldWidth}px)`
                : `${draft.worldWidth}px`}
          </span>
          <input
            type="range"
            min={draft.unlimitedSpace ? Math.min(-1200, cameraX - 1200) : 0}
            max={
              draft.unlimitedSpace || draft.unlimitedWorld
                ? Math.max(draft.worldWidth - VIEWPORT_W, cameraX + 2400)
                : Math.max(0, draft.worldWidth - VIEWPORT_W)
            }
            value={
              draft.unlimitedSpace || draft.unlimitedWorld
                ? cameraX
                : Math.min(cameraX, Math.max(0, draft.worldWidth - VIEWPORT_W))
            }
            onChange={(e) => panCameraTo(Number(e.target.value), cameraY)}
            className="w-full accent-[#FF6B8B]"
          />
        </div>
        <button
          onClick={() => panCameraTo(cameraX + 240, cameraY)}
          className="pixel-btn bg-[#F3EDF7] p-1.5 rounded-lg shrink-0"
          aria-label="Geser kamera kanan"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => panCameraTo(cameraX, cameraY - 192)}
          className="pixel-btn bg-[#E0F2FE] hover:bg-[#BAE6FD] px-2 py-1 rounded-lg font-pixel text-[10px] flex items-center gap-0.5 whitespace-nowrap shrink-0"
          title="Geser kamera ke atas (bangun platform ke langit tanpa batas!)"
        >
          <ArrowUp className="w-3.5 h-3.5" /> ATAS
        </button>
        <button
          onClick={() => panCameraTo(cameraX, cameraY + 192)}
          className="pixel-btn bg-[#E0F2FE] hover:bg-[#BAE6FD] px-2 py-1 rounded-lg font-pixel text-[10px] flex items-center gap-0.5 whitespace-nowrap shrink-0"
          title="Geser kamera ke bawah"
        >
          <ArrowDown className="w-3.5 h-3.5" /> BAWAH
        </button>
        <input
          type="number"
          step={120}
          value={Math.round(cameraX)}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v)) panCameraTo(v, cameraY);
          }}
          className="w-20 px-2 py-1 rounded-lg border-2 border-[#3B2F4A]/40 bg-white text-xs font-bold"
          title="Koordinat X Kamera"
        />
        <input
          type="number"
          step={96}
          value={Math.round(cameraY)}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v)) panCameraTo(cameraX, v);
          }}
          className="w-20 px-2 py-1 rounded-lg border-2 border-[#3B2F4A]/40 bg-white text-xs font-bold"
          title="Koordinat Y Kamera (negatif = ke atas langit)"
        />
        <button
          onClick={() => {
            soundFX.interact();
            const nextFollow = !cameraFollowChar;
            setCameraFollowChar(nextFollow);
            setDraft((prev) => ({ ...prev, cameraFollow: nextFollow }));
            if (nextFollow) followCharacterCamera(draft);
            setStatusToast(
              nextFollow
                ? 'Kamera Ikuti Karakter AKTIF: menggeser karakter akan memindahkan kamera!'
                : 'Kamera Bebas (Diam): geser karakter tanpa menggerakkan kamera.'
            );
          }}
          className={`pixel-btn px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
            cameraFollowChar ? 'bg-[#38BDF8] text-white' : 'bg-white text-[#3B2F4A]'
          }`}
          title="Jika aktif, kamera mengikuti perpindahan karakter utama"
        >
          <Video className="w-3.5 h-3.5" />
          {cameraFollowChar ? 'IKUT KIRA' : 'CAM DIAM'}
        </button>
        <div className="flex items-center gap-1 bg-[#F4EFF9] p-1 rounded-xl border border-[#3B2F4A]/20 shrink-0">
          <button
            onClick={() => {
              const idx = ZOOM_LEVELS.indexOf(zoom as (typeof ZOOM_LEVELS)[number]);
              setZoom(ZOOM_LEVELS[Math.max(0, (idx === -1 ? 2 : idx) - 1)]);
            }}
            disabled={zoom <= ZOOM_LEVELS[0]}
            className="p-1 rounded-lg bg-white hover:bg-[#EDE9FE] disabled:opacity-40"
            aria-label="Perkecil zoom"
            title="Perkecil kanvas"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          {ZOOM_LEVELS.map((z) => (
            <button
              key={z}
              onClick={() => setZoom(z)}
              className={`px-1.5 py-0.5 rounded-md font-pixel text-[9px] tabular-nums ${
                zoom === z ? 'bg-[#3B2F4A] text-white' : 'text-[#5C4B6E] hover:bg-white'
              }`}
            >
              {z}x
            </button>
          ))}
          <button
            onClick={() => {
              const idx = ZOOM_LEVELS.indexOf(zoom as (typeof ZOOM_LEVELS)[number]);
              setZoom(ZOOM_LEVELS[Math.min(ZOOM_LEVELS.length - 1, (idx === -1 ? 2 : idx) + 1)]);
            }}
            disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
            className="p-1 rounded-lg bg-white hover:bg-[#EDE9FE] disabled:opacity-40"
            aria-label="Perbesar zoom"
            title="Perbesar kanvas"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={() => {
            soundFX.interact();
            const nextSpace = !draft.unlimitedSpace;
            setDraft((prev) => ({
              ...prev,
              unlimitedSpace: nextSpace,
              unlimitedWorld: nextSpace ? true : prev.unlimitedWorld,
              worldWidth: nextSpace
                ? Math.max(prev.worldWidth, cameraX + VIEWPORT_W + 480)
                : prev.worldWidth,
            }));
            setStatusToast(
              nextSpace
                ? 'UNLIMITED SPACE 360° AKTIF! Bebas bangun & pindahkan karakter ke atas, bawah, kiri, kanan tanpa batas!'
                : 'Mode Unlimited Space 360° dimatikan.'
            );
          }}
          className={`pixel-btn px-2.5 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1 whitespace-nowrap shrink-0 ${
            draft.unlimitedSpace
              ? 'bg-[#7E22CE] text-white'
              : 'bg-white text-[#3B2F4A]'
          }`}
          title="Aktifkan ruang 360° tanpa batas langit/bawah/kiri/kanan"
        >
          <InfinityIcon className="w-3.5 h-3.5" />
          {draft.unlimitedSpace ? 'SPACE ∞ ON' : 'SPACE ∞'}
        </button>
      </div>

      {/* Interactive Minimap Navigator */}
      <div className="pixel-panel rounded-2xl px-3.5 py-2 bg-[#FFFDF9] space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#49639E]">
          <span className="font-pixel text-[10px] flex items-center gap-1.5">
            <MapIcon className="w-3.5 h-3.5 text-[#0284C7]" /> MINIMAP NAVIGASI CEPAT (Klik / Seret untuk lompat kamera)
          </span>
          <span className="text-[10px] text-[#64748B] tabular-nums">
            Biru: Spawn · Emas: Finish · Oranye: Sakelar · Ungu: Pintu
          </span>
        </div>
        <canvas
          ref={minimapCanvasRef}
          width={800}
          height={52}
          onPointerDown={(e) => {
            minimapDraggingRef.current = true;
            const mini = minimapCanvasRef.current;
            if (!mini) return;
            const rect = mini.getBoundingClientRect();
            const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
            const spanW = Math.max(draft.worldWidth, cameraX + VIEWPORT_W / zoom, draft.goalX + 120, 1200);
            const minY = Math.min(0, cameraY, ...(draft.blocks || []).map((b) => b.y), draft.spawnY ?? 0);
            const spanH = Math.max(VIEWPORT_H, VIEWPORT_H - minY);
            const targetWx = nx * spanW - VIEWPORT_W / zoom / 2;
            const targetWy = minY + ny * spanH - VIEWPORT_H / zoom / 2;
            panCameraTo(targetWx, targetWy);
          }}
          onPointerMove={(e) => {
            if (!minimapDraggingRef.current) return;
            const mini = minimapCanvasRef.current;
            if (!mini) return;
            const rect = mini.getBoundingClientRect();
            const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
            const spanW = Math.max(draft.worldWidth, cameraX + VIEWPORT_W / zoom, draft.goalX + 120, 1200);
            const minY = Math.min(0, cameraY, ...(draft.blocks || []).map((b) => b.y), draft.spawnY ?? 0);
            const spanH = Math.max(VIEWPORT_H, VIEWPORT_H - minY);
            const targetWx = nx * spanW - VIEWPORT_W / zoom / 2;
            const targetWy = minY + ny * spanH - VIEWPORT_H / zoom / 2;
            panCameraTo(targetWx, targetWy);
          }}
          onPointerUp={() => {
            minimapDraggingRef.current = false;
          }}
          onPointerLeave={() => {
            minimapDraggingRef.current = false;
          }}
          className="w-full h-[52px] rounded-xl border-2 border-[#3B2F4A] cursor-pointer block touch-none"
        />
      </div>

      {/* Level Validator Drawer */}
      {showValidatorDrawer && (
        <div className="pixel-panel rounded-2xl p-3.5 bg-[#FFFDF9] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {validationIssues.length === 0 ? (
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#EA580C]" />
              )}
              <span className="font-pixel text-[11px] text-[#3B2F4A]">
                HASIL VALIDASI LEVEL ({validationIssues.length} TEMUAN)
              </span>
            </div>
            <button
              onClick={() => setShowValidatorDrawer(false)}
              className="pixel-btn bg-[#F3EDF7] px-2.5 py-1 rounded-lg font-pixel text-[9px]"
            >
              TUTUP
            </button>
          </div>

          {validationIssues.length === 0 ? (
            <div className="bg-[#DCFCE7] border-2 border-[#16A34A]/40 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#166534]">
              Semua pemeriksaan lulus! Titik Spawn aman, syarat menang tersedia, dan pasangan Sakelar/Pintu/Warp valid.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {validationIssues.map((issue) => (
                <div
                  key={issue.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs ${
                    issue.severity === 'error'
                      ? 'bg-[#FEE2E2] border-[#EF4444]/60 text-[#991B1B]'
                      : 'bg-[#FEF3C7] border-[#F59E0B]/60 text-[#92400E]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="font-pixel text-[9px] shrink-0">
                      {issue.severity === 'error' ? 'WAJIB' : 'SARAN'}
                    </span>
                    <span className="font-bold">{issue.message}</span>
                  </div>
                  <button
                    onClick={() => {
                      soundFX.interact();
                      panCameraTo(issue.focusX - VIEWPORT_W / 2, issue.focusY - VIEWPORT_H / 2);
                    }}
                    className="pixel-btn bg-white text-[#3B2F4A] px-2.5 py-1 rounded-lg font-pixel text-[9px] whitespace-nowrap shrink-0"
                  >
                    FOKUS
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom Studio Dock */}
      <div
        className={
          isPortrait
            ? 'grid grid-cols-1 gap-3 items-start'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-start'
        }
      >
        {/* Left: Studio Tabs */}
        <div
          className={`${
            isPortrait ? '' : 'lg:col-span-8'
          } pixel-panel rounded-2xl p-4 bg-[#FFFDF9] space-y-3`}
        >
          <div className="flex flex-wrap gap-1.5 border-b-2 border-[#EFE7F6] pb-2.5">
            <button
              onClick={() => setStudioTab('palette')}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                studioTab === 'palette' ? 'bg-[#3B2F4A] text-white' : 'bg-[#F4EFF9] text-[#5C4B6E]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" /> BENDA & ITEM
            </button>
            <button
              onClick={() => setStudioTab('layers')}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                studioTab === 'layers' ? 'bg-[#7E22CE] text-white' : 'bg-[#F4EFF9] text-[#5C4B6E]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> LAYER & GRUP ({orderedList.length})
            </button>
            <button
              onClick={() => setStudioTab('rules')}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                studioTab === 'rules' ? 'bg-[#EA580C] text-white' : 'bg-[#F4EFF9] text-[#5C4B6E]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> ATURAN GAME
            </button>
            <button
              onClick={() => setStudioTab('theme')}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                studioTab === 'theme' ? 'bg-[#3B2F4A] text-white' : 'bg-[#F4EFF9] text-[#5C4B6E]'
              }`}
            >
              <Paintbrush className="w-3.5 h-3.5" /> LANGIT, MUSIM & DUNIA
            </button>
            <button
              onClick={() => setStudioTab('characters')}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                studioTab === 'characters' ? 'bg-[#3B2F4A] text-white' : 'bg-[#F4EFF9] text-[#5C4B6E]'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> KARAKTER & DIALOG
            </button>
            <button
              onClick={() => setStudioTab('missions')}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                studioTab === 'missions' ? 'bg-[#3B2F4A] text-white' : 'bg-[#F4EFF9] text-[#5C4B6E]'
              }`}
            >
              <Target className="w-3.5 h-3.5" /> EDIT MISI & KARTU
            </button>
            <button
              onClick={() => setStudioTab('projects')}
              className={`px-3 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1.5 whitespace-nowrap ${
                studioTab === 'projects' ? 'bg-[#DB2777] text-white' : 'bg-[#F4EFF9] text-[#5C4B6E]'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" /> PROYEK GAME ({gameProjects.length})
            </button>
          </div>

          {studioTab === 'palette' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {PALETTE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setPaletteCat(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                      paletteCat === cat
                        ? 'bg-[#FF9EB5] text-[#3B2F4A] border-2 border-[#3B2F4A]'
                        : 'bg-[#F4EFF9] text-[#5C4B6E]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {EDITOR_PALETTE.filter((item) => item.category === paletteCat).map((item) => {
                  const isActive =
                    mode === 'place' && !placingCustomSpriteId && activeBrush.id === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        soundFX.interact();
                        setPlacingCustomSpriteId(null);
                        setActiveBrush(item);
                        setMode('place');
                      }}
                      className={`pixel-btn p-2.5 rounded-xl flex flex-col items-center gap-1.5 text-center ${
                        isActive ? 'bg-[#DCFCE7] ring-2 ring-[#16A34A]' : 'bg-white hover:bg-[#FFF9F0]'
                      }`}
                    >
                      <div className="h-11 flex items-center justify-center">
                        {item.kind === 'water' ? (
                          <Waves className="w-8 h-8 text-[#0284C7]" />
                        ) : (
                          <PixelSpritePreview sprite={SPRITE_MAP[item.spriteId]} scale={2} animate={false} />
                        )}
                      </div>
                      <span className="text-[11px] font-bold leading-tight text-[#3B2F4A]">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Sprite Pixel Art Kustom 16x16 */}
              <div className="border-t-2 border-[#EFE7F6] pt-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-pixel text-[10px] text-[#7E22CE] flex items-center gap-1.5">
                    <Grid3X3 className="w-3.5 h-3.5" /> PIXEL ART KUSTOM ({customSprites.length})
                  </span>
                  <button
                    onClick={() => {
                      soundFX.interact();
                      setShowPixelArtModal(true);
                    }}
                    className="pixel-btn bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#3B2F4A] px-3 py-1.5 rounded-xl font-pixel text-[9px] flex items-center gap-1 whitespace-nowrap"
                  >
                    <Grid3X3 className="w-3.5 h-3.5 text-[#7C3AED]" />
                    PIXEL ART
                  </button>
                </div>

                {customSprites.length === 0 ? (
                  <p className="text-[11px] text-[#64748B]">
                    Belum ada sprite pixel art kustom. Buka Editor Pixel Art untuk menggambar blok, dekorasi, koin, atau musuh 16×16!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {customSprites.map((sp) => {
                      const active = mode === 'place' && placingCustomSpriteId === sp.id;
                      return (
                        <button
                          key={sp.id}
                          onClick={() => {
                            soundFX.interact();
                            setPlacingCustomSpriteId(sp.id);
                            setMode('place');
                          }}
                          className={`pixel-btn px-2.5 py-2 rounded-xl flex items-center gap-2 text-left ${
                            active ? 'bg-[#FEF3C7] ring-2 ring-[#F59E0B]' : 'bg-white hover:bg-[#FAF5FF]'
                          }`}
                        >
                          <div className="w-8 h-8 rounded border border-[#3B2F4A]/25 bg-[#F8FAFC] flex items-center justify-center shrink-0">
                            <CustomSpriteThumb sprite={sp} scale={2} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-[#3B2F4A] truncate max-w-[110px]">
                              {sp.name}
                            </p>
                            <p className="text-[9px] text-[#64748B]">
                              {CUSTOM_SPRITE_ROLE_LABELS[sp.role]}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {studioTab === 'layers' && (
            <div className="space-y-3 text-xs">
              {activeGroupIds.length > 0 && (
                <div className="bg-[#FAF5FF] border-2 border-[#7E22CE]/25 rounded-xl p-2.5 space-y-2">
                  <p className="font-pixel text-[10px] text-[#7E22CE]">
                    GRUP OBJEK AKTIF ({activeGroupIds.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeGroupIds.map((gid, gi) => {
                      const members = getGroupMembers(draft, gid);
                      return (
                        <div
                          key={gid}
                          className="flex items-center gap-1 bg-white border border-[#7E22CE]/40 rounded-xl px-2 py-1"
                        >
                          <button
                            onClick={() => {
                              soundFX.interact();
                              setSelectedItems(members);
                              if (members[0]) jumpCameraToSelection(members[0]);
                            }}
                            className="font-bold text-[#3B2F4A] hover:underline whitespace-nowrap"
                          >
                            Grup #{gi + 1} ({members.length})
                          </button>
                          <button
                            onClick={() => {
                              const clip = copyEntitiesToClipboard(draft, members);
                              if (clip) {
                                soundFX.interact();
                                setObjectClipboard(clip);
                                setSelectedItems(members);
                                setStatusToast(`Grup #${gi + 1} (${members.length} objek) disalin!`);
                              }
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#DDF2FD] text-[10px] font-bold"
                            title="Salin Grup"
                          >
                            Salin
                          </button>
                          <button
                            onClick={() => {
                              soundFX.interact();
                              setDraft((p) => setEntitiesGroup(p, members, undefined));
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#FFE4EC] text-[#DC2626] text-[10px] font-bold"
                            title="Pisah Grup"
                          >
                            Pisah
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'all', label: 'Semua' },
                      { id: 'fg', label: 'Depan (FG)' },
                      { id: 'mid', label: 'Tengah (MID)' },
                      { id: 'bg', label: 'Belakang (BG)' },
                      { id: 'grouped', label: 'Bergrup' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setLayerFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap ${
                        layerFilter === f.id
                          ? 'bg-[#3B2F4A] text-white'
                          : 'bg-[#F4EFF9] text-[#5C4B6E]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-semibold text-[#5C4B6E]">
                  Urutan atas = tampil paling depan
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                {orderedList
                  .slice()
                  .reverse()
                  .filter((ent) => {
                    if (layerFilter === 'grouped') return Boolean(ent.groupId);
                    if (layerFilter === 'all') return true;
                    return ent.layer === layerFilter;
                  })
                  .map((ent) => {
                    const isSel = selectedKeySet.has(selectionKey(ent.sel));
                    return (
                      <div
                        key={selectionKey(ent.sel)}
                        onClick={(ev) => {
                          soundFX.interact();
                          if (ev.shiftKey) {
                            const key = selectionKey(ent.sel);
                            setSelectedItems((prev) =>
                              prev.some((s) => selectionKey(s) === key)
                                ? prev.filter((s) => selectionKey(s) !== key)
                                : [...prev, ent.sel]
                            );
                          } else {
                            setSelectedItems(
                              ev.altKey ? [ent.sel] : expandSelectionWithGroups(draft, [ent.sel])
                            );
                          }
                        }}
                        className={`flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl border-2 cursor-pointer transition-colors ${
                          isSel
                            ? 'bg-[#FEF3C7] border-[#3B2F4A]'
                            : 'bg-white border-[#E2E8F0] hover:bg-[#FFF9F0]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#CBD5E1] flex items-center justify-center shrink-0 overflow-hidden">
                            {SPRITE_MAP[ent.spriteId] && (
                              <PixelSpritePreview sprite={SPRITE_MAP[ent.spriteId]} scale={1} animate={false} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[#3B2F4A] truncate max-w-[160px]">{ent.label}</p>
                            <p className="text-[10px] text-[#64748B]">
                              X:{Math.round(ent.x)} Y:{Math.round(ent.y)} · Z:{ent.zIndex}
                              {ent.groupId ? ' · Bergrup' : ''}
                            </p>
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-1 flex-wrap"
                          onClick={(ev) => ev.stopPropagation()}
                        >
                          {(['bg', 'mid', 'fg'] as ObjectLayer[]).map((ly) => (
                            <button
                              key={ly}
                              onClick={() => setDraft((p) => setEntitiesLayer(p, [ent.sel], ly))}
                              className={`px-1.5 py-0.5 rounded font-pixel text-[9px] border ${
                                ent.layer === ly
                                  ? 'bg-[#7E22CE] text-white border-[#7E22CE]'
                                  : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'
                              }`}
                            >
                              {ly.toUpperCase()}
                            </button>
                          ))}
                          <button
                            onClick={() => setDraft((p) => reorderEntitiesZ(p, [ent.sel], 'forward'))}
                            className="p-1 rounded bg-[#F3EDF7] border border-[#CBD5E1]"
                            title="Majukan"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => setDraft((p) => reorderEntitiesZ(p, [ent.sel], 'backward'))}
                            className="p-1 rounded bg-[#F3EDF7] border border-[#CBD5E1]"
                            title="Mundurkan"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedItems([ent.sel]);
                              jumpCameraToSelection(ent.sel);
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#DDF2FD] border border-[#3B2F4A]/30 text-[10px] font-bold"
                          >
                            Lihat
                          </button>
                          <button
                            onClick={() => deleteSelection(ent.sel)}
                            className="p-1 rounded bg-[#FFE4EC] text-[#DC2626]"
                            title="Hapus"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                {orderedList.length === 0 && (
                  <p className="text-center text-[#5C4B6E] py-6">
                    Belum ada objek di kanvas. Tambahkan objek dari tab BENDA & ITEM!
                  </p>
                )}
              </div>
            </div>
          )}

          {studioTab === 'theme' && (
            <div className="space-y-4">
              {activeWorldId && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FFF8ED] border-2 border-[#3B2F4A]/20 rounded-xl p-3">
                  <label className="text-xs font-bold block">
                    Judul Dunia Kreasiku
                    <input
                      type="text"
                      value={customWorldName}
                      onChange={(e) => {
                        setCustomWorldName(e.target.value);
                        setDraft((prev) => ({ ...prev, title: e.target.value }));
                      }}
                      className="w-full mt-1 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="text-xs font-bold block">
                    Pesan Pembuka Dunia
                    <input
                      type="text"
                      value={draft.introHint}
                      onChange={(e) => setDraft((prev) => ({ ...prev, introHint: e.target.value }))}
                      className="w-full mt-1 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                </div>
              )}

              <div>
                <p className="font-pixel text-[10px] text-[#49639E] mb-2">SUASANA LANGIT & DINDING</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SKY_THEME_PRESETS.map((th) => (
                    <button
                      key={th.id}
                      onClick={() => {
                        soundFX.interact();
                        setDraft((prev) => ({
                          ...prev,
                          skyColor: th.skyColor,
                          wallAccentColor: th.wallAccentColor,
                          floorAccentColor: th.floorAccentColor,
                          isOutdoor: th.isOutdoor,
                        }));
                      }}
                      className="pixel-btn p-2.5 rounded-xl bg-white hover:bg-[#FFF9F0] flex items-center gap-2 text-left"
                    >
                      <span
                        className="w-6 h-6 rounded-lg border-2 border-[#3B2F4A] shrink-0"
                        style={{ backgroundColor: th.skyColor }}
                      />
                      <span className="text-xs font-bold leading-tight">{th.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="font-pixel text-[10px] text-[#49639E] block mb-1">
                    TILE LANTAI DEFAULT
                  </label>
                  <select
                    value={draft.groundTileId}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        groundTileId: e.target.value as LevelConfig['groundTileId'],
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
                  >
                    {GROUND_TILE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-pixel text-[10px] text-[#49639E] block mb-1">
                    GAYA LATAR BELAKANG
                  </label>
                  <select
                    value={draft.backdropStyle || (draft.isOutdoor ? 'alam' : draft.id)}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        backdropStyle: e.target.value as LevelConfig['backdropStyle'],
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
                  >
                    <option value="alam">Taman & Candi Terbuka</option>
                    <option value="senja">Senja Pegunungan</option>
                    <option value="kelas">Dinding Ruang Kelas</option>
                    <option value="kantin">Dinding Kantin Pastel</option>
                    <option value="lab">Dinding Lab Komputer</option>
                  </select>
                </div>

                <div>
                  <label className="font-pixel text-[10px] text-[#49639E] block mb-1">
                    CUACA MITOLOGI
                  </label>
                  <select
                    value={draft.weatherMode || 'auto'}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        weatherMode: e.target.value as LevelConfig['weatherMode'],
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
                  >
                    <option value="auto">Otomatis Berganti (Dinamis)</option>
                    <option value="surya">Cerah Surya (+Kekuatan)</option>
                    <option value="dewi_sri">Hujan Dewi Sri (+Drop)</option>
                    <option value="bayu">Angin Bayu (+Kecepatan)</option>
                    <option value="kabut_semar">Kabut Semar (+EXP Meditasi)</option>
                  </select>
                </div>

                <div>
                  <label className="font-pixel text-[10px] text-[#49639E] block mb-1">
                    WARNA LANGIT / DINDING
                  </label>
                  <input
                    type="color"
                    value={draft.skyColor}
                    onChange={(e) => setDraft((prev) => ({ ...prev, skyColor: e.target.value }))}
                    className="w-full h-9 rounded-xl border-2 border-[#3B2F4A] bg-white cursor-pointer"
                  />
                </div>

                <div>
                  <label className="font-pixel text-[10px] text-[#49639E] block mb-1">
                    MUSIK LATAR STAGE (BGM)
                  </label>
                  <select
                    value={draft.bgmId || 'ceria_sakura'}
                    onChange={(e) => {
                      const nextBgm = e.target.value as BgmPresetId;
                      setDraft((prev) => ({ ...prev, bgmId: nextBgm }));
                      if (bgmPreviewing) {
                        soundFX.startBgm(nextBgm);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
                  >
                    {BGM_PRESETS.map((bg) => (
                      <option key={bg.id} value={bg.id}>
                        {bg.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1.5 bg-[#F0FDF4] border-2 border-[#16A34A]/25 rounded-xl p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-pixel text-[10px] text-[#0F766E]">
                      PANJANG DUNIA ({draft.unlimitedWorld ? `∞ ${draft.worldWidth}px+` : `${draft.worldWidth}px`})
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer text-[#0F766E]">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.unlimitedWorld)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setDraft((prev) => ({
                            ...prev,
                            unlimitedWorld: checked,
                            worldWidth: checked
                              ? Math.max(prev.worldWidth, cameraX + VIEWPORT_W + 480)
                              : prev.worldWidth,
                          }));
                        }}
                        className="w-4 h-4 accent-[#0F766E]"
                      />
                      <span>Mode Unlimited (Tanpa Batas)</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={1200}
                      max={Math.max(12000, draft.worldWidth + 2400)}
                      step={120}
                      value={draft.worldWidth}
                      onChange={(e) => {
                        const nextW = Number(e.target.value);
                        setDraft((prev) => ({
                          ...prev,
                          worldWidth: nextW,
                          goalX: prev.unlimitedWorld ? prev.goalX : Math.min(prev.goalX, nextW - 80),
                        }));
                      }}
                      className="flex-1 accent-[#0F766E]"
                    />
                    <input
                      type="number"
                      min={1200}
                      step={240}
                      value={draft.worldWidth}
                      onChange={(e) => {
                        const v = Math.max(1200, Number(e.target.value) || 1200);
                        setDraft((prev) => ({
                          ...prev,
                          worldWidth: v,
                          goalX: prev.unlimitedWorld ? prev.goalX : Math.min(prev.goalX, v - 80),
                        }));
                      }}
                      className="w-24 px-2 py-1 rounded-lg border-2 border-[#3B2F4A]/40 bg-white text-xs font-bold"
                    />
                    <button
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          worldWidth: prev.worldWidth + 2400,
                        }))
                      }
                      className="px-2 py-1 rounded-lg bg-[#CCFBF1] border border-[#0F766E] font-pixel text-[9px] whitespace-nowrap"
                    >
                      +2400px
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.isOutdoor}
                    onChange={(e) => setDraft((prev) => ({ ...prev, isOutdoor: e.target.checked }))}
                    className="w-4 h-4 accent-[#FF6B8B]"
                  />
                  <span>Mode Luar Ruangan (Gunung, Candi, Awan & Sinar Matahari)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.customTerrain)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setDraft((prev) =>
                        checked
                          ? ensureCustomTerrainLevel(prev)
                          : { ...prev, customTerrain: false }
                      );
                    }}
                    className="w-4 h-4 accent-[#16A34A]"
                  />
                  <span>Aktifkan Grid Lantai 48×48 (Jurang & Platform Mario)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer text-[#7E22CE]">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.unlimitedSpace)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setDraft((prev) => ({
                        ...prev,
                        unlimitedSpace: checked,
                        unlimitedWorld: checked ? true : prev.unlimitedWorld,
                      }));
                    }}
                    className="w-4 h-4 accent-[#7E22CE]"
                  />
                  <span>Ruang Unlimited 360° (Bebas Atas/Bawah/Kiri/Kanan)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer text-[#0369A1]">
                  <input
                    type="checkbox"
                    checked={draft.cameraFollow ?? true}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setCameraFollowChar(checked);
                      setDraft((prev) => ({ ...prev, cameraFollow: checked }));
                    }}
                    className="w-4 h-4 accent-[#0369A1]"
                  />
                  <span>Kamera Ikuti Karakter Saat Bergerak</span>
                </label>
              </div>
            </div>
          )}

          {studioTab === 'characters' && (
            <div className="space-y-4 text-xs">
              <div className="bg-[#EEF8FF] border-2 border-[#3B2F4A]/25 rounded-xl p-3 space-y-2">
                <p className="font-pixel text-[10px] text-[#49639E]">NAMA KARAKTER UTAMA & HEWAN PELIHARAAN</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                  <label className="font-bold">
                    Nama Karakter Utama
                    <input
                      type="text"
                      value={kiraNameInput}
                      onChange={(e) => setKiraNameInput(e.target.value)}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold">
                    Nama Hewan Peliharaan
                    <input
                      type="text"
                      value={mochiNameInput}
                      onChange={(e) => setMochiNameInput(e.target.value)}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <button
                    onClick={() => {
                      soundFX.correct();
                      onUpdateHeroNames(kiraNameInput, mochiNameInput);
                      setStatusToast('Nama karakter utama & peliharaan disimpan!');
                    }}
                    className="pixel-btn bg-[#86EFAC] py-2 px-3 rounded-xl font-pixel text-[10px]"
                  >
                    SIMPAN NAMA
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="font-pixel text-[10px] text-[#FF6B8B]">PILIH NPC UNTUK DIUBAH NAMA & DIALOGNYA</p>
                <div className="flex flex-wrap gap-1.5">
                  {NPC_IDS.map((nid) => {
                    const p = getResolvedNpcProfile(nid, rpgState) || NPC_PROFILES[nid];
                    return (
                      <button
                        key={nid}
                        onClick={() => loadNpcIntoForm(nid)}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${
                          selectedNpcKey === nid
                            ? 'bg-[#FDE047] border-[#3B2F4A]'
                            : 'bg-white border-[#CBD5E1]'
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="font-bold">
                    Nama NPC
                    <input
                      type="text"
                      value={npcNameInput}
                      onChange={(e) => setNpcNameInput(e.target.value)}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold">
                    Peran
                    <input
                      type="text"
                      value={npcRoleInput}
                      onChange={(e) => setNpcRoleInput(e.target.value)}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                </div>

                <label className="font-bold block">
                  Kalimat Sapaan Pembuka
                  <textarea
                    rows={2}
                    value={npcGreetingInput}
                    onChange={(e) => setNpcGreetingInput(e.target.value)}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-pixel text-[10px] text-[#49639E]">TOPIK OBROLAN BEBAS</span>
                    <button
                      onClick={() =>
                        setNpcTopicsInput((prev) => [
                          ...prev,
                          { label: 'Topik Baru', reply: 'Balasan dialog baru!' },
                        ])
                      }
                      className="px-2 py-1 rounded-lg border border-[#3B2F4A] bg-[#DDF2FD] font-bold"
                    >
                      + Tambah Dialog
                    </button>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {npcTopicsInput.map((tp, idx) => (
                      <div key={idx} className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl p-2 space-y-1">
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={tp.label}
                            onChange={(e) =>
                              setNpcTopicsInput((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r))
                              )
                            }
                            placeholder="Pertanyaan pemain"
                            className="flex-1 px-2 py-1 rounded border border-[#3B2F4A]/40 font-bold bg-white"
                          />
                          <button
                            onClick={() => setNpcTopicsInput((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1 rounded bg-[#FFE4EC] text-[#DC2626]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={tp.reply}
                          onChange={(e) =>
                            setNpcTopicsInput((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, reply: e.target.value } : r))
                            )
                          }
                          placeholder="Jawaban NPC"
                          className="w-full px-2 py-1 rounded border border-[#3B2F4A]/40 bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      soundFX.interact();
                      onSaveNpcOverride(selectedNpcKey, null);
                      const orig = NPC_PROFILES[selectedNpcKey];
                      setNpcNameInput(orig.name);
                      setNpcRoleInput(orig.role);
                      setNpcGreetingInput(orig.greetings[0] || '');
                      setNpcTopicsInput(orig.chatTopics.map((t) => ({ ...t })));
                      setStatusToast('Dialog NPC dikembalikan ke asli!');
                    }}
                    className="pixel-btn bg-white px-3 py-2 rounded-xl font-pixel text-[10px]"
                  >
                    RESET ASLI
                  </button>
                  <button
                    onClick={() => {
                      soundFX.correct();
                      onSaveNpcOverride(selectedNpcKey, {
                        name: npcNameInput.trim(),
                        role: npcRoleInput.trim(),
                        greetings: npcGreetingInput.trim() ? [npcGreetingInput.trim()] : undefined,
                        chatTopics: npcTopicsInput.filter((t) => t.label.trim() || t.reply.trim()),
                      });
                      setStatusToast(`Nama & dialog ${npcNameInput} tersimpan!`);
                    }}
                    className="pixel-btn flex-1 bg-[#86EFAC] py-2 rounded-xl font-pixel text-xs"
                  >
                    SIMPAN KARAKTER & DIALOG
                  </button>
                </div>
              </div>
            </div>
          )}

          {studioTab === 'missions' && (
            <div className="space-y-4 text-xs">
              <div className="bg-[#FFF8ED] border-2 border-[#3B2F4A]/25 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[10px] text-[#FF6B8B] flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" /> MISI UTAMA & DEK KARTU ({stageId.toUpperCase()})
                  </span>
                  <button
                    onClick={() => {
                      onSaveMainQuest(stageId, null);
                      const orig = LEVELS[stageId];
                      setDraft((d) => ({ ...d, missionName: orig.missionName, introHint: orig.introHint }));
                      setStageCards(DEFAULT_STAGE_CARDS[stageId].map((c) => ({ ...c })));
                      setStatusToast('Misi & kartu stage di-reset ke asli!');
                    }}
                    className="text-[10px] font-bold underline text-[#5C4B6E]"
                  >
                    Reset Misi Asli
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="font-bold">
                    Judul Misi
                    <input
                      type="text"
                      value={mqTitle}
                      onChange={(e) => setMqTitle(e.target.value)}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold">
                    Nama Target Benda Misi
                    <input
                      type="text"
                      value={mqTarget}
                      onChange={(e) => {
                        setMqTarget(e.target.value);
                        setDraft((d) => ({ ...d, missionName: e.target.value }));
                      }}
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                </div>

                <label className="font-bold block">
                  Petunjuk Awal / Tujuan Misi
                  <textarea
                    rows={2}
                    value={mqObjective}
                    onChange={(e) => {
                      setMqObjective(e.target.value);
                      setDraft((d) => ({ ...d, introHint: e.target.value }));
                    }}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="font-bold">
                    Hadiah EXP
                    <input
                      type="number"
                      value={mqExp}
                      onChange={(e) => setMqExp(Number(e.target.value) || 0)}
                      className="w-full mt-0.5 px-2 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold">
                    Hadiah Bintang
                    <input
                      type="number"
                      value={mqStars}
                      onChange={(e) => setMqStars(Number(e.target.value) || 0)}
                      className="w-full mt-0.5 px-2 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="font-pixel text-[10px] text-[#49639E]">EDIT KARTU DRAW CARD</span>
                    <button
                      onClick={() =>
                        setStageCards((prev) => [
                          ...prev,
                          {
                            id: `c-new-${Date.now()}`,
                            label: 'Kartu Baru',
                            emoji: '🌟',
                            category:
                              stageId === 'kelas'
                                ? 'PUBLIC'
                                : stageId === 'lapangan'
                                  ? 'TOKEN'
                                  : stageId === 'kantin'
                                    ? 'SAFE'
                                    : 'BAD_WORD',
                            hint: 'Kartu buatanmu sendiri!',
                            goodWord: 'Hebat sekali!',
                          },
                        ])
                      }
                      className="px-2 py-1 rounded-lg border border-[#3B2F4A] bg-[#DDF2FD] font-bold"
                    >
                      + Tambah Kartu
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {stageCards.map((card, ci) => (
                      <div key={card.id} className="bg-white border border-[#CBD5E1] rounded-lg p-2 flex flex-wrap gap-1.5 items-center">
                        <input
                          type="text"
                          value={card.emoji}
                          onChange={(e) =>
                            setStageCards((prev) =>
                              prev.map((c, idx) => (idx === ci ? { ...c, emoji: e.target.value } : c))
                            )
                          }
                          className="w-10 text-center px-1 py-1 rounded border border-[#3B2F4A]/40"
                          title="Ikon Emoji"
                        />
                        <input
                          type="text"
                          value={card.label}
                          onChange={(e) =>
                            setStageCards((prev) =>
                              prev.map((c, idx) => (idx === ci ? { ...c, label: e.target.value } : c))
                            )
                          }
                          placeholder="Teks Kartu"
                          className="flex-1 min-w-[110px] px-2 py-1 rounded border border-[#3B2F4A]/40 font-bold"
                        />
                        {(stageId === 'kelas' || stageId === 'kantin') && (
                          <select
                            value={card.category}
                            onChange={(e) =>
                              setStageCards((prev) =>
                                prev.map((c, idx) =>
                                  idx === ci
                                    ? { ...c, category: e.target.value as MissionCardItem['category'] }
                                    : c
                                )
                              )
                            }
                            className="px-1.5 py-1 rounded border border-[#3B2F4A]/40"
                          >
                            {stageId === 'kelas' ? (
                              <>
                                <option value="PRIVATE">RAHASIA</option>
                                <option value="PUBLIC">BAGIKAN</option>
                              </>
                            ) : (
                              <>
                                <option value="TRAP">JEBAKAN</option>
                                <option value="SAFE">AMAN</option>
                              </>
                            )}
                          </select>
                        )}
                        {stageId === 'lab' && (
                          <input
                            type="text"
                            value={card.goodWord || ''}
                            onChange={(e) =>
                              setStageCards((prev) =>
                                prev.map((c, idx) => (idx === ci ? { ...c, goodWord: e.target.value } : c))
                              )
                            }
                            placeholder="Kata Baik"
                            className="w-28 px-2 py-1 rounded border border-[#3B2F4A]/40"
                          />
                        )}
                        {stageCards.length > 1 && (
                          <button
                            onClick={() => setStageCards((prev) => prev.filter((_, idx) => idx !== ci))}
                            className="p-1 rounded bg-[#FFE4EC] text-[#DC2626]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    soundFX.correct();
                    onSaveMainQuest(stageId, {
                      title: mqTitle,
                      objective: mqObjective,
                      targetName: mqTarget,
                      rewardExp: mqExp,
                      rewardStars: mqStars,
                      cards: stageCards,
                    });
                    onSaveStageLevel(stageId, draft);
                    setStatusToast('Misi utama & dek kartu tersimpan!');
                  }}
                  className="pixel-btn w-full bg-[#86EFAC] py-2 rounded-xl font-pixel text-xs"
                >
                  SIMPAN MISI & KARTU STAGE
                </button>
              </div>

              <div className="bg-[#F9F5FF] border-2 border-[#3B2F4A]/25 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="font-pixel text-[10px] text-[#6384C6]">EDIT MISI SAMPINGAN</span>
                  <select
                    value={selectedSideId}
                    onChange={(e) => setSelectedSideId(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-[#3B2F4A] bg-white font-bold"
                  >
                    {SIDE_QUESTS.map((sq) => (
                      <option key={sq.id} value={sq.id}>
                        {sq.giverName}: {getResolvedSideQuest(sq.id, rpgState)?.title}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={activeSideQuest.title}
                  onChange={(e) => onSaveSideQuest(selectedSideId, { title: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#3B2F4A] bg-white font-bold"
                />
                <input
                  type="text"
                  value={activeSideQuest.description}
                  onChange={(e) => onSaveSideQuest(selectedSideId, { description: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#3B2F4A] bg-white"
                />
              </div>
            </div>
          )}

          {studioTab === 'rules' && (() => {
            const rules: LevelRulesConfig = draft.rules || {};
            const updateRules = (patch: Partial<LevelRulesConfig>) => {
              pushUndoSnapshot();
              setDraft((p) => ({
                ...p,
                rules: { ...(p.rules || {}), ...patch },
              }));
            };
            const winCond: WinConditionType = rules.winCondition || 'reach_flag';
            return (
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFF7ED] border-2 border-[#EA580C]/40 rounded-xl p-3">
                  <div>
                    <p className="font-pixel text-[10px] text-[#EA580C]">ATURAN GAME & FISIKA LEVEL</p>
                    <p className="text-[#5C4B6E] mt-0.5">
                      Atur syarat menang, jumlah nyawa awal, gravitasi, kekuatan lompat, dan kecepatan lari.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      pushUndoSnapshot();
                      soundFX.interact();
                      setDraft((p) => ({ ...p, rules: undefined }));
                      setStatusToast('Aturan game dikembalikan ke standar!');
                    }}
                    className="pixel-btn bg-white px-3 py-1.5 rounded-xl font-pixel text-[10px]"
                  >
                    RESET ATURAN
                  </button>
                </div>

                <div>
                  <p className="font-pixel text-[10px] text-[#3B2F4A] mb-2">KONDISI MENANG LEVEL</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: 'reach_flag',
                          title: 'Capai Bendera Finish',
                          desc: 'Pemain menang saat menyentuh bendera tujuan.',
                        },
                        {
                          id: 'collect_all_stars',
                          title: 'Kumpulkan Semua Bintang',
                          desc: 'Menang otomatis setelah semua item bintang terambil.',
                        },
                        {
                          id: 'defeat_all_bosses',
                          title: 'Kalahkan Semua Boss',
                          desc: 'Stage selesai setelah seluruh boss dikalahkan.',
                        },
                        {
                          id: 'survival',
                          title: 'Bertahan Hidup Bebas',
                          desc: 'Stage berjalan terus tanpa finish otomatis.',
                        },
                      ] as Array<{ id: WinConditionType; title: string; desc: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          soundFX.interact();
                          updateRules({ winCondition: opt.id });
                        }}
                        className={`p-2.5 rounded-xl border-2 text-left transition-colors ${
                          winCond === opt.id
                            ? 'bg-[#FFEDD5] border-[#EA580C] text-[#3B2F4A]'
                            : 'bg-white border-[#CBD5E1] text-[#475569]'
                        }`}
                      >
                        <p className="font-display font-bold text-sm">{opt.title}</p>
                        <p className="text-[11px] opacity-85">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="font-bold block bg-[#FFF5F7] p-3 rounded-xl border border-[#FF6B8B]/30">
                    Nyawa Awal (Hati): {rules.startingHearts ?? 5} Hati
                    <input
                      type="range"
                      min={1}
                      max={8}
                      step={1}
                      value={rules.startingHearts ?? 5}
                      onChange={(e) => updateRules({ startingHearts: Number(e.target.value) })}
                      className="w-full mt-1.5 accent-[#E11D48]"
                    />
                  </label>

                  <label className="font-bold block bg-[#EFF6FF] p-3 rounded-xl border border-[#3B82F6]/30">
                    Gravitasi Dunia: {(rules.gravityScale ?? 1).toFixed(2)}x
                    <input
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.05}
                      value={rules.gravityScale ?? 1}
                      onChange={(e) => updateRules({ gravityScale: Number(e.target.value) })}
                      className="w-full mt-1.5 accent-[#2563EB]"
                    />
                  </label>

                  <label className="font-bold block bg-[#ECFDF5] p-3 rounded-xl border border-[#10B981]/30">
                    Tinggi Lompatan: {(rules.jumpMultiplier ?? 1).toFixed(2)}x
                    <input
                      type="range"
                      min={0.7}
                      max={1.6}
                      step={0.05}
                      value={rules.jumpMultiplier ?? 1}
                      onChange={(e) => updateRules({ jumpMultiplier: Number(e.target.value) })}
                      className="w-full mt-1.5 accent-[#10B981]"
                    />
                  </label>

                  <label className="font-bold block bg-[#FEFCE8] p-3 rounded-xl border border-[#EAB308]/30">
                    Kecepatan Lari: {(rules.speedMultiplier ?? 1).toFixed(2)}x
                    <input
                      type="range"
                      min={0.7}
                      max={1.6}
                      step={0.05}
                      value={rules.speedMultiplier ?? 1}
                      onChange={(e) => updateRules({ speedMultiplier: Number(e.target.value) })}
                      className="w-full mt-1.5 accent-[#CA8A04]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center gap-2 font-bold bg-[#F4EFF9] px-3 py-2 rounded-xl border border-[#3B2F4A]/20 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rules.allowDoubleJump ?? true}
                      onChange={(e) => updateRules({ allowDoubleJump: e.target.checked })}
                    />
                    Izinkan Lompat Ganda (Double Jump)
                  </label>
                  <label className="flex items-center gap-2 font-bold bg-[#F4EFF9] px-3 py-2 rounded-xl border border-[#3B2F4A]/20 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rules.allowGlide ?? true}
                      onChange={(e) => updateRules({ allowGlide: e.target.checked })}
                    />
                    Izinkan Melayang (Glide)
                  </label>
                </div>

                {/* Stage BGM Selector & Audio Preview */}
                <div className="bg-[#EEF8FF] border-2 border-[#0284C7]/35 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-pixel text-[10px] text-[#0369A1] flex items-center gap-1.5 mb-1">
                      <Music className="w-3.5 h-3.5" /> MUSIK LATAR CHIPTUNE (BGM STAGE)
                    </p>
                    <select
                      value={draft.bgmId || 'ceria_sakura'}
                      onChange={(e) => {
                        const nextBgm = e.target.value as BgmPresetId;
                        pushUndoSnapshot();
                        setDraft((p) => ({ ...p, bgmId: nextBgm }));
                        if (bgmPreviewing) {
                          soundFX.startBgm(nextBgm);
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-xs font-bold"
                    >
                      {BGM_PRESETS.map((bg) => (
                        <option key={bg.id} value={bg.id}>
                          {bg.name} — {bg.desc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      if (bgmPreviewing) {
                        soundFX.stopBgm();
                        setBgmPreviewing(false);
                      } else {
                        const targetBgm: BgmPresetId = draft.bgmId || 'ceria_sakura';
                        if (targetBgm === 'none') {
                          setStatusToast('Pilih preset musik selain Hening untuk pratinjau.');
                          return;
                        }
                        soundFX.startBgm(targetBgm);
                        setBgmPreviewing(true);
                      }
                    }}
                    className={`pixel-btn px-3.5 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap min-h-[40px] ${
                      bgmPreviewing ? 'bg-[#FFE4EC] text-[#DC2626]' : 'bg-[#FDE047] text-[#3B2F4A]'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {bgmPreviewing ? 'HENTIKAN BGM' : 'PRATINJAU BGM'}
                  </button>
                </div>

                {/* Developer Workspace PIN Setting */}
                <div className="bg-[#CCFBF1]/45 border-2 border-[#0F766E]/35 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-pixel text-[10px] text-[#0F766E] flex items-center gap-1.5 mb-1">
                      <KeyRound className="w-3.5 h-3.5" /> PIN WORKSPACE DEVELOPER
                    </p>
                    <p className="text-[11px] text-[#475569]">
                      Ubah kode akses masuk Studio (4-6 angka). Gamer tidak dapat membuka Studio tanpa PIN ini.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={devPinInput}
                      onChange={(e) => setDevPinInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                      className="w-28 text-center font-pixel text-sm py-2 px-2.5 rounded-xl border-2 border-[#3B2F4A] bg-white tabular-nums"
                      placeholder="1234"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = devPinInput.trim();
                        if (clean.length < 4) {
                          soundFX.wrong();
                          setStatusToast('PIN minimal 4 angka.');
                          return;
                        }
                        saveDeveloperPin(clean);
                        soundFX.correct();
                        setStatusToast(`PIN Developer diperbarui (${clean})!`);
                      }}
                      className="pixel-btn bg-[#0F766E] hover:bg-[#115E59] text-white px-3.5 py-2 rounded-xl font-pixel text-[10px] min-h-[40px]"
                    >
                      SIMPAN PIN
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {studioTab === 'projects' && (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FDF2F8] border-2 border-[#DB2777]/35 rounded-xl p-3">
                <div>
                  <p className="font-pixel text-[10px] text-[#DB2777]">PEMBUAT GAME MANDIRI (KAMPANYE MULTI-STAGE)</p>
                  <p className="text-[#5C4B6E] mt-0.5">
                    Rangkai beberapa Dunia Kreasiku menjadi 1 judul game lengkap dengan sampul & karakter kustom.
                  </p>
                </div>
                <button
                  onClick={() => {
                    soundFX.interact();
                    const fresh = createDefaultGameProject(
                      `Game Kreasiku #${gameProjects.length + 1}`,
                      getResolvedKiraName(rpgState),
                      activeWorldId ? [activeWorldId] : customWorlds[0] ? [customWorlds[0].id] : []
                    );
                    setActiveProjectId(fresh.id);
                    setProjectForm(fresh);
                    setStatusToast('Draf proyek game baru disiapkan!');
                  }}
                  className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] px-3 py-1.5 rounded-xl font-pixel text-[10px] flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> PROYEK BARU
                </button>
              </div>

              {gameProjects.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {gameProjects.map((gp) => (
                    <button
                      key={gp.id}
                      onClick={() => {
                        soundFX.interact();
                        setActiveProjectId(gp.id);
                        setProjectForm({
                          ...gp,
                          hero: { ...gp.hero },
                          stages: gp.stages.map((s) => ({ ...s })),
                        });
                      }}
                      className={`px-3 py-1.5 rounded-xl border-2 font-bold text-xs ${
                        (activeProjectId ?? projectForm.id) === gp.id
                          ? 'bg-[#DB2777] text-white border-[#3B2F4A]'
                          : 'bg-white border-[#CBD5E1] text-[#3B2F4A]'
                      }`}
                    >
                      {gp.title} ({gp.stages.length} Stage)
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="font-bold block">
                  Judul Game
                  <input
                    type="text"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>
                <label className="font-bold block">
                  Nama Kreator
                  <input
                    type="text"
                    value={projectForm.author}
                    onChange={(e) => setProjectForm((p) => ({ ...p, author: e.target.value }))}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="font-bold block">
                  Deskripsi / Slogan Sampul Game
                  <input
                    type="text"
                    value={projectForm.tagline}
                    onChange={(e) => setProjectForm((p) => ({ ...p, tagline: e.target.value }))}
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>
                <label className="font-bold block">
                  Kategori Genre (Etalase Arcade)
                  <input
                    type="text"
                    value={projectForm.category || 'Petualangan'}
                    onChange={(e) => setProjectForm((p) => ({ ...p, category: e.target.value }))}
                    placeholder="Petualangan, Puzzle, Speedrun..."
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>
              </div>

              {/* Pure Arcade vs RPG Sakura Mode Toggle */}
              <div className="bg-[#EEF8FF] border-2 border-[#0284C7]/35 rounded-xl p-3 space-y-2">
                <p className="font-pixel text-[10px] text-[#0369A1]">MODE TAMPILAN SAAT DIMAINKAN</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'pure_arcade' as ProjectHudMode,
                        title: 'Arcade Murni (Platformer Bersih)',
                        desc: 'HUD bersih: Nyawa, Skor, Kunci, & Timer Speedrun tanpa menu RPG sekolah.',
                      },
                      {
                        id: 'rpg_sakura' as ProjectHudMode,
                        title: 'RPG Sekolah Sakura',
                        desc: 'Sertakan EXP, Skill Map, Tas Item, dan sistem Quest Sakura.',
                      },
                    ]
                  ).map((opt) => {
                    const selected = (projectForm.hudMode || 'pure_arcade') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundFX.interact();
                          setProjectForm((p) => ({ ...p, hudMode: opt.id }));
                        }}
                        className={`p-2.5 rounded-xl border-2 text-left transition-colors ${
                          selected
                            ? 'bg-[#DDF2FD] border-[#0284C7] text-[#3B2F4A]'
                            : 'bg-white border-[#CBD5E1] text-[#475569]'
                        }`}
                      >
                        <p className="font-display font-bold text-xs">{opt.title}</p>
                        <p className="text-[11px] opacity-85 mt-0.5">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="font-pixel text-[10px] text-[#49639E] mb-1.5">TEMA SAMPUL GAME</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {COVER_THEMES.map((ct) => (
                    <button
                      key={ct.id}
                      onClick={() =>
                        setProjectForm((p) => ({ ...p, coverThemeId: ct.id as CoverThemeId }))
                      }
                      className={`p-2 rounded-xl border-2 text-left bg-gradient-to-br ${ct.gradientClass} ${
                        projectForm.coverThemeId === ct.id
                          ? 'border-[#3B2F4A] ring-2 ring-[#FDE047]'
                          : 'border-[#CBD5E1]'
                      }`}
                    >
                      <p className="font-display font-bold text-xs text-[#3B2F4A]">{ct.name}</p>
                      <p className="text-[10px] text-[#5C4B6E]">{ct.badgeText}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Hero & Pet Identity */}
              <div className="bg-[#F8FAFC] border-2 border-[#3B2F4A]/20 rounded-xl p-3 space-y-2.5">
                <p className="font-pixel text-[10px] text-[#3B2F4A]">KARAKTER & PENDAMPING KUSTOM</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="font-bold block">
                    Nama Pahlawan
                    <input
                      type="text"
                      value={projectForm.hero.heroName}
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          hero: { ...p.hero, heroName: e.target.value },
                        }))
                      }
                      className="w-full mt-0.5 px-2 py-1 rounded-lg border border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold block">
                    Nama Hewan Pendamping
                    <input
                      type="text"
                      value={projectForm.hero.petName}
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          hero: { ...p.hero, petName: e.target.value },
                        }))
                      }
                      className="w-full mt-0.5 px-2 py-1 rounded-lg border border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold block">
                    Kostum Pahlawan
                    <select
                      value={projectForm.hero.adat || 'seragam_sakura'}
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          hero: { ...p.hero, adat: e.target.value as GameProjectEntry['hero']['adat'] },
                        }))
                      }
                      className="w-full mt-0.5 px-2 py-1 rounded-lg border border-[#3B2F4A] bg-white"
                    >
                      {ADAT_OUTFITS.map((ao) => (
                        <option key={ao.id} value={ao.id}>
                          {ao.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="font-bold block">
                    Aksesoris Kepala
                    <select
                      value={projectForm.hero.head || 'sakura_clip'}
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          hero: { ...p.hero, head: e.target.value as GameProjectEntry['hero']['head'] },
                        }))
                      }
                      className="w-full mt-0.5 px-2 py-1 rounded-lg border border-[#3B2F4A] bg-white"
                    >
                      {HEAD_ACCESSORIES.map((ha) => (
                        <option key={ha.id} value={ha.id}>
                          {ha.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <span className="font-bold block mb-1">Warna Aksesoris / Syal Pahlawan</span>
                    <div className="flex flex-wrap gap-1.5">
                      {HERO_OUTFIT_TINTS.map((tint) => (
                        <button
                          key={`hero-tint-${tint.id}`}
                          onClick={() =>
                            setProjectForm((p) => ({
                              ...p,
                              hero: { ...p.hero, outfitTintHex: tint.hex },
                            }))
                          }
                          className={`px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 ${
                            (projectForm.hero.outfitTintHex || '') === tint.hex
                              ? 'border-[#3B2F4A] bg-[#FEF08A]'
                              : 'border-[#CBD5E1] bg-white'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#3B2F4A]/50"
                            style={{ backgroundColor: tint.hex || '#F1F5F9' }}
                          />
                          {tint.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-bold block mb-1">Warna Aura Pendamping</span>
                    <div className="flex flex-wrap gap-1.5">
                      {HERO_OUTFIT_TINTS.map((tint) => (
                        <button
                          key={`pet-tint-${tint.id}`}
                          onClick={() =>
                            setProjectForm((p) => ({
                              ...p,
                              hero: { ...p.hero, petTintHex: tint.hex },
                            }))
                          }
                          className={`px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 ${
                            (projectForm.hero.petTintHex || '') === tint.hex
                              ? 'border-[#3B2F4A] bg-[#FEF08A]'
                              : 'border-[#CBD5E1] bg-white'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#3B2F4A]/50"
                            style={{ backgroundColor: tint.hex || '#F1F5F9' }}
                          />
                          {tint.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ordered Campaign Stages */}
              <div className="bg-[#F8FAFC] border-2 border-[#3B2F4A]/20 rounded-xl p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-pixel text-[10px] text-[#3B2F4A]">
                    DAFTAR STAGE KAMPANYE ({projectForm.stages.length} LEVEL)
                  </p>
                  {customWorlds.length > 0 && (
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const wid = e.target.value;
                        if (!wid) return;
                        e.target.value = '';
                        setProjectForm((p) => ({
                          ...p,
                          stages: [...p.stages, { worldId: wid }],
                        }));
                      }}
                      className="px-2.5 py-1 rounded-lg border-2 border-[#3B2F4A] bg-[#DCFCE7] font-bold text-xs"
                    >
                      <option value="">+ Tambah Dunia ke Kampanye...</option>
                      {customWorlds.map((cw) => (
                        <option key={cw.id} value={cw.id}>
                          ★ {cw.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {customWorlds.length === 0 ? (
                  <p className="text-[#64748B]">
                    Belum ada Dunia Kreasiku. Klik &quot;BUAT DUNIA BARU&quot; di bilah atas terlebih dahulu!
                  </p>
                ) : projectForm.stages.length === 0 ? (
                  <p className="text-[#64748B]">
                    Pilih Dunia Kreasiku di menu kanan atas untuk menyusun Stage 1, Stage 2, dan seterusnya.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {projectForm.stages.map((st, idx) => {
                      const worldRef = customWorlds.find((w) => w.id === st.worldId);
                      return (
                        <div
                          key={`${st.worldId}-${idx}`}
                          className="flex flex-wrap items-center gap-2 bg-white border border-[#CBD5E1] rounded-xl px-2.5 py-1.5"
                        >
                          <span className="font-pixel text-[10px] text-[#DB2777] shrink-0">
                            STAGE {idx + 1}
                          </span>
                          <span className="font-bold text-[#3B2F4A] shrink-0">
                            {worldRef ? worldRef.name : '(Dunia Terhapus)'}
                          </span>
                          <input
                            type="text"
                            value={st.titleOverride || ''}
                            placeholder="Judul Stage Opsional..."
                            onChange={(e) => {
                              const val = e.target.value;
                              setProjectForm((p) => ({
                                ...p,
                                stages: p.stages.map((item, i) =>
                                  i === idx ? { ...item, titleOverride: val } : item
                                ),
                              }));
                            }}
                            className="flex-1 min-w-[140px] px-2 py-0.5 rounded border border-[#CBD5E1] text-xs"
                          />
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              disabled={idx === 0}
                              onClick={() =>
                                setProjectForm((p) => {
                                  const next = [...p.stages];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  return { ...p, stages: next };
                                })
                              }
                              className="p-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] disabled:opacity-35"
                              title="Naikkan urutan"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              disabled={idx === projectForm.stages.length - 1}
                              onClick={() =>
                                setProjectForm((p) => {
                                  const next = [...p.stages];
                                  [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                  return { ...p, stages: next };
                                })
                              }
                              className="p-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] disabled:opacity-35"
                              title="Turunkan urutan"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                setProjectForm((p) => ({
                                  ...p,
                                  stages: p.stages.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1 rounded border border-[#FCA5A5] bg-[#FEE2E2] text-[#DC2626]"
                              title="Hapus dari daftar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {onDeleteGameProject && gameProjects.some((gp) => gp.id === projectForm.id) ? (
                  <button
                    onClick={() => {
                      soundFX.bump();
                      onDeleteGameProject(projectForm.id);
                      const remaining = gameProjects.filter((gp) => gp.id !== projectForm.id);
                      if (remaining[0]) {
                        setActiveProjectId(remaining[0].id);
                        setProjectForm(remaining[0]);
                      } else {
                        const fresh = createDefaultGameProject(
                          'Petualangan Baruku',
                          getResolvedKiraName(rpgState)
                        );
                        setActiveProjectId(fresh.id);
                        setProjectForm(fresh);
                      }
                      setStatusToast('Proyek game dihapus.');
                    }}
                    className="pixel-btn bg-[#FEE2E2] text-[#DC2626] px-3 py-2 rounded-xl font-pixel text-[10px]"
                  >
                    HAPUS PROYEK
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      soundFX.correct();
                      const saved: GameProjectEntry = {
                        ...projectForm,
                        title: projectForm.title.trim() || 'Game Kreasiku',
                        author: projectForm.author.trim() || 'Kreator',
                        updatedAt: Date.now(),
                      };
                      setActiveProjectId(saved.id);
                      setProjectForm(saved);
                      onSaveGameProject?.(saved);
                      setStatusToast(`Proyek "${saved.title}" disimpan!`);
                    }}
                    className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-4 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" /> SIMPAN PROYEK
                  </button>
                  {onExportProjectCartridge && (
                    <button
                      onClick={() => {
                        soundFX.interact();
                        const saved: GameProjectEntry = {
                          ...projectForm,
                          title: projectForm.title.trim() || 'Game Kreasiku',
                          author: projectForm.author.trim() || 'Kreator',
                          updatedAt: Date.now(),
                        };
                        setActiveProjectId(saved.id);
                        setProjectForm(saved);
                        onSaveGameProject?.(saved);
                        onExportProjectCartridge(saved);
                      }}
                      className="pixel-btn bg-[#BAE6FD] hover:bg-[#7DD3FC] px-3.5 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <PackageCheck className="w-3.5 h-3.5" /> EKSPOR KARTRID
                    </button>
                  )}
                  {onOpenGameProjectCover && (
                    <button
                      disabled={projectForm.stages.length === 0}
                      onClick={() => {
                        soundFX.stageClear();
                        const saved: GameProjectEntry = {
                          ...projectForm,
                          title: projectForm.title.trim() || 'Game Kreasiku',
                          author: projectForm.author.trim() || 'Kreator',
                          updatedAt: Date.now(),
                        };
                        setActiveProjectId(saved.id);
                        setProjectForm(saved);
                        onSaveGameProject?.(saved);
                        onOpenGameProjectCover(saved);
                      }}
                      className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] disabled:opacity-45 px-4 py-2 rounded-xl font-pixel text-[10px] flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> BUKA SAMPUL & MAINKAN
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Selected Object / Multi-Select & Group Inspector */}
        <div
          className={`${
            isPortrait ? '' : 'lg:col-span-4'
          } pixel-panel rounded-2xl p-4 bg-[#FFFDF9] space-y-3`}
        >
          <div className="flex items-center justify-between border-b-2 border-[#EFE7F6] pb-2">
            <h3 className="font-pixel text-xs text-[#FF6B8B]">
              {selectedItems.length > 1
                ? `${selectedItems.length} OBJEK TERPILIH`
                : 'ATUR OBJEK TERPILIH'}
            </h3>
            {selectedItems.length > 0 &&
              !(selectedItems.length === 1 && (selectedItems[0].kind === 'spawn' || selectedItems[0].kind === 'goal')) && (
                <div className="flex items-center gap-1">
                  {selectedSelectable.length > 0 && (
                    <>
                      <button
                        onClick={copySelectedObjects}
                        className="px-2 py-1 rounded-lg border border-[#3B2F4A] bg-[#DCFCE7] font-pixel text-[9px]"
                        title="Salin (Ctrl+C)"
                      >
                        SALIN
                      </button>
                      <button
                        onClick={duplicateSelected}
                        className="p-1.5 rounded-lg border border-[#3B2F4A] bg-[#DDF2FD]"
                        title="Duplikat (Ctrl+D)"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deleteSelection()}
                    className="p-1.5 rounded-lg border border-[#3B2F4A] bg-[#FFE4EC] text-[#DC2626]"
                    title="Hapus Objek"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
          </div>

          {selectedItems.length === 0 && (
            <p className="text-xs text-[#5C4B6E] font-medium py-5 text-center leading-relaxed">
              Klik objek untuk mengatur ukuran, posisi, dan layer (BG/MID/FG). Seret kotak di kanvas atau tahan Shift+Klik untuk memilih banyak objek, menggrupkan, dan salin-tempel cepat!
            </p>
          )}

          {selectedItems.length > 1 && (
            <div className="space-y-3 text-xs">
              {selectedSelectable.length > 0 &&
                renderLayerGroupBox(
                  selectedSelectable,
                  selectedEntityInfos.every((e) => e.layer === selectedEntityInfos[0]?.layer)
                    ? selectedEntityInfos[0]?.layer
                    : undefined
                )}

              <div className="bg-[#EEF8FF] border-2 border-[#3B2F4A]/25 rounded-xl p-2.5 space-y-1.5">
                <span className="font-pixel text-[10px] text-[#49639E] block">GESER HALUS SEMUA</span>
                <div className="grid grid-cols-4 gap-1">
                  <button
                    onClick={() => nudgeSelection(selectedItems, -12, 0)}
                    className="py-1 rounded bg-white border border-[#3B2F4A]/40 font-bold"
                  >
                    ← 12
                  </button>
                  <button
                    onClick={() => nudgeSelection(selectedItems, 12, 0)}
                    className="py-1 rounded bg-white border border-[#3B2F4A]/40 font-bold"
                  >
                    12 →
                  </button>
                  <button
                    onClick={() => nudgeSelection(selectedItems, 0, -12)}
                    className="py-1 rounded bg-white border border-[#3B2F4A]/40 font-bold"
                  >
                    ↑ 12
                  </button>
                  <button
                    onClick={() => nudgeSelection(selectedItems, 0, 12)}
                    className="py-1 rounded bg-white border border-[#3B2F4A]/40 font-bold"
                  >
                    ↓ 12
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={copySelectedObjects}
                  className="pixel-btn bg-[#DDF2FD] py-1.5 rounded-xl font-pixel text-[10px]"
                >
                  SALIN ({selectedSelectable.length})
                </button>
                <button
                  onClick={duplicateSelected}
                  className="pixel-btn bg-[#FEF3C7] py-1.5 rounded-xl font-pixel text-[10px]"
                >
                  DUPLIKAT
                </button>
              </div>
            </div>
          )}

          {selection?.kind === 'spawn' && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Titik Awal ({kiraNameInput})</p>
              <label className="font-bold block">Posisi X: {draft.spawnX}px</label>
              <input
                type="range"
                min={draft.unlimitedSpace ? Math.min(-2400, draft.spawnX - 600) : 20}
                max={Math.max(draft.worldWidth - 120, draft.spawnX + 600)}
                value={draft.spawnX}
                onChange={(e) => {
                  const nx = draft.unlimitedSpace
                    ? Number(e.target.value)
                    : Math.max(20, Number(e.target.value));
                  const nextDraft = {
                    ...draft,
                    spawnX: nx,
                    worldWidth: ensureUnlimitedWidth(draft, nx + 160),
                  };
                  setDraft(nextDraft);
                  if (cameraFollowChar) followCharacterCamera(nextDraft);
                }}
                className="w-full accent-[#38BDF8]"
              />
              <input
                type="number"
                value={draft.spawnX}
                onChange={(e) => {
                  const raw = Number(e.target.value);
                  if (!Number.isFinite(raw)) return;
                  const nx = draft.unlimitedSpace ? raw : Math.max(20, raw);
                  const clampedX =
                    draft.unlimitedSpace || draft.unlimitedWorld
                      ? nx
                      : Math.min(draft.worldWidth - 120, nx);
                  const nextDraft = {
                    ...draft,
                    spawnX: clampedX,
                    worldWidth: ensureUnlimitedWidth(draft, clampedX + 160),
                  };
                  setDraft(nextDraft);
                  if (cameraFollowChar) followCharacterCamera(nextDraft);
                }}
                className="w-full px-2.5 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white font-bold"
              />

              <label className="font-bold block pt-1">
                Posisi Y:{' '}
                {typeof draft.spawnY === 'number'
                  ? `${draft.spawnY}px`
                  : `${findSafeSurfaceY(draft, draft.spawnX, 66)}px (Auto Lantai)`}
              </label>
              <input
                type="range"
                min={Math.min(-1800, (draft.spawnY ?? findSafeSurfaceY(draft, draft.spawnX, 66)) - 400)}
                max={
                  draft.unlimitedSpace
                    ? Math.max(1200, (draft.spawnY ?? GROUND_Y) + 400)
                    : VIEWPORT_H - 40
                }
                value={draft.spawnY ?? findSafeSurfaceY(draft, draft.spawnX, 66)}
                onChange={(e) => {
                  const ny = Number(e.target.value);
                  const nextDraft = { ...draft, spawnY: ny };
                  setDraft(nextDraft);
                  if (cameraFollowChar) followCharacterCamera(nextDraft);
                }}
                className="w-full accent-[#7E22CE]"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={draft.spawnY ?? findSafeSurfaceY(draft, draft.spawnX, 66)}
                  onChange={(e) => {
                    const raw = Number(e.target.value);
                    if (!Number.isFinite(raw)) return;
                    const ny = draft.unlimitedSpace ? raw : Math.min(VIEWPORT_H - 40, raw);
                    const nextDraft = { ...draft, spawnY: ny };
                    setDraft(nextDraft);
                    if (cameraFollowChar) followCharacterCamera(nextDraft);
                  }}
                  className="flex-1 px-2.5 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white font-bold"
                />
                <button
                  onClick={() => {
                    const nextDraft = { ...draft, spawnY: undefined };
                    setDraft(nextDraft);
                    if (cameraFollowChar) followCharacterCamera(nextDraft);
                  }}
                  className="px-2.5 py-1 rounded-lg border-2 border-[#3B2F4A] bg-[#DCFCE7] font-bold text-[10px] whitespace-nowrap"
                >
                  Auto Lantai
                </button>
              </div>
              <p className="text-[11px] text-[#5C4B6E]">
                Seret Kira langsung di kanvas atau ubah X/Y di sini untuk memindahkannya ke mana saja!
              </p>
            </div>
          )}

          {selection?.kind === 'goal' && (
            <div className="space-y-2 text-xs">
              <p className="font-display font-bold text-sm">Tiang Bendera Finish</p>
              <label className="font-bold block">Posisi X: {draft.goalX}px</label>
              <input
                type="range"
                min={120}
                max={Math.max(draft.worldWidth - 64, draft.goalX + 240)}
                value={draft.goalX}
                onChange={(e) => {
                  const nx = Math.max(120, Number(e.target.value));
                  setDraft((p) => ({
                    ...p,
                    goalX: nx,
                    worldWidth: ensureUnlimitedWidth(p, nx + 120),
                  }));
                }}
                className="w-full accent-[#F59E0B]"
              />
              <input
                type="number"
                min={120}
                value={draft.goalX}
                onChange={(e) => {
                  const nx = Math.max(120, Number(e.target.value) || 120);
                  setDraft((p) => ({
                    ...p,
                    goalX: p.unlimitedWorld ? nx : Math.min(p.worldWidth - 64, nx),
                    worldWidth: ensureUnlimitedWidth(p, nx + 120),
                  }));
                }}
                className="w-full px-2.5 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white font-bold"
              />
            </div>
          )}

          {singleEntityInfo && selection && (
            renderLayerGroupBox(
              [selection],
              singleEntityInfo.layer,
              singleEntityInfo.zIndex,
              singleEntityInfo.groupId
            )
          )}

          {selectedProp && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">
                {SPRITE_MAP[selectedProp.spriteId]?.name || selectedProp.spriteId}
              </p>

              {renderScaleControl(selection!, getEffectiveScale(selectedProp))}

              {selectedProp.npcId && (
                <button
                  onClick={() => {
                    loadNpcIntoForm(selectedProp.npcId!);
                    setStudioTab('characters');
                  }}
                  className="pixel-btn w-full bg-[#FEF3C7] py-1.5 rounded-lg font-pixel text-[10px] flex items-center justify-center gap-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  EDIT NAMA & DIALOG NPC INI
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <label className="font-bold">
                  X (px)
                  <input
                    type="number"
                    value={selectedProp.x}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id ? { ...pr, x: Number(e.target.value) } : pr
                        ),
                      }))
                    }
                    className="w-full mt-0.5 px-2 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>
                <label className="font-bold">
                  Y (px)
                  <input
                    type="number"
                    value={selectedProp.y}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id ? { ...pr, y: Number(e.target.value) } : pr
                        ),
                      }))
                    }
                    className="w-full mt-0.5 px-2 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>
              </div>

              <button
                onClick={() => {
                  const dims = getItemDims(selectedProp.spriteId, getEffectiveScale(selectedProp));
                  setDraft((p) => ({
                    ...p,
                    props: p.props.map((pr) =>
                      pr.id === selectedProp.id
                        ? { ...pr, y: findSafeSurfaceY(p, pr.x + dims.w / 2, dims.h) }
                        : pr
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>

              <div className="flex flex-wrap gap-2 pt-1">
                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedProp.platformTop)}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id
                            ? { ...pr, platformTop: e.target.checked, platformOffsetY: pr.platformOffsetY ?? 4 }
                            : pr
                        ),
                      }))
                    }
                  />
                  Bisa Dipijak
                </label>

                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedProp.isClimbableVine)}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id ? { ...pr, isClimbableVine: e.target.checked } : pr
                        ),
                      }))
                    }
                  />
                  Bisa Dipanjat (Merambat)
                </label>

                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedProp.layer === 'bg'}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id ? { ...pr, layer: e.target.checked ? 'bg' : 'mid' } : pr
                        ),
                      }))
                    }
                  />
                  Latar Belakang
                </label>

                <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedProp.isMissionTrigger)}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        props: p.props.map((pr) =>
                          pr.id === selectedProp.id ? { ...pr, isMissionTrigger: e.target.checked } : pr
                        ),
                      }))
                    }
                  />
                  Pemicu Misi
                </label>
              </div>

              <label className="font-bold block">
                Judul Interaksi
                <input
                  type="text"
                  value={selectedProp.interactTitle || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      props: p.props.map((pr) =>
                        pr.id === selectedProp.id ? { ...pr, interactTitle: e.target.value } : pr
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>

              <label className="font-bold block">
                Pesan Saat Diperiksa
                <textarea
                  rows={2}
                  value={selectedProp.interactText || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      props: p.props.map((pr) =>
                        pr.id === selectedProp.id ? { ...pr, interactText: e.target.value } : pr
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
            </div>
          )}

          {selectedBlock && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">
                {SPRITE_MAP[selectedBlock.spriteId]?.name || 'Blok Platform'}
              </p>
              {renderScaleControl(selection!, getEffectiveScale(selectedBlock))}
              <label className="flex items-center gap-2 font-bold cursor-pointer bg-[#FFF7ED] p-2 rounded-xl border border-[#EA580C]/25">
                <input
                  type="checkbox"
                  checked={Boolean(selectedBlock.breakable)}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      blocks: p.blocks.map((b) =>
                        b.id === selectedBlock.id ? { ...b, breakable: e.target.checked } : b
                      ),
                    }));
                  }}
                />
                <span>Bisa Dipecah Dari Bawah (Breakable)</span>
              </label>

              <label className="flex items-center gap-2 font-bold cursor-pointer bg-[#ECFDF5] p-2 rounded-xl border border-[#10B981]/25">
                <input
                  type="checkbox"
                  checked={Boolean(selectedBlock.oneWay)}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      blocks: p.blocks.map((b) =>
                        b.id === selectedBlock.id ? { ...b, oneWay: e.target.checked } : b
                      ),
                    }));
                  }}
                />
                <span>Platform Tembus Dari Bawah (One-Way)</span>
              </label>

              <label className="flex items-center gap-2 font-bold cursor-pointer bg-[#FEF3C7] p-2 rounded-xl border border-[#D97706]/25">
                <input
                  type="checkbox"
                  checked={Boolean(selectedBlock.crumble)}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      blocks: p.blocks.map((b) =>
                        b.id === selectedBlock.id ? { ...b, crumble: e.target.checked } : b
                      ),
                    }));
                  }}
                />
                <span>Blok Rapuh (Runtuh Setelah Diinjak)</span>
              </label>

              {(selectedBlock.spriteId === 'tile_blok_koin_multi' ||
                (selectedBlock.maxHits ?? 0) > 0) && (
                <label className="font-bold block">
                  Jumlah Sundulan Koin: {selectedBlock.maxHits ?? 3}x
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={selectedBlock.maxHits ?? 3}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        blocks: p.blocks.map((b) =>
                          b.id === selectedBlock.id
                            ? { ...b, maxHits: Number(e.target.value) }
                            : b
                        ),
                      }))
                    }
                    className="w-full mt-1 accent-[#F59E0B]"
                  />
                </label>
              )}

              {(selectedBlock.spriteId === 'platform_pegas' ||
                selectedBlock.spriteId === 'platform_pegas_super' ||
                (selectedBlock.bouncePower ?? 0) > 0) && (
                <label className="font-bold block">
                  Daya Pantul Pegas:{' '}
                  {selectedBlock.bouncePower ??
                    (selectedBlock.spriteId === 'platform_pegas_super' ? 780 : 590)}
                  px/s
                  <input
                    type="range"
                    min={450}
                    max={1100}
                    step={30}
                    value={
                      selectedBlock.bouncePower ??
                      (selectedBlock.spriteId === 'platform_pegas_super' ? 780 : 590)
                    }
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        blocks: p.blocks.map((b) =>
                          b.id === selectedBlock.id
                            ? { ...b, bouncePower: Number(e.target.value) }
                            : b
                        ),
                      }))
                    }
                    className="w-full mt-1 accent-[#EC4899]"
                  />
                </label>
              )}

              {selectedBlock.spriteId === 'tile_blok_tanya' && (
                <>
                  <label className="font-bold block">
                    Pesan Kejutan
                    <textarea
                      rows={2}
                      value={selectedBlock.rewardText || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          blocks: p.blocks.map((b) =>
                            b.id === selectedBlock.id ? { ...b, rewardText: e.target.value } : b
                          ),
                        }))
                      }
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold block">
                    Hadiah Item
                    <select
                      value={selectedBlock.rewardConsumable || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          blocks: p.blocks.map((b) =>
                            b.id === selectedBlock.id
                              ? {
                                  ...b,
                                  rewardConsumable: (e.target.value || undefined) as
                                    | 'kantin_bento'
                                    | 'kantin_susu'
                                    | 'kantin_jus'
                                    | 'perisai_jimat'
                                    | undefined,
                                }
                              : b
                          ),
                        }))
                      }
                      className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    >
                      <option value="">Hanya Poin & Pesan</option>
                      <option value="kantin_bento">Nampan Bento (+1 Hati)</option>
                      <option value="kantin_susu">Susu Stroberi (+EXP)</option>
                      <option value="kantin_jus">Jus Jeruk (Lari Cepat)</option>
                      <option value="perisai_jimat">Jimat Perisai</option>
                    </select>
                  </label>
                </>
              )}
            </div>
          )}

          {selectedCollectible && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">
                {SPRITE_MAP[selectedCollectible.spriteId]?.name || 'Item Koleksi'}
              </p>
              {renderScaleControl(selection!, getEffectiveScale(selectedCollectible))}
              <label className="font-bold block">
                Nilai Poin Bintang: {selectedCollectible.points}
                <input
                  type="range"
                  min={10}
                  max={150}
                  step={5}
                  value={selectedCollectible.points}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      collectibles: p.collectibles.map((c) =>
                        c.id === selectedCollectible.id ? { ...c, points: Number(e.target.value) } : c
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#FDE047]"
                />
              </label>
              <label className="font-bold block">
                Fungsi Kunci Pintu
                <select
                  value={selectedCollectible.keyColor || ''}
                  onChange={(e) => {
                    const val = e.target.value as '' | 'gold' | 'ruby' | 'emerald';
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      collectibles: p.collectibles.map((c) =>
                        c.id === selectedCollectible.id
                          ? { ...c, isKey: Boolean(val), keyColor: val || undefined }
                          : c
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="">Bukan Kunci (Item Biasa)</option>
                  <option value="gold">Kunci Emas (Gold)</option>
                  <option value="ruby">Kunci Rubi (Merah)</option>
                  <option value="emerald">Kunci Zamrud (Hijau)</option>
                </select>
              </label>
            </div>
          )}

          {selectedEnemy && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">
                {SPRITE_MAP[selectedEnemy.spriteId]?.name || 'Gangguan Siber'}
              </p>
              {renderScaleControl(selection!, getEffectiveScale(selectedEnemy))}
              <label className="flex items-center gap-2 font-bold cursor-pointer bg-[#F3E8FF] p-2 rounded-xl border border-[#A855F7]/30">
                <input
                  type="checkbox"
                  checked={Boolean(selectedEnemy.freeRoam)}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      enemies: p.enemies.map((en) =>
                        en.id === selectedEnemy.id ? { ...en, freeRoam: e.target.checked } : en
                      ),
                    }))
                  }
                />
                <span>Bebas Menjelajah Dunia (Free Roam)</span>
              </label>
              <label className="font-bold block">
                Kecepatan Gerak: {selectedEnemy.speed}
                <input
                  type="range"
                  min={25}
                  max={150}
                  step={5}
                  value={selectedEnemy.speed}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      enemies: p.enemies.map((en) =>
                        en.id === selectedEnemy.id ? { ...en, speed: Number(e.target.value) } : en
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#A855F7]"
                />
              </label>
              {!selectedEnemy.freeRoam && (
                <label className="font-bold block">
                  Lebar Wilayah Patroli: {selectedEnemy.maxX - selectedEnemy.minX}px
                  <input
                    type="range"
                    min={60}
                    max={480}
                    step={20}
                    value={Math.max(60, selectedEnemy.maxX - selectedEnemy.minX)}
                    onChange={(e) => {
                      const half = Math.round(Number(e.target.value) / 2);
                      setDraft((p) => ({
                        ...p,
                        enemies: p.enemies.map((en) =>
                          en.id === selectedEnemy.id
                            ? {
                                ...en,
                                minX: Math.max(10, en.x - half),
                                maxX: p.unlimitedWorld
                                  ? en.x + half
                                  : Math.min(p.worldWidth - 40, en.x + half),
                              }
                            : en
                        ),
                      }));
                    }}
                    className="w-full mt-1 accent-[#A855F7]"
                  />
                </label>
              )}
            </div>
          )}

          {selectedHazard && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">
                {SPRITE_MAP[selectedHazard.spriteId]?.name || 'Rintangan / Ranjau'}
              </p>
              {renderScaleControl(selection!, getEffectiveScale(selectedHazard))}
              <label className="font-bold block">
                Pola Gerak Rintangan
                <select
                  value={selectedHazard.motionPattern || 'static'}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    const pat = e.target.value as HazardMotionPattern;
                    setDraft((p) => ({
                      ...p,
                      hazards: (p.hazards || []).map((hz) =>
                        hz.id === selectedHazard.id
                          ? {
                              ...hz,
                              motionPattern: pat,
                              motionRange: hz.motionRange ?? 72,
                              motionSpeed: hz.motionSpeed ?? 2,
                            }
                          : hz
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="static">Diam di Tempat</option>
                  <option value="vertical_bounce">Naik Turun Vertikal</option>
                  <option value="horizontal_patrol">Maju Mundur Horizontal</option>
                  <option value="circular_orbit">Berputar Melingkar</option>
                  <option value="blink_cycle">Muncul-Hilang Berkala</option>
                </select>
              </label>

              {selectedHazard.motionPattern && selectedHazard.motionPattern !== 'static' && (
                <>
                  {selectedHazard.motionPattern !== 'blink_cycle' && (
                    <label className="font-bold block">
                      Jangkauan Gerak: {selectedHazard.motionRange ?? 72}px (atau tarik di kanvas)
                      <input
                        type="range"
                        min={24}
                        max={240}
                        step={8}
                        value={selectedHazard.motionRange ?? 72}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            hazards: (p.hazards || []).map((hz) =>
                              hz.id === selectedHazard.id
                                ? { ...hz, motionRange: Number(e.target.value) }
                                : hz
                            ),
                          }))
                        }
                        className="w-full mt-1 accent-[#F97316]"
                      />
                    </label>
                  )}
                  <label className="font-bold block">
                    Kecepatan Pola: {(selectedHazard.motionSpeed ?? 2).toFixed(2)}x
                    <input
                      type="range"
                      min={0.5}
                      max={4.5}
                      step={0.25}
                      value={selectedHazard.motionSpeed ?? 2}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hazards: (p.hazards || []).map((hz) =>
                            hz.id === selectedHazard.id
                              ? { ...hz, motionSpeed: Number(e.target.value) }
                              : hz
                          ),
                        }))
                      }
                      className="w-full mt-1 accent-[#F97316]"
                    />
                  </label>
                </>
              )}

              <button
                onClick={() => {
                  pushUndoSnapshot();
                  const dims = getItemDims(selectedHazard.spriteId, getEffectiveScale(selectedHazard));
                  setDraft((p) => ({
                    ...p,
                    hazards: (p.hazards || []).map((hz) =>
                      hz.id === selectedHazard.id
                        ? { ...hz, y: findSafeSurfaceY(p, hz.x + dims.w / 2, dims.h) }
                        : hz
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
              <label className="font-bold block">
                Matikan Dengan Saklar
                <select
                  value={selectedHazard.disabledBySwitchId || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      hazards: (p.hazards || []).map((hz) =>
                        hz.id === selectedHazard.id
                          ? { ...hz, disabledBySwitchId: e.target.value || undefined }
                          : hz
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="">Selalu Aktif</option>
                  {(draft.puzzles || [])
                    .filter((pz) => pz.spriteId === 'puzzle_saklar')
                    .map((sw, idx) => (
                      <option key={sw.id} value={sw.id}>
                        Saklar #{idx + 1} (x:{sw.x}px)
                      </option>
                    ))}
                </select>
              </label>
              <label className="font-bold block">
                Saluran Sakelar Logika (Matikan saat aktif)
                <select
                  value={selectedHazard.channelId || ''}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    const ch = (e.target.value || undefined) as LogicChannelId | undefined;
                    setDraft((p) => ({
                      ...p,
                      hazards: (p.hazards || []).map((hz) =>
                        hz.id === selectedHazard.id ? { ...hz, channelId: ch } : hz
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="">Tidak Terhubung Saluran</option>
                  {(['A', 'B', 'C', 'D'] as LogicChannelId[]).map((ch) => (
                    <option key={ch} value={ch}>
                      Saluran {ch}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {selectedPortal && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Portal Gerbang Monster</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedPortal))}
              <label className="font-bold block">
                Jeda Muncul Monster: {selectedPortal.intervalSec} detik
                <input
                  type="range"
                  min={3}
                  max={20}
                  step={1}
                  value={selectedPortal.intervalSec}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      portals: (p.portals || []).map((pt) =>
                        pt.id === selectedPortal.id
                          ? { ...pt, intervalSec: Number(e.target.value) }
                          : pt
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#9333EA]"
                />
              </label>
              <label className="font-bold block">
                Maksimal Monster Aktif: {selectedPortal.maxAlive}
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={selectedPortal.maxAlive}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      portals: (p.portals || []).map((pt) =>
                        pt.id === selectedPortal.id
                          ? { ...pt, maxAlive: Number(e.target.value) }
                          : pt
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#9333EA]"
                />
              </label>
              <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedPortal.freeRoam ?? true}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      portals: (p.portals || []).map((pt) =>
                        pt.id === selectedPortal.id ? { ...pt, freeRoam: e.target.checked } : pt
                      ),
                    }))
                  }
                />
                Monster Keluar Free Roam
              </label>
              <div className="space-y-1">
                <span className="font-bold block">Jenis Monster yang Keluar:</span>
                <div className="grid grid-cols-2 gap-1">
                  {ALL_ENEMY_POOL_OPTIONS.map((opt) => {
                    const checked = selectedPortal.spawnPool.includes(opt.id);
                    return (
                      <label key={opt.id} className="flex items-center gap-1 text-[11px] font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const nextPool = e.target.checked
                              ? [...selectedPortal.spawnPool, opt.id]
                              : selectedPortal.spawnPool.filter((x) => x !== opt.id);
                            setDraft((p) => ({
                              ...p,
                              portals: (p.portals || []).map((pt) =>
                                pt.id === selectedPortal.id
                                  ? {
                                      ...pt,
                                      spawnPool: nextPool.length > 0 ? nextPool : ['enemy_goblin_siber'],
                                    }
                                  : pt
                              ),
                            }));
                          }}
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => {
                  const dims = getItemDims(selectedPortal.spriteId, getEffectiveScale(selectedPortal));
                  setDraft((p) => ({
                    ...p,
                    portals: (p.portals || []).map((pt) =>
                      pt.id === selectedPortal.id
                        ? { ...pt, y: findSafeSurfaceY(p, pt.x + dims.w / 2, dims.h) }
                        : pt
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedAnimal && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Hewan: {selectedAnimal.name}</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedAnimal))}
              <label className="font-bold block">
                Nama Hewan
                <input
                  type="text"
                  value={selectedAnimal.name}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      animals: (p.animals || []).map((an) =>
                        an.id === selectedAnimal.id ? { ...an, name: e.target.value } : an
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <label className="font-bold block">
                Sifat Hewan
                <select
                  value={selectedAnimal.behavior}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      animals: (p.animals || []).map((an) =>
                        an.id === selectedAnimal.id
                          ? { ...an, behavior: e.target.value as 'tameable' | 'nuisance' }
                          : an
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="tameable">Bisa Dijinakkan (Pendamping Buff)</option>
                  <option value="nuisance">Binatang Pengganggu</option>
                </select>
              </label>
              {selectedAnimal.behavior === 'tameable' && (
                <label className="font-bold block">
                  Buff Pendamping Setelah Jinak
                  <select
                    value={selectedAnimal.buffType || 'speed'}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        animals: (p.animals || []).map((an) =>
                          an.id === selectedAnimal.id
                            ? { ...an, buffType: e.target.value as AnimalPlacement['buffType'] }
                            : an
                        ),
                      }))
                    }
                    className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  >
                    <option value="speed">Lari Gesit (+Kecepatan)</option>
                    <option value="dance">Tari Kuat (+Daya Serang)</option>
                    <option value="regen">Pulih Hati (+Regen)</option>
                    <option value="magnet">Magnet Bintang</option>
                  </select>
                </label>
              )}
              <label className="font-bold block">
                Kecepatan Jalan: {selectedAnimal.speed}
                <input
                  type="range"
                  min={30}
                  max={130}
                  step={5}
                  value={selectedAnimal.speed}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      animals: (p.animals || []).map((an) =>
                        an.id === selectedAnimal.id ? { ...an, speed: Number(e.target.value) } : an
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#16A34A]"
                />
              </label>
              <button
                onClick={() => {
                  const dims = getItemDims(selectedAnimal.spriteId, getEffectiveScale(selectedAnimal));
                  setDraft((p) => ({
                    ...p,
                    animals: (p.animals || []).map((an) =>
                      an.id === selectedAnimal.id
                        ? { ...an, y: findSafeSurfaceY(p, an.x + dims.w / 2, dims.h) }
                        : an
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedMovingPlatform && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Platform Melayang</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedMovingPlatform))}
              <label className="font-bold block">
                Tujuan X: {selectedMovingPlatform.endX}px
                <input
                  type="range"
                  min={20}
                  max={Math.max(draft.worldWidth - 80, selectedMovingPlatform.endX + 400)}
                  step={10}
                  value={selectedMovingPlatform.endX}
                  onChange={(e) => {
                    const nextEndX = Number(e.target.value);
                    setDraft((p) => ({
                      ...p,
                      worldWidth: ensureUnlimitedWidth(p, nextEndX + 120),
                      movingPlatforms: (p.movingPlatforms || []).map((mp) =>
                        mp.id === selectedMovingPlatform.id ? { ...mp, endX: nextEndX } : mp
                      ),
                    }));
                  }}
                  className="w-full mt-1 accent-[#38BDF8]"
                />
              </label>
              <label className="font-bold block">
                Tujuan Y: {selectedMovingPlatform.endY}px
                <input
                  type="range"
                  min={60}
                  max={GROUND_Y - 36}
                  step={10}
                  value={selectedMovingPlatform.endY}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      movingPlatforms: (p.movingPlatforms || []).map((mp) =>
                        mp.id === selectedMovingPlatform.id
                          ? { ...mp, endY: Number(e.target.value) }
                          : mp
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#38BDF8]"
                />
              </label>
              <label className="font-bold block">
                Kecepatan Gerak: {selectedMovingPlatform.speed}
                <input
                  type="range"
                  min={30}
                  max={220}
                  step={10}
                  value={selectedMovingPlatform.speed}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      movingPlatforms: (p.movingPlatforms || []).map((mp) =>
                        mp.id === selectedMovingPlatform.id
                          ? { ...mp, speed: Number(e.target.value) }
                          : mp
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#38BDF8]"
                />
              </label>
              <label className="font-bold block">
                Aktif Hanya Saat Saluran Sakelar Nyala
                <select
                  value={selectedMovingPlatform.channelId || ''}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    const ch = (e.target.value || undefined) as LogicChannelId | undefined;
                    setDraft((p) => ({
                      ...p,
                      movingPlatforms: (p.movingPlatforms || []).map((mp) =>
                        mp.id === selectedMovingPlatform.id ? { ...mp, channelId: ch } : mp
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="">Selalu Bergerak</option>
                  {(['A', 'B', 'C', 'D'] as LogicChannelId[]).map((ch) => (
                    <option key={ch} value={ch}>
                      Saluran {ch}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {selectedGate && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Gerbang Terkunci</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedGate))}
              <label className="font-bold block">
                Label Gerbang
                <input
                  type="text"
                  value={selectedGate.label || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      gates: (p.gates || []).map((g) =>
                        g.id === selectedGate.id ? { ...g, label: e.target.value } : g
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <button
                onClick={() => {
                  const dims = getItemDims(selectedGate.spriteId, getEffectiveScale(selectedGate));
                  setDraft((p) => ({
                    ...p,
                    gates: (p.gates || []).map((gt) =>
                      gt.id === selectedGate.id
                        ? { ...gt, y: findSafeSurfaceY(p, gt.x + dims.w / 2, dims.h) }
                        : gt
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedPuzzle && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">
                {selectedPuzzle.spriteId === 'puzzle_saklar' ? 'Saklar Kristal' : 'Tugu Teka-Teki'}
              </p>
              {renderScaleControl(selection!, getEffectiveScale(selectedPuzzle))}
              <button
                onClick={() => {
                  const dims = getItemDims(selectedPuzzle.spriteId, getEffectiveScale(selectedPuzzle));
                  setDraft((p) => ({
                    ...p,
                    puzzles: (p.puzzles || []).map((pz) =>
                      pz.id === selectedPuzzle.id
                        ? { ...pz, y: findSafeSurfaceY(p, pz.x + dims.w / 2, dims.h) }
                        : pz
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
              <label className="font-bold block">
                Membuka Gerbang
                <select
                  value={selectedPuzzle.unlocksGateId || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      puzzles: (p.puzzles || []).map((pz) =>
                        pz.id === selectedPuzzle.id
                          ? { ...pz, unlocksGateId: e.target.value || undefined }
                          : pz
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="">Tidak Terhubung Gerbang</option>
                  {(draft.gates || []).map((gt, idx) => (
                    <option key={gt.id} value={gt.id}>
                      {gt.label || `Gerbang #${idx + 1}`} (x:{gt.x}px)
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(selectedPuzzle.disablesHazards)}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      puzzles: (p.puzzles || []).map((pz) =>
                        pz.id === selectedPuzzle.id
                          ? { ...pz, disablesHazards: e.target.checked }
                          : pz
                      ),
                    }))
                  }
                />
                Matikan Ranjau Saat Aktif
              </label>

              {selectedPuzzle.spriteId === 'puzzle_prasasti' && (
                <>
                  <label className="font-bold block">
                    Pertanyaan Teka-Teki
                    <textarea
                      rows={2}
                      value={selectedPuzzle.question || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          puzzles: (p.puzzles || []).map((pz) =>
                            pz.id === selectedPuzzle.id ? { ...pz, question: e.target.value } : pz
                          ),
                        }))
                      }
                      className="w-full mt-0.5 px-2 py-1 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <div className="space-y-1.5">
                    <span className="font-bold block">Pilihan Jawaban (Centang yang Benar):</span>
                    {[0, 1, 2].map((ci) => {
                      const choices = selectedPuzzle.choices || ['Pilihan A', 'Pilihan B', 'Pilihan C'];
                      return (
                        <div key={ci} className="flex items-center gap-1.5">
                          <input
                            type="radio"
                            name={`corr-${selectedPuzzle.id}`}
                            checked={(selectedPuzzle.correctIndex ?? 1) === ci}
                            onChange={() =>
                              setDraft((p) => ({
                                ...p,
                                puzzles: (p.puzzles || []).map((pz) =>
                                  pz.id === selectedPuzzle.id ? { ...pz, correctIndex: ci } : pz
                                ),
                              }))
                            }
                          />
                          <input
                            type="text"
                            value={choices[ci] || ''}
                            onChange={(e) => {
                              const nextChoices = [...choices];
                              nextChoices[ci] = e.target.value;
                              setDraft((p) => ({
                                ...p,
                                puzzles: (p.puzzles || []).map((pz) =>
                                  pz.id === selectedPuzzle.id ? { ...pz, choices: nextChoices } : pz
                                ),
                              }));
                            }}
                            className="flex-1 px-2 py-1 rounded-lg border border-[#3B2F4A]/50 bg-white"
                          />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {selectedBoss && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Boss: {selectedBoss.name}</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedBoss))}
              <label className="font-bold block">
                Nama Boss
                <input
                  type="text"
                  value={selectedBoss.name}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      bosses: (p.bosses || []).map((bs) =>
                        bs.id === selectedBoss.id ? { ...bs, name: e.target.value } : bs
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <label className="font-bold block">
                Nyawa Boss (HP): {selectedBoss.maxHp}
                <input
                  type="range"
                  min={2}
                  max={14}
                  step={1}
                  value={selectedBoss.maxHp}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      bosses: (p.bosses || []).map((bs) =>
                        bs.id === selectedBoss.id ? { ...bs, maxHp: Number(e.target.value) } : bs
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#E11D48]"
                />
              </label>
              <label className="font-bold block">
                Gaya Serangan
                <select
                  value={selectedBoss.attackStyle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      bosses: (p.bosses || []).map((bs) =>
                        bs.id === selectedBoss.id
                          ? { ...bs, attackStyle: e.target.value as 'hop_slam' | 'spam_shot' }
                          : bs
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="hop_slam">Lompatan Berat</option>
                  <option value="spam_shot">Tembak Orb Energi</option>
                </select>
              </label>
              <label className="font-bold block">
                Hadiah Trofi Koleksi Saat Kalah
                <select
                  value={selectedBoss.dropCollectible?.trophyId || ''}
                  onChange={(e) => {
                    const tid = e.target.value;
                    const found = BOSS_TROPHIES.find((t) => t.id === tid);
                    const matchedDrop = found
                      ? Object.values(DEFAULT_BOSS_DROPS).find((d) => d.trophyId === found.id)
                      : undefined;
                    setDraft((p) => ({
                      ...p,
                      bosses: (p.bosses || []).map((bs) =>
                        bs.id === selectedBoss.id ? { ...bs, dropCollectible: matchedDrop } : bs
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="">Hanya Bintang (Tanpa Trofi)</option>
                  {BOSS_TROPHIES.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name} ({tr.bonusDesc})
                    </option>
                  ))}
                </select>
              </label>
              <label className="font-bold block">
                Kecepatan Patroli: {selectedBoss.speed}
                <input
                  type="range"
                  min={40}
                  max={180}
                  step={10}
                  value={selectedBoss.speed}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      bosses: (p.bosses || []).map((bs) =>
                        bs.id === selectedBoss.id ? { ...bs, speed: Number(e.target.value) } : bs
                      ),
                    }))
                  }
                  className="w-full mt-1 accent-[#E11D48]"
                />
              </label>
              <button
                onClick={() => {
                  const dims = getItemDims(selectedBoss.spriteId, getEffectiveScale(selectedBoss));
                  setDraft((p) => ({
                    ...p,
                    bosses: (p.bosses || []).map((bs) =>
                      bs.id === selectedBoss.id
                        ? { ...bs, y: findSafeSurfaceY(p, bs.x + dims.w / 2, dims.h) }
                        : bs
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedWater && selection?.kind === 'water' && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Sungai Mengalir</p>
              <label className="font-bold block">
                Lebar Sungai: {selectedWater.width}px
                <input
                  type="range"
                  min={80}
                  max={600}
                  step={20}
                  value={selectedWater.width}
                  onChange={(e) => {
                    const nextW = Number(e.target.value);
                    setDraft((p) => {
                      const waters = [...(p.waterZones || [])];
                      if (waters[selection.index]) {
                        waters[selection.index] = { ...waters[selection.index], width: nextW };
                      }
                      return { ...p, waterZones: waters };
                    });
                  }}
                  className="w-full mt-1 accent-[#38BDF8]"
                />
              </label>
            </div>
          )}

          {selectedCheckpoint && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Bendera Checkpoint</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedCheckpoint))}
              <label className="font-bold block">
                Label Pos Checkpoint
                <input
                  type="text"
                  value={selectedCheckpoint.label || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      checkpoints: (p.checkpoints || []).map((cp) =>
                        cp.id === selectedCheckpoint.id ? { ...cp, label: e.target.value } : cp
                      ),
                    }))
                  }
                  placeholder="Contoh: Pos Lembah 1"
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <button
                onClick={() => {
                  pushUndoSnapshot();
                  const dims = getItemDims(
                    selectedCheckpoint.spriteId,
                    getEffectiveScale(selectedCheckpoint)
                  );
                  setDraft((p) => ({
                    ...p,
                    checkpoints: (p.checkpoints || []).map((cp) =>
                      cp.id === selectedCheckpoint.id
                        ? { ...cp, y: findSafeSurfaceY(p, cp.x + dims.w / 2, dims.h) }
                        : cp
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedWarp && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Pintu / Pipa Warp Teleport</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedWarp))}
              <label className="font-bold block">
                Bentuk Warp
                <select
                  value={selectedWarp.spriteId}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      warps: (p.warps || []).map((wp) =>
                        wp.id === selectedWarp.id
                          ? { ...wp, spriteId: e.target.value as WarpSpriteId }
                          : wp
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="warp_pipe_hijau">Pipa Warp Hijau</option>
                  <option value="warp_pintu_candi">Pintu Candi Teleport</option>
                  <option value="warp_portal_siber">Portal Warp Siber</option>
                </select>
              </label>
              <label className="font-bold block">
                Kode Pasangan Warp (Samakan untuk saling terhubung)
                <input
                  type="text"
                  value={selectedWarp.warpCode}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      warps: (p.warps || []).map((wp) =>
                        wp.id === selectedWarp.id ? { ...wp, warpCode: e.target.value } : wp
                      ),
                    }))
                  }
                  placeholder="Misal: A, B, 1..."
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <label className="font-bold block">
                Tujuan Spesifik (Opsional)
                <select
                  value={selectedWarp.targetWarpId || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      warps: (p.warps || []).map((wp) =>
                        wp.id === selectedWarp.id
                          ? { ...wp, targetWarpId: e.target.value || undefined }
                          : wp
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="">Otomatis Pasangan Kode ({selectedWarp.warpCode})</option>
                  {(draft.warps || [])
                    .filter((w) => w.id !== selectedWarp.id)
                    .map((w, idx) => (
                      <option key={w.id} value={w.id}>
                        Warp #{idx + 1} · Kode &quot;{w.warpCode}&quot; (x:{Math.round(w.x)})
                      </option>
                    ))}
                </select>
              </label>
              <label className="font-bold block">
                Label Pintu/Pipa
                <input
                  type="text"
                  value={selectedWarp.label || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      warps: (p.warps || []).map((wp) =>
                        wp.id === selectedWarp.id ? { ...wp, label: e.target.value } : wp
                      ),
                    }))
                  }
                  placeholder="Contoh: Menuju Ruang Rahasia"
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <button
                onClick={() => {
                  pushUndoSnapshot();
                  const dims = getItemDims(selectedWarp.spriteId, getEffectiveScale(selectedWarp));
                  setDraft((p) => ({
                    ...p,
                    warps: (p.warps || []).map((wp) =>
                      wp.id === selectedWarp.id
                        ? { ...wp, y: findSafeSurfaceY(p, wp.x + dims.w / 2, dims.h) }
                        : wp
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedSwitch && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">
                {selectedSwitch.spriteId === 'logic_pelat_tekan' ? 'Pelat Tekan Lantai' : 'Tuas Sakelar'}
              </p>
              {renderScaleControl(selection!, getEffectiveScale(selectedSwitch))}
              <label className="font-bold block">
                Label Sakelar
                <input
                  type="text"
                  value={selectedSwitch.label || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      switches: (p.switches || []).map((sw) =>
                        sw.id === selectedSwitch.id ? { ...sw, label: e.target.value } : sw
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <label className="font-bold block">
                Saluran Sinyal (A–D)
                <select
                  value={selectedSwitch.channelId}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      switches: (p.switches || []).map((sw) =>
                        sw.id === selectedSwitch.id
                          ? { ...sw, channelId: e.target.value as LogicChannelId }
                          : sw
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  {(['A', 'B', 'C', 'D'] as LogicChannelId[]).map((ch) => (
                    <option key={ch} value={ch}>
                      Saluran {ch}
                    </option>
                  ))}
                </select>
              </label>
              <label className="font-bold block">
                Cara Kerja Sakelar
                <select
                  value={selectedSwitch.mode}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      switches: (p.switches || []).map((sw) =>
                        sw.id === selectedSwitch.id
                          ? { ...sw, mode: e.target.value as SwitchPlacement['mode'] }
                          : sw
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="toggle">Toggle (Tekan E / Sentuh untuk Nyala/Mati)</option>
                  <option value="hold">Tahan Injak (Aktif saat pemain di atasnya)</option>
                  <option value="once">Sekali Aktif (Permanen menyala)</option>
                </select>
              </label>
              <button
                onClick={() => {
                  pushUndoSnapshot();
                  const dims = getItemDims(selectedSwitch.spriteId, getEffectiveScale(selectedSwitch));
                  setDraft((p) => ({
                    ...p,
                    switches: (p.switches || []).map((sw) =>
                      sw.id === selectedSwitch.id
                        ? { ...sw, y: findSafeSurfaceY(p, sw.x + dims.w / 2, dims.h) }
                        : sw
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedDoor && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm">Pintu Terkunci</p>
              {renderScaleControl(selection!, getEffectiveScale(selectedDoor))}
              <label className="font-bold block">
                Label Pintu
                <input
                  type="text"
                  value={selectedDoor.label || ''}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      doors: (p.doors || []).map((dr) =>
                        dr.id === selectedDoor.id ? { ...dr, label: e.target.value } : dr
                      ),
                    }))
                  }
                  className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                />
              </label>
              <label className="font-bold block">
                Syarat Pembuka Pintu
                <select
                  value={selectedDoor.openBy}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      doors: (p.doors || []).map((dr) =>
                        dr.id === selectedDoor.id
                          ? { ...dr, openBy: e.target.value as DoorPlacement['openBy'] }
                          : dr
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="switch">Saluran Sakelar (Tuas / Pelat)</option>
                  <option value="key">Kunci Koleksi (Emas / Rubi / Zamrud)</option>
                </select>
              </label>
              {selectedDoor.openBy === 'switch' ? (
                <label className="font-bold block">
                  Saluran Pembuka
                  <select
                    value={selectedDoor.channelId || 'A'}
                    onChange={(e) => {
                      pushUndoSnapshot();
                      setDraft((p) => ({
                        ...p,
                        doors: (p.doors || []).map((dr) =>
                          dr.id === selectedDoor.id
                            ? { ...dr, channelId: e.target.value as LogicChannelId }
                            : dr
                        ),
                      }));
                    }}
                    className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  >
                    {(['A', 'B', 'C', 'D'] as LogicChannelId[]).map((ch) => (
                      <option key={ch} value={ch}>
                        Saluran {ch}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="font-bold block">
                  Warna Kunci Diperlukan
                  <select
                    value={selectedDoor.keyColor || 'gold'}
                    onChange={(e) => {
                      pushUndoSnapshot();
                      setDraft((p) => ({
                        ...p,
                        doors: (p.doors || []).map((dr) =>
                          dr.id === selectedDoor.id
                            ? { ...dr, keyColor: e.target.value as DoorPlacement['keyColor'] }
                            : dr
                        ),
                      }));
                    }}
                    className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  >
                    <option value="gold">Kunci Emas (Gold)</option>
                    <option value="ruby">Kunci Rubi (Merah)</option>
                    <option value="emerald">Kunci Zamrud (Hijau)</option>
                  </select>
                </label>
              )}
              <button
                onClick={() => {
                  pushUndoSnapshot();
                  const dims = getItemDims(selectedDoor.spriteId, getEffectiveScale(selectedDoor));
                  setDraft((p) => ({
                    ...p,
                    doors: (p.doors || []).map((dr) =>
                      dr.id === selectedDoor.id
                        ? { ...dr, y: findSafeSurfaceY(p, dr.x + dims.w / 2, dims.h) }
                        : dr
                    ),
                  }));
                }}
                className="pixel-btn w-full bg-[#EEF8FF] py-1.5 rounded-lg font-pixel text-[10px]"
              >
                TARUH RAPAT DI LANTAI
              </button>
            </div>
          )}

          {selectedTriggerZone && (
            <div className="space-y-2.5 text-xs">
              <p className="font-display font-bold text-sm flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#0284C7]" /> Zona Pemicu Area
              </p>
              <div className="grid grid-cols-2 gap-2">
                <label className="font-bold block">
                  Lebar: {selectedTriggerZone.width}px
                  <input
                    type="range"
                    min={48}
                    max={360}
                    step={12}
                    value={selectedTriggerZone.width}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        triggerZones: (p.triggerZones || []).map((tz) =>
                          tz.id === selectedTriggerZone.id
                            ? { ...tz, width: Number(e.target.value) }
                            : tz
                        ),
                      }))
                    }
                    className="w-full mt-1 accent-[#0284C7]"
                  />
                </label>
                <label className="font-bold block">
                  Tinggi: {selectedTriggerZone.height}px
                  <input
                    type="range"
                    min={48}
                    max={320}
                    step={12}
                    value={selectedTriggerZone.height}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        triggerZones: (p.triggerZones || []).map((tz) =>
                          tz.id === selectedTriggerZone.id
                            ? { ...tz, height: Number(e.target.value) }
                            : tz
                        ),
                      }))
                    }
                    className="w-full mt-1 accent-[#0284C7]"
                  />
                </label>
              </div>
              <label className="font-bold block">
                Aksi Saat Tersentuh Pemain
                <select
                  value={selectedTriggerZone.actionType}
                  onChange={(e) => {
                    pushUndoSnapshot();
                    setDraft((p) => ({
                      ...p,
                      triggerZones: (p.triggerZones || []).map((tz) =>
                        tz.id === selectedTriggerZone.id
                          ? { ...tz, actionType: e.target.value as TriggerZonePlacement['actionType'] }
                          : tz
                      ),
                    }));
                  }}
                  className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                >
                  <option value="dialog">Tampilkan Pesan Dialog</option>
                  <option value="weather_shift">Ubah Cuaca Stage</option>
                  <option value="camera_focus">Fokus Kamera Sementara</option>
                </select>
              </label>
              {selectedTriggerZone.actionType === 'dialog' && (
                <>
                  <label className="font-bold block">
                    Judul Dialog
                    <input
                      type="text"
                      value={selectedTriggerZone.title || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          triggerZones: (p.triggerZones || []).map((tz) =>
                            tz.id === selectedTriggerZone.id ? { ...tz, title: e.target.value } : tz
                          ),
                        }))
                      }
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                  <label className="font-bold block">
                    Isi Pesan Pemicu
                    <textarea
                      rows={2}
                      value={selectedTriggerZone.message || ''}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          triggerZones: (p.triggerZones || []).map((tz) =>
                            tz.id === selectedTriggerZone.id ? { ...tz, message: e.target.value } : tz
                          ),
                        }))
                      }
                      className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                    />
                  </label>
                </>
              )}
              {selectedTriggerZone.actionType === 'weather_shift' && (
                <label className="font-bold block">
                  Cuaca Target
                  <select
                    value={selectedTriggerZone.targetWeather || 'surya'}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        triggerZones: (p.triggerZones || []).map((tz) =>
                          tz.id === selectedTriggerZone.id
                            ? {
                                ...tz,
                                targetWeather: e.target.value as TriggerZonePlacement['targetWeather'],
                              }
                            : tz
                        ),
                      }))
                    }
                    className="w-full mt-0.5 px-2 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  >
                    <option value="surya">Cerah Surya</option>
                    <option value="dewi_sri">Hujan Dewi Sri</option>
                    <option value="bayu">Angin Bayu</option>
                    <option value="kabut_semar">Kabut Semar</option>
                  </select>
                </label>
              )}
              {selectedTriggerZone.actionType === 'camera_focus' && (
                <label className="font-bold block">
                  Koordinat Fokus X (px)
                  <input
                    type="number"
                    value={selectedTriggerZone.focusX ?? selectedTriggerZone.x}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        triggerZones: (p.triggerZones || []).map((tz) =>
                          tz.id === selectedTriggerZone.id
                            ? { ...tz, focusX: Number(e.target.value) || 0 }
                            : tz
                        ),
                      }))
                    }
                    className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border-2 border-[#3B2F4A] bg-white"
                  />
                </label>
              )}
              <label className="flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedTriggerZone.triggerOnce ?? true}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      triggerZones: (p.triggerZones || []).map((tz) =>
                        tz.id === selectedTriggerZone.id ? { ...tz, triggerOnce: e.target.checked } : tz
                      ),
                    }))
                  }
                />
                <span>Picu Sekali Saja</span>
              </label>
            </div>
          )}

          {selectedCustomObject && (() => {
            const cdef = customSprites.find((s) => s.id === selectedCustomObject.customSpriteId);
            return (
              <div className="space-y-2.5 text-xs">
                <p className="font-display font-bold text-sm">
                  {cdef?.name || 'Objek Pixel Art Kustom'}
                </p>
                <p className="text-[11px] font-bold text-[#7E22CE]">
                  Peran: {cdef ? CUSTOM_SPRITE_ROLE_LABELS[cdef.role] : 'Kustom'}
                </p>
                {renderScaleControl(selection!, getEffectiveScale(selectedCustomObject))}
                {cdef?.role === 'collectible' && (
                  <label className="font-bold block">
                    Poin Bintang: {selectedCustomObject.points ?? 30}
                    <input
                      type="range"
                      min={5}
                      max={150}
                      step={5}
                      value={selectedCustomObject.points ?? 30}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          customObjects: (p.customObjects || []).map((co) =>
                            co.id === selectedCustomObject.id
                              ? { ...co, points: Number(e.target.value) }
                              : co
                          ),
                        }))
                      }
                      className="w-full mt-1 accent-[#FDE047]"
                    />
                  </label>
                )}
                {cdef?.role === 'enemy' && (
                  <label className="font-bold block">
                    Kecepatan Patroli: {selectedCustomObject.speed ?? 65}
                    <input
                      type="range"
                      min={20}
                      max={160}
                      step={5}
                      value={selectedCustomObject.speed ?? 65}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          customObjects: (p.customObjects || []).map((co) =>
                            co.id === selectedCustomObject.id
                              ? { ...co, speed: Number(e.target.value) }
                              : co
                          ),
                        }))
                      }
                      className="w-full mt-1 accent-[#A855F7]"
                    />
                  </label>
                )}
              </div>
            );
          })()}
        </div>
      </div>

      {/* Create New World Modal */}
      {showCreateWorldModal && (
        <div className="fixed inset-0 z-50 bg-[#3B2F4A]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="pixel-panel w-full max-w-2xl rounded-3xl p-6 bg-[#FFFDF9] text-[#3B2F4A] space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#EFE7F6] pb-3">
              <div>
                <p className="font-pixel text-[10px] text-[#FF6B8B]">WORLD CREATION STUDIO</p>
                <h2 className="font-display text-2xl font-bold">Buat Dunia Baru Sesuka Hati</h2>
              </div>
              <button
                onClick={() => setShowCreateWorldModal(false)}
                className="pixel-btn bg-[#FFE4EC] px-3 py-1.5 rounded-xl font-pixel text-xs"
              >
                TUTUP
              </button>
            </div>

            <label className="block text-xs font-bold">
              Nama Dunia Kreasimu
              <input
                type="text"
                value={newWorldNameInput}
                onChange={(e) => setNewWorldNameInput(e.target.value)}
                placeholder="Contoh: Lembah Hujan & Portal..."
                className="w-full mt-1 px-3 py-2 rounded-xl border-2 border-[#3B2F4A] bg-white text-sm"
              />
            </label>

            <div>
              <p className="font-pixel text-[10px] text-[#49639E] mb-2">PILIH TEMPLATE AWAL</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WORLD_TEMPLATES.map((tpl) => {
                  const selected = newWorldTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => {
                        soundFX.interact();
                        setNewWorldTemplate(tpl.id);
                      }}
                      className={`p-3 rounded-2xl border-3 text-left flex items-center gap-3 transition-transform active:translate-y-0.5 ${
                        selected
                          ? `${tpl.badgeColor} border-[#3B2F4A] ring-2 ring-[#FDE047]`
                          : 'bg-white border-[#CBD5E1] hover:bg-[#FFF9F0]'
                      }`}
                    >
                      <div className="checkerboard-bg border border-[#3B2F4A]/20 rounded-xl p-1.5 shrink-0">
                        {SPRITE_MAP[tpl.previewSpriteId] && (
                          <PixelSpritePreview
                            sprite={SPRITE_MAP[tpl.previewSpriteId]}
                            scale={2}
                            animate={false}
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-display font-bold text-sm leading-tight">{tpl.name}</p>
                        <p className="text-[11px] text-[#5C4B6E] leading-snug mt-1">{tpl.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-2xl border-2 border-[#3B2F4A]/25 bg-[#F8FAFC] cursor-pointer">
              <input
                type="checkbox"
                checked={newWorldEmptyFloor}
                onChange={(e) => setNewWorldEmptyFloor(e.target.checked)}
                className="w-4 h-4 accent-[#3B2F4A]"
              />
              <span className="text-xs font-bold text-[#3B2F4A]">
                Mulai Full Canvas tanpa lantai (0 blok lantai — bangun dari nol)
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setShowCreateWorldModal(false);
                  setNewWorldEmptyFloor(false);
                }}
                className="pixel-btn bg-[#F3EDF7] px-4 py-2.5 rounded-xl font-pixel text-xs"
              >
                BATAL
              </button>
              <button
                onClick={handleCreateNewWorld}
                className="pixel-btn bg-[#86EFAC] hover:bg-[#4ADE80] px-6 py-2.5 rounded-xl font-pixel text-xs flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                BUAT & MULAI KREASI!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Playtest Overlay Modal */}
      {quickPlayMode !== 'none' && (
        <div className="fixed inset-0 z-50 bg-[#1E162B]/90 backdrop-blur-xs flex flex-col items-center justify-center p-2 sm:p-3 overflow-hidden">
          <div className={`w-full h-full flex flex-col gap-2 ${isPortrait ? 'max-w-[440px]' : ''}`}>
            <div className="pixel-panel shrink-0 rounded-2xl px-4 py-2 bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-pixel text-[11px] bg-[#C4B5FD] text-[#3B2F4A] px-2.5 py-1 rounded-lg border border-[#3B2F4A] flex items-center gap-1">
                  <FlaskConical className="w-3.5 h-3.5" /> TES STUDIO
                </span>
                <button
                  onClick={() => {
                    soundFX.interact();
                    setPlaytestNonce((n) => n + 1);
                    setQuickPlayMode('spawn');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-pixel text-[10px] border border-[#3B2F4A] ${
                    quickPlayMode === 'spawn' ? 'bg-[#FDE047]' : 'bg-white'
                  }`}
                >
                  SPAWN
                </button>
                <button
                  onClick={() => {
                    soundFX.interact();
                    setPlaytestNonce((n) => n + 1);
                    setQuickPlayMode('camera');
                  }}
                  className={`px-2.5 py-1 rounded-lg font-pixel text-[10px] border border-[#3B2F4A] ${
                    quickPlayMode === 'camera' ? 'bg-[#BAE6FD]' : 'bg-white'
                  }`}
                >
                  KAMERA
                </button>
                <button
                  onClick={() => {
                    soundFX.interact();
                    setQuickPlayDebug((d) => !d);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-pixel text-[10px] border border-[#3B2F4A] flex items-center gap-1 ${
                    quickPlayDebug ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-white text-[#3B2F4A]'
                  }`}
                  title="Tampilkan kotak hitbox"
                >
                  <Bug className="w-3.5 h-3.5" />
                  DEBUG {quickPlayDebug ? 'ON' : 'OFF'}
                </button>
              </div>
              <button
                onClick={() => {
                  soundFX.interact();
                  setQuickPlayMode('none');
                }}
                className="pixel-btn bg-[#FFE4EC] hover:bg-[#FFCDD9] px-3.5 py-1.5 rounded-xl font-pixel text-[11px] flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                EDIT (Esc)
              </button>
            </div>

            <div className="flex-1 min-h-0 flex flex-col">
              <PlatformerCanvas
                stageId={stageId}
                customLevel={draft}
                isPortrait={isPortrait}
                isDeveloperMode={true}
                orientationMode={orientationMode}
                onCycleOrientation={onCycleOrientation}
              spawnOverride={
                quickPlayMode === 'camera'
                  ? {
                      x: Math.round(cameraX + VIEWPORT_W / 2),
                      y: Math.round(cameraY + VIEWPORT_H / 2),
                      nonce: playtestNonce,
                      label: 'Posisi Kamera Studio',
                    }
                  : {
                      x: draft.spawnX,
                      y: draft.spawnY,
                      nonce: playtestNonce,
                      label: 'Titik Spawn',
                    }
              }
              quickPlayMode={quickPlayMode}
              onExitQuickPlay={() => setQuickPlayMode('none')}
              heroOverride={
                activeWorldId && projectForm.stages.some((s) => s.worldId === activeWorldId)
                  ? projectForm.hero
                  : null
              }
              hudMode={
                activeWorldId && projectForm.stages.some((s) => s.worldId === activeWorldId)
                  ? projectForm.hudMode || 'pure_arcade'
                  : 'rpg_sakura'
              }
              customSprites={customSprites}
              initialDebugOverlay={quickPlayDebug}
              rpgState={rpgState}
              muted={false}
              externalPaused={false}
              onToggleMute={() => {}}
              onGainRewards={() => {}}
              onGainMeditationExp={() => {}}
              onGainMaterial={() => {}}
              onSolveRelief={() => {}}
              onDiscoverSecret={() => {}}
              onDiscoverWaypoint={() => {}}
              onCollectConsumable={() => {}}
              onSideQuestProgress={() => {}}
              onAcceptSideQuest={() => {}}
              onClaimSideQuest={() => {}}
              onOpenQuests={() => {}}
              onOpenFastTravel={() => {}}
              onOpenSkillMap={() => {}}
              onOpenWardrobe={() => {}}
              onOpenCraft={() => {}}
              onOpenLegend={() => {}}
              onOpenEditor={() => setQuickPlayMode('none')}
              onCapturePhoto={() => {}}
              onUseConsumable={() => false}
              onStageComplete={() => {
                setStatusToast('Uji coba stage selesai! Kembali ke editor.');
                setQuickPlayMode('none');
              }}
              onBackToMap={() => setQuickPlayMode('none')}
              />
            </div>
          </div>
        </div>
      )}

      {showPixelArtModal && (
        <PixelArtEditorModal
          sprites={customSprites}
          initialSpriteId={placingCustomSpriteId}
          onSaveSprite={(sp) => {
            onSaveCustomSprite?.(sp);
            setPlacingCustomSpriteId(sp.id);
            setStatusToast(`Sprite "${sp.name}" tersimpan!`);
          }}
          onDeleteSprite={(sid) => {
            onDeleteCustomSprite?.(sid);
            if (placingCustomSpriteId === sid) setPlacingCustomSpriteId(null);
            setStatusToast('Sprite kustom dihapus.');
          }}
          onClose={() => setShowPixelArtModal(false)}
        />
      )}
    </div>
  );
}
