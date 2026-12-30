import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  Compass,
  GraduationCap,
  Settings,
  Sparkles,
  Swords,
} from 'lucide-react';
import { BattleStage } from './components/BattleStage';

import type { ClassroomsTab as ClassroomsTabComp } from './components/ClassroomsTab';
import type { CodexTab as CodexTabComp } from './components/CodexTab';
import type { DeckAndGearTab as DeckAndGearTabComp } from './components/DeckAndGearTab';
import type { StoryAndExamsTab as StoryAndExamsTabComp } from './components/StoryAndExamsTab';

let ResolvedClassroomsTab: typeof ClassroomsTabComp | null = null;
let ResolvedCodexTab: typeof CodexTabComp | null = null;
let ResolvedDeckAndGearTab: typeof DeckAndGearTabComp | null = null;
let ResolvedStoryAndExamsTab: typeof StoryAndExamsTabComp | null = null;

const loadClassroomsTab = () =>
  import('./components/ClassroomsTab').then((m) => {
    ResolvedClassroomsTab = m.ClassroomsTab;
    return { default: m.ClassroomsTab };
  });
const loadCodexTab = () =>
  import('./components/CodexTab').then((m) => {
    ResolvedCodexTab = m.CodexTab;
    return { default: m.CodexTab };
  });
const loadDeckAndGearTab = () =>
  import('./components/DeckAndGearTab').then((m) => {
    ResolvedDeckAndGearTab = m.DeckAndGearTab;
    return { default: m.DeckAndGearTab };
  });
const loadStoryAndExamsTab = () =>
  import('./components/StoryAndExamsTab').then((m) => {
    ResolvedStoryAndExamsTab = m.StoryAndExamsTab;
    return { default: m.StoryAndExamsTab };
  });

const ClassroomsTab = lazy(loadClassroomsTab);
const CodexTab = lazy(loadCodexTab);
const DeckAndGearTab = lazy(loadDeckAndGearTab);
const StoryAndExamsTab = lazy(loadStoryAndExamsTab);
const DialogueModal = lazy(() =>
  import('./components/DialogueModal').then((m) => ({ default: m.DialogueModal }))
);
const ExamTipModal = lazy(() =>
  import('./components/ExamTipModal').then((m) => ({ default: m.ExamTipModal }))
);
const OfflineRewardModal = lazy(() =>
  import('./components/OfflineRewardModal').then((m) => ({ default: m.OfflineRewardModal }))
);
const QuestsModal = lazy(() =>
  import('./components/QuestsModal').then((m) => ({ default: m.QuestsModal }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const CampusEventModal = lazy(() =>
  import('./components/CampusEventModal').then((m) => ({ default: m.CampusEventModal }))
);
import {
  BOSS_RUSH_MAX_WAVE,
  getBossRushWaveConfig,
  isBossRushUnlocked,
} from './data/bossRush';
import {
  CAMPUS_BUFF_DEFS,
  CAMPUS_BUFF_DURATION_MS,
  CAMPUS_EVENT_MAP,
  getActiveCampusBuffModifiers,
  pickRandomCampusEvent,
  type CampusEventData,
} from './data/campusEvents';
import { CLASSMATES, isClassmateStrikerUnlocked } from './data/classmates';
import {
  canUnlockConstellationNode,
  computeSchoolBulkConstellationUnlock,
  CONSTELLATION_NODE_MAP,
  CONSTELLATION_NODES,
  normalizeConstellationNodes,
} from './data/constellationTree';
import { ELEMENTS } from './data/elements';
import {
  buildAutoExpeditionPlan,
  canDispatchExpedition,
  EXPEDITION_ROUTE_MAP,
  isExpeditionComplete,
  normalizePetExpeditions,
  resolveExpeditionReward,
} from './data/expeditions';
import { GEAR_MAP, getMaxGearEnhanceLevel } from './data/gear';
import { MONSTER_CARD_MAP, MONSTER_CARDS } from './data/monsterCards';
import { MATERIALS, MONSTER_MAP, ZONE_MAP, ZONES } from './data/monsters';
import { PET_MAP, STARTER_PET_BY_ELEMENT } from './data/pets';
import {
  ACHIEVEMENTS,
  countClaimableQuests,
  DAILY_QUESTS,
  ensureDailyReset,
  isHonorTitleUnlocked,
} from './data/quests';
import { HONOR_TITLE_MAP, HONOR_TITLES } from './data/titles';
import {
  computeTrophyBonuses,
  DORM_ROOM_THEME_MAP,
  getEligibleTrophyIds,
  isDormRoomThemeUnlocked,
  normalizeUnlockedTrophyIds,
  TROPHY_MAP,
} from './data/trophies';
import { ORIGIN_SPELL_BY_ELEMENT, SPELL_MAP, SPELLS } from './data/spells';
import { STORIES, STORY_MAP } from './data/stories';
import { TEACHERS } from './data/teachers';
import { getHeroPortraitSrc } from './engine/assets';
import {
  castManualOriginSpell,
  createBattleState,
  isOriginSystemUnlocked,
  stepBattle,
} from './engine/combat';
import { getEffectiveZoneKills, getGradeLevelCap } from './engine/pacing';
import {
  ALCHEMY_RECIPE_MAP,
  applyExpAndLevelUp,
  canTransmuteAlchemy,
  FOUNDING_RELIC_MAP,
  getFoundingRelicUpgradeCost,
  MAX_FOUNDING_RELIC_LEVEL,
  applyHomeroomCreditBonus,
  applyPetExp,
  buildRecommendedDeck,
  buildRecommendedMonsterCards,
  calculateOfflineRewards,
  canAttendTeacherSeminar,
  canAwakenPet,
  canDecodeScroll,
  canRecruitPet,
  formatTeacherSeminarActiveEffect,
  CAMPUS_SHOP_ITEMS,
  computeBulkGearEnhance,
  computeBulkGoldFurnaceUpgrade,
  computeBulkPetFeed,
  getClassmateStudyCost,
  MAX_CLASSMATE_BOND_LEVEL,
  getDiscountedGearEnhanceCost,
  getDiscountedPureGoldEngravingCost,
  GOLD_FURNACE_MAP,
  GRADUATE_ROYAL_SHOP_ITEMS,
  getGearEngravingCost,
  isGearEngravable,
  rollGearEngravings,
  computeBulkPassiveUpgrade,
  computeBulkSpellUpgrade,
  computeHeroStats,
  getSpellLevelMultiplier,
  PASSIVE_MAP,
  expForNextLevel,
  expForNextStarlightMastery,
  getArcaneResearchCost,
  getPetFeastCost,
  getRelicUpgradeCost,
  getLessonCatchUpMultiplier,
  getLessonDurationSec,
  getMaxLessonLevel,
  getMaxPetLevel,
  getSelfStudyDurationSec,
  getStoryAvailability,
  getTeacherSeminarCost,
  getTowerFloorConfig,
  isSpellUnlocked,
  isZoneUnlocked,
  MAX_HERO_LEVEL,
} from './engine/progression';
import { soundEngine } from './engine/sound';
import {
  clearSave,
  createInitialSave,
  hasLocalStorageSave,
  loadSave,
  persistSave,
  recoverSaveFromIdb,
} from './engine/storage';
import { useAudioDirector } from './hooks/useAudioDirector';
import { useSaveVault } from './hooks/useSaveVault';
import type {
  AutoDeckMode,
  CombatDamageBreakdown,
  DormRoomThemeId,
  GoldFurnaceTrackId,
  BattleState,
  DeckPreset,
  DialogueLine,
  ElementType,
  MonsterCardSlot,
  OfflineRewardSummary,
  PlayerSaveState,
  SlotCondition,
  StoryEpisodeData,
  ClassmateId,
  TeacherId,
} from './types/game';

type MainTab = 'battle' | 'classrooms' | 'deck' | 'story' | 'codex';

interface ActiveDialogue {
  story: StoryEpisodeData;
  lines: DialogueLine[];
  isClearCutscene?: boolean;
  showStarterPicker?: boolean;
}

const SLOT_CONDITION_CYCLE: SlotCondition[] = [
  'default',
  'priority_cd',
  'no_debuff',
  'weakness_only',
  'low_hp_60',
];

const CONDITION_TOAST: Record<SlotCondition, string> = {
  default: '기본 (AI 추천)',
  priority_cd: '쿨타임마다 우선 시전',
  no_debuff: '적 디버프 없을 때 시전',
  weakness_only: '상성 약점 적에게만 시전',
  low_hp_60: '주인공 HP 60% 이하일 때 시전',
};

function formatCompactNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function App() {
  const [save, setSave] = useState<PlayerSaveState>(() => loadSave());
  const [activeTab, setActiveTab] = useState<MainTab>('battle');
  const activeTabRef = useRef<MainTab>('battle');
  const prevActiveTabRef = useRef<MainTab>('battle');
  const lastUiNavAtRef = useRef<number>(0);
  const deferredIdleTicksRef = useRef<number>(0);
  const [childOverlayModalOpen, setChildOverlayModalOpen] = useState(false);
  const tabContentRef = useRef<HTMLElement | null>(null);
  const markUiNav = useCallback(() => {
    const nowPerf = performance.now();
    lastUiNavAtRef.current = nowPerf;
    (window as unknown as { __lumiaNavAt?: number }).__lumiaNavAt = nowPerf;
  }, []);
  const selectTab = useCallback(
    (tab: MainTab) => {
      activeTabRef.current = tab;
      markUiNav();
      setChildOverlayModalOpen(false);
      setActiveTab(tab);
      if (tabContentRef.current) {
        tabContentRef.current.scrollTop = 0;
      }
    },
    [markUiNav]
  );
  const [storyFocusGoalNonce, setStoryFocusGoalNonce] = useState(0);
  const [battle, setBattle] = useState<BattleState>(() =>
    createBattleState(loadSave(), 'farm')
  );
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogue | null>(null);
  const [pendingOffline, setPendingOffline] = useState<{
    summary: OfflineRewardSummary;
    nextSave: PlayerSaveState;
  } | null>(null);
  const [examDefeatEpId, setExamDefeatEpId] = useState<string | null>(null);
  const [swUpdateFn, setSwUpdateFn] = useState<(() => void) | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [questsInitialTab, setQuestsInitialTab] = useState<'daily' | 'achievements' | 'titles'>(
    'daily'
  );
  const [hudNowMs, setHudNowMs] = useState(() => Date.now());
  const [pendingCampusEvent, setPendingCampusEvent] = useState<CampusEventData | null>(null);
  const [showCampusEventModal, setShowCampusEventModal] = useState(false);
  const [showDamageBreakdown, setShowDamageBreakdown] = useState(false);
  const [castingDeckSpell, setCastingDeckSpell] = useState<{
    spellId: string;
    vfxId: number;
  } | null>(null);
  const castingDeckTimerRef = useRef<number | null>(null);
  const [quickZoneFilter, setQuickZoneFilter] = useState<
    'all' | 'academy' | 'abyss' | 'aetheria' | 'starsea' | 'tirnanog'
  >('all');
  const handleJumpToPromotionExam = useCallback(() => {
    selectTab('story');
    setStoryFocusGoalNonce((prev) => prev + 1);
  }, [selectTab]);

  useEffect(() => {
    let cancelled = false;
    let idleId: number | null = null;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const preload = () => {
      if (cancelled) return;
      void loadClassroomsTab();
      void loadDeckAndGearTab();
      void loadStoryAndExamsTab();
      void loadCodexTab();
    };
    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(preload, { timeout: 2000 });
      } else {
        preload();
      }
    }, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }, []);
  const [farmSession, setFarmSession] = useState(() => {
    const now = Date.now();
    return {
      startedAt: now,
      updatedAt: now,
      kills: 0,
      gold: 0,
      exp: 0,
      dmg: { heroSpell: 0, reaction: 0, pet: 0, striker: 0 } as CombatDamageBreakdown,
    };
  });
  const farmSessionPendingRef = useRef({
    dirty: false,
    kills: 0,
    gold: 0,
    exp: 0,
    heroSpell: 0,
    reaction: 0,
    pet: 0,
    striker: 0,
  });
  const lastFarmFlushAtRef = useRef<number>(0);
  const flushFarmSession = useCallback((force = false) => {
    const p = farmSessionPendingRef.current;
    if (!p.dirty) return;
    const now = Date.now();
    if (!force && (now - lastFarmFlushAtRef.current < 500 || performance.now() - lastUiNavAtRef.current < 180)) return;
    const kills = p.kills;
    const gold = p.gold;
    const exp = p.exp;
    const heroSpell = p.heroSpell;
    const reaction = p.reaction;
    const pet = p.pet;
    const striker = p.striker;
    p.dirty = false;
    p.kills = 0;
    p.gold = 0;
    p.exp = 0;
    p.heroSpell = 0;
    p.reaction = 0;
    p.pet = 0;
    p.striker = 0;
    lastFarmFlushAtRef.current = now;
    setFarmSession((fs) => ({
      ...fs,
      updatedAt: now,
      kills: fs.kills + kills,
      gold: fs.gold + gold,
      exp: fs.exp + exp,
      dmg: {
        heroSpell: fs.dmg.heroSpell + heroSpell,
        reaction: fs.dmg.reaction + reaction,
        pet: fs.dmg.pet + pet,
        striker: fs.dmg.striker + striker,
      },
    }));
  }, []);
  const resetFarmSessionPending = useCallback(() => {
    const p = farmSessionPendingRef.current;
    p.dirty = false;
    p.kills = 0;
    p.gold = 0;
    p.exp = 0;
    p.heroSpell = 0;
    p.reaction = 0;
    p.pet = 0;
    p.striker = 0;
    lastFarmFlushAtRef.current = Date.now();
  }, []);
  const accumulateDamageBreakdown = useCallback(
    (bd?: CombatDamageBreakdown) => {
      if (!bd) return;
      const total = bd.heroSpell + bd.reaction + bd.pet + bd.striker;
      if (!Number.isFinite(total) || total <= 0) return;
      const p = farmSessionPendingRef.current;
      if (Number.isFinite(bd.heroSpell) && bd.heroSpell > 0) p.heroSpell += bd.heroSpell;
      if (Number.isFinite(bd.reaction) && bd.reaction > 0) p.reaction += bd.reaction;
      if (Number.isFinite(bd.pet) && bd.pet > 0) p.pet += bd.pet;
      if (Number.isFinite(bd.striker) && bd.striker > 0) p.striker += bd.striker;
      p.dirty = true;
      flushFarmSession(false);
    },
    [flushFarmSession]
  );
  const [docHidden, setDocHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [toast, setToast] = useState<string | null>(null);
  const soundPrefs = useAudioDirector(battle);

  const {
    level: heroLevel,
    starlightMasteryLv: heroMasteryLv,
    lessonLevels: heroLessonLevels,
    equippedGear: heroEquippedGear,
    gearEnhancements: heroGearEnhancements,
    gearEngravings: heroGearEngravings,
    ownedPets: heroOwnedPets,
    petAffinity: heroPetAffinity,
    activePetId: heroActivePetId,
    activePetIds: heroActivePetIds,
    monsterKills: heroMonsterKills,
    grade: heroGrade,
    completedStories: heroCompletedStories,
    arcaneResearchLevels: heroArcaneLevels,
    foundingRelicLevels: heroFoundingRelicLevels,
    goldFurnaceLevels: heroGoldFurnaceLevels,
    relicLevel: heroRelicLv,
    petFeastLevel: heroPetFeastLv,
    passiveLevels: heroPassiveLevels,
    equippedTitleId: heroEquippedTitleId,
    teacherAffinity: heroTeacherAffinity,
    teacherSeminarLevels: heroSeminarLevels,
    classmateBondLevels: heroClassmateBondLevels,
    ownedMonsterCards: heroOwnedMonsterCards,
    equippedMonsterCards: heroEquippedMonsterCards,
    unlockedConstellationNodes: heroConstellationNodes,
    activeCampusBuffs: heroCampusBuffs,
    unlockedTrophyIds: heroTrophyIds,
    dailyDateKey: saveDailyDateKey,
    dailyStats: saveDailyStats,
    dailyClaimedIds: saveDailyClaimedIds,
    claimedAchievementIds: saveClaimedAchievementIds,
    ownedGearIds: saveOwnedGearIds,
    decodedScrollIds: saveDecodedScrollIds,
    infiniteTowerBestFloor: saveTowerBestFloor,
    zoneKills: saveZoneKills,
    equippedSpells: saveEquippedSpells,
  } = save;

  const activeCampusBuffIdsKey = getActiveCampusBuffModifiers(
    heroCampusBuffs,
    hudNowMs
  ).activeBuffIds.join(',');
  const activeCampusBuffsSnapshot = useMemo(() => {
    if (!activeCampusBuffIdsKey) return {};
    const out: Record<string, number> = {};
    for (const id of activeCampusBuffIdsKey.split(',')) {
      if (heroCampusBuffs?.[id]) out[id] = heroCampusBuffs[id];
    }
    return out;
  }, [heroCampusBuffs, activeCampusBuffIdsKey]);

  const stats = useMemo(() => {
    const statInput = {
      level: heroLevel,
      starlightMasteryLv: heroMasteryLv,
      lessonLevels: heroLessonLevels,
      equippedGear: heroEquippedGear,
      gearEnhancements: heroGearEnhancements,
      gearEngravings: heroGearEngravings,
      ownedPets: heroOwnedPets,
      petAffinity: heroPetAffinity,
      activePetId: heroActivePetId,
      activePetIds: heroActivePetIds,
      monsterKills: heroMonsterKills,
      grade: heroGrade,
      completedStories: heroCompletedStories,
      arcaneResearchLevels: heroArcaneLevels,
      foundingRelicLevels: heroFoundingRelicLevels,
      goldFurnaceLevels: heroGoldFurnaceLevels,
      relicLevel: heroRelicLv,
      petFeastLevel: heroPetFeastLv,
      passiveLevels: heroPassiveLevels,
      equippedTitleId: heroEquippedTitleId,
      teacherAffinity: heroTeacherAffinity,
      teacherSeminarLevels: heroSeminarLevels,
      classmateBondLevels: heroClassmateBondLevels,
      ownedMonsterCards: heroOwnedMonsterCards,
      equippedMonsterCards: heroEquippedMonsterCards,
      unlockedConstellationNodes: heroConstellationNodes,
      activeCampusBuffs: activeCampusBuffsSnapshot,
      unlockedTrophyIds: heroTrophyIds,
    };
    return computeHeroStats(statInput);
  }, [
    heroLevel,
    heroMasteryLv,
    heroLessonLevels,
    heroEquippedGear,
    heroGearEnhancements,
    heroGearEngravings,
    heroOwnedPets,
    heroPetAffinity,
    heroActivePetId,
    heroActivePetIds,
    heroMonsterKills,
    heroGrade,
    heroCompletedStories,
    heroArcaneLevels,
    heroFoundingRelicLevels,
    heroGoldFurnaceLevels,
    heroRelicLv,
    heroPetFeastLv,
    heroPassiveLevels,
    heroEquippedTitleId,
    heroTeacherAffinity,
    heroSeminarLevels,
    heroClassmateBondLevels,
    heroOwnedMonsterCards,
    heroEquippedMonsterCards,
    heroConstellationNodes,
    activeCampusBuffsSnapshot,
    heroTrophyIds,
  ]);
  const claimableQuests = useMemo(() => {
    const questInput = {
      dailyDateKey: saveDailyDateKey,
      dailyStats: saveDailyStats,
      dailyClaimedIds: saveDailyClaimedIds,
      claimedAchievementIds: saveClaimedAchievementIds,
      monsterKills: heroMonsterKills,
      grade: heroGrade,
      gearEnhancements: heroGearEnhancements,
      ownedPets: heroOwnedPets,
      ownedGearIds: saveOwnedGearIds,
      gearEngravings: heroGearEngravings,
      lessonLevels: heroLessonLevels,
      decodedScrollIds: saveDecodedScrollIds,
      completedStories: heroCompletedStories,
      level: heroLevel,
      teacherAffinity: heroTeacherAffinity,
      infiniteTowerBestFloor: saveTowerBestFloor,
    } as PlayerSaveState;
    return countClaimableQuests(questInput);
  }, [
    saveDailyDateKey,
    saveDailyStats,
    saveDailyClaimedIds,
    saveClaimedAchievementIds,
    heroMonsterKills,
    heroGrade,
    heroGearEnhancements,
    heroOwnedPets,
    saveOwnedGearIds,
    heroGearEngravings,
    heroLessonLevels,
    saveDecodedScrollIds,
    heroCompletedStories,
    heroLevel,
    heroTeacherAffinity,
    saveTowerBestFloor,
  ]);
  const unlockedZoneIds = useMemo(() => {
    const zoneInput = {
      grade: heroGrade,
      level: heroLevel,
      completedStories: heroCompletedStories,
    } as PlayerSaveState;
    return ZONES.filter((z) => isZoneUnlocked(zoneInput, z.id)).map((z) => z.id);
  }, [heroGrade, heroLevel, heroCompletedStories]);
  const unlockedZoneIdSet = useMemo(() => new Set(unlockedZoneIds), [unlockedZoneIds]);
  const quickFilteredZones = useMemo(
    () =>
      ZONES.filter((z) => {
        if (quickZoneFilter === 'tirnanog') return z.id.startsWith('tirnanog_');
        if (quickZoneFilter === 'starsea') return z.id.startsWith('starsea_');
        if (quickZoneFilter === 'aetheria') return z.id.startsWith('aetheria_');
        if (quickZoneFilter === 'abyss') {
          return (
            z.grade >= 4 &&
            !z.id.startsWith('aetheria_') &&
            !z.id.startsWith('starsea_') &&
            !z.id.startsWith('tirnanog_')
          );
        }
        if (quickZoneFilter === 'academy') {
          return (
            z.grade < 4 &&
            !z.id.startsWith('aetheria_') &&
            !z.id.startsWith('starsea_') &&
            !z.id.startsWith('tirnanog_')
          );
        }
        return true;
      }),
    [quickZoneFilter]
  );
  const activeDeckSpells = useMemo(
    () =>
      saveEquippedSpells
        .map((id) => {
          const sp = SPELL_MAP[id];
          return sp ? { element: sp.element, tier: sp.tier ?? 1 } : null;
        })
        .filter((x): x is { element: ElementType; tier: 1 | 2 | 3 | 4 | 5 } => x !== null),
    [saveEquippedSpells]
  );

  const saveRef = useRef(save);
  const battleRef = useRef(battle);
  const statsRef = useRef(stats);
  const powerScoreRef = useRef(stats.powerScore);
  const pendingOfflineRef = useRef(pendingOffline);
  const pendingCampusEventRef = useRef<CampusEventData | null>(null);
  const lastCampusEventIdRef = useRef<string | undefined>(undefined);
  const campusKillCounterRef = useRef<number>(0);
  const lastSavedAtRef = useRef(save.lastSavedAt);
  const toastTimerRef = useRef<number | null>(null);
  const [originQueued, setOriginQueued] = useState(false);
  const originQueuedRef = useRef(false);
  const bossRushSessionRef = useRef({
    startWave: 1,
    clearedWaves: 0,
    gold: 0,
    relicDust: 0,
    cards: 0,
  });

  const setManualOriginQueue = useCallback((queued: boolean) => {
    originQueuedRef.current = queued;
    setOriginQueued(queued);
  }, []);

  useEffect(() => {
    saveRef.current = save;
    battleRef.current = battle;
    statsRef.current = stats;
    powerScoreRef.current = stats.powerScore;
    pendingOfflineRef.current = pendingOffline;
    pendingCampusEventRef.current = pendingCampusEvent;
  }, [save, battle, stats, pendingOffline, pendingCampusEvent]);

  useEffect(() => {
    activeTabRef.current = activeTab;
    let flushId: number | null = null;
    if (activeTab === 'battle' && prevActiveTabRef.current !== 'battle') {
      setBattle((prev) => (prev === battleRef.current ? prev : battleRef.current));
      flushId = window.setTimeout(() => {
        flushFarmSession(true);
      }, 90);
    }
    prevActiveTabRef.current = activeTab;
    return () => {
      if (flushId !== null) window.clearTimeout(flushId);
    };
  }, [activeTab, flushFarmSession]);

  useEffect(() => {
    const onCaptureNav = (e: Event) => {
      const target = e.target as Element | null;
      if (target && typeof target.closest === 'function') {
        if (target.closest('nav.bottom-nav button, .subtab-row .subtab-btn')) {
          markUiNav();
        }
      }
    };
    document.addEventListener('pointerdown', onCaptureNav, { capture: true, passive: true });
    document.addEventListener('click', onCaptureNav, { capture: true, passive: true });
    return () => {
      document.removeEventListener('pointerdown', onCaptureNav, { capture: true });
      document.removeEventListener('click', onCaptureNav, { capture: true });
    };
  }, [markUiNav]);

  const castingLastVfxIdRef = useRef<number | null>(null);
  const pulseCastingDeckSpell = useCallback((vfx: BattleState['activeVfx']) => {
    if (!vfx || vfx.caster !== 'hero' || !vfx.spellId) return;
    if (castingLastVfxIdRef.current === vfx.id) return;
    castingLastVfxIdRef.current = vfx.id;
    const { spellId, id: vfxId } = vfx;
    setCastingDeckSpell({ spellId, vfxId });
    if (castingDeckTimerRef.current !== null) {
      window.clearTimeout(castingDeckTimerRef.current);
    }
    castingDeckTimerRef.current = window.setTimeout(() => {
      setCastingDeckSpell((prev) => (prev?.vfxId === vfxId ? null : prev));
      castingDeckTimerRef.current = null;
    }, 380);
  }, []);

  useEffect(() => {
    return () => {
      if (castingDeckTimerRef.current !== null) {
        window.clearTimeout(castingDeckTimerRef.current);
        castingDeckTimerRef.current = null;
      }
    };
  }, []);

  // Listen for new PWA Service Worker build availability
  useEffect(() => {
    const onSwUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<{ applyUpdate?: () => void }>).detail;
      if (detail?.applyUpdate) {
        setSwUpdateFn(() => detail.applyUpdate!);
      }
    };
    window.addEventListener('lumia-sw-update', onSwUpdate);
    return () => window.removeEventListener('lumia-sw-update', onSwUpdate);
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const queueCampusEvent = useCallback((currSave: PlayerSaveState) => {
    if (pendingCampusEventRef.current) return;
    if (!currSave.completedStories.includes('ep_0_2')) return;
    const ev = pickRandomCampusEvent(currSave, lastCampusEventIdRef.current);
    if (!ev) return;
    lastCampusEventIdRef.current = ev.id;
    pendingCampusEventRef.current = ev;
    setPendingCampusEvent(ev);
  }, []);

  // Shared Victory Reward & Progression Settlement (used by both auto-tick AND manual 6th-Job Origin finisher!)
  const settleBattleVictory = useCallback(
    (prevBattle: BattleState, currSave: PlayerSaveState, defeatedMonsterId: string) => {
      const nowMs = Date.now();
      const buffMods = getActiveCampusBuffModifiers(currSave.activeCampusBuffs, nowMs);
      const trophyBonuses = computeTrophyBonuses(currSave);
      const rewardGoldMult = buffMods.goldMult * (1 + trophyBonuses.goldBonusPct / 100);
      const rewardExpMult = buffMods.expMult;
      const rewardDropMult = buffMods.dropMult;
      const rewardCreditMult = 1 + trophyBonuses.creditBonusPct / 100;

      // 1) Infinite Clocktower Floor Clear (+ v5.4 Trial Scrolls & 10F First-Clear Milestone Bonus!)
      if (prevBattle.mode === 'tower' && prevBattle.towerFloor) {
        const floor = prevBattle.towerFloor;
        const cfg = getTowerFloorConfig(floor);
        const towerGoldGain = Math.round(cfg.rewardGold * rewardGoldMult);
        const towerExpGain = Math.round(cfg.rewardExp * rewardExpMult);
        const creditsGain = Math.round(
          applyHomeroomCreditBonus(currSave, cfg.rewardCredits) * rewardCreditMult
        );
        const bonusDropRoll = rewardDropMult > 1 && Math.random() < Math.min(1, rewardDropMult - 1);
        const isFirst10FMilestone =
          floor > currSave.infiniteTowerBestFloor && floor % 10 === 0;
        let levelUpNotice: string | null = null;

        setSave((prev) => {
          const base = ensureDailyReset(prev);
          const first10F = floor > base.infiniteTowerBestFloor && floor % 10 === 0;
          const { level, exp, leveledUp, starlightMasteryLv, masteryLeveledUp } =
            applyExpAndLevelUp(base, towerExpGain);
          if (leveledUp > 0) {
            levelUpNotice = `🎉 레벨 업! 주인공 Lv.${level} 달성!`;
          } else if (masteryLeveledUp > 0) {
            levelUpNotice = `✦ 별빛 마력 각성 Lv.${starlightMasteryLv} 달성! (마력 +6 · HP +28)`;
          }
          const nextMaterials = { ...base.materials };
          if (cfg.rewardMaterialId) {
            nextMaterials[cfg.rewardMaterialId] =
              (nextMaterials[cfg.rewardMaterialId] ?? 0) +
              (cfg.isMilestoneBoss ? 2 : 1) +
              (bonusDropRoll ? 1 : 0);
          }
          if ((cfg.rewardScrolls ?? 0) > 0) {
            nextMaterials.item_scroll =
              (nextMaterials.item_scroll ?? 0) + (cfg.rewardScrolls ?? 0);
          }
          if (cfg.isMilestoneBoss) {
            nextMaterials.mat_relic_dust = (nextMaterials.mat_relic_dust ?? 0) + 1;
          }
          if (first10F) {
            nextMaterials.item_scroll = (nextMaterials.item_scroll ?? 0) + 2;
            nextMaterials.mat_star_crystal = (nextMaterials.mat_star_crystal ?? 0) + 3;
            nextMaterials.mat_clock_gear = (nextMaterials.mat_clock_gear ?? 0) + 3;
            nextMaterials.mat_relic_dust = (nextMaterials.mat_relic_dust ?? 0) + 2;
          }
          const maxPetLv = getMaxPetLevel(base.grade);
          const nextOwnedPets = { ...base.ownedPets };
          const mainId = base.activePetIds[0] ?? base.activePetId;
          const subId = base.grade >= 2 ? base.activePetIds[1] : null;
          if (mainId && nextOwnedPets[mainId]) {
            const r = applyPetExp(
              nextOwnedPets[mainId],
              Math.max(4, Math.round(towerExpGain * 0.25)),
              maxPetLv
            );
            nextOwnedPets[mainId] = { level: r.level, exp: r.exp };
          }
          if (subId && subId !== mainId && nextOwnedPets[subId]) {
            const r = applyPetExp(
              nextOwnedPets[subId],
              Math.max(2, Math.round(towerExpGain * 0.15)),
              maxPetLv
            );
            nextOwnedPets[subId] = { level: r.level, exp: r.exp };
          }
          const nextPetAffinity = { ...base.petAffinity };
          const affGainMain = cfg.isMilestoneBoss ? 4 : 1;
          const affGainSub = cfg.isMilestoneBoss ? 3 : 1;
          if (mainId && nextOwnedPets[mainId]) {
            nextPetAffinity[mainId] = Math.min(100, (nextPetAffinity[mainId] ?? 0) + affGainMain);
          }
          if (subId && subId !== mainId && nextOwnedPets[subId]) {
            nextPetAffinity[subId] = Math.min(100, (nextPetAffinity[subId] ?? 0) + affGainSub);
          }
          return {
            ...base,
            level,
            exp,
            starlightMasteryLv,
            gold: base.gold + towerGoldGain,
            credits: base.credits + creditsGain,
            infiniteTowerBestFloor: Math.max(base.infiniteTowerBestFloor, floor),
            ownedPets: nextOwnedPets,
            petAffinity: nextPetAffinity,
            monsterKills: {
              ...base.monsterKills,
              [cfg.monsterId]: (base.monsterKills[cfg.monsterId] ?? 0) + 1,
            },
            materials: nextMaterials,
            dailyStats: {
              ...base.dailyStats,
              kills: base.dailyStats.kills + 1,
            },
          };
        });

        if (isFirst10FMilestone) {
          soundEngine.playFanfare('victory');
          const totalScrolls = 2 + (cfg.rewardScrolls ?? 0);
          notify(
            `🌟 시계탑 ${floor}층 최초 돌파 보너스! (+${towerGoldGain.toLocaleString()}G · 주문서+${totalScrolls} · 별결정+3 · 태엽+3)`
          );
        } else if (cfg.isMilestoneBoss) {
          soundEngine.playFanfare('victory');
          const scrollTag = (cfg.rewardScrolls ?? 0) > 0 ? ` · 주문서+${cfg.rewardScrolls}` : '';
          notify(
            `⏳ 시계탑 ${floor}층 수호자 돌파! (+${towerGoldGain.toLocaleString()}G · +${creditsGain}학점${scrollTag})`
          );
        } else if (cfg.towerTrial?.id === 'trial_golden_jackpot') {
          soundEngine.playFanfare('victory');
          notify(
            `🪙 황금 태엽 보물층(${floor}층) 돌파! (+${towerGoldGain.toLocaleString()}G · +${creditsGain}학점 · 주문서 +1)`
          );
        } else if (levelUpNotice) {
          soundEngine.playFanfare('levelup');
          notify(levelUpNotice);
        }
        return;
      }

      // 2) Mock Boss Victory (practice only — zero story/grade/first-clear reward mutation!)
      if (prevBattle.mode === 'mock') {
        const mockMon = MONSTER_MAP[defeatedMonsterId];
        soundEngine.playFanfare('victory');
        notify(`⚔️ [${mockMon?.name ?? '보스'}] 모의전 승리!`);
        return;
      }

      // 3) Dimensional Eclipse Boss Rush Wave Clear (30-Wave Gauntlet + 5W Milestones)
      if (prevBattle.mode === 'boss_rush' && prevBattle.bossRushWave) {
        const wave = prevBattle.bossRushWave;
        const brCfg = getBossRushWaveConfig(wave);
        const brGoldGain = Math.round(brCfg.rewardGold * rewardGoldMult);
        const brExpGain = Math.round(brCfg.rewardExp * rewardExpMult);
        const creditsGain = Math.round(
          applyHomeroomCreditBonus(currSave, brCfg.rewardCredits) * rewardCreditMult
        );
        const droppedWaveCard =
          Boolean(MONSTER_CARD_MAP[brCfg.monsterId]) &&
          Math.random() < Math.min(0.95, brCfg.cardDropChance * rewardDropMult);
        const isUnclaimedMilestone =
          Boolean(brCfg.milestoneBonus) &&
          !(currSave.bossRushClaimedMilestones ?? []).includes(wave);
        let levelUpNotice: string | null = null;

        setSave((prev) => {
          const base = ensureDailyReset(prev);
          const claimedList = base.bossRushClaimedMilestones ?? [];
          const claimNow = Boolean(brCfg.milestoneBonus) && !claimedList.includes(wave);
          const mBonus = claimNow ? brCfg.milestoneBonus : undefined;

          const totalGold = brGoldGain + (mBonus?.gold ?? 0);
          const totalCredits = creditsGain + (mBonus?.credits ?? 0);
          const { level, exp, leveledUp, starlightMasteryLv, masteryLeveledUp } =
            applyExpAndLevelUp(base, brExpGain);
          if (leveledUp > 0) {
            levelUpNotice = `🎉 레벨 업! 주인공 Lv.${level} 달성!`;
          } else if (masteryLeveledUp > 0) {
            levelUpNotice = `✦ 별빛 마력 각성 Lv.${starlightMasteryLv} 달성! (마력 +6 · HP +28)`;
          }

          const nextMaterials = { ...base.materials };
          nextMaterials.mat_relic_dust =
            (nextMaterials.mat_relic_dust ?? 0) +
            brCfg.rewardRelicDust +
            (mBonus?.relicDust ?? 0);
          if (mBonus) {
            nextMaterials.item_scroll = (nextMaterials.item_scroll ?? 0) + mBonus.scrolls;
            nextMaterials.mat_star_crystal =
              (nextMaterials.mat_star_crystal ?? 0) + mBonus.starCrystals;
          }

          const nextOwnedCards = { ...(base.ownedMonsterCards ?? {}) };
          if (droppedWaveCard) {
            nextOwnedCards[brCfg.monsterId] = (nextOwnedCards[brCfg.monsterId] ?? 0) + 1;
          }
          if (mBonus?.guaranteedBossCardId && MONSTER_CARD_MAP[mBonus.guaranteedBossCardId]) {
            nextOwnedCards[mBonus.guaranteedBossCardId] =
              (nextOwnedCards[mBonus.guaranteedBossCardId] ?? 0) + 1;
          }

          const maxPetLv = getMaxPetLevel(base.grade);
          const nextOwnedPets = { ...base.ownedPets };
          const mainId = base.activePetIds[0] ?? base.activePetId;
          const subId = base.grade >= 2 ? base.activePetIds[1] : null;
          if (mainId && nextOwnedPets[mainId]) {
            const r = applyPetExp(
              nextOwnedPets[mainId],
              Math.max(4, Math.round(brExpGain * 0.25)),
              maxPetLv
            );
            nextOwnedPets[mainId] = { level: r.level, exp: r.exp };
          }
          if (subId && subId !== mainId && nextOwnedPets[subId]) {
            const r = applyPetExp(
              nextOwnedPets[subId],
              Math.max(2, Math.round(brExpGain * 0.15)),
              maxPetLv
            );
            nextOwnedPets[subId] = { level: r.level, exp: r.exp };
          }

          return {
            ...base,
            level,
            exp,
            starlightMasteryLv,
            gold: base.gold + totalGold,
            credits: base.credits + totalCredits,
            bossRushBestWave: Math.max(base.bossRushBestWave ?? 0, wave),
            bossRushClaimedMilestones: claimNow ? [...claimedList, wave] : claimedList,
            ownedMonsterCards: nextOwnedCards,
            ownedPets: nextOwnedPets,
            monsterKills: {
              ...base.monsterKills,
              [brCfg.monsterId]: (base.monsterKills[brCfg.monsterId] ?? 0) + 1,
            },
            materials: nextMaterials,
            dailyStats: {
              ...base.dailyStats,
              kills: base.dailyStats.kills + 1,
            },
          };
        });

        const mBonusForSession = isUnclaimedMilestone ? brCfg.milestoneBonus : undefined;
        const gainedCardCount =
          (droppedWaveCard ? 1 : 0) +
          (mBonusForSession?.guaranteedBossCardId &&
          MONSTER_CARD_MAP[mBonusForSession.guaranteedBossCardId]
            ? 1
            : 0);
        bossRushSessionRef.current = {
          ...bossRushSessionRef.current,
          clearedWaves: bossRushSessionRef.current.clearedWaves + 1,
          gold: bossRushSessionRef.current.gold + brGoldGain + (mBonusForSession?.gold ?? 0),
          relicDust:
            bossRushSessionRef.current.relicDust +
            brCfg.rewardRelicDust +
            (mBonusForSession?.relicDust ?? 0),
          cards: bossRushSessionRef.current.cards + gainedCardCount,
        };

        if (wave >= BOSS_RUSH_MAX_WAVE) {
          soundEngine.playFanfare('victory');
          if (droppedWaveCard || isUnclaimedMilestone) soundEngine.playCardDrop(true);
          notify(
            `👑 차원 성식 보스 러시 전 ${BOSS_RUSH_MAX_WAVE} Wave 완전 제패!!` +
              (isUnclaimedMilestone && brCfg.milestoneBonus
                ? ` (+${brCfg.milestoneBonus.gold.toLocaleString()}G · 주문서+${brCfg.milestoneBonus.scrolls} · 확정 보스 카드!)`
                : '')
          );
        } else if (isUnclaimedMilestone && brCfg.milestoneBonus) {
          soundEngine.playFanfare('victory');
          soundEngine.playCardDrop(true);
          const gCardTitle = MONSTER_CARD_MAP[brCfg.milestoneBonus.guaranteedBossCardId]?.title;
          notify(
            `🌟 보스 러시 Wave ${wave} 마일스톤 돌파! (+${brCfg.milestoneBonus.gold.toLocaleString()}G · 주문서+${brCfg.milestoneBonus.scrolls}${gCardTitle ? ` · [${gCardTitle}] 확정!` : ''})`
          );
        } else if (droppedWaveCard) {
          soundEngine.playCardDrop(true);
          const card = MONSTER_CARD_MAP[brCfg.monsterId];
          notify(
            `🃏 [${card?.title ?? brCfg.name}] 획득! (Wave ${wave} · +${brGoldGain.toLocaleString()}G)`
          );
        } else if (levelUpNotice) {
          soundEngine.playFanfare('levelup');
          notify(levelUpNotice);
        } else {
          notify(
            `⚔️ 보스 러시 Wave ${wave} 돌파! (+${brGoldGain.toLocaleString()}G · +${creditsGain}학점 · 정수+${brCfg.rewardRelicDust})`
          );
        }
        return;
      }

      // 4) Farm / Exam Boss Victory
      const mon = MONSTER_MAP[defeatedMonsterId];
      if (!mon) return;

      const isExamWin = prevBattle.mode === 'exam' && Boolean(prevBattle.examEpisodeId);
      const examEp =
        isExamWin && prevBattle.examEpisodeId ? STORY_MAP[prevBattle.examEpisodeId] : null;
      const zoneGrade = ZONE_MAP[prevBattle.zoneId]?.grade ?? 1;

      const monGoldGain = Math.round(mon.goldReward * rewardGoldMult);
      const monExpGain = Math.round(mon.expReward * rewardExpMult);

      const droppedMat = Math.random() < Math.min(0.95, mon.dropChance * rewardDropMult);
      const droppedTreat = Math.random() < Math.min(0.95, 0.16 * rewardDropMult);
      const droppedScroll =
        zoneGrade >= 2 &&
        Math.random() < Math.min(0.95, (zoneGrade >= 4 ? 0.16 : 0.08) * rewardDropMult);
      const droppedRelicDust =
        zoneGrade >= 3 &&
        Math.random() < Math.min(0.95, (zoneGrade >= 4 ? 0.12 : 0.07) * rewardDropMult);
      const droppedCard =
        Boolean(MONSTER_CARD_MAP[mon.id]) &&
        Math.random() < Math.min(0.95, (mon.isBoss ? 0.25 : 0.035) * rewardDropMult);

      let levelUpNotice: string | null = null;

      if (prevBattle.mode === 'farm') {
        const p = farmSessionPendingRef.current;
        p.kills += 1;
        p.gold += monGoldGain;
        p.exp += monExpGain;
        p.dirty = true;
        flushFarmSession(false);
        campusKillCounterRef.current += 1;
        if (campusKillCounterRef.current >= 35) {
          campusKillCounterRef.current = 0;
          queueCampusEvent(currSave);
        }
      }

      setSave((prev) => {
        const base = ensureDailyReset(prev);
        const { level, exp, leveledUp, starlightMasteryLv, masteryLeveledUp } =
          applyExpAndLevelUp(base, monExpGain);
        if (leveledUp > 0) {
          levelUpNotice = `🎉 레벨 업! 주인공 Lv.${level} 달성!`;
        } else if (masteryLeveledUp > 0) {
          levelUpNotice = `✦ 별빛 마력 각성 Lv.${starlightMasteryLv} 달성! (마력 +6 · HP +28)`;
        }

        const nextMaterials = { ...base.materials };
        if (droppedMat) {
          nextMaterials[mon.dropMaterialId] = (nextMaterials[mon.dropMaterialId] ?? 0) + 1;
        }
        if (droppedTreat) {
          nextMaterials.item_pet_treat = (nextMaterials.item_pet_treat ?? 0) + 1;
        }
        if (droppedScroll) {
          nextMaterials.item_scroll = (nextMaterials.item_scroll ?? 0) + 1;
        }
        if (droppedRelicDust || isExamWin) {
          nextMaterials.mat_relic_dust = (nextMaterials.mat_relic_dust ?? 0) + 1;
        }

        const nextOwnedCards = droppedCard
          ? {
              ...(base.ownedMonsterCards ?? {}),
              [mon.id]: ((base.ownedMonsterCards ?? {})[mon.id] ?? 0) + 1,
            }
          : base.ownedMonsterCards;

        const maxPetLv = getMaxPetLevel(base.grade);
        const nextOwnedPets = { ...base.ownedPets };
        const mainId = base.activePetIds[0] ?? base.activePetId;
        const subId = base.grade >= 2 ? base.activePetIds[1] : null;
        if (mainId && nextOwnedPets[mainId]) {
          const gain = Math.max(2, Math.round(monExpGain * 0.25));
          const r = applyPetExp(nextOwnedPets[mainId], gain, maxPetLv);
          nextOwnedPets[mainId] = { level: r.level, exp: r.exp };
        }
        if (subId && subId !== mainId && nextOwnedPets[subId]) {
          const gain = Math.max(1, Math.round(monExpGain * 0.15));
          const r = applyPetExp(nextOwnedPets[subId], gain, maxPetLv);
          nextOwnedPets[subId] = { level: r.level, exp: r.exp };
        }

        const nextPetAffinity = { ...base.petAffinity };
        if (mainId && nextOwnedPets[mainId] && (isExamWin || droppedTreat)) {
          nextPetAffinity[mainId] = Math.min(
            100,
            (nextPetAffinity[mainId] ?? 0) + (isExamWin ? 4 : 1)
          );
        }
        if (subId && subId !== mainId && nextOwnedPets[subId] && (isExamWin || droppedTreat)) {
          nextPetAffinity[subId] = Math.min(
            100,
            (nextPetAffinity[subId] ?? 0) + (isExamWin ? 3 : 1)
          );
        }

        let nextState: PlayerSaveState = {
          ...base,
          level,
          exp,
          starlightMasteryLv,
          gold: base.gold + monGoldGain,
          ownedPets: nextOwnedPets,
          petAffinity: nextPetAffinity,
          ownedMonsterCards: nextOwnedCards,
          monsterKills: {
            ...base.monsterKills,
            [mon.id]: (base.monsterKills[mon.id] ?? 0) + 1,
          },
          zoneKills: {
            ...base.zoneKills,
            [prevBattle.zoneId]: (base.zoneKills[prevBattle.zoneId] ?? 0) + 1,
          },
          materials: nextMaterials,
          dailyStats: {
            ...base.dailyStats,
            kills: base.dailyStats.kills + 1,
          },
        };

        if (examEp) {
          const already = base.completedStories.includes(examEp.id);
          const nextStories = already
            ? base.completedStories
            : [...base.completedStories, examEp.id];
          const bonusExp = already ? 0 : examEp.examRewardExp ?? 0;
          const bonusGold = already ? 0 : examEp.examRewardGold ?? 0;
          if (!already && examEp.storyRewardMaterials) {
            const updatedMats = { ...nextState.materials };
            for (const [mId, qty] of Object.entries(examEp.storyRewardMaterials)) {
              updatedMats[mId] = (updatedMats[mId] ?? 0) + qty;
            }
            nextState = { ...nextState, materials: updatedMats };
          }
          const afterBonus = applyExpAndLevelUp(nextState, bonusExp);
          const promotedToG2 = examEp.id === 'ep_1_5' && base.grade < 2;
          const promotedToG3 = examEp.id === 'ep_2_4' && base.grade < 3;
          const graduatedG4 = examEp.id === 'ep_3_5' && base.grade < 4;
          const nextGrade = graduatedG4
            ? 4
            : promotedToG3
              ? 3
              : promotedToG2
                ? 2
                : base.grade;
          const nextSkinGrade: 1 | 2 | 3 | 4 = graduatedG4
            ? 4
            : promotedToG3
              ? 3
              : promotedToG2
                ? 2
                : nextState.skinGrade;
          const nextOrigin =
            nextGrade >= 4
              ? nextState.equippedOriginSpell ??
                ORIGIN_SPELL_BY_ELEMENT[nextState.starterElement ?? 'fire']
              : nextState.equippedOriginSpell;

          nextState = {
            ...nextState,
            level: afterBonus.level,
            exp: afterBonus.exp,
            starlightMasteryLv: afterBonus.starlightMasteryLv,
            gold: nextState.gold + bonusGold,
            grade: nextGrade,
            skinGrade: nextSkinGrade,
            equippedOriginSpell: nextOrigin,
            completedStories: nextStories,
            currentZoneId:
              nextState.autoAdvanceZone !== false
                ? examEp.unlocksZoneId ?? nextState.currentZoneId
                : nextState.currentZoneId,
            teacherAffinity: {
              ...nextState.teacherAffinity,
              homeroom: Math.min(100, (nextState.teacherAffinity.homeroom ?? 0) + 10),
              headmaster: Math.min(100, (nextState.teacherAffinity.headmaster ?? 0) + 12),
            },
          };
        }

        return nextState;
      });

      if (droppedCard) {
        soundEngine.playCardDrop(Boolean(mon.isBoss));
      }

      if (levelUpNotice) {
        soundEngine.playFanfare('levelup');
        notify(levelUpNotice);
      }

      if (examEp) {
        soundEngine.playFanfare('victory');
        if (examEp.clearLines && examEp.clearLines.length > 0) {
          setActiveDialogue({
            story: examEp,
            lines: examEp.clearLines,
            isClearCutscene: true,
          });
        } else {
          notify(`🎓 [${examEp.title}] 합격!`);
        }
      } else if (droppedCard && !levelUpNotice) {
        const card = MONSTER_CARD_MAP[mon.id];
        notify(`🃏 [${card.title}] 획득!`);
      }
    },
    [notify, queueCampusEvent, flushFarmSession]
  );

  // Boot check: IndexedDB fallback recovery -> prologue auto-start or offline rewards modal
  useEffect(() => {
    let mounted = true;
    const runBootChecks = (current: PlayerSaveState) => {
      if (!current.completedStories.includes('ep_0_1')) {
        const s = STORY_MAP.ep_0_1;
        setActiveDialogue({ story: s, lines: s.lines });
        return;
      }
      if (!current.completedStories.includes('ep_0_2')) {
        const s = STORY_MAP.ep_0_2;
        setActiveDialogue({ story: s, lines: s.lines, showStarterPicker: true });
        return;
      }
      const offline = calculateOfflineRewards(current, Date.now());
      if (offline) {
        setPendingOffline(offline);
      }
    };

    if (!hasLocalStorageSave()) {
      void recoverSaveFromIdb().then((recovered) => {
        if (!mounted) return;
        if (recovered) {
          saveRef.current = recovered;
          lastSavedAtRef.current = recovered.lastSavedAt;
          setSave(recovered);
          setBattle(createBattleState(recovered, 'farm'));
          notify('💾 IndexedDB 백업에서 세이브를 자동 복구했습니다!');
          runBootChecks(recovered);
        } else {
          runBootChecks(saveRef.current);
        }
      });
    } else {
      runBootChecks(saveRef.current);
    }

    return () => {
      mounted = false;
    };
  }, [notify]);

  // Auto-save every 4s + iOS Safari foreground-return offline reward fix
  useEffect(() => {
    let deferredSaveTimerId: number | null = null;
    const scheduleDeferredSave = () => {
      if (deferredSaveTimerId !== null) return;
      deferredSaveTimerId = window.setTimeout(() => {
        deferredSaveTimerId = null;
        if (document.hidden || pendingOfflineRef.current) return;
        if (performance.now() - lastUiNavAtRef.current < 450) {
          scheduleDeferredSave();
          return;
        }
        const dNow = Date.now();
        lastSavedAtRef.current = dNow;
        persistSave(saveRef.current, dNow);
      }, 480);
    };
    const id = window.setInterval(() => {
      if (document.hidden || pendingOfflineRef.current) return;
      if (performance.now() - lastUiNavAtRef.current < 450) {
        scheduleDeferredSave();
        return;
      }
      const now = Date.now();
      lastSavedAtRef.current = now;
      persistSave(saveRef.current, now);
    }, 4000);

    const handlePageHide = () => {
      if (pendingOfflineRef.current) return;
      const now = Date.now();
      lastSavedAtRef.current = now;
      persistSave(saveRef.current, now);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setDocHidden(true);
        if (pendingOfflineRef.current) return;
        const now = Date.now();
        lastSavedAtRef.current = now;
        persistSave(saveRef.current, now);
      } else {
        setDocHidden(false);
        const now = Date.now();
        setHudNowMs(now);
        const elapsedMs = now - lastSavedAtRef.current;
        if (elapsedMs >= 60_000) {
          resetFarmSessionPending();
          setFarmSession({
            startedAt: now,
            updatedAt: now,
            kills: 0,
            gold: 0,
            exp: 0,
            dmg: { heroSpell: 0, reaction: 0, pet: 0, striker: 0 },
          });
        }
        if (elapsedMs >= 60_000 && !pendingOfflineRef.current) {
          const snapshot: PlayerSaveState = {
            ...saveRef.current,
            lastSavedAt: lastSavedAtRef.current,
          };
          const offline = calculateOfflineRewards(snapshot, now);
          if (offline) {
            setPendingOffline(offline);
            return;
          }
        }
        lastSavedAtRef.current = now;
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(id);
      if (deferredSaveTimerId !== null) {
        window.clearTimeout(deferredSaveTimerId);
      }
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [resetFarmSessionPending]);

  const paused = Boolean(
    activeDialogue || pendingOffline || examDefeatEpId || docHidden
  );
  const lowPowerOverlay = Boolean(
    paused ||
      showSettings ||
      showQuests ||
      showCampusEventModal ||
      childOverlayModalOpen
  );
  const { vaultSnapshots, createSnapshot, restoreSnapshot } = useSaveVault(
    saveRef,
    powerScoreRef,
    paused || showSettings
  );

  useEffect(() => {
    if (paused) return;
    const flushTimer = window.setInterval(() => {
      if (
        activeTabRef.current === 'battle' &&
        performance.now() - lastUiNavAtRef.current >= 180
      ) {
        flushFarmSession(false);
      }
    }, 500);
    return () => window.clearInterval(flushTimer);
  }, [paused, flushFarmSession]);

  // Main real-time 100ms idle loop
  useEffect(() => {
    if (paused) return;
    let lessonAccumMs = 0;

    const timer = window.setInterval(() => {
      if (performance.now() - lastUiNavAtRef.current < 180) {
        deferredIdleTicksRef.current = Math.min(3, deferredIdleTicksRef.current + 1);
        return;
      }
      const stepsToRun = 1 + deferredIdleTicksRef.current;
      deferredIdleTicksRef.current = 0;
      const onBattleTab = activeTabRef.current === 'battle';
      let battleToCommit: BattleState | null = null;
      let latestAllyVfx: BattleState['activeVfx'] = null;

      for (let stepIdx = 0; stepIdx < stepsToRun; stepIdx += 1) {
      const currSave = saveRef.current;

      // 1) Simultaneous classroom lesson + infinite Self-Study loop
      lessonAccumMs += 100;
      if (lessonAccumMs >= 1000) {
        lessonAccumMs -= 1000;
        const tickNow = Date.now();
        setHudNowMs(tickNow);
        const lessonBuffMods = getActiveCampusBuffModifiers(currSave.activeCampusBuffs, tickNow);
        const lessonTrophyMult = 1 + computeTrophyBonuses(currSave).creditBonusPct / 100;
        const elem = currSave.activeLesson.element;
        const lv = currSave.lessonLevels[elem] ?? 0;
        const maxLv = getMaxLessonLevel(currSave.grade);
        const isCapped = lv >= maxLv;
        const needed = isCapped
          ? getSelfStudyDurationSec(currSave.grade)
          : getLessonDurationSec(elem, lv);
        const catchUp = isCapped ? 1 : getLessonCatchUpMultiplier(currSave.lessonLevels, elem);
        const nextProg =
          currSave.activeLesson.progressSec + catchUp * lessonBuffMods.lessonSpeedMult;

        if (nextProg >= needed) {
          if (isCapped) {
            const creditsGain = Math.round(
              applyHomeroomCreditBonus(currSave, 12) * lessonTrophyMult
            );
            const goldGain = 80 * currSave.grade;
            setSave((prev) => {
              const base = ensureDailyReset(prev);
              return {
                ...base,
                credits: base.credits + creditsGain,
                gold: base.gold + goldGain,
                lessonProgressByElement: { ...base.lessonProgressByElement, [elem]: 0 },
                activeLesson: { element: elem, progressSec: 0 },
                teacherAffinity: {
                  ...base.teacherAffinity,
                  [elem]: Math.min(100, (base.teacherAffinity[elem] ?? 0) + 3),
                },
                dailyStats: {
                  ...base.dailyStats,
                  lessons: base.dailyStats.lessons + 1,
                },
              };
            });
            soundEngine.playFanfare('lesson');
            notify(
              `🔬 ${ELEMENTS[elem].emoji} 심화 자율 연구 완료! (+${creditsGain}학점 · +${goldGain}G)`
            );
            queueCampusEvent(currSave);
          } else {
            const newLv = lv + 1;
            const creditsGain = Math.round(
              applyHomeroomCreditBonus(currSave, 15) * lessonTrophyMult
            );
            const newlyUnlocked = SPELLS.find(
              (sp) =>
                !sp.isOrigin &&
                sp.element === elem &&
                sp.unlockLessonLv === newLv &&
                !sp.requiresScrollDecode
            );
            const scrollReady = SPELLS.find(
              (sp) =>
                !sp.isOrigin &&
                sp.element === elem &&
                sp.unlockLessonLv === newLv &&
                Boolean(sp.requiresScrollDecode)
            );
            setSave((prev) => {
              const base = ensureDailyReset(prev);
              return {
                ...base,
                credits: base.credits + creditsGain,
                lessonLevels: { ...base.lessonLevels, [elem]: newLv },
                lessonProgressByElement: { ...base.lessonProgressByElement, [elem]: 0 },
                activeLesson: { element: elem, progressSec: 0 },
                teacherAffinity: {
                  ...base.teacherAffinity,
                  [elem]: Math.min(100, (base.teacherAffinity[elem] ?? 0) + 6),
                },
                dailyStats: {
                  ...base.dailyStats,
                  lessons: base.dailyStats.lessons + 1,
                },
              };
            });
            soundEngine.playFanfare('lesson');
            notify(
              newlyUnlocked
                ? `${ELEMENTS[elem].emoji} ${ELEMENTS[elem].label} 수업 Lv.${newLv}! 새 마법 [${newlyUnlocked.name}] 해금!`
                : scrollReady
                  ? `${ELEMENTS[elem].emoji} 수업 Lv.${newLv}! 도서관에서 [${scrollReady.name}] 해독 가능!`
                  : `${ELEMENTS[elem].emoji} ${ELEMENTS[elem].label} 수업 Lv.${newLv} 달성! (+${creditsGain} 학점)`
            );
            queueCampusEvent(currSave);
          }
        } else {
          setSave((prev) => ({
            ...prev,
            lessonProgressByElement: { ...prev.lessonProgressByElement, [elem]: nextProg },
            activeLesson: { ...prev.activeLesson, progressSec: nextProg },
          }));
        }
      }

      // 2) Pure Auto-ATB Combat Tick (NEVER auto-casts Tier-5 Origin!)
      const prevBattle = battleRef.current;

      // Respawn wave (preserving charged originGauge & lockout!) once transition timer finishes
      if (prevBattle.enemy.hp <= 0 && prevBattle.waveTransitionMs <= 0) {
        const carryOver =
          prevBattle.mode === 'farm' ||
          prevBattle.mode === 'tower' ||
          prevBattle.mode === 'boss_rush'
            ? {
                hp: prevBattle.hero.hp,
                mp: prevBattle.hero.mp,
                spellCooldowns: prevBattle.spellCooldowns,
                originGauge: prevBattle.originGauge,
                originLockoutMs: prevBattle.originLockoutMs,
                strikerCooldownTurns: prevBattle.strikerCooldownTurns,
              }
            : undefined;
        const bossRushClearedFinal =
          prevBattle.mode === 'boss_rush' &&
          (prevBattle.bossRushWave ?? 1) >= BOSS_RUSH_MAX_WAVE;
        let nextWave =
          prevBattle.mode === 'tower'
            ? createBattleState(
                currSave,
                'tower',
                undefined,
                prevBattle.enemy.monsterId,
                carryOver,
                (prevBattle.towerFloor ?? 1) + 1
              )
            : prevBattle.mode === 'boss_rush' && !bossRushClearedFinal
              ? createBattleState(
                  currSave,
                  'boss_rush',
                  undefined,
                  prevBattle.enemy.monsterId,
                  carryOver,
                  undefined,
                  (prevBattle.bossRushWave ?? 1) + 1
                )
              : createBattleState(
                  currSave,
                  'farm',
                  undefined,
                  bossRushClearedFinal ? undefined : prevBattle.enemy.monsterId,
                  carryOver
                );

        if (bossRushClearedFinal) {
          setManualOriginQueue(false);
        }

        // Execute a user-tapped manual reservation made during the 0.3s respawn transition
        if (!bossRushClearedFinal && originQueuedRef.current) {
          setManualOriginQueue(false);
          if ((nextWave.originGauge ?? 0) >= 100) {
            const queuedRes = castManualOriginSpell(nextWave, currSave, statsRef.current);
            if (queuedRes.battle !== nextWave) {
              nextWave = queuedRes.battle;
              accumulateDamageBreakdown(queuedRes.damageBreakdown);
              soundEngine.playFanfare('origin');
              battleRef.current = nextWave;
              battleToCommit = nextWave;
              if (queuedRes.outcome === 'victory' && queuedRes.defeatedMonsterId) {
                settleBattleVictory(nextWave, currSave, queuedRes.defeatedMonsterId);
              }
              continue;
            }
          }
        }

        battleRef.current = nextWave;
        battleToCommit = nextWave;
        continue;
      }

      if (prevBattle.hero.hp <= 0 && prevBattle.waveTransitionMs <= 0) {
        setManualOriginQueue(false);
        const freshWave = createBattleState(currSave, 'farm');
        battleRef.current = freshWave;
        battleToCommit = freshWave;
        continue;
      }

      const res = stepBattle(prevBattle, currSave, 50, statsRef.current);
      accumulateDamageBreakdown(res.damageBreakdown);
      battleRef.current = res.battle;
      battleToCommit = res.battle;
      if (res.battle.activeVfx) {
        latestAllyVfx = res.battle.activeVfx;
      }

      if (res.outcome === 'victory' && res.defeatedMonsterId) {
        settleBattleVictory(prevBattle, currSave, res.defeatedMonsterId);
      } else if (res.outcome === 'defeat') {
        if (prevBattle.mode === 'exam') {
          if (prevBattle.examEpisodeId) {
            setExamDefeatEpId(prevBattle.examEpisodeId);
            break;
          } else {
            notify('시험 실패! 약점 속성과 펫을 정비하고 다시 도전해 보세요.');
          }
        } else if (prevBattle.mode === 'mock') {
          notify('⚔️ 모의 보스전 종료! 탐험 필드로 돌아갑니다.');
        } else if (prevBattle.mode === 'tower') {
          notify(
            `⏳ 무한 시계탑 ${prevBattle.towerFloor ?? 1}층에서 도전 종료! (최고 ${saveRef.current.infiniteTowerBestFloor}층)`
          );
        } else if (prevBattle.mode === 'boss_rush') {
          const s = bossRushSessionRef.current;
          notify(
            `⚔️ 보스 러시 Wave ${prevBattle.bossRushWave ?? 1} 종료 (돌파 ${s.clearedWaves}회 · 누적 +${s.gold.toLocaleString()}G · 정수 +${s.relicDust} · 카드 +${s.cards} · 최고 ${saveRef.current.bossRushBestWave ?? 0}W)`
          );
        }
      }
      }

      if (battleToCommit) {
        setBattle(battleToCommit);
      }
      if (onBattleTab && latestAllyVfx) {
        pulseCastingDeckSpell(latestAllyVfx);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [
    paused,
    notify,
    settleBattleVictory,
    setManualOriginQueue,
    queueCampusEvent,
    accumulateDamageBreakdown,
    pulseCastingDeckSpell,
  ]);

  // Manual-Only 6th-Job Origin Activation Handler (triggered strictly by user tap!)
  // - If an enemy is alive right now: casts immediately.
  // - If tapped during the split-second wave respawn transition at 2x speed: buffers that human tap for the incoming monster (or cancels if tapped again).
  const handleTriggerOrigin = useCallback(() => {
    if (paused) return;
    const prevBattle = battleRef.current;
    const currSave = saveRef.current;
    if (
      prevBattle.originSequence ||
      (prevBattle.originGauge ?? 0) < 100 ||
      prevBattle.hero.hp <= 0
    ) {
      return;
    }

    if (prevBattle.enemy.hp <= 0 || prevBattle.waveTransitionMs > 0) {
      setManualOriginQueue(!originQueuedRef.current);
      return;
    }

    setManualOriginQueue(false);
    const res = castManualOriginSpell(prevBattle, currSave, statsRef.current);
    if (res.battle === prevBattle) return;

    accumulateDamageBreakdown(res.damageBreakdown);
    battleRef.current = res.battle;
    setBattle(res.battle);
    pulseCastingDeckSpell(res.battle.activeVfx);
    soundEngine.playFanfare('origin');

    if (res.outcome === 'victory' && res.defeatedMonsterId) {
      settleBattleVictory(prevBattle, currSave, res.defeatedMonsterId);
    }
  }, [
    paused,
    settleBattleVictory,
    setManualOriginQueue,
    accumulateDamageBreakdown,
    pulseCastingDeckSpell,
  ]);

  // Derived next available story/exam CTA (v6.6: main stories strictly prioritized over side/bond stories)
  const nextReadyStory = useMemo(() => {
    const storyInput = {
      completedStories: heroCompletedStories,
      grade: heroGrade,
      zoneKills: saveZoneKills,
      level: heroLevel,
      lessonLevels: heroLessonLevels,
      teacherAffinity: heroTeacherAffinity,
      infiniteTowerBestFloor: saveTowerBestFloor,
    } as PlayerSaveState;
    for (const story of STORIES) {
      if (story.isSideStory) continue;
      const avail = getStoryAvailability(storyInput, story);
      if (avail.unlocked && !avail.completed) return story;
    }
    for (const story of STORIES) {
      if (!story.isSideStory) continue;
      const avail = getStoryAvailability(storyInput, story);
      if (avail.unlocked && !avail.completed) return story;
    }
    return null;
  }, [
    heroCompletedStories,
    heroGrade,
    saveZoneKills,
    heroLevel,
    heroLessonLevels,
    heroTeacherAffinity,
    saveTowerBestFloor,
  ]);

  const nextMainCtaLabel = useMemo(() => {
    const nextMain = STORIES.find(
      (s) => !s.isSideStory && !heroCompletedStories.includes(s.id)
    );
    if (!nextMain) {
      return `🗺️ ${heroGrade >= 3 ? '3학년 탐험' : heroGrade >= 2 ? '2학년 탐험' : '1학년 탐험'}`;
    }
    if (nextMain.requiresZoneKills) {
      const have = getEffectiveZoneKills(
        { zoneKills: saveZoneKills },
        nextMain.requiresZoneKills.zoneId
      );
      if (have < nextMain.requiresZoneKills.count) {
        return `📌 ${nextMain.code} · ${have}/${nextMain.requiresZoneKills.count}`;
      }
    }
    if (nextMain.requiresHeroLv && heroLevel < nextMain.requiresHeroLv) {
      return `📌 ${nextMain.code} · Lv.${heroLevel}/${nextMain.requiresHeroLv}`;
    }
    if (nextMain.requiresMaxLessonLv) {
      const bestLesson = Math.max(
        heroLessonLevels.fire ?? 0,
        heroLessonLevels.ice ?? 0,
        heroLessonLevels.earth ?? 0,
        heroLessonLevels.lightning ?? 0
      );
      if (bestLesson < nextMain.requiresMaxLessonLv) {
        return `📌 ${nextMain.code} · 수업 ${bestLesson}/${nextMain.requiresMaxLessonLv}`;
      }
    }
    return `📌 ${nextMain.code}`;
  }, [heroCompletedStories, heroGrade, saveZoneKills, heroLevel, heroLessonLevels]);

  const gradeLevelCap = getGradeLevelCap(save.grade);
  const isWaitingForPromotion = save.grade < 4 && save.level >= gradeLevelCap;

  const nextExpReq =
    save.level >= MAX_HERO_LEVEL
      ? expForNextStarlightMastery(save.starlightMasteryLv)
      : expForNextLevel(save.level);
  const expPct = Math.min(100, (save.exp / Math.max(1, nextExpReq)) * 100);

  const lessonElem = save.activeLesson.element;
  const lessonLv = save.lessonLevels[lessonElem] ?? 0;
  const maxLessonLv = getMaxLessonLevel(save.grade);
  const isLessonCapped = lessonLv >= maxLessonLv;
  const lessonNeed = isLessonCapped
    ? getSelfStudyDurationSec(save.grade)
    : getLessonDurationSec(lessonElem, lessonLv);
  const lessonPct = Math.min(
    100,
    (save.activeLesson.progressSec / Math.max(1, lessonNeed)) * 100
  );

  // Handlers
  const handleDialogueFinish = useCallback(() => {
    if (!activeDialogue) return;
    const { story, isClearCutscene } = activeDialogue;
    setActiveDialogue(null);

    if (isClearCutscene) {
      setManualOriginQueue(false);
      const fresh = createBattleState(saveRef.current, 'farm');
      battleRef.current = fresh;
      setBattle(fresh);
      return;
    }

    if (story.id === 'ep_0_1') {
      setSave((prev) => ({
        ...prev,
        completedStories: prev.completedStories.includes('ep_0_1')
          ? prev.completedStories
          : [...prev.completedStories, 'ep_0_1'],
      }));
      if (!saveRef.current.completedStories.includes('ep_0_2')) {
        const s2 = STORY_MAP.ep_0_2;
        setActiveDialogue({ story: s2, lines: s2.lines, showStarterPicker: true });
      }
      return;
    }

    if (story.examBossId) {
      setManualOriginQueue(false);
      const bossBattle = createBattleState(saveRef.current, 'exam', story.id);
      battleRef.current = bossBattle;
      setBattle(bossBattle);
      selectTab('battle');
      notify(`🎓 [${story.title}] 시험 보스전 시작!`);
      return;
    }

    const rewardGold = story.storyRewardGold ?? 60;
    const rewardCredits = story.storyRewardCredits ?? 0;
    const rewardMats = story.storyRewardMaterials;
    const alreadyDone = saveRef.current.completedStories.includes(story.id);
    if (!alreadyDone) {
      setSave((prev) => {
        if (prev.completedStories.includes(story.id)) return prev;
        const nextMaterials = { ...prev.materials };
        if (rewardMats) {
          for (const [matId, qty] of Object.entries(rewardMats)) {
            nextMaterials[matId] = (nextMaterials[matId] ?? 0) + qty;
          }
        }
        return {
          ...prev,
          gold: prev.gold + rewardGold,
          credits: prev.credits + rewardCredits,
          materials: nextMaterials,
          completedStories: [...prev.completedStories, story.id],
          currentZoneId:
            prev.autoAdvanceZone !== false
              ? story.unlocksZoneId ?? prev.currentZoneId
              : prev.currentZoneId,
        };
      });
      const matSummary = rewardMats
        ? Object.entries(rewardMats)
            .map(([id, qty]) => `${MATERIALS[id]?.name.split(' ')[0] ?? id} +${qty}`)
            .join(' · ')
        : '';
      const extra = [
        rewardCredits > 0 ? `+${rewardCredits}학점` : '',
        matSummary,
        story.bondBlessingLabel ? '✨영구 축복 획득' : '',
      ]
        .filter(Boolean)
        .join(' · ');
      notify(
        extra
          ? `💌 [${story.code}] 완료! (+${rewardGold}G · ${extra})`
          : `📖 [${story.code}] 감상 완료! (+${rewardGold}G)`
      );
    }
  }, [activeDialogue, notify, setManualOriginQueue, selectTab]);

  const handleChooseStarter = useCallback(
    (element: ElementType) => {
      const petId = STARTER_PET_BY_ELEMENT[element];
      const pet = PET_MAP[petId];
      setActiveDialogue(null);

      const prev = saveRef.current;
      const next: PlayerSaveState = {
        ...prev,
        starterElement: element,
        activePetId: petId,
        activePetIds: [petId, prev.activePetIds[1] ?? null],
        ownedPets: { ...prev.ownedPets, [petId]: { level: 1, exp: 0 } },
        petAffinity: { ...prev.petAffinity, [petId]: Math.max(10, prev.petAffinity?.[petId] ?? 0) },
        activeLesson: { element, progressSec: 0 },
        completedStories: prev.completedStories.includes('ep_0_2')
          ? prev.completedStories
          : [...prev.completedStories, 'ep_0_2'],
      };
      saveRef.current = next;
      setSave(next);
      const freshBattle = createBattleState(next, 'farm');
      battleRef.current = freshBattle;
      setBattle(freshBattle);
      const now = Date.now();
      lastSavedAtRef.current = now;
      persistSave(next, now);
      notify(`${ELEMENTS[element].emoji} ${pet.name}와 함께 루미아 1학년 시작!`);
    },
    [notify]
  );

  const handleRetreatSpecialBattle = useCallback(
    (targetZoneId?: string) => {
      const prevMode = battleRef.current.mode;
      if (prevMode === 'farm' && !targetZoneId) return;

      let nextSave = saveRef.current;
      let switchedZoneName: string | null = null;
      if (targetZoneId && isZoneUnlocked(nextSave, targetZoneId)) {
        nextSave = { ...nextSave, currentZoneId: targetZoneId };
        saveRef.current = nextSave;
        setSave(nextSave);
        switchedZoneName = ZONE_MAP[targetZoneId]?.name ?? '탐험 필드';
        const now = Date.now();
        resetFarmSessionPending();
        setFarmSession({
          startedAt: now,
          updatedAt: now,
          kills: 0,
          gold: 0,
          exp: 0,
          dmg: { heroSpell: 0, reaction: 0, pet: 0, striker: 0 },
        });
      }

      const destName =
        switchedZoneName ?? ZONE_MAP[nextSave.currentZoneId]?.name ?? '탐험 필드';

      setManualOriginQueue(false);
      const fresh = createBattleState(nextSave, 'farm');
      battleRef.current = fresh;
      setBattle(fresh);

      if (prevMode === 'boss_rush') {
        const s = bossRushSessionRef.current;
        notify(
          `⚔️ 보스 러시 종료 (돌파 ${s.clearedWaves}회 · 누적 +${s.gold.toLocaleString()}G · 정수 +${s.relicDust} · 카드 +${s.cards}) → ${destName} 복귀!`
        );
      } else if (prevMode === 'tower') {
        notify(`⏳ 무한 시계탑 도전을 마치고 ${destName}(으)로 복귀했습니다!`);
      } else if (prevMode === 'mock') {
        notify(`⚔️ 모의 보스전을 마치고 ${destName}(으)로 복귀했습니다!`);
      } else if (prevMode === 'exam') {
        notify(`🚪 시험을 중단하고 ${destName}(으)로 복귀했습니다!`);
      } else if (switchedZoneName) {
        notify(`🗺️ ${switchedZoneName}로 이동했습니다!`);
      }
    },
    [notify, setManualOriginQueue, resetFarmSessionPending]
  );

  const handleSelectZone = useCallback(
    (zoneId: string) => {
      const prev = saveRef.current;
      if (!isZoneUnlocked(prev, zoneId)) return;
      if (battleRef.current.mode !== 'farm') {
        handleRetreatSpecialBattle(zoneId);
        return;
      }
      const next: PlayerSaveState = { ...prev, currentZoneId: zoneId };
      saveRef.current = next;
      setSave(next);
      setManualOriginQueue(false);
      const fresh = createBattleState(next, 'farm', undefined, undefined, {
        hp: battleRef.current.hero.hp,
        mp: battleRef.current.hero.mp,
        spellCooldowns: battleRef.current.spellCooldowns,
        originGauge: battleRef.current.originGauge,
        originLockoutMs: battleRef.current.originLockoutMs,
      });
      battleRef.current = fresh;
      setBattle(fresh);
      const now = Date.now();
      resetFarmSessionPending();
      setFarmSession({
        startedAt: now,
        updatedAt: now,
        kills: 0,
        gold: 0,
        exp: 0,
        dmg: { heroSpell: 0, reaction: 0, pet: 0, striker: 0 },
      });
      notify(`🗺️ ${ZONE_MAP[zoneId]?.name ?? '탐험 필드'}로 이동했습니다!`);
    },
    [handleRetreatSpecialBattle, notify, setManualOriginQueue, resetFarmSessionPending]
  );

  const handleJumpToZoneFromVault = useCallback(
    (zoneId: string) => {
      if (!isZoneUnlocked(saveRef.current, zoneId)) return;
      if (battleRef.current.mode !== 'farm') {
        handleRetreatSpecialBattle(zoneId);
        selectTab('battle');
        return;
      }
      handleSelectZone(zoneId);
      selectTab('battle');
    },
    [handleRetreatSpecialBattle, handleSelectZone, selectTab]
  );

  const handleToggleAutoAdvanceZone = useCallback(() => {
    const nextVal = saveRef.current.autoAdvanceZone === false;
    setSave((prev) => ({
      ...prev,
      autoAdvanceZone: nextVal,
    }));
    soundEngine.playUiTap();
    notify(
      nextVal
        ? '🧭 새 사냥터 해금 시 자동 이동을 켰습니다.'
        : '🧭 새 사냥터 해금 시 현재 사냥터를 유지합니다.'
    );
  }, [notify]);

  const handleStartTower = useCallback(
    (startFloor?: number) => {
      const curr = saveRef.current;
      const unlocked = curr.grade >= 4 || curr.completedStories.includes('ep_3_5');
      if (!unlocked) {
        notify('🔒 3학년 졸업시험(Ch.3-5) 합격 후 무한 시계탑이 개방됩니다!');
        return;
      }
      const maxAllowed = Math.max(1, curr.infiniteTowerBestFloor + 1);
      const floor = Math.max(
        1,
        Math.min(maxAllowed, Math.floor(startFloor ?? maxAllowed))
      );
      const towerBattle = createBattleState(
        curr,
        'tower',
        undefined,
        undefined,
        undefined,
        floor
      );
      setManualOriginQueue(false);
      battleRef.current = towerBattle;
      setBattle(towerBattle);
      selectTab('battle');
      notify(
        towerBattle.towerTrial
          ? `⏳ 시계탑 ${floor}층 [${towerBattle.towerTrial.badge}] 도전 시작!`
          : `⏳ 무한 시계탑 ${floor}층 도전 시작!`
      );
    },
    [notify, setManualOriginQueue, selectTab]
  );

  const handleMockBoss = useCallback(
    (story: StoryEpisodeData) => {
      if (!story.examBossId || battleRef.current.mode !== 'farm') return;
      setManualOriginQueue(false);
      const bossBattle = createBattleState(saveRef.current, 'mock', story.id);
      battleRef.current = bossBattle;
      setBattle(bossBattle);
      selectTab('battle');
      notify(`⚔️ [${MONSTER_MAP[story.examBossId]?.name ?? story.title}] 모의전 즉시 돌입!`);
    },
    [notify, setManualOriginQueue, selectTab]
  );

  const handleStartBossRush = useCallback(
    (startWave = 1) => {
      const curr = saveRef.current;
      if (!isBossRushUnlocked(curr)) {
        notify('🔒 2학년 진급 후 차원 성식 보스 러시가 개방됩니다!');
        return;
      }
      if (battleRef.current.mode !== 'farm') return;
      const wave = Math.max(1, Math.min(BOSS_RUSH_MAX_WAVE, Math.floor(startWave)));
      bossRushSessionRef.current = {
        startWave: wave,
        clearedWaves: 0,
        gold: 0,
        relicDust: 0,
        cards: 0,
      };
      const brBattle = createBattleState(
        curr,
        'boss_rush',
        undefined,
        undefined,
        undefined,
        undefined,
        wave
      );
      setManualOriginQueue(false);
      battleRef.current = brBattle;
      setBattle(brBattle);
      selectTab('battle');
      const cfg = getBossRushWaveConfig(wave);
      notify(`⚔️ 보스 러시 Wave ${wave} [${cfg.name}] 출격!`);
    },
    [notify, setManualOriginQueue, selectTab]
  );

  const handleEquipMonsterCard = useCallback(
    (slot: MonsterCardSlot, monsterId: string | null) => {
      if (monsterId !== null) {
        const card = MONSTER_CARD_MAP[monsterId];
        if (!card || card.slot !== slot) return;
      }
      setSave((prev) => ({
        ...prev,
        equippedMonsterCards: {
          weapon: prev.equippedMonsterCards?.weapon ?? null,
          armor: prev.equippedMonsterCards?.armor ?? null,
          accessory: prev.equippedMonsterCards?.accessory ?? null,
          [slot]: monsterId,
        },
      }));
      soundEngine.playUiTap();
      if (monsterId && MONSTER_CARD_MAP[monsterId]) {
        notify(`🃏 [${MONSTER_CARD_MAP[monsterId].title}] 장착 완료!`);
      } else {
        notify('🃏 마물 카드 장착을 해제했습니다.');
      }
    },
    [notify]
  );

  const handleAutoEquipMonsterCards = useCallback(() => {
    const curr = saveRef.current;
    const isBossBattle = battleRef.current.enemy.isBoss && battleRef.current.mode !== 'farm';
    const targetEl: ElementType = isBossBattle
      ? battleRef.current.enemy.element
      : ZONE_MAP[curr.currentZoneId]?.dominantElements[0] ?? 'fire';
    const nextCards = buildRecommendedMonsterCards(curr, targetEl, isBossBattle);
    const equippedCount = Object.values(nextCards).filter(Boolean).length;
    if (equippedCount === 0) {
      notify('🃏 장착할 보유 마물 카드가 아직 없습니다.');
      return;
    }
    const nextSave: PlayerSaveState = {
      ...curr,
      equippedMonsterCards: nextCards,
    };
    saveRef.current = nextSave;
    setSave(nextSave);
    soundEngine.playUiTap();
    notify(
      `✨ [${ELEMENTS[targetEl].emoji}${ELEMENTS[targetEl].label} ${
        isBossBattle ? '보스전' : '사냥터'
      }] 최적 마물 카드 ${equippedCount}소켓 자동 장착 완료!`
    );
  }, [notify]);

  const handleToggleStriker = useCallback(
    (classmateId: ClassmateId) => {
      const curr = saveRef.current;
      const alreadyActive = curr.activeStrikerClassmateId === classmateId;
      if (!alreadyActive && !isClassmateStrikerUnlocked(curr, classmateId)) {
        notify(`🔒 ${CLASSMATES[classmateId].name}와(과) 합동 스터디 Lv.1 달성 후 동행할 수 있습니다.`);
        return;
      }
      const nextId: ClassmateId | null = alreadyActive ? null : classmateId;
      const nextSave: PlayerSaveState = {
        ...curr,
        activeStrikerClassmateId: nextId,
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      setBattle((prevB) => {
        const updated: BattleState = {
          ...prevB,
          activeStrikerId: nextId,
          strikerCooldownTurns:
            nextId === null
              ? 0
              : prevB.activeStrikerId === nextId
                ? prevB.strikerCooldownTurns ?? 0
                : 0,
        };
        battleRef.current = updated;
        return updated;
      });
      soundEngine.playUiTap();
      notify(
        nextId
          ? `⚔️ ${CLASSMATES[nextId].name}이(가) 전투 스트라이커로 동행합니다!`
          : `⚔️ ${CLASSMATES[classmateId].name} 스트라이커 동행을 해제했습니다.`
      );
    },
    [notify]
  );

  const handleSelectLesson = useCallback(
    (element: ElementType) => {
      setSave((prev) => {
        const prevElem = prev.activeLesson.element;
        const nextProgMap = {
          ...prev.lessonProgressByElement,
          [prevElem]: prev.activeLesson.progressSec,
        };
        const restoredProg =
          prevElem === element ? prev.activeLesson.progressSec : nextProgMap[element] ?? 0;
        return {
          ...prev,
          lessonProgressByElement: nextProgMap,
          activeLesson: {
            element,
            progressSec: restoredProg,
          },
        };
      });
      notify(`${TEACHERS[element].name}의 교실 수업을 시작합니다!`);
    },
    [notify]
  );

  const handleGiftTeacher = useCallback(
    (teacherId: TeacherId, qty = 1) => {
      const prev = saveRef.current;
      const giftId = TEACHERS[teacherId].favoriteGiftId ?? 'mat_herb';
      const have = prev.materials[giftId] ?? 0;
      const currAff = prev.teacherAffinity[teacherId] ?? 0;
      if (have <= 0 || currAff >= 100) return;

      const maxUseful = Math.ceil((100 - currAff) / 12);
      const actualQty = Math.max(1, Math.min(qty, have, maxUseful));

      setSave((s) => ({
        ...s,
        materials: {
          ...s.materials,
          [giftId]: Math.max(0, (s.materials[giftId] ?? 0) - actualQty),
        },
        teacherAffinity: {
          ...s.teacherAffinity,
          [teacherId]: Math.min(100, (s.teacherAffinity[teacherId] ?? 0) + actualQty * 12),
        },
      }));
      notify(`💝 ${TEACHERS[teacherId].name}에게 선물 ×${actualQty}! 호감도 상승!`);
    },
    [notify]
  );

  const handleUpgradeSpell = useCallback(
    (spellId: string, maxSteps = 1) => {
      let appliedSteps = 0;
      let nextLv = 0;
      let topBreak = 0;
      setSave((prev) => {
        appliedSteps = 0;
        nextLv = 0;
        topBreak = 0;
        if (!isSpellUnlocked(prev, spellId)) return prev;
        const plan = computeBulkSpellUpgrade(prev, spellId, maxSteps);
        if (plan.steps <= 0) return prev;
        appliedSteps = plan.steps;
        nextLv = plan.nextLv;
        if (plan.breakthroughs.length > 0) {
          topBreak = plan.breakthroughs[plan.breakthroughs.length - 1];
        }
        const nextSave: PlayerSaveState = {
          ...prev,
          credits: prev.credits - plan.totalCredits,
          gold: prev.gold - plan.totalGold,
          materials: {
            ...prev.materials,
            item_scroll: (prev.materials.item_scroll ?? 0) - plan.totalScrolls,
          },
          spellLevels: { ...prev.spellLevels, [spellId]: plan.nextLv },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;
      soundEngine.playFanfare('levelup');
      const spName = SPELL_MAP[spellId]?.name ?? '마법';
      const bonusPct = Math.round((getSpellLevelMultiplier(nextLv) - 1) * 100);
      if (topBreak > 0) {
        const breakDesc =
          topBreak >= 50
            ? '방어 관통 +15% 마스터 개방!'
            : topBreak >= 30
              ? '치명타 피해 +15%p 개방!'
              : topBreak >= 20
                ? '상태이상 확률 +8%p · 마스터 연출 개방!'
                : '치명타 확률 +4%p · 중급 연출 개방!';
        notify(`🌟 [${spName}] Lv.${nextLv} 코어 돌파! (+${bonusPct}% · ${breakDesc})`);
      } else {
        notify(`✨ [${spName}] Lv.${nextLv} 강화 완료! (누적 위력 +${bonusPct}%)`);
      }
    },
    [notify]
  );

  const handleUpgradePassive = useCallback(
    (passiveId: string, maxSteps = 1) => {
      const skill = PASSIVE_MAP[passiveId];
      if (!skill) return;
      let appliedSteps = 0;
      let nextLv = 0;
      setSave((prev) => {
        appliedSteps = 0;
        nextLv = 0;
        if (prev.grade < skill.unlockGrade) return prev;
        const plan = computeBulkPassiveUpgrade(prev, passiveId, maxSteps);
        if (plan.steps <= 0) return prev;
        appliedSteps = plan.steps;
        nextLv = plan.nextLv;
        const nextSave: PlayerSaveState = {
          ...prev,
          credits: prev.credits - plan.totalCredits,
          gold: prev.gold - plan.totalGold,
          materials: {
            ...prev.materials,
            item_scroll: (prev.materials.item_scroll ?? 0) - plan.totalScrolls,
          },
          passiveLevels: { ...(prev.passiveLevels ?? {}), [passiveId]: plan.nextLv },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;
      soundEngine.playFanfare('levelup');
      notify(`📖 [패시브 · ${skill.name}] Lv.${nextLv} 달성! (${skill.formatEffect(nextLv)})`);
    },
    [notify]
  );

  const handleDecodeScroll = useCallback(
    (spellId: string) => {
      const prev = saveRef.current;
      const check = canDecodeScroll(prev, spellId);
      if (!check.ok) {
        if (check.reason) notify(check.reason);
        return;
      }
      const sp = SPELL_MAP[spellId];
      if (!sp?.requiresScrollDecode) return;
      const req = sp.requiresScrollDecode;

      setSave((s) => ({
        ...s,
        gold: s.gold - req.costGold,
        materials: {
          ...s.materials,
          item_scroll: (s.materials.item_scroll ?? 0) - req.costScrolls,
          [req.costMaterialId]: (s.materials[req.costMaterialId] ?? 0) - req.costMaterialQty,
        },
        decodedScrollIds: Array.from(new Set([...s.decodedScrollIds, spellId])),
        spellLevels: { ...s.spellLevels, [spellId]: s.spellLevels[spellId] ?? 1 },
      }));
      soundEngine.playFanfare('victory');
      notify(
        sp.tier === 4
          ? `✦ Tier-4 초월 각성 대마법 [${sp.name}] 해독 완료! 마법 덱에 장착해 보세요!`
          : sp.tier === 3
            ? `✦ Tier-3 대마법 궁극기 [${sp.name}] 해독 완료! 마법 덱에 장착해 보세요!`
            : `📜 Tier-2 고대 비기 [${sp.name}] 해독 완료! 마법 덱에 장착해 보세요!`
      );
    },
    [notify]
  );

  const handleEquipSpellSlot = useCallback(
    (slotIndex: number, spellId: string) => {
      const sp = SPELL_MAP[spellId];
      // Strictly forbid placing 6th-Job Origin skills into auto slots 1..4!
      if (!sp || sp.isOrigin) return;
      setSave((prev) => {
        const nextDeck = [...prev.equippedSpells];
        const existingIdx = nextDeck.indexOf(spellId);
        if (existingIdx >= 0 && existingIdx !== slotIndex) {
          const tmp = nextDeck[slotIndex];
          nextDeck[slotIndex] = spellId;
          nextDeck[existingIdx] = tmp;
        } else {
          nextDeck[slotIndex] = spellId;
        }
        return { ...prev, equippedSpells: nextDeck };
      });
      notify(`${slotIndex + 1}번 슬롯에 [${sp.name}] 장착!`);
    },
    [notify]
  );

  const handleEquipOriginSpell = useCallback(
    (spellId: string) => {
      const sp = SPELL_MAP[spellId];
      if (!sp || !sp.isOrigin || !isOriginSystemUnlocked(saveRef.current)) return;
      setSave((prev) => ({
        ...prev,
        equippedOriginSpell: spellId,
        spellLevels: { ...prev.spellLevels, [spellId]: prev.spellLevels[spellId] ?? 1 },
      }));
      notify(`🌟 제5슬롯 수동 오리진에 [${sp.name}] 배치 완료!`);
    },
    [notify]
  );

  const handleCycleSlotCondition = useCallback(
    (slotIndex: number) => {
      const prevCond = saveRef.current.slotConditions[slotIndex] ?? 'default';
      const nextIdx = (SLOT_CONDITION_CYCLE.indexOf(prevCond) + 1) % SLOT_CONDITION_CYCLE.length;
      const nextCond = SLOT_CONDITION_CYCLE[nextIdx];
      setSave((prev) => {
        const next = [...prev.slotConditions];
        while (next.length < 4) next.push('default');
        next[slotIndex] = nextCond;
        return { ...prev, slotConditions: next };
      });
      notify(`${slotIndex + 1}번 슬롯 AI 조건: ${CONDITION_TOAST[nextCond]}`);
    },
    [notify]
  );

  const handleChangeAutoMode = useCallback((mode: AutoDeckMode) => {
    setSave((prev) => ({ ...prev, autoDeckMode: mode }));
  }, []);

  const handleSavePreset = useCallback(
    (presetIndex: number) => {
      const curr = saveRef.current;
      const zoneShort = ZONE_MAP[curr.currentZoneId]?.name.split('. ')[1] ?? `프리셋 ${presetIndex + 1}`;
      const preset: DeckPreset = {
        name: `${presetIndex + 1}·${zoneShort.slice(0, 4)}`,
        equippedSpells: [...curr.equippedSpells],
        equippedOriginSpell: curr.equippedOriginSpell,
        slotConditions: [...curr.slotConditions],
        autoDeckMode: curr.autoDeckMode,
        activePetIds: [curr.activePetIds[0], curr.activePetIds[1]],
        staffId: curr.equippedGear.staff,
        accessoryId: curr.equippedGear.accessory,
      };
      setSave((prev) => {
        const nextPresets = [...prev.deckPresets];
        while (nextPresets.length < 3) nextPresets.push(null);
        nextPresets[presetIndex] = preset;
        return { ...prev, deckPresets: nextPresets };
      });
      notify(`💾 프리셋 ${presetIndex + 1}에 현재 덱·오리진·펫·장비를 저장했습니다!`);
    },
    [notify]
  );

  const handleLoadPreset = useCallback(
    (presetIndex: number) => {
      const curr = saveRef.current;
      const preset = curr.deckPresets[presetIndex];
      if (!preset) return;

      const mainPet = preset.activePetIds[0] && curr.ownedPets[preset.activePetIds[0]]
        ? preset.activePetIds[0]
        : curr.activePetIds[0];
      const subPet =
        curr.grade >= 2 &&
        preset.activePetIds[1] &&
        preset.activePetIds[1] !== mainPet &&
        curr.ownedPets[preset.activePetIds[1]]
          ? preset.activePetIds[1]
          : curr.activePetIds[1];

      const nextGear = { ...curr.equippedGear };
      if (preset.staffId && curr.ownedGearIds.includes(preset.staffId)) {
        nextGear.staff = preset.staffId;
      }
      if (preset.accessoryId && curr.ownedGearIds.includes(preset.accessoryId)) {
        nextGear.accessory = preset.accessoryId;
      }

      const nextOrigin =
        preset.equippedOriginSpell &&
        SPELL_MAP[preset.equippedOriginSpell]?.isOrigin &&
        isSpellUnlocked(curr, preset.equippedOriginSpell)
          ? preset.equippedOriginSpell
          : curr.equippedOriginSpell;

      const nextSave: PlayerSaveState = {
        ...curr,
        equippedSpells: preset.equippedSpells
          .filter((id) => !SPELL_MAP[id]?.isOrigin && isSpellUnlocked(curr, id))
          .slice(0, 4),
        equippedOriginSpell: nextOrigin,
        slotConditions: [...preset.slotConditions],
        autoDeckMode: preset.autoDeckMode,
        activePetId: mainPet,
        activePetIds: [mainPet, subPet],
        equippedGear: nextGear,
      };
      if (nextSave.equippedSpells.length === 0) {
        nextSave.equippedSpells = curr.equippedSpells;
      }

      saveRef.current = nextSave;
      setSave(nextSave);
      setBattle((b) => ({
        ...b,
        pet:
          mainPet && PET_MAP[mainPet]
            ? {
                id: mainPet,
                name: PET_MAP[mainPet].name,
                element: PET_MAP[mainPet].element,
                sprite: PET_MAP[mainPet].sprite,
                atb: b.pet?.id === mainPet ? b.pet.atb : 20,
              }
            : null,
        subPet:
          subPet && PET_MAP[subPet]
            ? {
                id: subPet,
                name: PET_MAP[subPet].name,
                element: PET_MAP[subPet].element,
                sprite: PET_MAP[subPet].sprite,
                atb: b.subPet?.id === subPet ? b.subPet.atb : 12,
              }
            : null,
      }));
      notify(`📂 [${preset.name}] 프리셋 일괄 적용 완료!`);
    },
    [notify]
  );

  const handleRenamePreset = useCallback(
    (presetIndex: number, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setSave((prev) => {
        const existing = prev.deckPresets[presetIndex];
        if (!existing) return prev;
        const nextPresets = [...prev.deckPresets];
        nextPresets[presetIndex] = { ...existing, name: trimmed };
        return { ...prev, deckPresets: nextPresets };
      });
      notify(`✏️ 프리셋 이름을 [${trimmed}](으)로 변경했습니다!`);
    },
    [notify]
  );

  const handleAutoRecommendDeck = useCallback(
    (overrideBossId?: string, explicitTowerFloor?: number) => {
      const curr = saveRef.current;
      const towerFloor =
        explicitTowerFloor ??
        (battleRef.current.mode === 'tower' ? battleRef.current.towerFloor : undefined);
      const rec = buildRecommendedDeck(curr, { overrideBossId, towerFloor });
      const [bestMain, bestSub] = rec.activePetIds;

      const nextGear = rec.recommendedGear
        ? { ...curr.equippedGear, ...rec.recommendedGear }
        : rec.staffId
          ? { ...curr.equippedGear, staff: rec.staffId }
          : curr.equippedGear;
      const nextCards = rec.recommendedCards ?? curr.equippedMonsterCards;
      const nextStrikerId =
        rec.recommendedStrikerId !== undefined &&
        (rec.recommendedStrikerId === null ||
          isClassmateStrikerUnlocked(curr, rec.recommendedStrikerId))
          ? rec.recommendedStrikerId
          : curr.activeStrikerClassmateId;

      const nextSave: PlayerSaveState = {
        ...curr,
        equippedSpells: rec.equippedSpells,
        equippedOriginSpell: rec.equippedOriginSpell ?? curr.equippedOriginSpell,
        slotConditions: rec.slotConditions,
        activePetId: bestMain,
        activePetIds: [bestMain, bestSub],
        equippedGear: nextGear,
        equippedMonsterCards: nextCards,
        activeStrikerClassmateId: nextStrikerId,
      };

      saveRef.current = nextSave;
      setSave(nextSave);
      setBattle((b) => ({
        ...b,
        activeStrikerId: nextStrikerId,
        strikerCooldownTurns:
          nextStrikerId && b.activeStrikerId === nextStrikerId
            ? b.strikerCooldownTurns
            : nextStrikerId
              ? 3
              : 0,
        pet:
          bestMain && PET_MAP[bestMain]
            ? {
                id: bestMain,
                name: PET_MAP[bestMain].name,
                element: PET_MAP[bestMain].element,
                sprite: PET_MAP[bestMain].sprite,
                atb: b.pet?.id === bestMain ? b.pet.atb : 20,
              }
            : null,
        subPet:
          bestSub && PET_MAP[bestSub]
            ? {
                id: bestSub,
                name: PET_MAP[bestSub].name,
                element: PET_MAP[bestSub].element,
                sprite: PET_MAP[bestSub].sprite,
                atb: b.subPet?.id === bestSub ? b.subPet.atb : 12,
              }
            : null,
      }));
      const cardCount = Object.values(nextCards ?? {}).filter(Boolean).length;
      const strikerTag = nextStrikerId ? ` · 스트라이커 ${CLASSMATES[nextStrikerId].name}` : '';
      notify(
        `✨ [${rec.targetLabel}] 맞춤 풀세트 추천 완료! (덱·5장비·카드${cardCount}·펫${strikerTag} · ${ELEMENTS[rec.counterElement].emoji}${ELEMENTS[rec.counterElement].label})`
      );
    },
    [notify]
  );

  const handleSelectPet = useCallback(
    (petId: string, slot: 0 | 1 = 0) => {
      const curr = saveRef.current;
      if (!curr.ownedPets[petId]) return;
      if (slot === 1 && curr.grade < 2) return;

      let mainPet = curr.activePetIds[0] ?? curr.activePetId;
      let subPet = curr.grade >= 2 ? curr.activePetIds[1] : null;

      if (slot === 0) {
        if (subPet === petId) subPet = mainPet;
        mainPet = petId;
      } else {
        if (mainPet === petId) return;
        subPet = subPet === petId ? null : petId;
      }

      const next: PlayerSaveState = {
        ...curr,
        activePetId: mainPet,
        activePetIds: [mainPet, subPet],
      };
      saveRef.current = next;
      setSave(next);

      setBattle((b) => ({
        ...b,
        pet:
          mainPet && PET_MAP[mainPet]
            ? {
                id: mainPet,
                name: PET_MAP[mainPet].name,
                element: PET_MAP[mainPet].element,
                sprite: PET_MAP[mainPet].sprite,
                atb: b.pet?.id === mainPet ? b.pet.atb : 20,
              }
            : null,
        subPet:
          subPet && PET_MAP[subPet]
            ? {
                id: subPet,
                name: PET_MAP[subPet].name,
                element: PET_MAP[subPet].element,
                sprite: PET_MAP[subPet].sprite,
                atb: b.subPet?.id === subPet ? b.subPet.atb : 12,
              }
            : null,
      }));
      notify(
        slot === 0
          ? `🐾 ${PET_MAP[petId]?.name}이(가) 메인 파트너로 동행합니다!`
          : subPet
            ? `🐾 ${PET_MAP[subPet]?.name}이(가) 보조 파트너로 합류했습니다!`
            : '보조 파트너 배치를 해제했습니다.'
      );
    },
    [notify]
  );

  const handleRecruitPet = useCallback(
    (petId: string) => {
      const curr = saveRef.current;
      const pet = PET_MAP[petId];
      if (!pet || curr.ownedPets[petId] || pet.grade > curr.grade) return;

      const check = canRecruitPet(curr, petId);
      if (!check.ok) {
        if (check.reason) notify(check.reason);
        return;
      }

      const isStoryRecruit = Boolean(pet.recruitStoryId);
      const reqGold = pet.recruitGold ?? 220;
      const nextMaterials = { ...curr.materials };
      if (!check.freeByLesson && pet.recruitMaterials) {
        for (const [matId, qty] of Object.entries(pet.recruitMaterials)) {
          nextMaterials[matId] = Math.max(0, (nextMaterials[matId] ?? 0) - qty);
        }
      }

      const nextMain = curr.activePetIds[0] ?? curr.activePetId ?? petId;
      const nextSub =
        curr.grade >= 2 && nextMain !== petId && !curr.activePetIds[1]
          ? petId
          : curr.activePetIds[1];

      const nextSave: PlayerSaveState = {
        ...curr,
        gold: check.freeByLesson ? curr.gold : Math.max(0, curr.gold - reqGold),
        materials: nextMaterials,
        ownedPets: {
          ...curr.ownedPets,
          [petId]: isStoryRecruit ? { level: 50, exp: 0 } : { level: 1, exp: 0 },
        },
        petAffinity: {
          ...curr.petAffinity,
          [petId]: isStoryRecruit
            ? Math.max(60, curr.petAffinity?.[petId] ?? 0)
            : Math.max(10, curr.petAffinity?.[petId] ?? 0),
        },
        activePetId: nextMain,
        activePetIds: [nextMain, nextSub],
      };

      saveRef.current = nextSave;
      setSave(nextSave);
      setBattle((b) => ({
        ...b,
        pet:
          nextMain && PET_MAP[nextMain]
            ? {
                id: nextMain,
                name: PET_MAP[nextMain].name,
                element: PET_MAP[nextMain].element,
                sprite: PET_MAP[nextMain].sprite,
                atb: b.pet?.id === nextMain ? b.pet.atb : 20,
              }
            : null,
        subPet:
          nextSub && PET_MAP[nextSub]
            ? {
                id: nextSub,
                name: PET_MAP[nextSub].name,
                element: PET_MAP[nextSub].element,
                sprite: PET_MAP[nextSub].sprite,
                atb: b.subPet?.id === nextSub ? b.subPet.atb : 12,
              }
            : null,
      }));

      if (isStoryRecruit) {
        soundEngine.playFanfare('victory');
        notify(`☁️ 천상 환수 [${pet.name} Lv.50 · 교감 60] 영입 완료!`);
      } else {
        notify(`🐾 새 파트너 펫 [${pet.name}] 합류!`);
      }
    },
    [notify]
  );

  const handleFeedPet = useCallback(
    (petId: string, maxQty = 1) => {
      const pet = PET_MAP[petId];
      if (!pet) return;

      let fedCount = 0;
      let finalLv = 0;
      let finalAff = 0;
      let leveledUp = 0;
      let affLvBefore = 0;
      let affLvAfter = 0;

      setSave((prev) => {
        fedCount = 0;
        finalLv = 0;
        finalAff = 0;
        leveledUp = 0;
        affLvBefore = 0;
        affLvAfter = 0;
        if (!prev.ownedPets[petId]) return prev;
        const plan = computeBulkPetFeed(prev, petId, maxQty);
        if (plan.count <= 0) return prev;
        fedCount = plan.count;
        finalLv = plan.level;
        finalAff = plan.affinity;
        leveledUp = plan.leveledUp;
        affLvBefore = plan.affLvBefore;
        affLvAfter = plan.affLvAfter;
        const base = ensureDailyReset(prev);
        const nextSave: PlayerSaveState = {
          ...base,
          materials: {
            ...base.materials,
            item_pet_treat: Math.max(0, (base.materials.item_pet_treat ?? 0) - plan.count),
          },
          ownedPets: {
            ...base.ownedPets,
            [petId]: { level: plan.level, exp: plan.exp },
          },
          petAffinity: {
            ...base.petAffinity,
            [petId]: plan.affinity,
          },
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + plan.count,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (fedCount <= 0) return;

      if (leveledUp > 0 || affLvAfter > affLvBefore) {
        soundEngine.playFanfare('levelup');
        notify(
          affLvAfter > affLvBefore
            ? `💗 ${pet.name} 비스킷 ×${fedCount}! 교감 Lv.${affLvAfter} 달성! 영구 유대 상승 (Lv.${finalLv})`
            : `🎉 ${pet.name} 비스킷 ×${fedCount}! Lv.${finalLv} 성장 (+${leveledUp}Lv · 교감 ${finalAff}/100)`
        );
      } else {
        notify(
          `🍪 ${pet.name} 간식 ×${fedCount}! (교감 ${finalAff}/100 · Lv.${finalLv})`
        );
      }
    },
    [notify]
  );

  const handleAwakenPet = useCallback(
    (petId: string) => {
      const curr = saveRef.current;
      const pet = PET_MAP[petId];
      const check = canAwakenPet(curr, petId);
      if (!pet || !pet.awakeningCost || !check.ok) {
        if (check.reason) notify(check.reason);
        return;
      }
      const c = pet.awakeningCost;
      const srcId = pet.awakensFromPetId;
      let mainPet = curr.activePetIds[0] ?? curr.activePetId;
      let subPet = curr.grade >= 2 ? curr.activePetIds[1] : null;
      if (srcId && mainPet === srcId) {
        mainPet = petId;
      } else if (srcId && subPet === srcId) {
        subPet = petId;
      } else if (!mainPet) {
        mainPet = petId;
      }

      const base = ensureDailyReset(curr);
      const nextSave: PlayerSaveState = {
        ...base,
        gold: base.gold - c.gold,
        materials: {
          ...base.materials,
          mat_star_crystal: (base.materials.mat_star_crystal ?? 0) - c.starCrystals,
          mat_clock_gear: (base.materials.mat_clock_gear ?? 0) - c.clockGears,
          item_scroll: (base.materials.item_scroll ?? 0) - c.scrolls,
        },
        ownedPets: {
          ...base.ownedPets,
          [petId]: { level: 50, exp: 0 },
        },
        petAffinity: {
          ...base.petAffinity,
          [petId]: 100,
        },
        activePetId: mainPet,
        activePetIds: [mainPet, subPet],
        dailyStats: {
          ...base.dailyStats,
          enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + 1,
        },
      };

      saveRef.current = nextSave;
      setSave(nextSave);
      setBattle((b) => ({
        ...b,
        pet:
          mainPet && PET_MAP[mainPet]
            ? {
                id: mainPet,
                name: PET_MAP[mainPet].name,
                element: PET_MAP[mainPet].element,
                sprite: PET_MAP[mainPet].sprite,
                atb: b.pet?.id === mainPet ? b.pet.atb : 20,
              }
            : null,
        subPet:
          subPet && PET_MAP[subPet]
            ? {
                id: subPet,
                name: PET_MAP[subPet].name,
                element: PET_MAP[subPet].element,
                sprite: PET_MAP[subPet].sprite,
                atb: b.subPet?.id === subPet ? b.subPet.atb : 12,
              }
            : null,
      }));
      soundEngine.playFanfare('victory');
      notify(`🌟 성좌 초월 각성 성공! [${pet.name} Lv.50] 강림! (도감 화보 & 성좌 오라 개방!)`);
    },
    [notify]
  );

  const handleEngraveGear = useCallback(
    (gearId: string, lockedIndices: number[], usePureGold = false) => {
      const curr = saveRef.current;
      const item = GEAR_MAP[gearId];
      if (!item || !isGearEngravable(curr, item)) return;
      const existingLines = curr.gearEngravings?.[gearId];
      const cleanLocks =
        existingLines && existingLines.length === 3
          ? Array.from(new Set(lockedIndices.filter((i) => i === 0 || i === 1 || i === 2))).slice(0, 2)
          : [];
      const cost = getGearEngravingCost(item.grade ?? 3, cleanLocks.length);
      const pureGoldCost = getDiscountedPureGoldEngravingCost(curr, item.grade ?? 3, cleanLocks.length).gold;
      if (usePureGold) {
        if (curr.gold < pureGoldCost) return;
      } else if (
        curr.gold < cost.gold ||
        (curr.materials.mat_star_crystal ?? 0) < cost.starCrystals ||
        (curr.materials.mat_clock_gear ?? 0) < cost.clockGears ||
        (curr.materials.item_scroll ?? 0) < cost.scrolls
      ) {
        return;
      }

      const nextLines = rollGearEngravings(item.grade ?? 3, existingLines, cleanLocks);
      const base = ensureDailyReset(curr);
      const nextSave: PlayerSaveState = {
        ...base,
        gold: base.gold - (usePureGold ? pureGoldCost : cost.gold),
        materials: usePureGold
          ? base.materials
          : {
              ...base.materials,
              mat_star_crystal: (base.materials.mat_star_crystal ?? 0) - cost.starCrystals,
              mat_clock_gear: (base.materials.mat_clock_gear ?? 0) - cost.clockGears,
              item_scroll: (base.materials.item_scroll ?? 0) - cost.scrolls,
            },
        gearEngravings: {
          ...(base.gearEngravings ?? {}),
          [gearId]: nextLines,
        },
        dailyStats: {
          ...base.dailyStats,
          enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + 1,
        },
      };

      saveRef.current = nextSave;
      setSave(nextSave);
      const hasSS = nextLines.some((l) => l.tier === 'SS');
      soundEngine.playFanfare(hasSS ? 'victory' : 'levelup');
      const tierTag = nextLines.map((l) => l.tier).join(' · ');
      notify(
        hasSS
          ? `🌟 [${item.name}] SS 신화 별빛 각인 출현! (${tierTag})`
          : `✦ [${item.name}] 별빛 3줄 각인 완료! (${tierTag})`
      );
    },
    [notify]
  );

  const handleBuyOrEquipGear = useCallback(
    (gearId: string) => {
      const curr = saveRef.current;
      const item = GEAR_MAP[gearId];
      if (!item) return;
      const owned = curr.ownedGearIds.includes(gearId);
      if (owned) {
        setSave((prev) => ({
          ...prev,
          equippedGear: { ...prev.equippedGear, [item.slot]: gearId },
        }));
        notify(`🎒 [${item.name}] 착용 완료!`);
        return;
      }

      if ((item.grade ?? 1) > curr.grade) return;
      if (item.requiresStoryId && !curr.completedStories.includes(item.requiresStoryId)) return;
      const matHave = item.costMaterialId ? curr.materials[item.costMaterialId] ?? 0 : 999;
      if (curr.gold < item.costGold || (item.costMaterialQty && matHave < item.costMaterialQty)) {
        return;
      }
      setSave((prev) => {
        const nextMats = { ...prev.materials };
        if (item.costMaterialId && item.costMaterialQty) {
          nextMats[item.costMaterialId] =
            (nextMats[item.costMaterialId] ?? 0) - item.costMaterialQty;
        }
        return {
          ...prev,
          gold: prev.gold - item.costGold,
          materials: nextMats,
          ownedGearIds: [...prev.ownedGearIds, gearId],
          equippedGear: { ...prev.equippedGear, [item.slot]: gearId },
        };
      });
      notify(`✨ [${item.name}] 제작 및 자동 착용!`);
    },
    [notify]
  );

  const handleEnhanceGear = useCallback(
    (gearId: string) => {
      const curr = saveRef.current;
      const item = GEAR_MAP[gearId];
      if (!item || !curr.ownedGearIds.includes(gearId)) return;
      const enhLv = curr.gearEnhancements[gearId] ?? 0;
      const maxEnhLv = getMaxGearEnhanceLevel(curr.grade);
      if (enhLv >= maxEnhLv) return;
      const cost = getDiscountedGearEnhanceCost(curr, item, enhLv);
      if (curr.gold < cost.gold || (curr.materials[cost.materialId] ?? 0) < cost.materialQty) {
        return;
      }
      setSave((prev) => {
        const base = ensureDailyReset(prev);
        return {
          ...base,
          gold: base.gold - cost.gold,
          materials: {
            ...base.materials,
            [cost.materialId]: (base.materials[cost.materialId] ?? 0) - cost.materialQty,
          },
          gearEnhancements: { ...base.gearEnhancements, [gearId]: enhLv + 1 },
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + 1,
          },
        };
      });
      soundEngine.playFanfare('levelup');
      notify(
        enhLv >= 5
          ? `✦ [${item.name} +${enhLv + 1}] 신화 마력 세공 성공! 기본 스탯 +10%!`
          : `🔨 [${item.name} +${enhLv + 1}] 마력 세공 성공! 기본 스탯 +10%!`
      );
    },
    [notify]
  );

  const handleEnhanceGearBulk = useCallback(
    (gearId: string, maxSteps = 10) => {
      const item = GEAR_MAP[gearId];
      if (!item) return;
      let appliedSteps = 0;
      let fromLv = 0;
      let toLv = 0;
      let spentGold = 0;
      setSave((prev) => {
        appliedSteps = 0;
        fromLv = 0;
        toLv = 0;
        spentGold = 0;
        if (!prev.ownedGearIds.includes(gearId)) return prev;
        const base = ensureDailyReset(prev);
        const freshPlan = computeBulkGearEnhance(base, gearId, maxSteps);
        if (freshPlan.steps <= 0) return prev;
        appliedSteps = freshPlan.steps;
        fromLv = freshPlan.fromLv;
        toLv = freshPlan.toLv;
        spentGold = freshPlan.totalGold;
        const nextSave: PlayerSaveState = {
          ...base,
          gold: base.gold - freshPlan.totalGold,
          materials: {
            ...base.materials,
            [freshPlan.materialId]:
              (base.materials[freshPlan.materialId] ?? 0) - freshPlan.totalMaterialQty,
          },
          gearEnhancements: {
            ...base.gearEnhancements,
            [gearId]: freshPlan.toLv,
          },
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + freshPlan.steps,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;
      soundEngine.playFanfare('levelup');
      notify(
        `⚡ [${item.name}] +${fromLv} → +${toLv} 일괄 강화 완료! (${spentGold.toLocaleString()}G)`
      );
    },
    [notify]
  );

  const handleClaimDaily = useCallback(
    (questId: string) => {
      const def = DAILY_QUESTS.find((q) => q.id === questId);
      if (!def) return;
      const fresh = ensureDailyReset(saveRef.current);
      if (fresh.dailyClaimedIds.includes(questId) || def.getProgress(fresh) < def.target) {
        return;
      }
      const reward = def.getReward(fresh.grade);
      setSave((prev) => {
        const base = ensureDailyReset(prev);
        if (base.dailyClaimedIds.includes(questId)) return base;
        const nextMats = { ...base.materials };
        if (reward.materialId && reward.materialQty) {
          nextMats[reward.materialId] =
            (nextMats[reward.materialId] ?? 0) + reward.materialQty;
        }
        return {
          ...base,
          gold: base.gold + (reward.gold ?? 0),
          credits: base.credits + (reward.credits ?? 0),
          materials: nextMats,
          dailyClaimedIds: [...base.dailyClaimedIds, questId],
        };
      });
      soundEngine.playFanfare('victory');
      notify(`☀️ 일일 과제 [${def.title}] 보상 수령 완료!`);
    },
    [notify]
  );

  const handleClaimAchievement = useCallback(
    (achievementId: string) => {
      const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
      if (!def) return;
      const curr = saveRef.current;
      if (curr.claimedAchievementIds.includes(achievementId) || def.getProgress(curr) < def.target) {
        return;
      }
      const reward = def.reward;
      const unlockedTitle = def.honorTitleId ? HONOR_TITLE_MAP[def.honorTitleId] : null;
      setSave((prev) => {
        if (prev.claimedAchievementIds.includes(achievementId)) return prev;
        const nextMats = { ...prev.materials };
        if (reward.materialId && reward.materialQty) {
          nextMats[reward.materialId] =
            (nextMats[reward.materialId] ?? 0) + reward.materialQty;
        }
        return {
          ...prev,
          gold: prev.gold + (reward.gold ?? 0),
          credits: prev.credits + (reward.credits ?? 0),
          materials: nextMats,
          claimedAchievementIds: [...prev.claimedAchievementIds, achievementId],
          equippedTitleId:
            !prev.equippedTitleId && unlockedTitle ? unlockedTitle.id : prev.equippedTitleId,
        };
      });
      soundEngine.playFanfare('victory');
      notify(
        unlockedTitle
          ? `🏆 업적 [${def.title}] 수령 & 명예 칭호 [${unlockedTitle.badge}] 해금!`
          : `🏆 학교 업적 [${def.title}] 달성 보상 수령!`
      );
    },
    [notify]
  );

  const handleEquipTitle = useCallback(
    (titleId: string | null) => {
      const curr = saveRef.current;
      if (titleId !== null && !isHonorTitleUnlocked(curr, titleId)) {
        notify('🔒 해당 업적을 먼저 달성하고 수령해야 장착할 수 있습니다.');
        return;
      }
      setSave((prev) => ({
        ...prev,
        equippedTitleId: titleId,
      }));
      if (titleId && HONOR_TITLE_MAP[titleId]) {
        const t = HONOR_TITLE_MAP[titleId];
        soundEngine.playUiTap();
        notify(`🎖️ 명예 칭호 [${t.badge}] 장착! (${t.bonusLabel})`);
      } else {
        notify('명예 칭호 배지를 해제했습니다.');
      }
    },
    [notify]
  );

  const handleStudyWithClassmate = useCallback(
    (classmateId: ClassmateId, maxSteps = 1) => {
      const limit = Math.max(1, Math.min(MAX_CLASSMATE_BOND_LEVEL, Math.floor(maxSteps)));
      let appliedSteps = 0;
      let finalLv = 0;

      setSave((prev) => {
        appliedSteps = 0;
        finalLv = 0;
        const base = ensureDailyReset(prev);
        let credits = base.credits;
        let gold = base.gold;
        let treats = base.materials.item_pet_treat ?? 0;
        let curLv = Math.max(0, base.classmateBondLevels?.[classmateId] ?? 0);
        let steps = 0;

        while (steps < limit && curLv < MAX_CLASSMATE_BOND_LEVEL) {
          const cost = getClassmateStudyCost(curLv);
          if (credits < cost.credits || gold < cost.gold || treats < cost.treats) break;
          credits -= cost.credits;
          gold -= cost.gold;
          treats -= cost.treats;
          curLv += 1;
          steps += 1;
        }
        if (steps <= 0) return prev;

        appliedSteps = steps;
        finalLv = curLv;
        const nextSave: PlayerSaveState = {
          ...base,
          credits,
          gold,
          materials: {
            ...base.materials,
            item_pet_treat: treats,
          },
          classmateBondLevels: {
            leon: 0,
            yuna: 0,
            toby: 0,
            fina: 0,
            ...(base.classmateBondLevels ?? {}),
            [classmateId]: curLv,
          },
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + steps,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;

      soundEngine.playFanfare('lesson');
      notify(
        appliedSteps > 1
          ? `🤝 ${CLASSMATES[classmateId].name}와(과) 합동 스터디 +${appliedSteps}단계 완료! → Lv.${finalLv}`
          : `🤝 ${CLASSMATES[classmateId].name}와(과) 합동 스터디 Lv.${finalLv} 달성!`
      );
    },
    [notify]
  );

  const handleAttendTeacherSeminar = useCallback(
    (teacherId: TeacherId) => {
      const curr = saveRef.current;
      const check = canAttendTeacherSeminar(curr, teacherId);
      if (!check.ok) {
        if (check.reason) notify(check.reason);
        return;
      }
      const curLv = curr.teacherSeminarLevels?.[teacherId] ?? 0;
      const cost = getTeacherSeminarCost(teacherId, curLv);
      const nextLv = curLv + 1;
      const nextSave: PlayerSaveState = {
        ...curr,
        credits: curr.credits - cost.credits,
        gold: curr.gold - cost.gold,
        materials: {
          ...curr.materials,
          [cost.materialId]: Math.max(0, (curr.materials[cost.materialId] ?? 0) - cost.materialQty),
        },
        teacherSeminarLevels: {
          homeroom: 0,
          fire: 0,
          ice: 0,
          earth: 0,
          lightning: 0,
          headmaster: 0,
          librarian: 0,
          infirmary: 0,
          workshop: 0,
          bestiary: 0,
          tactics: 0,
          ...(curr.teacherSeminarLevels ?? {}),
          [teacherId]: nextLv,
        },
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      soundEngine.playFanfare('lesson');
      notify(
        `🎓 [${TEACHERS[teacherId].name}] 특별 세미나 Lv.${nextLv} 이수! (${formatTeacherSeminarActiveEffect(teacherId, nextLv)})`
      );
    },
    [notify]
  );

  const handleResetFarmSession = useCallback(() => {
    const now = Date.now();
    resetFarmSessionPending();
    setFarmSession({
      startedAt: now,
      updatedAt: now,
      kills: 0,
      gold: 0,
      exp: 0,
      dmg: { heroSpell: 0, reaction: 0, pet: 0, striker: 0 },
    });
    notify('📊 파밍 효율 측정기를 초기화했습니다.');
  }, [notify, resetFarmSessionPending]);

  const handleBuyBiscuit = useCallback(() => {
    if (saveRef.current.gold < 60) return;
    setSave((prev) => {
      if (prev.gold < 60) return prev;
      return {
        ...prev,
        gold: prev.gold - 60,
        materials: {
          ...prev.materials,
          item_pet_treat: (prev.materials.item_pet_treat ?? 0) + 1,
        },
      };
    });
    notify('⭐ 마법 비스킷 1개 구매! (60G)');
  }, [notify]);

  const handleResearchArcane = useCallback(
    (element: ElementType, maxSteps = 1) => {
      const limit = Math.max(1, Math.min(500, Math.floor(maxSteps)));
      let appliedSteps = 0;
      let finalLv = 0;

      setSave((prev) => {
        appliedSteps = 0;
        finalLv = 0;
        let credits = prev.credits;
        let gold = prev.gold;
        let scrolls = prev.materials.item_scroll ?? 0;
        let lv = prev.arcaneResearchLevels?.[element] ?? 0;
        let steps = 0;

        while (steps < limit) {
          const c = getArcaneResearchCost(lv);
          if (credits < c.credits || gold < c.gold || scrolls < c.scrolls) break;
          credits -= c.credits;
          gold -= c.gold;
          scrolls -= c.scrolls;
          lv += 1;
          steps += 1;
        }
        if (steps <= 0) return prev;

        appliedSteps = steps;
        finalLv = lv;
        const nextSave: PlayerSaveState = {
          ...prev,
          credits,
          gold,
          materials: {
            ...prev.materials,
            item_scroll: scrolls,
          },
          arcaneResearchLevels: {
            ...prev.arcaneResearchLevels,
            [element]: lv,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;

      soundEngine.playFanfare('lesson');
      notify(
        appliedSteps > 1
          ? `🎓 ${ELEMENTS[element].emoji} ${ELEMENTS[element].label} 마도 학위 연구 +${appliedSteps}단계 완료! → Lv.${finalLv} (${ELEMENTS[element].label} +${finalLv * 3}%)`
          : `🎓 ${ELEMENTS[element].emoji} ${ELEMENTS[element].label} 마도 학위 연구 Lv.${finalLv} 달성! (${ELEMENTS[element].label} +3%)`
      );
    },
    [notify]
  );

  const handleTransmuteAlchemy = useCallback(
    (recipeId: string, batches = 1) => {
      const rec = ALCHEMY_RECIPE_MAP[recipeId];
      if (!rec) return;
      const qty = Math.max(1, Math.floor(batches));
      let crafted = false;
      setSave((prev) => {
        const check = canTransmuteAlchemy(prev, recipeId, qty);
        if (!check.ok) return prev;
        const nextMaterials = { ...prev.materials };
        for (const inp of rec.inputs) {
          nextMaterials[inp.materialId] = Math.max(
            0,
            (nextMaterials[inp.materialId] ?? 0) - inp.qty * qty
          );
        }
        nextMaterials[rec.outputMaterialId] =
          (nextMaterials[rec.outputMaterialId] ?? 0) + rec.outputQty * qty;
        crafted = true;
        return {
          ...prev,
          gold: prev.gold - rec.goldCost * qty,
          materials: nextMaterials,
          dailyStats: {
            ...prev.dailyStats,
            enhancesOrFeeds: prev.dailyStats.enhancesOrFeeds + 1,
          },
        };
      });
      if (crafted) {
        soundEngine.playFanfare('lesson');
        const outName = MATERIALS[rec.outputMaterialId]?.name ?? rec.name;
        notify(`⚗️ [${rec.name}] 연성 완료! ${outName} +${rec.outputQty * qty} 획득!`);
      }
    },
    [notify]
  );

  const handleUpgradeGoldFurnace = useCallback(
    (trackId: GoldFurnaceTrackId, maxSteps = 1) => {
      const trk = GOLD_FURNACE_MAP[trackId];
      if (!trk) return;
      let appliedSteps = 0;
      let finalLv = 0;
      let spentGold = 0;
      setSave((prev) => {
        appliedSteps = 0;
        finalLv = 0;
        spentGold = 0;
        const plan = computeBulkGoldFurnaceUpgrade(prev, trackId, maxSteps);
        if (plan.steps <= 0) return prev;
        appliedSteps = plan.steps;
        finalLv = plan.nextLv;
        spentGold = plan.totalGold;
        const base = ensureDailyReset(prev);
        const nextSave: PlayerSaveState = {
          ...base,
          gold: base.gold - plan.totalGold,
          goldFurnaceLevels: {
            solar: base.goldFurnaceLevels?.solar ?? 0,
            aegis: base.goldFurnaceLevels?.aegis ?? 0,
            chrono: base.goldFurnaceLevels?.chrono ?? 0,
            [trackId]: plan.nextLv,
          },
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + 1,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps > 0) {
        soundEngine.playFanfare('levelup');
        notify(
          `🪙 [${trk.name}] +${appliedSteps}단계 단련 완료! → Lv.${finalLv} (-${spentGold.toLocaleString()}G)`
        );
      }
    },
    [notify]
  );

  const handleUpgradeFoundingRelic = useCallback(
    (relicId: string, maxSteps = 1) => {
      const relic = FOUNDING_RELIC_MAP[relicId];
      if (!relic) return;
      const limit = Math.max(1, Math.min(MAX_FOUNDING_RELIC_LEVEL, Math.floor(maxSteps)));
      const catalystId = relic.catalystMaterialId;
      const sameAsDust = catalystId === 'mat_relic_dust';
      let appliedSteps = 0;
      let startLv = 0;
      let finalLv = 0;

      setSave((prev) => {
        appliedSteps = 0;
        startLv = 0;
        finalLv = 0;
        const base = ensureDailyReset(prev);
        let gold = base.gold;
        let dustLeft = base.materials.mat_relic_dust ?? 0;
        let catLeft = sameAsDust ? dustLeft : base.materials[catalystId] ?? 0;
        let curLv = Math.max(0, base.foundingRelicLevels?.[relicId] ?? 0);
        const initialLv = curLv;
        let steps = 0;

        while (steps < limit && curLv < MAX_FOUNDING_RELIC_LEVEL) {
          const cost = getFoundingRelicUpgradeCost(relicId, curLv);
          if (gold < cost.gold || dustLeft < cost.dustQty) break;
          if (sameAsDust) {
            if (dustLeft < cost.dustQty + cost.catalystQty) break;
            dustLeft -= cost.dustQty + cost.catalystQty;
            catLeft = dustLeft;
          } else {
            if (catLeft < cost.catalystQty) break;
            dustLeft -= cost.dustQty;
            catLeft -= cost.catalystQty;
          }
          gold -= cost.gold;
          curLv += 1;
          steps += 1;
        }
        if (steps <= 0) return prev;

        appliedSteps = steps;
        startLv = initialLv;
        finalLv = curLv;
        const nextMaterials: Record<string, number> = {
          ...base.materials,
          mat_relic_dust: Math.max(0, dustLeft),
        };
        if (!sameAsDust) {
          nextMaterials[catalystId] = Math.max(0, catLeft);
        }
        const nextSave: PlayerSaveState = {
          ...base,
          gold,
          materials: nextMaterials,
          foundingRelicLevels: {
            ...(base.foundingRelicLevels ?? {}),
            [relicId]: curLv,
          },
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + steps,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;

      soundEngine.playFanfare('levelup');
      notify(
        appliedSteps > 1
          ? `🏛️ 창립 성유물 [${relic.name}] +${appliedSteps}단계 복원 완료! (Lv.${startLv} → Lv.${finalLv})`
          : finalLv === 1
            ? `🏛️ 창립 성유물 [${relic.name}] 복원 완료! (Lv.1)`
            : `✦ [${relic.name}] 성유물 공명 Lv.${finalLv} 달성!`
      );
    },
    [notify]
  );

  const handleUpgradeRelic = useCallback(
    (maxSteps = 1) => {
      const limit = Math.max(1, Math.min(500, Math.floor(maxSteps)));
      let appliedSteps = 0;
      let finalLv = 0;

      setSave((prev) => {
        appliedSteps = 0;
        finalLv = 0;
        const base = ensureDailyReset(prev);
        if (base.grade < 4 && !base.completedStories.includes('ep_3_5')) return prev;
        let gold = base.gold;
        let stars = base.materials.mat_star_crystal ?? 0;
        let gears = base.materials.mat_clock_gear ?? 0;
        let lv = base.relicLevel ?? 0;
        let steps = 0;

        while (steps < limit) {
          const c = getRelicUpgradeCost(lv);
          if (gold < c.gold || stars < c.starCrystals || gears < c.clockGears) break;
          gold -= c.gold;
          stars -= c.starCrystals;
          gears -= c.clockGears;
          lv += 1;
          steps += 1;
        }
        if (steps <= 0) return prev;

        appliedSteps = steps;
        finalLv = lv;
        const nextSave: PlayerSaveState = {
          ...base,
          gold,
          materials: {
            ...base.materials,
            mat_star_crystal: stars,
            mat_clock_gear: gears,
          },
          relicLevel: lv,
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + steps,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;

      soundEngine.playFanfare('levelup');
      notify(
        appliedSteps > 1
          ? `⏳ 아스트라의 시계탑 성물 +${appliedSteps}연성 완료! → Lv.${finalLv}`
          : `⏳ 아스트라의 시계탑 성물 Lv.${finalLv} 연성 성공! (마력+9 · HP+65 · 전속성+2%)`
      );
    },
    [notify]
  );

  const handleUpgradePetFeast = useCallback(
    (maxSteps = 1) => {
      const limit = Math.max(1, Math.min(500, Math.floor(maxSteps)));
      let appliedSteps = 0;
      let finalLv = 0;

      setSave((prev) => {
        appliedSteps = 0;
        finalLv = 0;
        const base = ensureDailyReset(prev);
        let gold = base.gold;
        let treats = base.materials.item_pet_treat ?? 0;
        let lv = base.petFeastLevel ?? 0;
        let steps = 0;

        while (steps < limit) {
          const c = getPetFeastCost(lv);
          if (gold < c.gold || treats < c.treats) break;
          gold -= c.gold;
          treats -= c.treats;
          lv += 1;
          steps += 1;
        }
        if (steps <= 0) return prev;

        appliedSteps = steps;
        finalLv = lv;
        const nextSave: PlayerSaveState = {
          ...base,
          gold,
          materials: {
            ...base.materials,
            item_pet_treat: treats,
          },
          petFeastLevel: lv,
          dailyStats: {
            ...base.dailyStats,
            enhancesOrFeeds: base.dailyStats.enhancesOrFeeds + steps,
          },
        };
        saveRef.current = nextSave;
        return nextSave;
      });
      if (appliedSteps <= 0) return;

      soundEngine.playFanfare('levelup');
      notify(
        appliedSteps > 1
          ? `🍰 파트너 펫 별빛 만찬 +${appliedSteps}회 완료! → Lv.${finalLv}`
          : `🍰 파트너 펫 별빛 만찬 Lv.${finalLv}! (마력+5 · HP+40 · 펫 스킬 위력 +2%)`
      );
    },
    [notify]
  );

  const handleBuyCampusMaterial = useCallback(
    (materialId: string, qty = 1) => {
      const shopEntry =
        CAMPUS_SHOP_ITEMS.find((s) => s.materialId === materialId) ??
        GRADUATE_ROYAL_SHOP_ITEMS.find((s) => s.materialId === materialId);
      const curr = saveRef.current;
      const isGrad = curr.grade >= 4 || curr.completedStories.includes('ep_3_5');
      const unlocked = shopEntry
        ? shopEntry.minGrade >= 4
          ? isGrad
          : curr.grade >= shopEntry.minGrade
        : false;
      if (!shopEntry || !unlocked) return;
      const cleanQty = Math.max(1, Math.floor(qty));
      const totalGold = shopEntry.unitGold * cleanQty;
      if (curr.gold < totalGold) return;

      setSave((prev) => {
        const prevGrad = prev.grade >= 4 || prev.completedStories.includes('ep_3_5');
        const prevOk =
          shopEntry.minGrade >= 4 ? prevGrad : prev.grade >= shopEntry.minGrade;
        if (prev.gold < totalGold || !prevOk) return prev;
        return {
          ...prev,
          gold: prev.gold - totalGold,
          materials: {
            ...prev.materials,
            [materialId]: (prev.materials[materialId] ?? 0) + cleanQty,
          },
        };
      });
      notify(
        `🏪 ${MATERIALS[materialId]?.name ?? materialId} ×${cleanQty} 구매 완료! (-${totalGold.toLocaleString()}G)`
      );
    },
    [notify]
  );

  const handleCycleSpeed = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      battleSpeed: prev.battleSpeed === 1 ? 1.5 : prev.battleSpeed === 1.5 ? 2 : 1,
    }));
  }, []);

  const handleChangeUniformElement = useCallback(
    (el: ElementType) => {
      const currSkin = saveRef.current.skinGrade;
      setSave((prev) => ({ ...prev, starterElement: el }));
      setBattle((b) => ({
        ...b,
        hero: {
          ...b.hero,
          element: el,
          sprite: getHeroPortraitSrc(currSkin, el),
        },
      }));
      notify(`🧥 ${ELEMENTS[el].emoji} ${ELEMENTS[el].label} 속성 교복 & 지팡이로 갈아입었습니다!`);
    },
    [notify]
  );

  const handleChangeSkinGrade = useCallback(
    (skinGrade: 1 | 2 | 3 | 4) => {
      if (skinGrade > saveRef.current.grade) return;
      const el = saveRef.current.starterElement ?? 'ice';
      setSave((prev) => ({ ...prev, skinGrade, heroGrowthV63Migrated: true }));
      setBattle((b) => ({
        ...b,
        skinGrade,
        hero: {
          ...b.hero,
          sprite: getHeroPortraitSrc(skinGrade, el),
        },
      }));
      notify(
        skinGrade === 4
          ? '⚔️ 졸업 대마도사 마왕토벌 전투예장으로 갈아입었습니다!'
          : skinGrade === 3
            ? '🌟 3학년 수석 졸업반 정복으로 갈아입었습니다!'
            : skinGrade === 2
              ? '🧥 2학년 상급 학도 테일러드 코트로 갈아입었습니다!'
              : '🎒 1학년 신입 견습 로브로 갈아입었습니다!'
      );
    },
    [notify]
  );

  const handleUnlockConstellationNode = useCallback(
    (nodeId: string) => {
      const curr = saveRef.current;
      const node = CONSTELLATION_NODE_MAP[nodeId];
      if (!node) return;
      const check = canUnlockConstellationNode(curr, nodeId);
      if (!check.ok) {
        if (check.reason) notify(check.reason);
        return;
      }
      const nextNodes = normalizeConstellationNodes([
        ...(curr.unlockedConstellationNodes ?? []),
        nodeId,
      ]);
      const nextSave: PlayerSaveState = {
        ...curr,
        credits: curr.credits - node.costCredits,
        gold: curr.gold - node.costGold,
        unlockedConstellationNodes: nextNodes,
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      soundEngine.playFanfare(node.isKeystone ? 'victory' : 'levelup');
      notify(
        node.isKeystone
          ? `🌟 핵심 성좌 [${node.name}] 개방! (${node.summary})`
          : `✨ 성좌 [${node.name}] 활성화 완료! (${node.summary})`
      );
    },
    [notify]
  );

  const handleBulkUnlockConstellation = useCallback(
    (element?: ElementType) => {
      const curr = saveRef.current;
      const plan = computeSchoolBulkConstellationUnlock(curr, element);
      if (plan.nodeIds.length === 0) return;
      const nextNodes = normalizeConstellationNodes([
        ...(curr.unlockedConstellationNodes ?? []),
        ...plan.nodeIds,
      ]);
      const nextSave: PlayerSaveState = {
        ...curr,
        credits: curr.credits - plan.totalCredits,
        gold: curr.gold - plan.totalGold,
        unlockedConstellationNodes: nextNodes,
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      soundEngine.playFanfare('victory');
      const scopeLabel = element ? `${ELEMENTS[element].emoji}${ELEMENTS[element].label}` : '전체 성좌';
      notify(
        `🌌 ${scopeLabel} ${plan.nodeIds.length}개 노드 일괄 해금! (-${plan.totalCredits}학점 · -${plan.totalGold.toLocaleString()}G)`
      );
    },
    [notify]
  );

  const handleDispatchExpedition = useCallback(
    (slotIndex: 0 | 1 | 2, routeId: string, petIds: string[]) => {
      const curr = saveRef.current;
      const check = canDispatchExpedition(curr, slotIndex, routeId, petIds);
      if (!check.ok) {
        if (check.reason) notify(check.reason);
        return;
      }
      const route = EXPEDITION_ROUTE_MAP[routeId];
      if (!route) return;
      const now = Date.now();
      const nextSlots = normalizePetExpeditions(curr.petExpeditions);
      nextSlots[slotIndex] = {
        slotIndex,
        routeId,
        petIds: [...petIds],
        startedAt: now,
        durationMs: route.durationSec * 1000,
      };
      const nextSave: PlayerSaveState = { ...curr, petExpeditions: nextSlots };
      saveRef.current = nextSave;
      setSave(nextSave);
      setHudNowMs(now);
      soundEngine.playUiTap();
      notify(`🧭 [${route.name}] 환수 ${petIds.length}마리 원정 출발!`);
    },
    [notify]
  );

  const handleAutoDispatchExpeditions = useCallback(() => {
    const curr = saveRef.current;
    const plan = buildAutoExpeditionPlan(curr);
    if (plan.length === 0) return;
    const now = Date.now();
    const nextSlots = normalizePetExpeditions(curr.petExpeditions);
    for (const entry of plan) {
      const route = EXPEDITION_ROUTE_MAP[entry.routeId];
      if (!route) continue;
      nextSlots[entry.slotIndex] = {
        slotIndex: entry.slotIndex,
        routeId: entry.routeId,
        petIds: [...entry.petIds],
        startedAt: now,
        durationMs: route.durationSec * 1000,
      };
    }
    const nextSave: PlayerSaveState = { ...curr, petExpeditions: nextSlots };
    saveRef.current = nextSave;
    setSave(nextSave);
    setHudNowMs(now);
    soundEngine.playFanfare('lesson');
    notify(`✨ 최적 환수 ${plan.length}개 원정대 자동 편성 및 출발 완료!`);
  }, [notify]);

  const handleClaimExpeditions = useCallback(
    (slotIndex?: 0 | 1 | 2) => {
      const curr = saveRef.current;
      const now = Date.now();
      const slots = normalizePetExpeditions(curr.petExpeditions);
      const indices: Array<0 | 1 | 2> =
        slotIndex !== undefined ? [slotIndex] : [0, 1, 2];
      const readyIndices = indices.filter((idx) => isExpeditionComplete(slots[idx], now));
      if (readyIndices.length === 0) return;

      let totalGold = 0;
      let greatCount = 0;
      let totalCards = 0;
      const nextMaterials = { ...curr.materials };
      const nextOwnedCards = { ...(curr.ownedMonsterCards ?? {}) };
      const nextSlots = [...slots];

      for (const idx of readyIndices) {
        const slot = nextSlots[idx];
        if (!slot) continue;
        const reward = resolveExpeditionReward(curr, slot);
        totalGold += reward.gold;
        if (reward.isGreatSuccess) greatCount += 1;
        for (const [matId, qty] of Object.entries(reward.materials)) {
          if (qty > 0) {
            nextMaterials[matId] = (nextMaterials[matId] ?? 0) + qty;
          }
        }
        for (const monId of reward.cardMonsterIds) {
          if (MONSTER_CARD_MAP[monId]) {
            nextOwnedCards[monId] = (nextOwnedCards[monId] ?? 0) + 1;
            totalCards += 1;
          }
        }
        nextSlots[idx] = null;
      }

      const nextSave: PlayerSaveState = {
        ...curr,
        gold: curr.gold + totalGold,
        materials: nextMaterials,
        ownedMonsterCards: nextOwnedCards,
        petExpeditions: nextSlots,
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      setHudNowMs(now);
      if (totalCards > 0) {
        soundEngine.playCardDrop(greatCount > 0);
      } else {
        soundEngine.playFanfare('victory');
      }
      const greatTag = greatCount > 0 ? ` · 🌟대성공×${greatCount}!` : '';
      const cardTag = totalCards > 0 ? ` · 🃏카드+${totalCards}` : '';
      notify(
        `🎁 원정 보상 ${readyIndices.length}건 수령! (+${totalGold.toLocaleString()}G${cardTag}${greatTag})`
      );
    },
    [notify]
  );

  const handleClaimTrophies = useCallback(
    (trophyIds?: string[]) => {
      const curr = saveRef.current;
      const existing = normalizeUnlockedTrophyIds(curr.unlockedTrophyIds);
      const existingSet = new Set(existing);
      const eligible = getEligibleTrophyIds(curr);
      const filterSet = trophyIds ? new Set(trophyIds) : null;
      const toClaim = eligible.filter(
        (id) => !existingSet.has(id) && (!filterSet || filterSet.has(id))
      );
      if (toClaim.length === 0) return;

      const nextUnlocked = normalizeUnlockedTrophyIds([...existing, ...toClaim]);
      const nextSave: PlayerSaveState = {
        ...curr,
        unlockedTrophyIds: nextUnlocked,
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      soundEngine.playFanfare('victory');

      let gainedMatk = 0;
      let gainedHp = 0;
      for (const id of toClaim) {
        const t = TROPHY_MAP[id];
        if (!t) continue;
        gainedMatk += t.matkFlat;
        gainedHp += t.hpFlat;
      }
      notify(
        `🏆 마이룸 트로피 ${toClaim.length}개 진열 완료! (영구 마력+${gainedMatk} · HP+${gainedHp})`
      );
    },
    [notify]
  );

  const handleChangeDormRoomTheme = useCallback(
    (themeId: DormRoomThemeId) => {
      const curr = saveRef.current;
      const theme = DORM_ROOM_THEME_MAP[themeId];
      if (!theme || !isDormRoomThemeUnlocked(curr, themeId)) return;
      if ((curr.dormRoomTheme ?? 'hearth') === themeId) return;
      const nextSave: PlayerSaveState = {
        ...curr,
        dormRoomTheme: themeId,
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      soundEngine.playUiTap();
      notify(`🏠 마이룸 테마 변경: ${theme.label}`);
    },
    [notify]
  );

  const handleSelectCampusEventChoice = useCallback(
    (eventId: string, choiceIndex: number) => {
      const ev = CAMPUS_EVENT_MAP[eventId];
      const choice = ev?.choices[choiceIndex];
      if (!ev || !choice) return;

      const curr = saveRef.current;
      const now = Date.now();
      const nextMaterials = { ...curr.materials };
      if ((choice.scrolls ?? 0) > 0) {
        nextMaterials.item_scroll = (nextMaterials.item_scroll ?? 0) + (choice.scrolls ?? 0);
      }
      if ((choice.petTreats ?? 0) > 0) {
        nextMaterials.item_pet_treat =
          (nextMaterials.item_pet_treat ?? 0) + (choice.petTreats ?? 0);
      }

      const nextOwnedCards = { ...(curr.ownedMonsterCards ?? {}) };
      const droppedCardCount = Math.max(0, choice.randomCardDrops ?? 0);
      if (droppedCardCount > 0 && MONSTER_CARDS.length > 0) {
        for (let i = 0; i < droppedCardCount; i += 1) {
          const card = MONSTER_CARDS[Math.floor(Math.random() * MONSTER_CARDS.length)];
          if (card) {
            nextOwnedCards[card.monsterId] = (nextOwnedCards[card.monsterId] ?? 0) + 1;
          }
        }
      }

      const nextTeacherAffinity = { ...curr.teacherAffinity };
      if (choice.teacherAffinity) {
        const { teacherId, amount } = choice.teacherAffinity;
        nextTeacherAffinity[teacherId] = Math.min(
          100,
          (nextTeacherAffinity[teacherId] ?? 0) + amount
        );
      }

      const nextBuffs = {
        ...(curr.activeCampusBuffs ?? {}),
        [choice.buffId]: now + CAMPUS_BUFF_DURATION_MS,
      };

      const nextSave: PlayerSaveState = {
        ...curr,
        gold: curr.gold + Math.max(0, choice.gold),
        credits: curr.credits + Math.max(0, choice.credits),
        materials: nextMaterials,
        ownedMonsterCards: nextOwnedCards,
        teacherAffinity: nextTeacherAffinity,
        activeCampusBuffs: nextBuffs,
        seenCampusEventCount: (curr.seenCampusEventCount ?? 0) + 1,
      };
      saveRef.current = nextSave;
      setSave(nextSave);
      setHudNowMs(now);
      pendingCampusEventRef.current = null;
      setPendingCampusEvent(null);
      setShowCampusEventModal(false);

      if (droppedCardCount > 0) {
        soundEngine.playCardDrop(false);
      } else {
        soundEngine.playFanfare('lesson');
      }
      const buffDef = CAMPUS_BUFF_DEFS[choice.buffId];
      notify(
        `${buffDef.emoji} [${buffDef.name}] 30분 발동! (+${choice.gold.toLocaleString()}G · +${choice.credits}학점)`
      );
    },
    [notify]
  );

  const handleToggleSound = useCallback(() => {
    soundEngine.toggleAll();
  }, []);

  const handleRetreatBattleCb = useCallback(() => {
    handleRetreatSpecialBattle();
  }, [handleRetreatSpecialBattle]);

  const handleLaunchClassroomStory = useCallback((story: StoryEpisodeData) => {
    setActiveDialogue({
      story,
      lines: story.lines,
    });
  }, []);

  const handleLaunchStoryEpisode = useCallback((story: StoryEpisodeData) => {
    setActiveDialogue({
      story,
      lines: story.lines,
      showStarterPicker:
        story.chooseStarter && !saveRef.current.completedStories.includes(story.id),
    });
  }, []);

  const handleAutoRecommendBossRushDeck = useCallback(
    (wave: number) => {
      handleAutoRecommendDeck(getBossRushWaveConfig(wave).monsterId);
    },
    [handleAutoRecommendDeck]
  );

  const handleAutoRecommendTowerDeck = useCallback(
    (floor: number) => {
      handleAutoRecommendDeck(undefined, floor);
    },
    [handleAutoRecommendDeck]
  );

  const originUnlocked = isOriginSystemUnlocked(save);
  const activeOriginId =
    save.equippedOriginSpell ??
    (originUnlocked ? ORIGIN_SPELL_BY_ELEMENT[save.starterElement ?? 'fire'] : null);
  const activeOriginSpell = activeOriginId ? SPELL_MAP[activeOriginId] : null;
  const activeOriginLv = activeOriginSpell ? save.spellLevels[activeOriginSpell.id] ?? 1 : 1;

  const activeCampusBuffChips = useMemo(() => {
    const activeMods = getActiveCampusBuffModifiers(save.activeCampusBuffs, hudNowMs);
    return activeMods.activeBuffIds.map((buffId) => {
      const def = CAMPUS_BUFF_DEFS[buffId];
      const expiresAt = save.activeCampusBuffs?.[buffId] ?? 0;
      const remainSec = Math.max(0, Math.ceil((expiresAt - hudNowMs) / 1000));
      const mm = String(Math.floor(remainSec / 60)).padStart(2, '0');
      const ss = String(remainSec % 60).padStart(2, '0');
      return { def, timerText: `${mm}:${ss}` };
    });
  }, [save.activeCampusBuffs, hudNowMs]);

  const readyExpeditionCount = useMemo(
    () =>
      normalizePetExpeditions(save.petExpeditions).filter((slot) =>
        isExpeditionComplete(slot, hudNowMs)
      ).length,
    [save.petExpeditions, hudNowMs]
  );
  const hasReadyExpedition = readyExpeditionCount > 0;
  const hasAffordableConstellation = useMemo(
    () =>
      CONSTELLATION_NODES.some(
        (node) =>
          canUnlockConstellationNode(
            {
              grade: heroGrade,
              credits: save.credits,
              gold: save.gold,
              unlockedConstellationNodes: heroConstellationNodes,
            },
            node.id
          ).ok
      ),
    [heroGrade, save.credits, save.gold, heroConstellationNodes]
  );
  const unclaimedTrophyCount = useMemo(() => {
    const ownedSet = new Set(normalizeUnlockedTrophyIds(heroTrophyIds));
    return getEligibleTrophyIds({
      starterElement: save.starterElement,
      grade: heroGrade,
      completedStories: heroCompletedStories,
      monsterKills: heroMonsterKills,
      infiniteTowerBestFloor: saveTowerBestFloor,
      bossRushBestWave: save.bossRushBestWave,
      ownedMonsterCards: heroOwnedMonsterCards,
      unlockedConstellationNodes: heroConstellationNodes,
      foundingRelicLevels: heroFoundingRelicLevels,
      classmateBondLevels: heroClassmateBondLevels,
      ownedPets: heroOwnedPets,
      goldFurnaceLevels: heroGoldFurnaceLevels,
      starlightMasteryLv: heroMasteryLv,
    } as PlayerSaveState).filter((id) => !ownedSet.has(id)).length;
  }, [
    heroTrophyIds,
    save.starterElement,
    heroGrade,
    heroCompletedStories,
    heroMonsterKills,
    saveTowerBestFloor,
    save.bossRushBestWave,
    heroOwnedMonsterCards,
    heroConstellationNodes,
    heroFoundingRelicLevels,
    heroClassmateBondLevels,
    heroOwnedPets,
    heroGoldFurnaceLevels,
    heroMasteryLv,
  ]);

  const mainPetId = save.activePetIds[0] ?? save.activePetId;
  const subPetId = save.grade >= 2 ? save.activePetIds[1] : null;
  const farmElapsedMin = Math.max(
    0.25,
    (farmSession.updatedAt - farmSession.startedAt) / 60_000
  );
  const killsPerMin = farmSession.kills > 0 ? (farmSession.kills / farmElapsedMin).toFixed(1) : '0.0';
  const goldPerMin =
    farmSession.kills > 0 ? Math.round(farmSession.gold / farmElapsedMin) : 0;
  const expPerMin =
    farmSession.kills > 0 ? Math.round(farmSession.exp / farmElapsedMin) : 0;
  const totalDmgTracked =
    farmSession.dmg.heroSpell +
    farmSession.dmg.reaction +
    farmSession.dmg.pet +
    farmSession.dmg.striker;
  const dmgPct = (val: number) =>
    totalDmgTracked > 0 ? Math.round((val / totalDmgTracked) * 1000) / 10 : 0;
  const heroSpellPct = dmgPct(farmSession.dmg.heroSpell);
  const reactionPct = dmgPct(farmSession.dmg.reaction);
  const petDmgPct = dmgPct(farmSession.dmg.pet);
  const strikerDmgPct = dmgPct(farmSession.dmg.striker);
  const hasVisibleEventBanner = Boolean(pendingCampusEvent && !showCampusEventModal);

  return (
    <div className="app-shell">
      {/* Top Header */}
      <header className="top-header">
        <div className="header-identity">
          <div className="header-title-row">
            <span className="grade-pill">
              {save.grade >= 4
                ? '🌟 졸업생'
                : save.grade >= 3
                  ? '🎓 3학년'
                  : save.grade >= 2
                    ? '🎓 2학년'
                    : '1학년'}
            </span>
            <h1 className="hero-level-text" style={{ margin: 0 }}>
              Lv.{save.level}
              {save.starlightMasteryLv > 0 ? `✦${save.starlightMasteryLv}` : ''} {save.playerName}
            </h1>
          </div>
        </div>

        <div className="header-resources">
          <div className="resource-chip" title={`보유 골드 ${save.gold.toLocaleString()}G`}>
            <img src="./assets/icons/items/mat_gold.webp" alt="골드" />
            <span>{formatCompactNum(save.gold)}</span>
          </div>
          <div className="resource-chip" title={`수업 학점 ${save.credits.toLocaleString()}점`}>
            <span>🎓{formatCompactNum(save.credits)}</span>
          </div>
          <button
            type="button"
            className={`icon-btn ${claimableQuests > 0 ? 'has-badge' : ''}`}
            aria-label="일일 과제 및 업적"
            onClick={() => {
              setQuestsInitialTab('daily');
              setShowQuests(true);
            }}
          >
            <ClipboardList size={16} />
            {claimableQuests > 0 && <span className="icon-btn-dot" />}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="설정 및 백업"
            onClick={() => setShowSettings(true)}
          >
            <Settings size={16} />
          </button>
        </div>

        <div className="header-sub-row">
          <div
            className="header-exp-track"
            title={
              save.level >= MAX_HERO_LEVEL
                ? `별빛 각성 EXP ${save.exp.toLocaleString()}/${nextExpReq.toLocaleString()}`
                : isWaitingForPromotion
                  ? `🎓 진급 대기 (학년 상한 Lv.${gradeLevelCap} · EXP ${save.exp.toLocaleString()}/${nextExpReq.toLocaleString()} 보관 중)`
                  : `EXP ${save.exp.toLocaleString()}/${nextExpReq.toLocaleString()}`
            }
          >
            <div className="header-exp-fill" style={{ width: `${expPct}%` }} />
          </div>
          {isWaitingForPromotion && (
            <button
              type="button"
              className="promo-wait-pill clickable"
              onClick={handleJumpToPromotionExam}
              title={`현재 학년 권장 상한(Lv.${gradeLevelCap})에 도달해 레벨업이 대기 중입니다. 터치하여 진급시험 목표로 이동합니다.`}
            >
              🎓 진급 대기
            </button>
          )}
          {save.equippedTitleId && HONOR_TITLE_MAP[save.equippedTitleId] ? (
            <button
              type="button"
              className="honor-title-pill clickable"
              style={{ background: HONOR_TITLE_MAP[save.equippedTitleId].accentColor }}
              title={`장착 칭호: ${HONOR_TITLE_MAP[save.equippedTitleId].bonusLabel} (터치하여 변경)`}
              onClick={() => {
                setQuestsInitialTab('titles');
                setShowQuests(true);
              }}
            >
              {HONOR_TITLE_MAP[save.equippedTitleId].badge}
            </button>
          ) : (
            HONOR_TITLES.some((t) => isHonorTitleUnlocked(save, t.id)) && (
              <button
                type="button"
                className="honor-title-pill empty clickable"
                onClick={() => {
                  setQuestsInitialTab('titles');
                  setShowQuests(true);
                }}
              >
                🎖️ 칭호 장착
              </button>
            )
          )}
        </div>
      </header>

      {/* One-tap PWA Update Banner */}
      {swUpdateFn && (
        <div className="pwa-update-banner" role="status">
          <span>✨ 새 업데이트가 준비되었습니다!</span>
          <button
            type="button"
            className="btn-primary"
            style={{ padding: '4px 10px', fontSize: 11 }}
            onClick={() => swUpdateFn()}
          >
            새로고침 적용
          </button>
        </div>
      )}

      {/* Upper 2D Watercolor Battle Stage (with Manual 6th-Job Origin Dock!) */}
      <BattleStage
        battle={battle}
        battleSpeed={save.battleSpeed}
        soundOn={soundPrefs.bgmEnabled || soundPrefs.sfxEnabled}
        paused={paused}
        lowPowerOverlay={lowPowerOverlay}
        unlockedZoneIds={unlockedZoneIds}
        activeDeckSpells={activeDeckSpells}
        originUnlocked={originUnlocked}
        originSpell={activeOriginSpell}
        originSpellLv={activeOriginLv}
        originQueued={originQueued}
        alreadyDefeatedBoss={(save.monsterKills[battle.enemy.monsterId] ?? 0) > 0}
        onTriggerOrigin={handleTriggerOrigin}
        onToggleSound={handleToggleSound}
        onCycleSpeed={handleCycleSpeed}
        onSelectZone={handleSelectZone}
        onRetreatExam={handleRetreatBattleCb}
      />

      {/* Simultaneous Classroom Lesson + Inline Campus Buff Chips + Next Story/Exam CTA Strip (Fixed 48px) */}
      <div className="status-strip">
        <div className="status-strip-main">
          <div className="lesson-mini" onClick={() => selectTab('classrooms')}>
            <div className="lesson-mini-top">
              <span>
                {isLessonCapped ? '🔬' : '🏫'} {ELEMENTS[lessonElem].emoji}{' '}
                {TEACHERS[lessonElem].name.replace(' 선생님', '')}{' '}
                {isLessonCapped ? '자율 연구' : `수업 Lv.${lessonLv}`}
              </span>
              <span>{Math.round(lessonPct)}%</span>
            </div>
            <div className="lesson-bar-track">
              <div
                className="lesson-bar-fill"
                style={{
                  width: `${lessonPct}%`,
                  background: ELEMENTS[lessonElem].color,
                }}
              />
            </div>
          </div>
          {activeCampusBuffChips.length > 0 && (
            <div className="campus-buff-strip" aria-label="활성 캠퍼스 버프">
              {activeCampusBuffChips.map(({ def, timerText }) => (
                <span
                  key={def.id}
                  className="campus-buff-chip"
                  title={def.description}
                  style={{ borderColor: def.accentColor }}
                >
                  <span>
                    {def.emoji} {def.name}
                  </span>
                  <strong>{timerText}</strong>
                </span>
              ))}
            </div>
          )}
        </div>

        {battle.mode !== 'farm' ? (
          <button
            type="button"
            className="story-cta-btn retreat-cta"
            onClick={() => handleRetreatSpecialBattle()}
          >
            🚪 도전 종료 · 사냥터 복귀
          </button>
        ) : nextReadyStory ? (
          <button
            type="button"
            className="story-cta-btn ready"
            onClick={() =>
              setActiveDialogue({
                story: nextReadyStory,
                lines: nextReadyStory.lines,
                showStarterPicker: nextReadyStory.chooseStarter,
              })
            }
          >
            {nextReadyStory.examBossId ? '🎓 시험 도전!' : `📖 ${nextReadyStory.code}`}
          </button>
        ) : save.grade >= 4 ? (
          <button
            type="button"
            className="story-cta-btn ready"
            onClick={() => handleStartTower()}
          >
            ⏳ 시계탑 {save.infiniteTowerBestFloor + 1}F
          </button>
        ) : (
          <button
            type="button"
            className="story-cta-btn"
            onClick={() => selectTab('story')}
          >
            {nextMainCtaLabel}
          </button>
        )}
      </div>

      {/* Scrollable Tab Workspace */}
      <main className="tab-content" ref={tabContentRef}>
        {activeTab === 'battle' && (
          <>
            {/* Live Farm Efficiency Telemetry Strip */}
            <div className="telemetry-strip">
              <div className="telemetry-row">
                <div className="telemetry-metrics">
                  <span>📊 {killsPerMin}/분</span>
                  <span title={`${goldPerMin.toLocaleString()}G/분`}>
                    🪙 {formatCompactNum(goldPerMin)}G/분
                  </span>
                  <span title={`${expPerMin.toLocaleString()} EXP/분`}>
                    ✨ {formatCompactNum(expPerMin)} EXP/분
                  </span>
                </div>
                <div className="telemetry-actions">
                  <button
                    type="button"
                    className={`btn-secondary${showDamageBreakdown ? ' active' : ''}`}
                    style={{ padding: '2px 7px', fontSize: 10, whiteSpace: 'nowrap' }}
                    aria-expanded={showDamageBreakdown}
                    onClick={() => setShowDamageBreakdown((prev) => !prev)}
                  >
                    📊 딜 지분
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '2px 7px', fontSize: 10, whiteSpace: 'nowrap' }}
                    onClick={handleResetFarmSession}
                  >
                    초기화
                  </button>
                </div>
              </div>
              {showDamageBreakdown && (
                <div className="dmg-breakdown-panel">
                  <div className="dmg-breakdown-bar" role="img" aria-label="전투 딜 지분 비율 막대">
                    <span
                      className="dmg-seg hero"
                      style={{ width: `${totalDmgTracked > 0 ? heroSpellPct : 100}%` }}
                    />
                    <span className="dmg-seg reaction" style={{ width: `${reactionPct}%` }} />
                    <span className="dmg-seg pet" style={{ width: `${petDmgPct}%` }} />
                    <span className="dmg-seg striker" style={{ width: `${strikerDmgPct}%` }} />
                  </div>
                  <div className="dmg-breakdown-legend">
                    <span>
                      <i className="dmg-dot hero" />🪄 주인공 마법 {heroSpellPct}%
                    </span>
                    <span>
                      <i className="dmg-dot reaction" />💥 원소연쇄 {reactionPct}%
                    </span>
                    <span>
                      <i className="dmg-dot pet" />🐾 파트너 환수 {petDmgPct}%
                    </span>
                    <span>
                      <i className="dmg-dot striker" />⚔️ 동기 스트라이커 {strikerDmgPct}%
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Active Deck Overview */}
            <section className="section-card current-deck-card">
              <div className="section-heading">
                <h2 className="section-title">✨ 현재 마법 덱 {originUnlocked ? '& 수동 오리진' : ''}</h2>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '4px 9px', fontSize: 11 }}
                  onClick={() => selectTab('deck')}
                >
                  덱 변경 ▸
                </button>
              </div>
              <div className="deck-grid">
                {save.equippedSpells.map((spId, idx) => {
                  const sp = SPELL_MAP[spId];
                  const cd = battle.spellCooldowns[spId] ?? 0;
                  if (!sp) return null;
                  const isCasting = castingDeckSpell?.spellId === sp.id;
                  const castVfxId =
                    isCasting && castingDeckSpell ? castingDeckSpell.vfxId : undefined;
                  const cdMax = Math.max(1, sp.cooldownTurns || 1);
                  const cdRatio = cd > 0 ? Math.min(1, cd / cdMax) : 0;
                  return (
                    <div
                      key={`${spId}-${idx}`}
                      data-cast-vfx-id={castVfxId}
                      className={`deck-slot${castVfxId !== undefined ? ` is-casting elem-${sp.element} ${castVfxId % 2 === 0 ? 'cast-pulse-a' : 'cast-pulse-b'}` : ''}`}
                      style={{ cursor: 'pointer', opacity: cd > 0 && !isCasting ? 0.65 : 1 }}
                      onClick={() => selectTab('deck')}
                    >
                      {castVfxId !== undefined && (
                        <span
                          key={`cast-ring-${castVfxId}`}
                          className={`deck-slot-cast-ring elem-${sp.element}`}
                          aria-hidden="true"
                        />
                      )}
                      <img src={sp.icon} alt={sp.name} className="rpg-icon" />
                      <span className="deck-slot-lv">
                        {cd > 0
                          ? `CD${cd}`
                          : sp.tier === 4
                            ? `T4·${save.spellLevels[sp.id] ?? 1}`
                            : sp.tier === 3
                              ? `T3·${save.spellLevels[sp.id] ?? 1}`
                              : sp.tier === 2
                                ? `T2·${save.spellLevels[sp.id] ?? 1}`
                                : `Lv.${save.spellLevels[sp.id] ?? 1}`}
                      </span>
                      <span className="deck-slot-name">
                        {ELEMENTS[sp.element].emoji} {sp.name}
                      </span>
                      {cd > 0 && (
                        <div className="deck-slot-cd-track" aria-hidden="true">
                          <div
                            className="deck-slot-cd-fill"
                            style={{ transform: `scaleX(${cdRatio})` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {originUnlocked && activeOriginSpell && (
                <div
                  className="item-row equipped"
                  style={{ marginTop: 8, padding: '7px 9px', background: '#fbf3de' }}
                >
                  <img
                    src={activeOriginSpell.icon}
                    alt={activeOriginSpell.name}
                    className="rpg-icon sm"
                  />
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>{activeOriginSpell.name}</span>
                      <span className="tier-pill t5">수동 Lv.{activeOriginLv}</span>
                    </div>
                    <div className="item-desc">
                      게이지 {Math.floor(battle.originGauge ?? 0)}% · 100% 달성 시 상단 전투 화면에서 직접 발동
                    </div>
                  </div>
                  <button
                    type="button"
                    className={battle.originGauge >= 100 ? 'btn-primary' : 'btn-secondary'}
                    style={{ fontSize: 10.5, padding: '5px 8px', whiteSpace: 'nowrap' }}
                    disabled={battle.originGauge < 100 || Boolean(battle.originSequence)}
                    onClick={handleTriggerOrigin}
                  >
                    {battle.originGauge >= 100 ? '🌟 발동!' : `${Math.floor(battle.originGauge ?? 0)}%`}
                  </button>
                </div>
              )}
            </section>

            {/* Active Pet(s) + Quick Stats */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">🐾 동행 파트너 &amp; 전투력</h2>
                <span className="grade-pill">전투력 {stats.powerScore}</span>
              </div>
              <div className="item-row">
                {mainPetId && PET_MAP[mainPetId] ? (
                  <>
                    <img
                      src={PET_MAP[mainPetId].sprite}
                      alt={PET_MAP[mainPetId].name}
                      style={{ width: 52, height: 52, objectFit: 'contain' }}
                    />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>{PET_MAP[mainPetId].name}</span>
                        <span className="section-sub">
                          Lv.{save.ownedPets[mainPetId]?.level ?? 1}
                        </span>
                        {subPetId && PET_MAP[subPetId] && (
                          <span className="grade-pill">
                            + {PET_MAP[subPetId].name}
                          </span>
                        )}
                      </div>
                      <div className="item-desc">
                        {stats.resonance
                          ? stats.resonance.label
                          : `"${PET_MAP[mainPetId].speech}"`}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="item-info">
                    <div className="item-desc">입학식 적성 테스트에서 첫 펫을 만나보세요!</div>
                  </div>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: 11, padding: '6px 9px' }}
                  onClick={() => selectTab('deck')}
                >
                  교체
                </button>
              </div>
            </div>

            {/* Quick Zone Selector & Materials */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">🗺️ 사냥터 빠른 전환</h2>
                <span className="section-sub">🔥&gt;❄️&gt;🌿&gt;⚡&gt;🔥</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 7 }}>
                {(
                  [
                    ['all', '전체'],
                    ['academy', '학원'],
                    ['abyss', '심연·마계'],
                    ['aetheria', '☁️ 에테리아'],
                    ['starsea', '🌌 별바다'],
                    ['tirnanog', '🧚 요정계'],
                  ] as const
                ).map(([fKey, label]) => (
                  <button
                    key={fKey}
                    type="button"
                    className={`artbook-filter-pill${quickZoneFilter === fKey ? ' active' : ''}`}
                    onClick={() => setQuickZoneFilter(fKey)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="zone-chip-grid">
                {quickFilteredZones.map((z) => {
                  const unlocked = unlockedZoneIdSet.has(z.id);
                  const active = save.currentZoneId === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      className={`btn-secondary ${active ? 'active' : ''}`}
                      style={{ fontSize: 11, padding: '7px 4px' }}
                      disabled={!unlocked || (battle.mode === 'farm' && active)}
                      onClick={() => handleSelectZone(z.id)}
                    >
                      {unlocked ? z.name.split('. ')[1] : `🔒 ${z.name.split('. ')[0]}`}
                    </button>
                  );
                })}
              </div>
              <div
                style={{
                  marginTop: 8,
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: 6,
                  fontSize: 11,
                  color: 'var(--ink-muted)',
                }}
              >
                <span>약초 {save.materials.mat_herb ?? 0}</span>
                <span>수정 {save.materials.mat_crystal ?? 0}</span>
                <span>룬 {save.materials.mat_rune_shard ?? 0}</span>
                <span>달이슬 {save.materials.mat_moon_dew ?? 0}</span>
                <span>별결정 {save.materials.mat_star_crystal ?? 0}</span>
                <span>태엽 {save.materials.mat_clock_gear ?? 0}</span>
                <span>주문서 {save.materials.item_scroll ?? 0}</span>
                <span>비스킷 {save.materials.item_pet_treat ?? 0}</span>
              </div>
            </div>
          </>
        )}

        {activeTab === 'classrooms' &&
          (ResolvedClassroomsTab ? (
            <ResolvedClassroomsTab
              save={save}
              isExamRunning={battle.mode !== 'farm'}
              onSelectLesson={handleSelectLesson}
              onGiftTeacher={handleGiftTeacher}
              onUpgradeSpell={handleUpgradeSpell}
              onDecodeScroll={handleDecodeScroll}
              onResearchArcane={handleResearchArcane}
              onAttendSeminar={handleAttendTeacherSeminar}
              onStudyWithClassmate={handleStudyWithClassmate}
              onToggleStriker={handleToggleStriker}
              onLaunchStory={handleLaunchClassroomStory}
              onOverlayModalChange={setChildOverlayModalOpen}
            />
          ) : (
            <Suspense
              fallback={
                <div className="section-card tab-loading-card">📖 마법서를 펼치는 중...</div>
              }
            >
              <ClassroomsTab
                save={save}
                isExamRunning={battle.mode !== 'farm'}
                onSelectLesson={handleSelectLesson}
                onGiftTeacher={handleGiftTeacher}
                onUpgradeSpell={handleUpgradeSpell}
                onDecodeScroll={handleDecodeScroll}
                onResearchArcane={handleResearchArcane}
                onAttendSeminar={handleAttendTeacherSeminar}
                onStudyWithClassmate={handleStudyWithClassmate}
                onToggleStriker={handleToggleStriker}
                onLaunchStory={handleLaunchClassroomStory}
                onOverlayModalChange={setChildOverlayModalOpen}
              />
            </Suspense>
          ))}

        {activeTab === 'deck' &&
          (ResolvedDeckAndGearTab ? (
            <ResolvedDeckAndGearTab
              save={save}
              onEquipSpellSlot={handleEquipSpellSlot}
              onEquipOriginSpell={handleEquipOriginSpell}
              onCycleSlotCondition={handleCycleSlotCondition}
              onChangeAutoMode={handleChangeAutoMode}
              onSavePreset={handleSavePreset}
              onLoadPreset={handleLoadPreset}
              onRenamePreset={handleRenamePreset}
              onAutoRecommendDeck={handleAutoRecommendDeck}
              onUpgradeSpell={handleUpgradeSpell}
              onDecodeScroll={handleDecodeScroll}
              onSelectPet={handleSelectPet}
              onRecruitPet={handleRecruitPet}
              onFeedPet={handleFeedPet}
              onAwakenPet={handleAwakenPet}
              onBuyOrEquipGear={handleBuyOrEquipGear}
              onEnhanceGear={handleEnhanceGear}
              onEnhanceGearBulk={handleEnhanceGearBulk}
              onEngraveGear={handleEngraveGear}
              onEquipMonsterCard={handleEquipMonsterCard}
              onAutoEquipMonsterCards={handleAutoEquipMonsterCards}
              onSelectZone={handleJumpToZoneFromVault}
              onBuyBiscuit={handleBuyBiscuit}
              onBuyCampusMaterial={handleBuyCampusMaterial}
              onUpgradeRelic={handleUpgradeRelic}
              onUpgradePetFeast={handleUpgradePetFeast}
              onUpgradePassive={handleUpgradePassive}
              onTransmuteAlchemy={handleTransmuteAlchemy}
              onUpgradeFoundingRelic={handleUpgradeFoundingRelic}
              onUpgradeGoldFurnace={handleUpgradeGoldFurnace}
              onUnlockConstellationNode={handleUnlockConstellationNode}
              onBulkUnlockConstellation={handleBulkUnlockConstellation}
              onDispatchExpedition={handleDispatchExpedition}
              onAutoDispatchExpeditions={handleAutoDispatchExpeditions}
              onClaimExpeditions={handleClaimExpeditions}
              nowMs={hudNowMs}
              onOverlayModalChange={setChildOverlayModalOpen}
            />
          ) : (
            <Suspense
              fallback={
                <div className="section-card tab-loading-card">📖 마법서를 펼치는 중...</div>
              }
            >
              <DeckAndGearTab
                save={save}
                onEquipSpellSlot={handleEquipSpellSlot}
                onEquipOriginSpell={handleEquipOriginSpell}
                onCycleSlotCondition={handleCycleSlotCondition}
                onChangeAutoMode={handleChangeAutoMode}
                onSavePreset={handleSavePreset}
                onLoadPreset={handleLoadPreset}
                onRenamePreset={handleRenamePreset}
                onAutoRecommendDeck={handleAutoRecommendDeck}
                onUpgradeSpell={handleUpgradeSpell}
                onDecodeScroll={handleDecodeScroll}
                onSelectPet={handleSelectPet}
                onRecruitPet={handleRecruitPet}
                onFeedPet={handleFeedPet}
                onAwakenPet={handleAwakenPet}
                onBuyOrEquipGear={handleBuyOrEquipGear}
                onEnhanceGear={handleEnhanceGear}
                onEnhanceGearBulk={handleEnhanceGearBulk}
                onEngraveGear={handleEngraveGear}
                onEquipMonsterCard={handleEquipMonsterCard}
                onAutoEquipMonsterCards={handleAutoEquipMonsterCards}
                onSelectZone={handleJumpToZoneFromVault}
                onBuyBiscuit={handleBuyBiscuit}
                onBuyCampusMaterial={handleBuyCampusMaterial}
                onUpgradeRelic={handleUpgradeRelic}
                onUpgradePetFeast={handleUpgradePetFeast}
                onUpgradePassive={handleUpgradePassive}
                onTransmuteAlchemy={handleTransmuteAlchemy}
                onUpgradeFoundingRelic={handleUpgradeFoundingRelic}
                onUpgradeGoldFurnace={handleUpgradeGoldFurnace}
                onUnlockConstellationNode={handleUnlockConstellationNode}
                onBulkUnlockConstellation={handleBulkUnlockConstellation}
                onDispatchExpedition={handleDispatchExpedition}
                onAutoDispatchExpeditions={handleAutoDispatchExpeditions}
                onClaimExpeditions={handleClaimExpeditions}
                nowMs={hudNowMs}
                onOverlayModalChange={setChildOverlayModalOpen}
              />
            </Suspense>
          ))}

        {activeTab === 'story' &&
          (ResolvedStoryAndExamsTab ? (
            <ResolvedStoryAndExamsTab
              save={save}
              isExamRunning={battle.mode !== 'farm'}
              battleMode={battle.mode}
              currentTowerFloor={battle.towerFloor}
              currentBossRushWave={battle.bossRushWave}
              currentExamEpisodeId={battle.examEpisodeId}
              focusGoalNonce={storyFocusGoalNonce}
              onRetreatSpecialBattle={handleRetreatBattleCb}
              onAutoRecommendBossRushDeck={handleAutoRecommendBossRushDeck}
              onSelectZone={handleSelectZone}
              onLaunchStory={handleLaunchStoryEpisode}
              onMockBoss={handleMockBoss}
              onStartTower={handleStartTower}
              onStartBossRush={handleStartBossRush}
              onAutoRecommendTowerDeck={handleAutoRecommendTowerDeck}
              onToggleAutoAdvanceZone={handleToggleAutoAdvanceZone}
            />
          ) : (
            <Suspense
              fallback={
                <div className="section-card tab-loading-card">📖 마법서를 펼치는 중...</div>
              }
            >
              <StoryAndExamsTab
                save={save}
                isExamRunning={battle.mode !== 'farm'}
                battleMode={battle.mode}
                currentTowerFloor={battle.towerFloor}
                currentBossRushWave={battle.bossRushWave}
                currentExamEpisodeId={battle.examEpisodeId}
                focusGoalNonce={storyFocusGoalNonce}
                onRetreatSpecialBattle={handleRetreatBattleCb}
                onAutoRecommendBossRushDeck={handleAutoRecommendBossRushDeck}
                onSelectZone={handleSelectZone}
                onLaunchStory={handleLaunchStoryEpisode}
                onMockBoss={handleMockBoss}
                onStartTower={handleStartTower}
                onStartBossRush={handleStartBossRush}
                onAutoRecommendTowerDeck={handleAutoRecommendTowerDeck}
                onToggleAutoAdvanceZone={handleToggleAutoAdvanceZone}
              />
            </Suspense>
          ))}

        {activeTab === 'codex' &&
          (ResolvedCodexTab ? (
            <ResolvedCodexTab
              save={save}
              onChangeUniformElement={handleChangeUniformElement}
              onChangeSkinGrade={handleChangeSkinGrade}
              onClaimTrophies={handleClaimTrophies}
              onChangeDormRoomTheme={handleChangeDormRoomTheme}
              onOverlayModalChange={setChildOverlayModalOpen}
            />
          ) : (
            <Suspense
              fallback={
                <div className="section-card tab-loading-card">📖 마법서를 펼치는 중...</div>
              }
            >
              <CodexTab
                save={save}
                onChangeUniformElement={handleChangeUniformElement}
                onChangeSkinGrade={handleChangeSkinGrade}
                onClaimTrophies={handleClaimTrophies}
                onChangeDormRoomTheme={handleChangeDormRoomTheme}
                onOverlayModalChange={setChildOverlayModalOpen}
              />
            </Suspense>
          ))}
      </main>

      {/* Bottom 5-Tab Navigation Bar */}
      <nav className="bottom-nav" aria-label="메인 탭 메뉴">
        <button
          type="button"
          className={`nav-btn ${activeTab === 'battle' ? 'active' : ''}`}
          onClick={() => selectTab('battle')}
        >
          <Swords size={19} />
          <span>전투</span>
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'classrooms' ? 'active' : ''}`}
          onClick={() => selectTab('classrooms')}
        >
          <GraduationCap size={19} />
          <span>수업</span>
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'deck' ? 'active' : ''}`}
          onClick={() => selectTab('deck')}
        >
          <Sparkles size={19} />
          <span>마법/펫</span>
          {(hasReadyExpedition || hasAffordableConstellation) && (
            <span className="nav-dot" />
          )}
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'story' ? 'active' : ''}`}
          onClick={() => selectTab('story')}
        >
          <Compass size={19} />
          <span>스토리</span>
          {nextReadyStory && <span className="nav-dot" />}
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'codex' ? 'active' : ''}`}
          onClick={() => selectTab('codex')}
        >
          <BookOpen size={19} />
          <span>도감</span>
          {unclaimedTrophyCount > 0 && <span className="nav-dot" />}
        </button>
      </nav>

      <Suspense fallback={null}>
        {activeDialogue && (
          <DialogueModal
            story={activeDialogue.story}
            lines={activeDialogue.lines}
            playerName={save.playerName}
            skinGrade={save.skinGrade}
            starterElement={save.starterElement}
            activePet={mainPetId ? PET_MAP[mainPetId] : null}
            showStarterPicker={activeDialogue.showStarterPicker}
            isUnread={
              !activeDialogue.isClearCutscene &&
              !save.completedStories.includes(activeDialogue.story.id)
            }
            onFinish={handleDialogueFinish}
            onChooseStarter={handleChooseStarter}
          />
        )}

        {pendingOffline && (
          <OfflineRewardModal
            summary={pendingOffline.summary}
            onClaim={() => {
              const now = Date.now();
              const claimed = { ...pendingOffline.nextSave, lastSavedAt: now };
              saveRef.current = claimed;
              lastSavedAtRef.current = now;
              setSave(claimed);
              persistSave(claimed, now);
              setPendingOffline(null);
              resetFarmSessionPending();
              setFarmSession({
                startedAt: now,
                updatedAt: now,
                kills: 0,
                gold: 0,
                exp: 0,
                dmg: { heroSpell: 0, reaction: 0, pet: 0, striker: 0 },
              });
              notify('⭐ 오프라인 방치 보상을 모두 수령했습니다!');
            }}
          />
        )}

        {examDefeatEpId && (
          <ExamTipModal
            examEpisodeId={examDefeatEpId}
            onClose={() => {
              setExamDefeatEpId(null);
              const farmWave = createBattleState(saveRef.current, 'farm');
              battleRef.current = farmWave;
              setBattle(farmWave);
            }}
            onAutoSetupAndRetry={() => {
              const epId = examDefeatEpId;
              const bossId = STORY_MAP[epId]?.examBossId;
              setExamDefeatEpId(null);
              handleAutoRecommendDeck(bossId);
              const retryBattle = createBattleState(saveRef.current, 'exam', epId);
              battleRef.current = retryBattle;
              setBattle(retryBattle);
              selectTab('battle');
            }}
            onOpenDeck={() => {
              setExamDefeatEpId(null);
              const farmWave = createBattleState(saveRef.current, 'farm');
              battleRef.current = farmWave;
              setBattle(farmWave);
              selectTab('deck');
            }}
          />
        )}

        {showSettings && (
          <SettingsModal
            save={save}
            vaultSnapshots={vaultSnapshots}
            onCreateVaultSnapshot={(label) => {
              createSnapshot(label);
              notify('📸 세이브 타임머신 금고에 백업을 저장했습니다!');
            }}
            onRestoreVaultSnapshot={(slotIndex) => {
              const restored = restoreSnapshot(slotIndex);
              if (!restored) {
                notify('백업 슬롯 복원에 실패했습니다.');
                return;
              }
              createSnapshot('복원 전 안전 백업');
              setManualOriginQueue(false);
              const now = Date.now();
              saveRef.current = restored;
              lastSavedAtRef.current = now;
              setSave(restored);
              persistSave(restored, now);
              const fresh = createBattleState(restored, 'farm');
              battleRef.current = fresh;
              setBattle(fresh);
              notify('🕰️ 타임머신 금고에서 세이브를 복원했습니다!');
            }}
            onClose={() => setShowSettings(false)}
            onRename={(name) => setSave((prev) => ({ ...prev, playerName: name }))}
            onImportSave={(loaded) => {
              createSnapshot('복원 전 안전 백업');
              setManualOriginQueue(false);
              const now = Date.now();
              saveRef.current = loaded;
              lastSavedAtRef.current = now;
              setSave(loaded);
              persistSave(loaded, now);
              const fresh = createBattleState(loaded, 'farm');
              battleRef.current = fresh;
              setBattle(fresh);
              notify('💾 세이브 데이터를 복원했습니다!');
            }}
            onResetSave={() => {
              createSnapshot('초기화 전 안전 백업');
              setManualOriginQueue(false);
              clearSave();
              const fresh = createInitialSave();
              const now = Date.now();
              saveRef.current = fresh;
              lastSavedAtRef.current = now;
              setSave(fresh);
              const freshBattle = createBattleState(fresh, 'farm');
              battleRef.current = freshBattle;
              setBattle(freshBattle);
              setActiveDialogue({ story: STORY_MAP.ep_0_1, lines: STORY_MAP.ep_0_1.lines });
            }}
            onNotify={notify}
          />
        )}

        {showQuests && (
          <QuestsModal
            save={save}
            initialTab={questsInitialTab}
            onClose={() => setShowQuests(false)}
            onClaimDaily={handleClaimDaily}
            onClaimAchievement={handleClaimAchievement}
            onEquipTitle={handleEquipTitle}
          />
        )}

        {showCampusEventModal && pendingCampusEvent && (
          <CampusEventModal
            event={pendingCampusEvent}
            save={save}
            onSelectChoice={handleSelectCampusEventChoice}
            onClose={() => setShowCampusEventModal(false)}
          />
        )}
      </Suspense>

      {/* Shared non-overlapping fixed bottom HUD stack (Toast + Campus Event Banner) */}
      {(toast || hasVisibleEventBanner) && (
        <div className="bottom-floating-hud-stack">
          {toast && (
            <div
              className={`toast-banner${hasVisibleEventBanner ? ' has-event-banner' : ''}`}
              role="status"
              aria-live="polite"
            >
              {toast}
            </div>
          )}
          {hasVisibleEventBanner && (
            <div className="campus-event-banner" role="status">
              <span className="campus-event-banner-text">
                💌 캠퍼스 돌발 이벤트 도착!
              </span>
              <button
                type="button"
                className="btn-primary campus-event-open-btn"
                onClick={() => setShowCampusEventModal(true)}
              >
                열기
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
