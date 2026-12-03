import React, { useState, useEffect, useCallback } from 'react';
import { Award, Lock, Shield, Sparkles } from 'lucide-react';
import { LEVELS, LevelConfig, STAGE_ORDER, StageId } from './game/levels';
import {
  CustomWorldEntry,
  getResolvedLevel,
  loadCustomLevels,
  loadCustomWorlds,
  saveCustomLevels,
  saveCustomWorlds,
} from './game/customLevels';
import { SPRITE_MAP } from './assets/schoolSprites';
import { PixelSpritePreview } from './components/PixelSpritePreview';
import { PlatformerCanvas } from './components/PlatformerCanvas';
import { AssetGallery } from './components/AssetGallery';
import { MarioTitleScreen } from './components/MarioTitleScreen';
import { MarioWorldMap } from './components/MarioWorldMap';
import { EnvironmentEditor } from './components/EnvironmentEditor';
import { QuestLogModal } from './components/QuestLogModal';
import { FastTravelMapModal } from './components/FastTravelMapModal';
import { SkillMapModal } from './components/SkillMapModal';
import { WardrobeBagModal } from './components/WardrobeBagModal';
import { CraftWeaponModal } from './components/CraftWeaponModal';
import { LegendGuideModal } from './components/LegendGuideModal';
import { PhotoModeModal } from './components/PhotoModeModal';
import { KiraEquippedPreview } from './components/KiraEquippedPreview';
import { soundFX } from './audio/chiptune';
import {
  ConsumableId,
  CraftRecipeDef,
  CustomNpcOverride,
  CustomStageMissionData,
  getNextLevelExp,
  getNextMeditationExp,
  getResolvedKiraName,
  getResolvedMainQuest,
  getResolvedMochiName,
  getResolvedSideQuest,
  INITIAL_RPG_STATE,
  LocalLegendDef,
  MaterialId,
  PlayerRpgState,
  ReliefPuzzleDef,
  SIDE_QUESTS,
  SideQuestDef,
  SKILL_NODES,
  SkillNodeDef,
} from './game/rpgTypes';

type AppView = 'TITLE' | 'WORLD_MAP' | 'PLAYING' | 'EDITOR' | 'GALLERY' | 'OUTRO' | 'PARENT_PORTAL';
type ActiveModal = 'none' | 'quests' | 'fast_travel' | 'skills' | 'wardrobe' | 'craft' | 'legend' | 'photo';

const STORAGE_KEY = 'kira_rpg_state_v2';

export default function App() {
  const [view, setView] = useState<AppView>('TITLE');
  const [activeStage, setActiveStage] = useState<StageId>('kelas');
  const [customLevels, setCustomLevels] = useState<Partial<Record<StageId, LevelConfig>>>(() =>
    loadCustomLevels()
  );
  const [customWorlds, setCustomWorlds] = useState<CustomWorldEntry[]>(() => loadCustomWorlds());
  const [activeCustomWorldId, setActiveCustomWorldId] = useState<string | null>(null);
  const [editorCustomWorldId, setEditorCustomWorldId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [photoSnap, setPhotoSnap] = useState<{ url: string; weatherName: string } | null>(null);
  const [spawnOverride, setSpawnOverride] = useState<{ x: number; nonce: number; label?: string } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const [rpgState, setRpgState] = useState<PlayerRpgState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_RPG_STATE;
      const parsed = JSON.parse(raw) as Partial<PlayerRpgState>;
      return {
        ...INITIAL_RPG_STATE,
        ...parsed,
        inventory: { ...INITIAL_RPG_STATE.inventory, ...(parsed.inventory || {}) },
        materials: { ...INITIAL_RPG_STATE.materials, ...(parsed.materials || {}) },
        craftedWeapons: parsed.craftedWeapons || INITIAL_RPG_STATE.craftedWeapons,
        solvedReliefs: parsed.solvedReliefs || INITIAL_RPG_STATE.solvedReliefs,
        readLegends: parsed.readLegends || INITIAL_RPG_STATE.readLegends,
        discoveredSecrets: parsed.discoveredSecrets || INITIAL_RPG_STATE.discoveredSecrets,
        bossTrophies: parsed.bossTrophies || INITIAL_RPG_STATE.bossTrophies,
        bestSurvivalSec: parsed.bestSurvivalSec || INITIAL_RPG_STATE.bestSurvivalSec,
        customKiraName: parsed.customKiraName ?? INITIAL_RPG_STATE.customKiraName,
        customMochiName: parsed.customMochiName ?? INITIAL_RPG_STATE.customMochiName,
        customNpcs: parsed.customNpcs ?? {},
        customMainQuests: parsed.customMainQuests ?? {},
        customSideQuests: parsed.customSideQuests ?? {},
      };
    } catch {
      return INITIAL_RPG_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rpgState));
    } catch {
      // Ignore storage errors
    }
  }, [rpgState]);

  useEffect(() => {
    saveCustomLevels(customLevels);
  }, [customLevels]);

  useEffect(() => {
    saveCustomWorlds(customWorlds);
  }, [customWorlds]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
  };

  const applyExpAndStars = useCallback(
    (stars: number, expGain: number) => {
      setRpgState((prev) => {
        let newExp = prev.exp + expGain;
        let newLevel = prev.level;
        let newSp = prev.skillPoints;
        let leveledUp = false;

        while (newExp >= getNextLevelExp(newLevel)) {
          newExp -= getNextLevelExp(newLevel);
          newLevel += 1;
          newSp += 1;
          leveledUp = true;
        }

        if (leveledUp) {
          soundFX.stageClear();
          showToast(`LEVEL UP! Kira Level ${newLevel} (+1 SP)`);
        }

        return {
          ...prev,
          level: newLevel,
          exp: newExp,
          skillPoints: newSp,
          totalStars: prev.totalStars + stars,
        };
      });
    },
    [showToast]
  );

  const applyMeditationExp = useCallback(
    (amount: number) => {
      setRpgState((prev) => {
        let newMedExp = prev.meditationExp + amount;
        let newMedLevel = prev.meditationLevel;
        let newSp = prev.skillPoints;
        let leveledUp = false;

        while (newMedExp >= getNextMeditationExp(newMedLevel)) {
          newMedExp -= getNextMeditationExp(newMedLevel);
          newMedLevel += 1;
          newSp += 1;
          leveledUp = true;
        }

        if (leveledUp) {
          soundFX.stageClear();
          showToast(`MEDITASI LEVEL ${newMedLevel}! (+1 SP Skill)`);
        }

        return {
          ...prev,
          meditationLevel: newMedLevel,
          meditationExp: newMedExp,
          skillPoints: newSp,
        };
      });
    },
    [showToast]
  );

  const handleGainMaterial = useCallback((id: MaterialId, qty = 1) => {
    setRpgState((prev) => ({
      ...prev,
      materials: {
        ...prev.materials,
        [id]: (prev.materials[id] || 0) + qty,
      },
    }));
  }, []);

  const handleSolveRelief = useCallback(
    (puzzle: ReliefPuzzleDef) => {
      setRpgState((prev) => {
        if (prev.solvedReliefs.includes(puzzle.id)) return prev;
        return {
          ...prev,
          solvedReliefs: [...prev.solvedReliefs, puzzle.id],
          materials: {
            ...prev.materials,
            [puzzle.rewardMaterial.id]:
              (prev.materials[puzzle.rewardMaterial.id] || 0) + puzzle.rewardMaterial.qty,
          },
        };
      });
      applyExpAndStars(60, puzzle.rewardExp);
      applyMeditationExp(puzzle.rewardMedExp);
    },
    [applyExpAndStars, applyMeditationExp]
  );

  const handleDiscoverSecret = useCallback(
    (legend: LocalLegendDef) => {
      setRpgState((prev) => {
        if (prev.discoveredSecrets.includes(legend.id)) return prev;
        return {
          ...prev,
          discoveredSecrets: [...prev.discoveredSecrets, legend.id],
          materials: {
            ...prev.materials,
            [legend.rewardMaterial.id]:
              (prev.materials[legend.rewardMaterial.id] || 0) + legend.rewardMaterial.qty,
          },
        };
      });
      applyExpAndStars(legend.rewardStars, 50);
    },
    [applyExpAndStars]
  );

  const handleCollectTrophy = useCallback(
    (trophyId: string, name: string) => {
      setRpgState((prev) => {
        const list = prev.bossTrophies || [];
        if (list.includes(trophyId)) return prev;
        return {
          ...prev,
          bossTrophies: [...list, trophyId],
        };
      });
      showToast(`Trofi Boss Koleksi diraih: ${name}!`);
    },
    [showToast]
  );

  const handleRecordSurvivalTime = useCallback((sec: number) => {
    setRpgState((prev) => {
      const clean = Math.max(0, Math.floor(sec));
      if (clean <= (prev.bestSurvivalSec || 0)) return prev;
      return {
        ...prev,
        bestSurvivalSec: clean,
      };
    });
  }, []);

  const handleCraftWeapon = (recipe: CraftRecipeDef) => {
    setRpgState((prev) => {
      if (prev.craftedWeapons.includes(recipe.id)) return prev;
      const canCraft = (Object.entries(recipe.ingredients) as Array<[MaterialId, number]>).every(
        ([mid, need]) => (prev.materials[mid] || 0) >= need
      );
      if (!canCraft) return prev;
      const nextMats = { ...prev.materials };
      (Object.entries(recipe.ingredients) as Array<[MaterialId, number]>).forEach(([mid, need]) => {
        nextMats[mid] = Math.max(0, (nextMats[mid] || 0) - need);
      });
      return {
        ...prev,
        materials: nextMats,
        craftedWeapons: [...prev.craftedWeapons, recipe.id],
        equippedWeapon: recipe.id,
      };
    });
    showToast(`Pusaka Tari ditempa & dipakai: ${recipe.name}!`);
  };

  const startStage = (stage: StageId, customSpawn?: { x: number; label?: string }) => {
    soundFX.interact();
    setActiveCustomWorldId(null);
    setActiveStage(stage);
    setSpawnOverride(customSpawn ? { x: customSpawn.x, nonce: Date.now(), label: customSpawn.label } : null);
    setRpgState((prev) => ({
      ...prev,
      visitedStages: prev.visitedStages.includes(stage) ? prev.visitedStages : [...prev.visitedStages, stage],
    }));
    setView('PLAYING');
  };

  const handleSaveCustomWorld = useCallback((entry: CustomWorldEntry) => {
    setCustomWorlds((prev) => {
      const idx = prev.findIndex((w) => w.id === entry.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [entry, ...prev];
    });
    showToast(`Dunia "${entry.name}" tersimpan!`);
  }, [showToast]);

  const handleDeleteCustomWorld = useCallback((worldId: string) => {
    setCustomWorlds((prev) => prev.filter((w) => w.id !== worldId));
    setActiveCustomWorldId((prev) => (prev === worldId ? null : prev));
    setEditorCustomWorldId((prev) => (prev === worldId ? null : prev));
    showToast('Dunia kustom dihapus.');
  }, [showToast]);

  const handlePlayCustomWorld = useCallback((entry: CustomWorldEntry) => {
    soundFX.interact();
    setActiveCustomWorldId(entry.id);
    setSpawnOverride(null);
    setView('PLAYING');
  }, []);

  const handleStageComplete = (stageScore: number) => {
    if (activeCustomWorldId) {
      const cw = customWorlds.find((w) => w.id === activeCustomWorldId);
      applyExpAndStars(stageScore, 90);
      showToast(`Dunia "${cw?.name || 'Kreasiku'}" selesai!`);
      setActiveCustomWorldId(null);
      setView('WORLD_MAP');
      return;
    }

    const currentIdx = STAGE_ORDER.indexOf(activeStage);
    const nextStage = currentIdx < STAGE_ORDER.length - 1 ? STAGE_ORDER[currentIdx + 1] : null;
    const mq = getResolvedMainQuest(activeStage, rpgState);

    applyExpAndStars(mq?.rewardStars || stageScore, mq?.rewardExp || 80);

    setRpgState((prev) => {
      const completed = prev.completedStages.includes(activeStage)
        ? prev.completedStages
        : [...prev.completedStages, activeStage];
      const visited =
        nextStage && !prev.visitedStages.includes(nextStage)
          ? [...prev.visitedStages, nextStage]
          : prev.visitedStages;
      return {
        ...prev,
        completedStages: completed,
        visitedStages: visited,
      };
    });

    if (nextStage) {
      setSpawnOverride(null);
      setActiveStage(nextStage);
      setView('WORLD_MAP');
      showToast(`${LEVELS[nextStage].title} terbuka!`);
    } else {
      setView('OUTRO');
    }
  };

  const handleDiscoverWaypoint = useCallback(
    (wpId: string, wpName: string) => {
      setRpgState((prev) => {
        if (prev.discoveredWaypoints.includes(wpId)) return prev;
        showToast(`Fast Travel terbuka: ${wpName}`);
        return {
          ...prev,
          discoveredWaypoints: [...prev.discoveredWaypoints, wpId],
        };
      });
    },
    [showToast]
  );

  const handleCollectConsumable = useCallback((id: ConsumableId, qty = 1) => {
    setRpgState((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [id]: (prev.inventory[id] || 0) + qty,
      },
    }));
  }, []);

  const handleSideQuestProgress = useCallback(
    (targetType: 'inspect' | 'stomp' | 'collect', targetKey: string) => {
      setRpgState((prev) => {
        const nextProgress = { ...prev.sideQuestProgress };
        let changed = false;

        for (const baseSq of SIDE_QUESTS) {
          const sq = getResolvedSideQuest(baseSq.id, prev) || baseSq;
          if (sq.targetType !== targetType || sq.targetKey !== targetKey) continue;
          if (prev.completedSideQuests.includes(sq.id)) continue;

          const cur = nextProgress[sq.id] || 0;
          if (cur < sq.requiredCount) {
            nextProgress[sq.id] = cur + 1;
            changed = true;
            if (cur + 1 === sq.requiredCount) {
              showToast(`Misi selesai: ${sq.title}!`);
            }
          }
        }

        return changed ? { ...prev, sideQuestProgress: nextProgress } : prev;
      });
    },
    [showToast]
  );

  const handleAcceptSideQuest = (questId: string) => {
    setRpgState((prev) => ({
      ...prev,
      activeSideQuests: prev.activeSideQuests.includes(questId)
        ? prev.activeSideQuests
        : [...prev.activeSideQuests, questId],
    }));
    showToast('Side Mission diterima!');
  };

  const handleClaimSideQuest = (quest: SideQuestDef) => {
    setRpgState((prev) => {
      if (prev.completedSideQuests.includes(quest.id)) return prev;
      const inv = { ...prev.inventory };
      if (quest.rewardItem) {
        inv[quest.rewardItem.id] = (inv[quest.rewardItem.id] || 0) + quest.rewardItem.qty;
      }
      return {
        ...prev,
        completedSideQuests: [...prev.completedSideQuests, quest.id],
        inventory: inv,
      };
    });
    applyExpAndStars(quest.rewardStars, quest.rewardExp);
    showToast(`+${quest.rewardExp} EXP · +${quest.rewardStars} Bintang!`);
  };

  const handleUnlockSkill = (skill: SkillNodeDef) => {
    setRpgState((prev) => {
      if (prev.unlockedSkills.includes(skill.id) || prev.skillPoints < skill.costSp) return prev;
      return {
        ...prev,
        skillPoints: prev.skillPoints - skill.costSp,
        unlockedSkills: [...prev.unlockedSkills, skill.id],
      };
    });
    showToast(`Skill aktif: ${skill.name}!`);
  };

  const handleUseConsumable = useCallback(
    (id: ConsumableId): boolean => {
      let used = false;
      setRpgState((prev) => {
        const count = prev.inventory[id] || 0;
        if (count <= 0) return prev;
        used = true;
        return {
          ...prev,
          inventory: {
            ...prev.inventory,
            [id]: count - 1,
          },
        };
      });
      if (used && id === 'kantin_susu') {
        applyExpAndStars(0, 35);
      }
      return used;
    },
    [applyExpAndStars]
  );

  const handleUpdateHeroNames = useCallback(
    (kiraName: string, mochiName: string) => {
      setRpgState((prev) => ({
        ...prev,
        customKiraName: kiraName.trim() || 'Kira',
        customMochiName: mochiName.trim() || 'Mochi',
      }));
      showToast('Nama karakter utama diperbarui!');
    },
    [showToast]
  );

  const handleSaveNpcOverride = useCallback(
    (npcId: string, override: CustomNpcOverride | null) => {
      setRpgState((prev) => {
        const next = { ...(prev.customNpcs || {}) };
        if (override === null) delete next[npcId];
        else next[npcId] = override;
        return { ...prev, customNpcs: next };
      });
      showToast(override === null ? 'Dialog karakter direset ke asli!' : 'Nama & dialog karakter disimpan!');
    },
    [showToast]
  );

  const handleSaveMainQuest = useCallback(
    (stageId: StageId, data: CustomStageMissionData | null) => {
      setRpgState((prev) => {
        const next = { ...(prev.customMainQuests || {}) };
        if (data === null) delete next[stageId];
        else next[stageId] = { ...(next[stageId] || {}), ...data };
        return { ...prev, customMainQuests: next };
      });
      showToast(data === null ? 'Misi utama kembali ke asli.' : 'Misi utama & kartu diperbarui!');
    },
    [showToast]
  );

  const handleSaveSideQuest = useCallback(
    (questId: string, data: Partial<SideQuestDef> | null) => {
      setRpgState((prev) => {
        const next = { ...(prev.customSideQuests || {}) };
        if (data === null) delete next[questId];
        else next[questId] = { ...(next[questId] || {}), ...data };
        return { ...prev, customSideQuests: next };
      });
      showToast(data === null ? 'Side mission kembali ke asli.' : 'Side mission diperbarui!');
    },
    [showToast]
  );

  const anyOverlayOpen = activeModal !== 'none';
  const activeCustomWorld = activeCustomWorldId
    ? customWorlds.find((w) => w.id === activeCustomWorldId) || null
    : null;

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#3B2F4A] flex flex-col justify-center px-3 py-4 md:px-6 md:py-5">
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 pixel-panel bg-[#FDE047] text-[#3B2F4A] px-4 py-2.5 rounded-2xl font-pixel text-xs flex items-center gap-2 shadow-xl">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="w-full">
        {view === 'TITLE' && (
          <MarioTitleScreen
            kiraName={getResolvedKiraName(rpgState)}
            equipment={{
              makeup: rpgState.equippedMakeup,
              head: rpgState.equippedHead,
              glasses: rpgState.equippedGlasses,
              bag: rpgState.equippedBag,
              adat: rpgState.equippedAdat,
              weapon: rpgState.equippedWeapon,
            }}
            muted={muted}
            hasProgress={rpgState.completedStages.length > 0 || rpgState.totalStars > 0}
            onPlay={() => {
              soundFX.interact();
              setView('WORLD_MAP');
            }}
            onOpenWorldCreator={() => {
              soundFX.interact();
              setEditorCustomWorldId(null);
              setView('EDITOR');
            }}
            onOpenGallery={() => {
              soundFX.interact();
              setView('GALLERY');
            }}
            onOpenParent={() => {
              soundFX.interact();
              setView('PARENT_PORTAL');
            }}
            onToggleMute={toggleMute}
          />
        )}

        {view === 'WORLD_MAP' && (
          <MarioWorldMap
            rpgState={rpgState}
            selectedStage={activeStage}
            customLevels={customLevels}
            customWorlds={customWorlds}
            onSelectStage={(st) => setActiveStage(st)}
            onEnterStage={(st) => startStage(st)}
            onPlayCustomWorld={handlePlayCustomWorld}
            onEditCustomWorld={(wid) => {
              soundFX.interact();
              setEditorCustomWorldId(wid);
              setView('EDITOR');
            }}
            onOpenQuests={() => setActiveModal('quests')}
            onOpenFastTravel={() => setActiveModal('fast_travel')}
            onOpenSkills={() => setActiveModal('skills')}
            onOpenWardrobe={() => setActiveModal('wardrobe')}
            onOpenCraft={() => setActiveModal('craft')}
            onOpenLegend={() => setActiveModal('legend')}
            onOpenEditor={() => {
              soundFX.interact();
              setEditorCustomWorldId(null);
              setView('EDITOR');
            }}
            onBackTitle={() => setView('TITLE')}
          />
        )}

        {view === 'PLAYING' && (
          <PlatformerCanvas
            stageId={activeStage}
            customLevel={activeCustomWorld ? activeCustomWorld.level : getResolvedLevel(activeStage, customLevels)}
            spawnOverride={spawnOverride}
            rpgState={rpgState}
            muted={muted}
            externalPaused={anyOverlayOpen}
            onToggleMute={toggleMute}
            onGainRewards={applyExpAndStars}
            onGainMeditationExp={applyMeditationExp}
            onGainMaterial={handleGainMaterial}
            onSolveRelief={handleSolveRelief}
            onDiscoverSecret={handleDiscoverSecret}
            onDiscoverWaypoint={handleDiscoverWaypoint}
            onCollectConsumable={handleCollectConsumable}
            onSideQuestProgress={handleSideQuestProgress}
            onAcceptSideQuest={handleAcceptSideQuest}
            onClaimSideQuest={handleClaimSideQuest}
            onSaveNpcOverride={handleSaveNpcOverride}
            onOpenQuests={() => setActiveModal('quests')}
            onOpenFastTravel={() => setActiveModal('fast_travel')}
            onOpenSkillMap={() => setActiveModal('skills')}
            onOpenWardrobe={() => setActiveModal('wardrobe')}
            onOpenCraft={() => setActiveModal('craft')}
            onOpenLegend={() => setActiveModal('legend')}
            onOpenEditor={() => {
              soundFX.interact();
              setEditorCustomWorldId(activeCustomWorldId);
              setView('EDITOR');
            }}
            onCapturePhoto={(url, weatherName) => {
              setPhotoSnap({ url, weatherName });
              setActiveModal('photo');
            }}
            onUseConsumable={handleUseConsumable}
            onCollectTrophy={handleCollectTrophy}
            onRecordSurvivalTime={handleRecordSurvivalTime}
            onStageComplete={handleStageComplete}
            onBackToMap={() => setView('WORLD_MAP')}
          />
        )}

        {view === 'EDITOR' && (
          <EnvironmentEditor
            initialStage={activeStage}
            customLevels={customLevels}
            customWorlds={customWorlds}
            initialCustomWorldId={editorCustomWorldId}
            rpgState={rpgState}
            onSaveStageLevel={(sid, lvl) => {
              setCustomLevels((prev) => ({ ...prev, [sid]: lvl }));
              showToast(`Environment ${lvl.title} disimpan!`);
            }}
            onResetStageLevel={(sid) => {
              setCustomLevels((prev) => {
                const next = { ...prev };
                delete next[sid];
                return next;
              });
              showToast(`Stage ${LEVELS[sid].title} kembali ke asli.`);
            }}
            onSaveAndPlay={(sid, lvl) => {
              setCustomLevels((prev) => ({ ...prev, [sid]: lvl }));
              setActiveCustomWorldId(null);
              setActiveStage(sid);
              setSpawnOverride(null);
              setRpgState((prev) => ({
                ...prev,
                visitedStages: prev.visitedStages.includes(sid) ? prev.visitedStages : [...prev.visitedStages, sid],
              }));
              setView('PLAYING');
              showToast(`Memainkan ${lvl.title} versi kustom!`);
            }}
            onSaveCustomWorld={handleSaveCustomWorld}
            onDeleteCustomWorld={handleDeleteCustomWorld}
            onPlayCustomWorld={(entry) => {
              handleSaveCustomWorld(entry);
              handlePlayCustomWorld(entry);
            }}
            onUpdateHeroNames={handleUpdateHeroNames}
            onSaveNpcOverride={handleSaveNpcOverride}
            onSaveMainQuest={handleSaveMainQuest}
            onSaveSideQuest={handleSaveSideQuest}
            onBack={() => setView('WORLD_MAP')}
          />
        )}

        {view === 'GALLERY' && <AssetGallery onBack={() => setView('TITLE')} />}

        {view === 'OUTRO' && (
          <OutroScreen
            rpgState={rpgState}
            onBackMap={() => setView('WORLD_MAP')}
            onPlayAgain={() => {
              setRpgState(INITIAL_RPG_STATE);
              setActiveStage('kelas');
              setView('WORLD_MAP');
            }}
          />
        )}

        {view === 'PARENT_PORTAL' && (
          <ParentPortal
            completedCount={rpgState.completedStages.length}
            level={rpgState.level}
            onBack={() => setView('TITLE')}
          />
        )}
      </main>

      {activeModal === 'quests' && (
        <QuestLogModal
          rpgState={rpgState}
          currentStage={activeStage}
          onNavigateStage={(st) => startStage(st)}
          onClaimSideQuest={handleClaimSideQuest}
          onSaveMainQuest={(sid, data) => handleSaveMainQuest(sid, data)}
          onSaveSideQuest={(qid, data) => handleSaveSideQuest(qid, data)}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'fast_travel' && (
        <FastTravelMapModal
          rpgState={rpgState}
          currentStage={activeStage}
          onFastTravel={(st, x, wpName) => startStage(st, { x, label: wpName })}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'skills' && (
        <SkillMapModal
          rpgState={rpgState}
          onUnlockSkill={handleUnlockSkill}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'wardrobe' && (
        <WardrobeBagModal
          rpgState={rpgState}
          inGameplay={view === 'PLAYING'}
          onEquipMakeup={(id) => setRpgState((p) => ({ ...p, equippedMakeup: id }))}
          onEquipHead={(id) => setRpgState((p) => ({ ...p, equippedHead: id }))}
          onEquipGlasses={(id) => setRpgState((p) => ({ ...p, equippedGlasses: id }))}
          onEquipBag={(id) => setRpgState((p) => ({ ...p, equippedBag: id }))}
          onEquipAdat={(id) => setRpgState((p) => ({ ...p, equippedAdat: id }))}
          onUseConsumable={(id) => {
            handleUseConsumable(id);
          }}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'craft' && (
        <CraftWeaponModal
          rpgState={rpgState}
          onCraftWeapon={handleCraftWeapon}
          onEquipWeapon={(id) => setRpgState((p) => ({ ...p, equippedWeapon: id }))}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'legend' && (
        <LegendGuideModal
          rpgState={rpgState}
          currentStage={activeStage}
          onReadLegend={(legendId) =>
            setRpgState((p) => ({
              ...p,
              readLegends: p.readLegends.includes(legendId) ? p.readLegends : [...p.readLegends, legendId],
            }))
          }
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'photo' && photoSnap && (
        <PhotoModeModal
          snapshotUrl={photoSnap.url}
          stageTitle={activeCustomWorld ? activeCustomWorld.name : getResolvedLevel(activeStage, customLevels).title}
          weatherName={photoSnap.weatherName}
          onClose={() => setActiveModal('none')}
        />
      )}
    </div>
  );
}

function OutroScreen({
  rpgState,
  onBackMap,
  onPlayAgain,
}: {
  rpgState: PlayerRpgState;
  onBackMap: () => void;
  onPlayAgain: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto pixel-panel rounded-3xl p-8 bg-gradient-to-b from-[#DCFCE7] to-[#FFFDF9] text-center space-y-6">
      <div className="flex justify-center items-end gap-4">
        <PixelSpritePreview sprite={SPRITE_MAP['char_mochi']} scale={4} />
        <KiraEquippedPreview
          equipment={{
            makeup: rpgState.equippedMakeup,
            head: rpgState.equippedHead,
            glasses: rpgState.equippedGlasses,
            bag: rpgState.equippedBag,
            adat: rpgState.equippedAdat,
            weapon: rpgState.equippedWeapon,
          }}
          scale={5}
        />
        <PixelSpritePreview sprite={SPRITE_MAP['char_ren']} scale={4} frameOverride={1} />
      </div>

      <div>
        <p className="font-pixel text-xs text-[#16A34A]">SEMUA STAGE SELESAI!</p>
        <h1 className="font-display text-3xl font-bold mt-1">
          {getResolvedKiraName(rpgState)} & {getResolvedMochiName(rpgState)} · Level {rpgState.level}
        </h1>
      </div>

      <div className="bg-white border-3 border-[#3B2F4A] rounded-2xl p-5 flex items-center justify-around font-pixel text-xs md:text-sm tabular-nums">
        <span className="flex items-center gap-1.5 text-[#B45309]">
          <Award className="w-5 h-5 text-[#F59E0B]" />
          {rpgState.totalStars} BINTANG
        </span>
        <span className="text-[#49639E]">
          SKILL {rpgState.unlockedSkills.length}/{SKILL_NODES.length}
        </span>
        <span className="text-[#16A34A]">RAHASIA {rpgState.discoveredSecrets.length}/4</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={onBackMap}
          className="pixel-btn bg-[#7DD3FC] hover:bg-[#5AC8FA] text-[#3B2F4A] px-6 py-3.5 rounded-2xl font-pixel text-xs"
        >
          KE PETA DUNIA
        </button>
        <button
          onClick={onPlayAgain}
          className="pixel-btn bg-[#FDE047] hover:bg-[#FACC15] text-[#3B2F4A] px-6 py-3.5 rounded-2xl font-pixel text-xs"
        >
          ULANGI DARI AWAL
        </button>
      </div>
    </div>
  );
}

function ParentPortal({
  completedCount,
  level,
  onBack,
}: {
  completedCount: number;
  level: number;
  onBack: () => void;
}) {
  const [answer, setAnswer] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim() === '12') {
      soundFX.correct();
      setUnlocked(true);
      setError(false);
    } else {
      soundFX.wrong();
      setError(true);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pixel-panel rounded-3xl p-6 md:p-8 bg-[#FFFDF9] space-y-5">
      <div className="flex items-center justify-between gap-4 border-b-2 border-[#EFE7F6] pb-4">
        <div className="flex items-center gap-3">
          <PixelSpritePreview sprite={SPRITE_MAP['char_ibu']} scale={2} />
          <PixelSpritePreview sprite={SPRITE_MAP['char_ayah']} scale={2} />
          <div>
            <p className="font-pixel text-[11px] text-[#6384C6]">KHUSUS PENDAMPING</p>
            <h1 className="font-display text-xl font-bold">Portal Orang Tua</h1>
          </div>
        </div>
        <button
          onClick={onBack}
          className="pixel-btn bg-[#F3EDF7] px-4 py-2 rounded-xl font-pixel text-xs"
        >
          KEMBALI
        </button>
      </div>

      {!unlocked ? (
        <form onSubmit={verify} className="py-4 text-center space-y-4 max-w-xs mx-auto">
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#EEF8FF] border-2 border-[#3B2F4A] flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#49639E]" />
          </div>
          <h2 className="font-pixel text-2xl">7 + 5 = ?</h2>
          <input
            type="number"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="?"
            className="w-full text-center font-pixel text-2xl py-2.5 px-4 rounded-xl border-3 border-[#3B2F4A] bg-white focus:outline-none"
          />
          {error && <p className="text-xs font-bold text-[#DC2626]">Coba hitung lagi ya.</p>}
          <button
            type="submit"
            className="pixel-btn w-full bg-[#7DD3FC] text-[#3B2F4A] py-3 rounded-xl font-pixel text-xs"
          >
            BUKA
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="bg-[#EEF8FF] border-2 border-[#3B2F4A] rounded-2xl p-4 space-y-2 text-sm">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#49639E]" />
              Ringkasan 4 Materi Keamanan Siber & Budaya
            </h2>
            <p><strong>1. Kelas:</strong> Membedakan data pribadi & publik.</p>
            <p><strong>2. Lapangan:</strong> Merakit kata sandi kuat (huruf, angka, simbol).</p>
            <p><strong>3. Kantin:</strong> Mengenali jebakan hadiah palsu (phishing).</p>
            <p><strong>4. Lab:</strong> Menjaga etika, kebaikan & eksplorasi budaya Nusantara.</p>
          </div>

          <div className="bg-[#DCFCE7] border-2 border-[#3B2F4A] rounded-2xl p-4 flex items-center justify-between">
            <span className="font-pixel text-xs text-[#166534]">
              LEVEL {level} · {completedCount}/4 STAGE SELESAI
            </span>
            <span className="font-pixel text-[10px] px-2.5 py-1 bg-white border-2 border-[#3B2F4A] rounded-lg">
              {completedCount === 4 ? 'LULUS' : 'AKTIF'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
