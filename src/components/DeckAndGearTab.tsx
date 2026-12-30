import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import {
  computeGearSetBonuses,
  GEAR_ITEMS,
  GEAR_SETS,
  GEAR_SLOT_LABEL,
  getMaxGearEnhanceLevel,
} from '../data/gear';
import { MONSTER_CARDS, getMonsterCardStarTier } from '../data/monsterCards';
import { MATERIALS } from '../data/monsters';
import { PET_MAP, PETS } from '../data/pets';
import { ORIGIN_SPELL_BY_ELEMENT, ORIGIN_SPELLS, SPELL_MAP, SPELLS } from '../data/spells';
import { STORY_MAP } from '../data/stories';
import {
  CONSTELLATION_NODES,
  computeConstellationBonuses,
  computeSchoolBulkConstellationUnlock,
} from '../data/constellationTree';
import { isExpeditionComplete } from '../data/expeditions';
import { pinUiAsset } from '../engine/vfxTexturePool';
import {
  CAMPUS_SHOP_ITEMS,
  computeBulkGoldFurnaceUpgrade,
  computeBulkPetFeed,
  computeGoldFurnaceBonuses,
  getGoldFurnaceUpgradeCost,
  getDiscountedGearEnhanceCost,
  getDiscountedPureGoldEngravingCost,
  GOLD_FURNACE_TRACKS,
  GRADUATE_ROYAL_SHOP_ITEMS,
  isGoldFurnaceUnlocked,
  MAX_GOLD_FURNACE_LEVEL,
  canAwakenPet,
  canDecodeScroll,
  canRecruitPet,
  formatEngravingLine,
  getGearEngravingCost,
  isGearEngravable,
  computeBulkGearEnhance,
  computeBulkPassiveUpgrade,
  computeBulkSpellUpgrade,
  expForNextPetLevel,
  getDualPetResonance,
  getMaxPetLevel,
  getMaxSpellLevel,
  getPassiveGradeCap,
  getPassiveUpgradeCost,
  getPetAffinityBonus,
  getPetFeastCost,
  getRelicUpgradeCost,
  getSpellLevelMultiplier,
  getSpellUpgradeCost,
  isSpellUnlocked,
  ALCHEMY_RECIPES,
  canTransmuteAlchemy,
  canUpgradeFoundingRelic,
  computeAlchemyMaxBatches,
  computeFoundingRelicsBonuses,
  FOUNDING_RELIC_SCHOOLS,
  FOUNDING_RELICS,
  getFoundingRelicUpgradeCost,
  MAX_FOUNDING_RELIC_LEVEL,
  PASSIVE_SKILLS,
} from '../engine/progression';
import type {
  AutoDeckMode,
  ElementType,
  GoldFurnaceTrackId,
  MonsterCardSlot,
  PlayerSaveState,
  SlotCondition,
} from '../types/game';

import type { MonsterCardVaultSection as MonsterCardVaultSectionComp } from './MonsterCardVaultSection';
import type { ConstellationTreeSection as ConstellationTreeSectionComp } from './ConstellationTreeSection';
import type { PetExpeditionSection as PetExpeditionSectionComp } from './PetExpeditionSection';

let ResolvedMonsterCardVaultSection: typeof MonsterCardVaultSectionComp | null = null;
let ResolvedConstellationTreeSection: typeof ConstellationTreeSectionComp | null = null;
let ResolvedPetExpeditionSection: typeof PetExpeditionSectionComp | null = null;

const loadMonsterCardVault = () =>
  import('./MonsterCardVaultSection').then((m) => {
    ResolvedMonsterCardVaultSection = m.MonsterCardVaultSection;
    return { default: m.MonsterCardVaultSection };
  });
const loadConstellationTree = () =>
  import('./ConstellationTreeSection').then((m) => {
    ResolvedConstellationTreeSection = m.ConstellationTreeSection;
    return { default: m.ConstellationTreeSection };
  });
const loadPetExpedition = () =>
  import('./PetExpeditionSection').then((m) => {
    ResolvedPetExpeditionSection = m.PetExpeditionSection;
    return { default: m.PetExpeditionSection };
  });

let deckAssetsWarmedOnce = false;
const preloadDeckSubtabs = () => {
  void loadMonsterCardVault();
  void loadConstellationTree();
  void loadPetExpedition();
};

const MonsterCardVaultSection = lazy(loadMonsterCardVault);
const ConstellationTreeSection = lazy(loadConstellationTree);
const PetExpeditionSection = lazy(loadPetExpedition);
const SpellShowcaseModal = lazy(() =>
  import('./SpellShowcaseModal').then((m) => ({ default: m.SpellShowcaseModal }))
);

const CARD_SLOTS: readonly MonsterCardSlot[] = ['weapon', 'armor', 'accessory'];
const GEAR_SLOTS_ORDER = ['staff', 'robe', 'hat', 'boots', 'accessory'] as const;
const GEAR_ITEM_MAP = Object.fromEntries(GEAR_ITEMS.map((g) => [g.id, g]));

interface DeckAndGearTabProps {
  save: PlayerSaveState;
  onEquipSpellSlot: (slotIndex: number, spellId: string) => void;
  onEquipOriginSpell?: (spellId: string) => void;
  onCycleSlotCondition: (slotIndex: number) => void;
  onChangeAutoMode: (mode: AutoDeckMode) => void;
  onSavePreset: (presetIndex: number) => void;
  onLoadPreset: (presetIndex: number) => void;
  onRenamePreset: (presetIndex: number, name: string) => void;
  onAutoRecommendDeck: () => void;
  onUpgradeSpell: (spellId: string, maxSteps?: number) => void;
  onDecodeScroll: (spellId: string) => void;
  onSelectPet: (petId: string, slot?: 0 | 1) => void;
  onRecruitPet: (petId: string) => void;
  onFeedPet: (petId: string, qty?: number) => void;
  onAwakenPet?: (petId: string) => void;
  onBuyOrEquipGear: (gearId: string) => void;
  onEnhanceGear: (gearId: string) => void;
  onEnhanceGearBulk?: (gearId: string, maxSteps?: number) => void;
  onEngraveGear?: (gearId: string, lockedIndices: number[], usePureGold?: boolean) => void;
  onEquipMonsterCard?: (slot: MonsterCardSlot, monsterId: string | null) => void;
  onAutoEquipMonsterCards?: () => void;
  onSelectZone?: (zoneId: string) => void;
  onBuyBiscuit: () => void;
  onBuyCampusMaterial?: (materialId: string, qty?: number) => void;
  onUpgradeRelic?: (maxSteps?: number) => void;
  onUpgradePetFeast?: (maxSteps?: number) => void;
  onUpgradePassive?: (passiveId: string, maxSteps?: number) => void;
  onTransmuteAlchemy?: (recipeId: string, batches?: number) => void;
  onUpgradeFoundingRelic?: (relicId: string, maxSteps?: number) => void;
  onUpgradeGoldFurnace?: (trackId: GoldFurnaceTrackId, maxSteps?: number) => void;
  onUnlockConstellationNode?: (nodeId: string) => void;
  onBulkUnlockConstellation?: (element?: ElementType) => void;
  onDispatchExpedition?: (slotIndex: 0 | 1 | 2, routeId: string, petIds: string[]) => void;
  onAutoDispatchExpeditions?: () => void;
  onClaimExpeditions?: (slotIndex?: 0 | 1 | 2) => void;
  nowMs?: number;
  onOverlayModalChange?: (open: boolean) => void;
}

const CONDITION_LABEL: Record<SlotCondition, string> = {
  default: 'AI추천',
  priority_cd: '쿨마다',
  no_debuff: '디버프X',
  weakness_only: '약점만',
  low_hp_60: 'HP≤60%',
};

const EMPTY_GEAR_SET_BONUSES = computeGearSetBonuses({} as PlayerSaveState['equippedGear']);
const EMPTY_FURNACE_BONUSES = computeGoldFurnaceBonuses({});
const EMPTY_RELIC_BONUSES = computeFoundingRelicsBonuses({});

export const DeckAndGearTab: React.FC<DeckAndGearTabProps> = React.memo(
  ({
    save,
    onEquipSpellSlot,
    onEquipOriginSpell,
    onCycleSlotCondition,
    onChangeAutoMode,
    onSavePreset,
    onLoadPreset,
    onRenamePreset,
    onAutoRecommendDeck,
    onUpgradeSpell,
    onDecodeScroll,
    onSelectPet,
    onRecruitPet,
    onFeedPet,
    onAwakenPet,
    onBuyOrEquipGear,
    onEnhanceGear,
    onEnhanceGearBulk,
    onEngraveGear,
    onEquipMonsterCard,
    onAutoEquipMonsterCards,
    onSelectZone,
    onBuyBiscuit,
    onBuyCampusMaterial,
    onUpgradeRelic,
    onUpgradePetFeast,
    onUpgradePassive,
    onTransmuteAlchemy,
    onUpgradeFoundingRelic,
    onUpgradeGoldFurnace,
    onUnlockConstellationNode,
    onBulkUnlockConstellation,
    onDispatchExpedition,
    onAutoDispatchExpeditions,
    onClaimExpeditions,
    nowMs,
    onOverlayModalChange,
  }) => {
    const [subTab, setSubTab] = useState<
      'deck' | 'passives' | 'constellation' | 'pets' | 'gear' | 'cards' | 'alchemy'
    >('deck');
    const gearSetBonuses = useMemo(
      () => (subTab === 'gear' ? computeGearSetBonuses(save.equippedGear) : EMPTY_GEAR_SET_BONUSES),
      [subTab, save.equippedGear]
    );
    const equippedSetCounts = useMemo(() => {
      const map: Record<string, number> = {};
      for (const s of gearSetBonuses.activeSets) {
        map[s.set.id] = s.equippedCount;
      }
      return map;
    }, [gearSetBonuses]);
    const [relicSchoolFilter, setRelicSchoolFilter] = useState<ElementType | 'all'>('all');
    const [selectedSlot, setSelectedSlot] = useState<number>(0);
    const [elemFilter, setElemFilter] = useState<ElementType | 'all'>('all');
    const [gearFilter, setGearFilter] = useState<
      'all' | 'equipped' | 'g1' | 'g2' | 'g3' | 'g4'
    >('all');
    const [editingPreset, setEditingPreset] = useState<number | null>(null);
    const [presetDraft, setPresetDraft] = useState('');
    const [engravingLocks, setEngravingLocks] = useState<Record<string, number[]>>({});
    const [showcaseSpellId, setShowcaseSpellId] = useState<string | null>(null);
    const [fallbackNow] = useState(() => Date.now());
    const effectiveNowMs = nowMs ?? fallbackNow;

    useEffect(() => {
      onOverlayModalChange?.(Boolean(showcaseSpellId));
      return () => {
        onOverlayModalChange?.(false);
      };
    }, [showcaseSpellId, onOverlayModalChange]);

    const initialGearPinRef = useRef(save.equippedGear);
    useEffect(() => {
      if (deckAssetsWarmedOnce) return;
      const timerId = window.setTimeout(() => {
        deckAssetsWarmedOnce = true;
        preloadDeckSubtabs();
        GEAR_SLOTS_ORDER.forEach((slot) => {
          const eqId = initialGearPinRef.current[slot];
          const eqItem = eqId ? GEAR_ITEM_MAP[eqId] : undefined;
          if (eqItem?.icon) pinUiAsset(eqItem.icon);
        });
        PETS.slice(0, 2).forEach((p) => {
          pinUiAsset(p.sprite);
        });
      }, 220);
      return () => window.clearTimeout(timerId);
    }, []);

    const toggleEngravingLock = (gearId: string, lineIdx: number) => {
      setEngravingLocks((prev) => {
        const cur = prev[gearId] ?? [];
        if (cur.includes(lineIdx)) {
          return { ...prev, [gearId]: cur.filter((i) => i !== lineIdx) };
        }
        if (cur.length >= 2) {
          return { ...prev, [gearId]: [cur[1], lineIdx] };
        }
        return { ...prev, [gearId]: [...cur, lineIdx] };
      });
    };

    const treatsHave = save.materials.item_pet_treat ?? 0;
    const scrollQty = save.materials.item_scroll ?? 0;
    const maxPetLv = getMaxPetLevel(save.grade);
    const mainPetId = save.activePetIds[0] ?? save.activePetId;
    const subPetId = save.grade >= 2 ? save.activePetIds[1] : null;
    const resonance = useMemo(
      () =>
        subTab === 'pets'
          ? getDualPetResonance({
              grade: save.grade,
              activePetId: save.activePetId,
              activePetIds: save.activePetIds,
              ownedPets: save.ownedPets,
            })
          : null,
      [subTab, save.grade, save.activePetId, save.activePetIds, save.ownedPets]
    );

    const maxSpellLv = getMaxSpellLevel(save.grade);
    const totalPassiveLv = useMemo(
      () => PASSIVE_SKILLS.reduce((acc, p) => acc + (save.passiveLevels?.[p.id] ?? 0), 0),
      [save.passiveLevels]
    );
    const constelBonuses = useMemo(
      () =>
        showcaseSpellId !== null
          ? computeConstellationBonuses(save.unlockedConstellationNodes)
          : null,
      [showcaseSpellId, save.unlockedConstellationNodes]
    );
    const bulkConstelCount = useMemo(() => {
      if ((save.unlockedConstellationNodes?.length ?? 0) >= CONSTELLATION_NODES.length) {
        return 0;
      }
      return computeSchoolBulkConstellationUnlock({
        grade: save.grade,
        credits: save.credits,
        gold: save.gold,
        unlockedConstellationNodes: save.unlockedConstellationNodes,
      }).nodeIds.length;
    }, [save.grade, save.credits, save.gold, save.unlockedConstellationNodes]);
    const readyExpeditionCount = useMemo(
      () =>
        (save.petExpeditions ?? []).filter((slot) => isExpeditionComplete(slot, effectiveNowMs))
          .length,
      [save.petExpeditions, effectiveNowMs]
    );
    const hasEmptyCardSocketWithOwned = useMemo(() => {
      if (CARD_SLOTS.every((slot) => Boolean(save.equippedMonsterCards?.[slot]))) {
        return false;
      }
      return CARD_SLOTS.some(
        (slot) =>
          !save.equippedMonsterCards?.[slot] &&
          MONSTER_CARDS.some(
            (card) =>
              card.slot === slot &&
              getMonsterCardStarTier(
                { ownedMonsterCards: save.ownedMonsterCards, monsterKills: save.monsterKills },
                card.monsterId
              ) >= 1
          )
      );
    }, [save.equippedMonsterCards, save.ownedMonsterCards, save.monsterKills]);
    const showcaseSpell = showcaseSpellId ? SPELL_MAP[showcaseSpellId] ?? null : null;
    const showcaseInitialGrade = Math.max(1, Math.min(4, save.grade)) as 1 | 2 | 3 | 4;

    const originUnlocked = useMemo(
      () => save.grade >= 4 || save.completedStories.includes('ep_3_5'),
      [save.grade, save.completedStories]
    );
    const activeOriginId =
      save.equippedOriginSpell ??
      (originUnlocked ? ORIGIN_SPELL_BY_ELEMENT[save.starterElement ?? 'fire'] : null);
    const activeOriginSpell = activeOriginId ? SPELL_MAP[activeOriginId] : null;

    const furnaceUnlocked = useMemo(
      () => isGoldFurnaceUnlocked({ grade: save.grade, completedStories: save.completedStories }),
      [save.grade, save.completedStories]
    );
    const furnaceBonuses = useMemo(
      () =>
        subTab === 'gear' || subTab === 'alchemy'
          ? computeGoldFurnaceBonuses(save.goldFurnaceLevels)
          : EMPTY_FURNACE_BONUSES,
      [subTab, save.goldFurnaceLevels]
    );
    const relicBonuses = useMemo(
      () =>
        subTab === 'alchemy'
          ? computeFoundingRelicsBonuses(save.foundingRelicLevels)
          : EMPTY_RELIC_BONUSES,
      [subTab, save.foundingRelicLevels]
    );

    const filteredSpells = useMemo(
      () =>
        SPELLS.filter(
          (s) => !s.isOrigin && (elemFilter === 'all' || s.element === elemFilter)
        ),
      [elemFilter]
    );
    const spellSliceKey = `${subTab}:${elemFilter}`;
    const [spellSliceState, setSpellSliceState] = useState<{ key: string; limit: number }>({
      key: spellSliceKey,
      limit: 4,
    });
    const visibleSpellLimit =
      spellSliceState.key === spellSliceKey ? spellSliceState.limit : 4;
    const visibleSpells = useMemo(
      () => filteredSpells.slice(0, visibleSpellLimit),
      [filteredSpells, visibleSpellLimit]
    );
    const hasMoreSpells = visibleSpells.length < filteredSpells.length;
    const loadMoreSpells = useCallback(() => {
      setSpellSliceState({ key: spellSliceKey, limit: filteredSpells.length });
    }, [spellSliceKey, filteredSpells.length]);
    const spellSentinelRef = useRef<HTMLDivElement | null>(null);

    const [petSliceState, setPetSliceState] = useState<{ key: string; limit: number }>({
      key: subTab,
      limit: 4,
    });
    const visiblePetLimit = petSliceState.key === subTab ? petSliceState.limit : 4;
    const visiblePets = useMemo(() => PETS.slice(0, visiblePetLimit), [visiblePetLimit]);
    const hasMorePets = visiblePets.length < PETS.length;
    const loadMorePets = useCallback(() => {
      setPetSliceState({ key: subTab, limit: PETS.length });
    }, [subTab]);
    const petSentinelRef = useRef<HTMLDivElement | null>(null);

    const filteredGearItems = useMemo(
      () =>
        subTab === 'gear'
          ? GEAR_ITEMS.filter((item) => {
              if (gearFilter === 'equipped') return save.equippedGear[item.slot] === item.id;
              if (gearFilter === 'g1') return (item.grade ?? 1) === 1;
              if (gearFilter === 'g2') return (item.grade ?? 1) === 2;
              if (gearFilter === 'g3') return (item.grade ?? 1) === 3;
              if (gearFilter === 'g4') return (item.grade ?? 1) === 4;
              return true;
            })
          : [],
      [subTab, gearFilter, save.equippedGear]
    );
    const gearSliceKey = `${subTab}:${gearFilter}`;
    const [gearSliceState, setGearSliceState] = useState<{ key: string; limit: number }>({
      key: gearSliceKey,
      limit: 5,
    });
    const visibleGearLimit = gearSliceState.key === gearSliceKey ? gearSliceState.limit : 5;
    const visibleGearItems = useMemo(
      () => filteredGearItems.slice(0, visibleGearLimit),
      [filteredGearItems, visibleGearLimit]
    );
    const hasMoreGear = visibleGearItems.length < filteredGearItems.length;
    const loadMoreGear = useCallback(() => {
      setGearSliceState({ key: gearSliceKey, limit: filteredGearItems.length });
    }, [gearSliceKey, filteredGearItems.length]);
    const gearSentinelRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      const needExpand =
        (subTab === 'deck' && hasMoreSpells) ||
        (subTab === 'pets' && hasMorePets) ||
        (subTab === 'gear' && hasMoreGear);
      if (!needExpand) return;
      const tc = document.querySelector('.tab-content');
      if (!tc) return;
      const onScroll = () => {
        if (tc.scrollTop > 4) {
          if (subTab === 'deck') loadMoreSpells();
          else if (subTab === 'pets') loadMorePets();
          else if (subTab === 'gear') loadMoreGear();
        }
      };
      tc.addEventListener('scroll', onScroll, { passive: true });
      return () => tc.removeEventListener('scroll', onScroll);
    }, [subTab, hasMoreSpells, hasMorePets, hasMoreGear, loadMoreSpells, loadMorePets, loadMoreGear]);

    useEffect(() => {
      if (subTab !== 'deck' || !hasMoreSpells) return;
      const el = spellSentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const rootEl = el.closest('.tab-content') as HTMLElement | null;
      const observer = new IntersectionObserver(
        (entries) => {
          if ((rootEl?.scrollTop ?? 0) <= 4) return;
          if (entries.some((e) => e.isIntersecting)) loadMoreSpells();
        },
        { root: rootEl, rootMargin: '80px 0px' }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, [subTab, hasMoreSpells, visibleSpellLimit, loadMoreSpells]);

    useEffect(() => {
      if (subTab !== 'pets' || !hasMorePets) return;
      const el = petSentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const rootEl = el.closest('.tab-content') as HTMLElement | null;
      const observer = new IntersectionObserver(
        (entries) => {
          if ((rootEl?.scrollTop ?? 0) <= 4) return;
          if (entries.some((e) => e.isIntersecting)) loadMorePets();
        },
        { root: rootEl, rootMargin: '80px 0px' }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, [subTab, hasMorePets, visiblePetLimit, loadMorePets]);

    useEffect(() => {
      if (subTab !== 'gear' || !hasMoreGear) return;
      const el = gearSentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const rootEl = el.closest('.tab-content') as HTMLElement | null;
      const observer = new IntersectionObserver(
        (entries) => {
          if ((rootEl?.scrollTop ?? 0) <= 4) return;
          if (entries.some((e) => e.isIntersecting)) loadMoreGear();
        },
        { root: rootEl, rootMargin: '80px 0px' }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, [subTab, hasMoreGear, visibleGearLimit, loadMoreGear]);

    const spellBulk5Map = useMemo(() => {
      const map: Record<string, ReturnType<typeof computeBulkSpellUpgrade>> = {};
      if (subTab !== 'deck') return map;
      const slice = {
        grade: save.grade,
        level: save.level,
        lessonLevels: save.lessonLevels,
        decodedScrollIds: save.decodedScrollIds,
        completedStories: save.completedStories,
        spellLevels: save.spellLevels,
        credits: save.credits,
        gold: save.gold,
        materials: { item_scroll: scrollQty },
      } as unknown as PlayerSaveState;
      const targetOriginId =
        save.equippedOriginSpell ??
        (originUnlocked ? ORIGIN_SPELL_BY_ELEMENT[save.starterElement ?? 'fire'] : null);
      if (targetOriginId && originUnlocked) {
        map[targetOriginId] = computeBulkSpellUpgrade(slice, targetOriginId, 5);
      }
      for (const sp of visibleSpells) {
        const lv = save.spellLevels[sp.id] ?? 1;
        if (lv < maxSpellLv && isSpellUnlocked(slice, sp.id)) {
          map[sp.id] = computeBulkSpellUpgrade(slice, sp.id, 5);
        }
      }
      return map;
    }, [
      subTab,
      visibleSpells,
      maxSpellLv,
      originUnlocked,
      save.grade,
      save.level,
      save.lessonLevels,
      save.decodedScrollIds,
      save.completedStories,
      save.spellLevels,
      save.credits,
      save.gold,
      scrollQty,
      save.equippedOriginSpell,
      save.starterElement,
    ]);

    const hasPassiveHandler = Boolean(onUpgradePassive);
    const passiveBulk5Map = useMemo(() => {
      const map: Record<string, ReturnType<typeof computeBulkPassiveUpgrade>> = {};
      if (subTab !== 'passives' || !hasPassiveHandler) return map;
      const slice = {
        grade: save.grade,
        credits: save.credits,
        gold: save.gold,
        materials: { item_scroll: scrollQty },
        passiveLevels: save.passiveLevels,
      };
      for (const ps of PASSIVE_SKILLS) {
        if (save.grade >= ps.unlockGrade) {
          map[ps.id] = computeBulkPassiveUpgrade(slice, ps.id, 5);
        }
      }
      return map;
    }, [subTab, hasPassiveHandler, save.grade, save.credits, save.gold, scrollQty, save.passiveLevels]);

    const petFeedPlanMap = useMemo(() => {
      const map: Record<
        string,
        {
          feed10: ReturnType<typeof computeBulkPetFeed>;
          feedMax: ReturnType<typeof computeBulkPetFeed>;
        }
      > = {};
      if (subTab !== 'pets' || treatsHave <= 0) return map;
      const slice = {
        grade: save.grade,
        ownedPets: save.ownedPets,
        petAffinity: save.petAffinity,
        materials: { item_pet_treat: treatsHave },
      };
      for (const pet of visiblePets) {
        const owned = save.ownedPets[pet.id];
        const petAff = save.petAffinity?.[pet.id] ?? 0;
        if (!owned || (owned.level >= maxPetLv && petAff >= 100)) continue;
        map[pet.id] = {
          feed10: computeBulkPetFeed(slice, pet.id, 10),
          feedMax: computeBulkPetFeed(slice, pet.id, treatsHave),
        };
      }
      return map;
    }, [subTab, visiblePets, treatsHave, maxPetLv, save.grade, save.ownedPets, save.petAffinity]);

    const petFeastPlan = useMemo(() => {
      if (subTab !== 'pets') return null;
      const feastLv = save.petFeastLevel ?? 0;
      const fCost = getPetFeastCost(feastLv);
      const canFeast = treatsHave >= fCost.treats && save.gold >= fCost.gold;
      let remTreats = treatsHave;
      let remGold = save.gold;
      let simLv = feastLv;
      let maxSteps = 0;
      let plan5Steps = 0;
      let plan5Treats = 0;
      let plan5Gold = 0;
      let maxTreats = 0;
      let maxGold = 0;
      while (maxSteps < 500) {
        const c = getPetFeastCost(simLv);
        if (remTreats < c.treats || remGold < c.gold) break;
        remTreats -= c.treats;
        remGold -= c.gold;
        simLv += 1;
        maxSteps += 1;
        maxTreats += c.treats;
        maxGold += c.gold;
        if (maxSteps <= 5) {
          plan5Steps = maxSteps;
          plan5Treats = maxTreats;
          plan5Gold = maxGold;
        }
      }
      return { feastLv, fCost, canFeast, maxSteps, plan5Steps, plan5Treats, plan5Gold, maxTreats, maxGold };
    }, [subTab, save.petFeastLevel, treatsHave, save.gold]);

    const starCrystalsHave = save.materials.mat_star_crystal ?? 0;
    const clockGearsHave = save.materials.mat_clock_gear ?? 0;
    const starlightRelicPlan = useMemo(() => {
      if (subTab !== 'gear') return null;
      const rLv = save.relicLevel ?? 0;
      const rCost = getRelicUpgradeCost(rLv);
      const canRelic =
        save.gold >= rCost.gold &&
        starCrystalsHave >= rCost.starCrystals &&
        clockGearsHave >= rCost.clockGears;
      let remGold = save.gold;
      let remStars = starCrystalsHave;
      let remGears = clockGearsHave;
      let simLv = rLv;
      let maxSteps = 0;
      let plan5Steps = 0;
      let plan5Gold = 0;
      let plan5Stars = 0;
      let plan5Gears = 0;
      let maxGold = 0;
      let maxStars = 0;
      let maxGears = 0;
      while (maxSteps < 500) {
        const c = getRelicUpgradeCost(simLv);
        if (
          remGold < c.gold ||
          remStars < c.starCrystals ||
          remGears < c.clockGears
        ) {
          break;
        }
        remGold -= c.gold;
        remStars -= c.starCrystals;
        remGears -= c.clockGears;
        simLv += 1;
        maxSteps += 1;
        maxGold += c.gold;
        maxStars += c.starCrystals;
        maxGears += c.clockGears;
        if (maxSteps <= 5) {
          plan5Steps = maxSteps;
          plan5Gold = maxGold;
          plan5Stars = maxStars;
          plan5Gears = maxGears;
        }
      }
      return {
        rLv,
        rCost,
        canRelic,
        maxSteps,
        plan5Steps,
        plan5Gold,
        plan5Stars,
        plan5Gears,
        maxGold,
        maxStars,
        maxGears,
      };
    }, [subTab, save.relicLevel, save.gold, starCrystalsHave, clockGearsHave]);

    const hasEnhanceBulkHandler = Boolean(onEnhanceGearBulk);
    const workshopAffinity = save.teacherAffinity?.workshop;
    const workshopSeminarLv = save.teacherSeminarLevels?.workshop;
    const gearBulkEnhMap = useMemo(() => {
      const map: Record<string, ReturnType<typeof computeBulkGearEnhance>> = {};
      if (subTab !== 'gear' || !hasEnhanceBulkHandler) return map;
      const maxEnhLv = getMaxGearEnhanceLevel(save.grade);
      const slice = {
        grade: save.grade,
        gold: save.gold,
        ownedGearIds: save.ownedGearIds,
        gearEnhancements: save.gearEnhancements,
        materials: save.materials,
        teacherAffinity:
          workshopAffinity !== undefined ? { workshop: workshopAffinity } : undefined,
        teacherSeminarLevels:
          workshopSeminarLv !== undefined ? { workshop: workshopSeminarLv } : undefined,
      } as PlayerSaveState;
      for (const item of visibleGearItems) {
        if (!save.ownedGearIds.includes(item.id)) continue;
        const enhLv = save.gearEnhancements[item.id] ?? 0;
        if (enhLv < maxEnhLv) {
          map[item.id] = computeBulkGearEnhance(slice, item.id, maxEnhLv - enhLv);
        }
      }
      return map;
    }, [
      subTab,
      visibleGearItems,
      hasEnhanceBulkHandler,
      save.grade,
      save.gold,
      save.ownedGearIds,
      save.gearEnhancements,
      save.materials,
      workshopAffinity,
      workshopSeminarLv,
    ]);

    const hasFurnaceHandler = Boolean(onUpgradeGoldFurnace);
    const furnacePlansMap = useMemo(() => {
      const map: Partial<
        Record<
          GoldFurnaceTrackId,
          {
            plan1: ReturnType<typeof computeBulkGoldFurnaceUpgrade>;
            plan5: ReturnType<typeof computeBulkGoldFurnaceUpgrade>;
            planMax: ReturnType<typeof computeBulkGoldFurnaceUpgrade>;
          }
        >
      > = {};
      if ((subTab !== 'alchemy' && subTab !== 'gear') || !furnaceUnlocked || !hasFurnaceHandler) {
        return map;
      }
      const slice = {
        grade: save.grade,
        completedStories: save.completedStories,
        gold: save.gold,
        goldFurnaceLevels: save.goldFurnaceLevels,
      };
      for (const trk of GOLD_FURNACE_TRACKS) {
        map[trk.id] = {
          plan1: computeBulkGoldFurnaceUpgrade(slice, trk.id, 1),
          plan5: computeBulkGoldFurnaceUpgrade(slice, trk.id, 5),
          planMax: computeBulkGoldFurnaceUpgrade(slice, trk.id, MAX_GOLD_FURNACE_LEVEL),
        };
      }
      return map;
    }, [
      subTab,
      furnaceUnlocked,
      hasFurnaceHandler,
      save.grade,
      save.completedStories,
      save.gold,
      save.goldFurnaceLevels,
    ]);

    const renderGoldFurnaceCard = () => {
      if (!furnaceUnlocked || !onUpgradeGoldFurnace) return null;
      return (
        <div className="section-card gold-furnace-card" style={{ marginBottom: 12 }}>
          <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
            <h2 className="section-title">
              🪙 황금 성좌 마력로 (총 Lv.{furnaceBonuses.totalLevels})
            </h2>
            <span className="section-sub">학점 0 · 재료 0 · 순수 골드 전용!</span>
          </div>
          <div className="item-desc" style={{ marginBottom: 8, color: '#6b4714' }}>
            남아도는 심연·시계탑 골드를 재료 병목 없이 즉시 영구 능력치로 연성합니다.
            {furnaceBonuses.totalLevels > 0 && (
              <>
                {' '}
                (현재 <strong>마력+{furnaceBonuses.matkFlat} · HP+{furnaceBonuses.hpFlat} · 방어+{furnaceBonuses.defFlat} · 보스+{furnaceBonuses.bossDmgPct}% · 오리진+{furnaceBonuses.originDmgPct}%</strong>)
              </>
            )}
          </div>
          <div className="item-list">
            {GOLD_FURNACE_TRACKS.map((trk) => {
              const lv = save.goldFurnaceLevels?.[trk.id] ?? 0;
              const isMax = lv >= MAX_GOLD_FURNACE_LEVEL;
              const nextCost = getGoldFurnaceUpgradeCost(lv);
              const plans = furnacePlansMap[trk.id];
              const plan1 = plans?.plan1 ?? computeBulkGoldFurnaceUpgrade(save, trk.id, 1);
              const plan5 = plans?.plan5 ?? computeBulkGoldFurnaceUpgrade(save, trk.id, 5);
              const planMax =
                plans?.planMax ?? computeBulkGoldFurnaceUpgrade(save, trk.id, MAX_GOLD_FURNACE_LEVEL);

              return (
                <div key={trk.id} className="item-row furnace-track-row">
                  <div className="item-info">
                    <div className="item-name-line">
                      <span style={{ color: trk.accentColor }}>
                        {trk.icon} {trk.name}
                      </span>
                      <span className="grade-pill">
                        {isMax ? 'Lv.100 MAX' : `Lv.${lv}/${MAX_GOLD_FURNACE_LEVEL}`}
                      </span>
                    </div>
                    <div className="item-stats" style={{ color: '#5c3d14' }}>
                      {trk.perLvSummary} · ✦ {trk.breakthroughSummary}
                    </div>
                    {!isMax && (
                      <div className="item-desc">
                        다음 단련(Lv.{lv + 1}): <strong>{nextCost.toLocaleString()}G</strong>
                        {plan5.steps > 1
                          ? ` · +${plan5.steps}회(${plan5.totalGold.toLocaleString()}G)`
                          : ''}
                      </div>
                    )}
                  </div>
                  {isMax ? (
                    <span className="grade-pill">✦ 황금 극치</span>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <button
                        type="button"
                        className={plan1.steps > 0 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
                        disabled={plan1.steps === 0}
                        onClick={() => onUpgradeGoldFurnace(trk.id, 1)}
                      >
                        🪙 단련 +1
                      </button>
                      <div style={{ display: 'flex', gap: 3 }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ flex: 1, fontSize: 10, padding: '3px 5px' }}
                          disabled={plan5.steps < 2}
                          onClick={() => onUpgradeGoldFurnace(trk.id, 5)}
                        >
                          +{Math.max(2, plan5.steps)}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ flex: 1, fontSize: 10, padding: '3px 5px' }}
                          disabled={planMax.steps < 2}
                          title={
                            planMax.steps > 0
                              ? `보유 골드로 최대 +${planMax.steps}단계 (${planMax.totalGold.toLocaleString()}G)`
                              : '골드 부족'
                          }
                          onClick={() => onUpgradeGoldFurnace(trk.id, MAX_GOLD_FURNACE_LEVEL)}
                        >
                          최대
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    const selectSubTab = useCallback(
      (
        next:
          | 'deck'
          | 'passives'
          | 'constellation'
          | 'pets'
          | 'gear'
          | 'cards'
          | 'alchemy'
      ) => {
        setSubTab(next);
        const tc = document.querySelector('.tab-content');
        if (tc) tc.scrollTop = 0;
      },
      []
    );

    return (
      <>
        <div
          className="subtab-row seven-cols"
          role="tablist"
          aria-label="마법 및 장비 하위 메뉴"
          style={{ gap: 5, marginBottom: 2 }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'deck'}
            className={`subtab-btn ${subTab === 'deck' ? 'active' : ''}`}
            onClick={() => selectSubTab('deck')}
          >
            ✨ 마법덱
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'passives'}
            className={`subtab-btn ${subTab === 'passives' ? 'active' : ''}`}
            onClick={() => selectSubTab('passives')}
          >
            📖 패시브{totalPassiveLv > 0 ? `(${totalPassiveLv})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'constellation'}
            className={`subtab-btn ${subTab === 'constellation' ? 'active' : ''}`}
            style={
              bulkConstelCount > 0 && subTab !== 'constellation'
                ? { borderColor: '#c99438', padding: '6px 2px' }
                : undefined
            }
            title={
              bulkConstelCount > 0
                ? `성좌도 · 즉시 해금 가능한 노드 ${bulkConstelCount}개`
                : '성좌도 스킬 트리'
            }
            onClick={() => selectSubTab('constellation')}
          >
            🌌 성좌도
            {bulkConstelCount > 0 && (
              <span
                className="subtab-count-badge"
                aria-label={`해금 가능한 성좌 노드 ${bulkConstelCount}개`}
              >
                {bulkConstelCount}
              </span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'pets'}
            className={`subtab-btn ${subTab === 'pets' ? 'active' : ''}`}
            style={
              readyExpeditionCount > 0
                ? {
                    fontSize: 10,
                    padding: '6px 2px',
                    gap: 2,
                    ...(subTab !== 'pets' ? { borderColor: '#c99438' } : undefined),
                  }
                : undefined
            }
            title={
              readyExpeditionCount > 0
                ? `환수 · 수령 가능한 탐험 보상 ${readyExpeditionCount}건`
                : '파트너 환수 및 원정 탐험'
            }
            onClick={() => selectSubTab('pets')}
          >
            🐾 환수({Object.keys(save.ownedPets).length})
            {readyExpeditionCount > 0 && (
              <>
                <span aria-hidden="true" style={{ fontSize: 9.5, lineHeight: 1, flexShrink: 0 }}>
                  🎁
                </span>
                <span
                  className="subtab-ready-dot pulse"
                  aria-label={`완료된 탐험 ${readyExpeditionCount}건`}
                />
              </>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'gear'}
            className={`subtab-btn ${subTab === 'gear' ? 'active' : ''}`}
            onClick={() => selectSubTab('gear')}
          >
            🎒 장비
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'cards'}
            className={`subtab-btn ${subTab === 'cards' ? 'active' : ''}`}
            style={
              hasEmptyCardSocketWithOwned && subTab !== 'cards'
                ? { borderColor: '#c99438' }
                : undefined
            }
            title={
              hasEmptyCardSocketWithOwned
                ? '카드 · 장착 가능한 빈 카드 슬롯이 있습니다'
                : '몬스터 카드 보관함'
            }
            onClick={() => selectSubTab('cards')}
          >
            🃏 카드
            {hasEmptyCardSocketWithOwned && (
              <span className="subtab-ready-dot pulse" aria-label="장착 가능한 카드 있음" />
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'alchemy'}
            className={`subtab-btn ${subTab === 'alchemy' ? 'active' : ''}`}
            onClick={() => selectSubTab('alchemy')}
          >
            ⚗️ 연금·유물
          </button>
        </div>

        {/* 1. SPELL DECK SETUP */}
        {subTab === 'deck' && (
          <>
            {/* 3 Deck Presets + Inline Rename + Weakness Auto-Recommend */}
            <div className="section-card">
              <div className="section-heading" style={{ flexWrap: 'wrap', gap: '6px 8px' }}>
                <h2 className="section-title">⚡ 덱 프리셋 &amp; 약점 세팅</h2>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ fontSize: 11, padding: '5px 9px', whiteSpace: 'nowrap', flexShrink: 0 }}
                  onClick={onAutoRecommendDeck}
                >
                  ✨ 약점 자동 추천
                </button>
              </div>
              <div className="preset-grid">
                {[0, 1, 2].map((idx) => {
                  const preset = save.deckPresets[idx];
                  return (
                    <div key={idx} className="preset-box">
                      <button
                        type="button"
                        className={`btn-secondary ${preset ? '' : 'preset-empty'}`}
                        style={{
                          flex: 1,
                          fontSize: 11,
                          padding: '5px 4px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        disabled={!preset}
                        onClick={() => onLoadPreset(idx)}
                      >
                        {preset ? `📂 ${preset.name}` : `프리셋 ${idx + 1}`}
                      </button>
                      {preset && (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: 10, padding: '5px 5px' }}
                          title={`프리셋 ${idx + 1} 이름 변경`}
                          onClick={() => {
                            setEditingPreset(idx);
                            setPresetDraft(preset.name);
                          }}
                        >
                          ✏️
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ fontSize: 10, padding: '5px 5px' }}
                        title={`현재 덱·오리진·펫·장비를 프리셋 ${idx + 1}에 저장`}
                        onClick={() => onSavePreset(idx)}
                      >
                        저장
                      </button>
                    </div>
                  );
                })}
              </div>

              {editingPreset !== null && (
                <div className="preset-rename-row">
                  <input
                    type="text"
                    value={presetDraft}
                    maxLength={8}
                    placeholder="프리셋 이름 (최대 8자)"
                    onChange={(e) => setPresetDraft(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '5px 8px',
                      borderRadius: 7,
                      border: '1px solid var(--parchment-border)',
                      background: '#fff',
                      fontSize: 16,
                    }}
                  />
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: 11, padding: '5px 9px' }}
                    onClick={() => {
                      const trimmed = presetDraft.trim();
                      if (trimmed) onRenamePreset(editingPreset, trimmed);
                      setEditingPreset(null);
                    }}
                  >
                    변경
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 11, padding: '5px 8px' }}
                    onClick={() => setEditingPreset(null)}
                  >
                    취소
                  </button>
                </div>
              )}
            </div>

            {/* Dedicated 5th Manual Slot: 6th-Job Origin Mythic Skill (NEVER auto-casts!) */}
            <div className="section-card origin-slot-card">
              <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
                <h2 className="section-title">🌟 제5슬롯 · Tier-5 오리진 신화 마법</h2>
                <span className="tier-pill t5">수동 발동 전용 · 자동 OFF</span>
              </div>

              {!originUnlocked ? (
                <div className="origin-locked-box">
                  <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                    {ORIGIN_SPELLS.map((osp) => (
                      <img
                        key={osp.id}
                        src={osp.icon}
                        alt={osp.name}
                        className="rpg-icon sm"
                        loading="lazy"
                        decoding="async"
                        style={{ opacity: 0.55 }}
                      />
                    ))}
                  </div>
                  <div className="item-desc" style={{ color: '#5c3b14', fontWeight: 600 }}>
                    🔒 <strong>3학년 졸업시험(Lv.60 · 아스트라)</strong> 합격 시 4속성 Tier-5 오리진 신화
                    스킬이 모두 해금됩니다! 오리진 게이지 100% 달성 시 자동 시전되지 않고 전투 화면의{' '}
                    <strong>[🌟 오리진 발동]</strong> 버튼을 직접 눌러 원하는 타이밍에 터뜨립니다.
                  </div>
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 6,
                      marginBottom: 9,
                    }}
                  >
                    {ORIGIN_SPELLS.map((osp) => {
                      const active = activeOriginSpell?.id === osp.id;
                      const olv = save.spellLevels[osp.id] ?? 1;
                      const meta = ELEMENTS[osp.element];
                      return (
                        <button
                          key={osp.id}
                          type="button"
                          className={`deck-slot ${active ? 'selected' : ''}`}
                          onClick={() => onEquipOriginSpell?.(osp.id)}
                        >
                          <img src={osp.icon} alt={osp.name} className="rpg-icon sm" loading="lazy" decoding="async" />
                          <span className="deck-slot-lv">Lv.{olv}</span>
                          <span className="deck-slot-name">
                            {meta.emoji} {osp.name.replace('오리진 : ', '')}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {activeOriginSpell && (() => {
                    const olv = save.spellLevels[activeOriginSpell.id] ?? 1;
                    const oMult = getSpellLevelMultiplier(olv);
                    const oNextMult = getSpellLevelMultiplier(olv + 1);
                    const oHits = activeOriginSpell.hits ?? 5;
                    const oPerHit = Math.round(activeOriginSpell.basePower * oMult * 100);
                    const oTot = Math.round(activeOriginSpell.basePower * oHits * oMult * 100);
                    const oNextTot = Math.round(
                      activeOriginSpell.basePower * oHits * oNextMult * 100
                    );
                    const oCost = getSpellUpgradeCost(activeOriginSpell, olv);
                    const oBulk5 =
                      spellBulk5Map[activeOriginSpell.id] ?? {
                        steps: 0,
                        nextLv: olv,
                        totalCredits: 0,
                        totalGold: 0,
                        totalScrolls: 0,
                        breakthroughs: [],
                      };
                    const oCanUp =
                      olv < maxSpellLv &&
                      save.credits >= oCost.credits &&
                      save.gold >= oCost.gold &&
                      (save.materials.item_scroll ?? 0) >= oCost.scrolls;
                    return (
                      <div className="item-row equipped" style={{ background: '#fbf2dc' }}>
                        <img
                          src={activeOriginSpell.icon}
                          alt={activeOriginSpell.name}
                          className="rpg-icon"
                          loading="lazy"
                          decoding="async"
                        />
                        <div className="item-info">
                          <div className="item-name-line">
                            <span>{activeOriginSpell.name}</span>
                            <span className="grade-pill">
                              Lv.{olv}/{maxSpellLv} · MP 0
                            </span>
                          </div>
                          <div
                            className="item-stats"
                            style={{ color: '#6b329c', fontWeight: 800 }}
                          >
                            {olv < maxSpellLv
                              ? `신화 위력 ${oPerHit}%×${oHits}타 (총 ${oTot}% → ${oNextTot}%)`
                              : `신화 위력 ${oPerHit}%×${oHits}타 (총 ${oTot}% · MASTER)`}
                          </div>
                          <div className="item-desc">{activeOriginSpell.description}</div>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 4,
                            alignItems: 'flex-end',
                          }}
                        >
                          <button
                            type="button"
                            className="spell-showcase-btn"
                            onClick={() => setShowcaseSpellId(activeOriginSpell.id)}
                          >
                            🎬 연출
                          </button>
                          {olv < maxSpellLv ? (
                            <>
                              <button
                                type="button"
                                className="btn-primary"
                                style={{ fontSize: 10, padding: '5px 7px', whiteSpace: 'nowrap' }}
                                disabled={!oCanUp}
                                title={`학점 ${oCost.credits} · 골드 ${oCost.gold.toLocaleString()}G${
                                  oCost.scrolls > 0 ? ` · 주문서 ${oCost.scrolls}장` : ''
                                }`}
                                onClick={() => onUpgradeSpell(activeOriginSpell.id, 1)}
                              >
                                {oCost.isBreakthrough
                                  ? `🌟돌파 (${oCost.credits}학점·📜${oCost.scrolls})`
                                  : `+1 (${oCost.credits}학점·${oCost.gold}G)`}
                              </button>
                              {oBulk5.steps >= 2 && (
                                <button
                                  type="button"
                                  className="btn-secondary"
                                  style={{ fontSize: 9.5, padding: '4px 7px', whiteSpace: 'nowrap' }}
                                  onClick={() => onUpgradeSpell(activeOriginSpell.id, 5)}
                                >
                                  연속 +{oBulk5.steps}
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="grade-pill">MASTER</span>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>

            <div className="section-card">
              <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
                <h2 className="section-title">장착 중인 자동 마법 덱 (1~4슬롯)</h2>
                <span className="section-sub">조건 칩을 눌러 AI 시전 규칙 변경</span>
              </div>

              <div className="deck-grid">
                {[0, 1, 2, 3].map((idx) => {
                  const spId = save.equippedSpells[idx];
                  const sp = spId ? SPELL_MAP[spId] : null;
                  const lv = sp ? save.spellLevels[sp.id] ?? 1 : 1;
                  const cond: SlotCondition = save.slotConditions[idx] ?? 'default';
                  return (
                    <div
                      key={idx}
                      className={`deck-slot ${selectedSlot === idx ? 'selected' : ''}`}
                      onClick={() => setSelectedSlot(idx)}
                    >
                      {sp ? (
                        <>
                          <img src={sp.icon} alt={sp.name} className="rpg-icon" loading="lazy" decoding="async" />
                          <span className="deck-slot-lv">
                            {sp.tier === 4
                              ? `T4·${lv}`
                              : sp.tier === 3
                                ? `T3·${lv}`
                                : sp.tier === 2
                                  ? `T2·${lv}`
                                  : `Lv.${lv}`}
                          </span>
                          <span className="deck-slot-name">
                            {ELEMENTS[sp.element].emoji} {sp.name}
                          </span>
                        </>
                      ) : (
                        <span className="deck-slot-name">빈 슬롯</span>
                      )}
                      <button
                        type="button"
                        className={`cond-chip ${cond !== 'default' ? 'custom' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCycleSlotCondition(idx);
                        }}
                      >
                        {CONDITION_LABEL[cond]}
                      </button>
                      {sp && (
                        <button
                          type="button"
                          className="spell-showcase-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowcaseSpellId(sp.id);
                          }}
                        >
                          🎬 연출
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Auto-AI mode */}
              <div style={{ marginTop: 10 }}>
                <div className="section-sub" style={{ marginBottom: 5 }}>
                  자동 시전 성향 (원소 해골 연쇄 자동 노림 · 오리진은 수동 전용)
                </div>
                <div className="subtab-row">
                  {(
                    [
                      ['balanced', '⚖️ 균형 (추천)'],
                      ['aggressive', '🔥 극딜 우선'],
                      ['defensive', '🛡️ 회복·방어 우선'],
                    ] as [AutoDeckMode, string][]
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      className={`btn-secondary ${save.autoDeckMode === mode ? 'active' : ''}`}
                      style={{ flex: 1, fontSize: 11, padding: '6px 4px' }}
                      onClick={() => onChangeAutoMode(mode)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="section-card">
              <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
                <h3 className="section-title">보유 마법서 ({selectedSlot + 1}번 슬롯 · 상한 Lv.{maxSpellLv})</h3>
                <span className="section-sub">
                  학점 {save.credits} · {save.gold.toLocaleString()}G · 📜{save.materials.item_scroll ?? 0}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 5, marginBottom: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn-secondary ${elemFilter === 'all' ? 'active' : ''}`}
                  style={{ padding: '6px 10px', fontSize: 11, minHeight: 32 }}
                  onClick={() => setElemFilter('all')}
                >
                  전체
                </button>
                {ELEMENT_ORDER.map((el) => (
                  <button
                    key={el}
                    type="button"
                    className={`btn-secondary ${elemFilter === el ? 'active' : ''}`}
                    style={{ padding: '6px 10px', fontSize: 11, minHeight: 32 }}
                    onClick={() => setElemFilter(el)}
                  >
                    {ELEMENTS[el].emoji} {ELEMENTS[el].label}
                  </button>
                ))}
              </div>

              <div className="item-list">
                {visibleSpells.map((sp) => {
                  const unlocked = isSpellUnlocked(save, sp.id);
                  const equippedIdx = save.equippedSpells.indexOf(sp.id);
                  const lv = save.spellLevels[sp.id] ?? 1;
                  const meta = ELEMENTS[sp.element];
                  const cost = getSpellUpgradeCost(sp, lv);
                  const bulk5 = unlocked ? spellBulk5Map[sp.id] ?? null : null;
                  const canUpgrade =
                    unlocked &&
                    lv < maxSpellLv &&
                    save.credits >= cost.credits &&
                    save.gold >= cost.gold &&
                    (save.materials.item_scroll ?? 0) >= cost.scrolls;
                  const decodeCheck = sp.requiresScrollDecode
                    ? canDecodeScroll(save, sp.id)
                    : null;

                  const curMult = getSpellLevelMultiplier(lv);
                  const nextMult = getSpellLevelMultiplier(lv + 1);
                  const hits = sp.hits ?? 1;
                  const healBoost = lv >= 20 ? 1.12 : lv >= 10 ? 1.05 : 1.0;
                  const nextHealBoost = lv + 1 >= 20 ? 1.12 : lv + 1 >= 10 ? 1.05 : 1.0;

                  let powerLine = '';
                  if (unlocked) {
                    if (sp.kind === 'buff') {
                      const curShield = lv >= 2 ? Math.round(35 * curMult) : 0;
                      const nextShield = Math.round(35 * nextMult);
                      powerLine =
                        lv < maxSpellLv
                          ? `가속 +25% (${lv >= 20 ? 5 : 4}턴) · 보조장벽 ${curShield}% → ${nextShield}%`
                          : `가속 +25% (${lv >= 20 ? 5 : 4}턴) · 보조장벽 ${curShield}%`;
                    } else if (sp.kind === 'heal' || sp.kind === 'shield') {
                      const curPct = Math.round(sp.basePower * curMult * healBoost * 100);
                      const nxtPct = Math.round(sp.basePower * nextMult * nextHealBoost * 100);
                      const tag = sp.kind === 'heal' ? '회복 계수' : '보호막 계수';
                      powerLine =
                        lv < maxSpellLv ? `${tag} ${curPct}% → ${nxtPct}%` : `${tag} ${curPct}%`;
                    } else if (hits > 1) {
                      const perHit = Math.round(sp.basePower * curMult * 100);
                      const curTot = Math.round(sp.basePower * hits * curMult * 100);
                      const nxtTot = Math.round(sp.basePower * hits * nextMult * 100);
                      powerLine =
                        lv < maxSpellLv
                          ? `위력 ${perHit}%×${hits}타 (총 ${curTot}% → ${nxtTot}%)`
                          : `위력 ${perHit}%×${hits}타 (총 ${curTot}%)`;
                    } else {
                      const curPct = Math.round(sp.basePower * curMult * 100);
                      const nxtPct = Math.round(sp.basePower * nextMult * 100);
                      powerLine =
                        lv < maxSpellLv
                          ? `위력 ${curPct}% → ${nxtPct}% (+5%/Lv)`
                          : `위력 ${curPct}% (MAX)`;
                    }
                  }

                  const milestoneTag =
                    lv >= 50
                      ? '🌟 코어완성: 크확+4%·상태+8%·크뎀+15%·방무15%'
                      : lv >= 30
                        ? '✦ 돌파효과: 크확+4% · 상태+8% · 크뎀+15% (Lv.50 방무15%)'
                        : lv >= 20
                          ? '✦ 돌파효과: 크확+4% · 상태이상+8% (Lv.30 크뎀+15%)'
                          : lv >= 10
                            ? `✦ 돌파효과: ${sp.kind === 'heal' || sp.kind === 'shield' ? '효율+5%' : '치명타율+4%p'} (Lv.20 상태+8%)`
                            : '다음 돌파 Lv.10: 치명타율+4%p (회복·보호막 +5%)';

                  return (
                    <div
                      key={sp.id}
                      className={`item-row ${equippedIdx >= 0 ? 'equipped' : ''}`}
                      style={{ opacity: unlocked ? 1 : 0.6 }}
                    >
                      <img src={sp.icon} alt={sp.name} className="rpg-icon sm" loading="lazy" decoding="async" />
                      <div className="item-info">
                        <div className="item-name-line">
                          <span>{sp.name}</span>
                          {sp.tier === 4 && <span className="tier-pill t4">✦ T4 각성</span>}
                          {sp.tier === 3 && <span className="tier-pill t3">✦ T3</span>}
                          {sp.tier === 2 && <span className="tier-pill">T2</span>}
                          <span
                            className="elem-pill"
                            style={{
                              background: meta.softBg,
                              color: meta.color,
                              borderColor: meta.borderColor,
                            }}
                          >
                            {meta.emoji} {meta.label}
                          </span>
                          {unlocked && (
                            <span className="section-sub">
                              Lv.{lv}/{maxSpellLv} · MP {sp.mpCost}
                            </span>
                          )}
                        </div>
                        {unlocked && (
                          <div
                            className="item-stats"
                            style={{ color: '#7b4e16', fontWeight: 700, marginTop: 1 }}
                          >
                            {powerLine}
                          </div>
                        )}
                        <div className="item-desc">
                          {unlocked
                            ? sp.description
                            : sp.requiresScrollDecode
                              ? sp.tier === 4
                                ? `3학년 Lv.${sp.requiresHeroLv ?? 52} · ${meta.label} 수업 Lv.${sp.unlockLessonLv} 달성 후 도서관 각성 서판 해독`
                                : `${sp.tier ?? 2}학년 ${meta.label} 수업 Lv.${sp.unlockLessonLv} 달성 후 도서관 주문서 해독`
                              : `${meta.label} 교실 수업 Lv.${sp.unlockLessonLv} 달성 시 자동 해금`}
                        </div>
                        {unlocked && (
                          <div className="item-desc" style={{ fontSize: 10, color: '#84623a' }}>
                            {milestoneTag}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                        <button
                          type="button"
                          className="spell-showcase-btn"
                          onClick={() => setShowcaseSpellId(sp.id)}
                        >
                          🎬 연출
                        </button>
                        {unlocked ? (
                          <>
                            <button
                              type="button"
                              className={equippedIdx >= 0 ? 'btn-secondary' : 'btn-primary'}
                              style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap', width: '100%' }}
                              onClick={() => onEquipSpellSlot(selectedSlot, sp.id)}
                            >
                              {equippedIdx >= 0 ? `${equippedIdx + 1}번 장착` : '장착'}
                            </button>
                            {lv < maxSpellLv ? (
                              <div style={{ display: 'flex', gap: 3 }}>
                                <button
                                  type="button"
                                  className={cost.isBreakthrough ? 'btn-primary' : 'btn-secondary'}
                                  style={{ fontSize: 9.5, padding: '4px 6px', whiteSpace: 'nowrap' }}
                                  disabled={!canUpgrade}
                                  title={`학점 ${cost.credits} · 골드 ${cost.gold}G${cost.scrolls > 0 ? ` · 주문서 ${cost.scrolls}장` : ''}`}
                                  onClick={() => onUpgradeSpell(sp.id, 1)}
                                >
                                  {cost.isBreakthrough
                                    ? `🌟돌파 (${cost.credits}학점·📜${cost.scrolls})`
                                    : `+1 (${cost.credits}학점·${cost.gold}G)`}
                                </button>
                                {bulk5 && bulk5.steps >= 2 && (
                                  <button
                                    type="button"
                                    className="btn-secondary"
                                    style={{ fontSize: 9.5, padding: '4px 5px', whiteSpace: 'nowrap' }}
                                    title={`학점 ${bulk5.totalCredits} · 골드 ${bulk5.totalGold}G${bulk5.totalScrolls > 0 ? ` · 주문서 ${bulk5.totalScrolls}장` : ''}`}
                                    onClick={() => onUpgradeSpell(sp.id, 5)}
                                  >
                                    +{bulk5.steps}
                                  </button>
                                )}
                              </div>
                            ) : (
                              <span className="grade-pill" style={{ fontSize: 9.5 }}>
                                {save.grade >= 4 ? 'MASTER' : `${save.grade}학년 상한`}
                              </span>
                            )}
                          </>
                        ) : (
                          sp.requiresScrollDecode &&
                          decodeCheck && (
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ fontSize: 10, padding: '5px 7px', whiteSpace: 'nowrap' }}
                              disabled={!decodeCheck.ok}
                              title={decodeCheck.reason}
                              onClick={() => onDecodeScroll(sp.id)}
                            >
                              📜 해독
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {hasMoreSpells && (
                <div
                  ref={spellSentinelRef}
                  style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 11.5, padding: '7px 14px' }}
                    onClick={loadMoreSpells}
                  >
                    📖 마법서 더 보기 ({visibleSpells.length}/{filteredSpells.length})
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* 1B. PASSIVE MAGIC SKILLS (v4.1 Maple-style Passive Mastery Tree) */}
        {subTab === 'passives' && (
          <div className="section-card">
            <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
              <h2 className="section-title">📖 마법 패시브 코어 (영구 숙련)</h2>
              <span className="section-sub">
                학점 {save.credits} · {save.gold.toLocaleString()}G · 📜{save.materials.item_scroll ?? 0}
              </span>
            </div>
            <div
              className="item-desc"
              style={{
                marginBottom: 10,
                padding: '7px 9px',
                borderRadius: 8,
                background: 'rgba(196, 155, 84, 0.14)',
                border: '1px solid rgba(173, 129, 62, 0.35)',
                color: '#5a3f1a',
                fontWeight: 600,
              }}
            >
              장착 슬롯 없이 상시 발동되는 루미아 정통 마법학 패시브입니다. 학년 진급에 따라 마스터 상한(1학년 Lv.10 → 2학년 Lv.20 → 3학년 마스터)이 개방되며, 10레벨 돌파 시 고대 주문서가 필요합니다.
            </div>

            <div className="item-list">
              {PASSIVE_SKILLS.map((ps) => {
                const unlocked = save.grade >= ps.unlockGrade;
                const lv = save.passiveLevels?.[ps.id] ?? 0;
                const cap = getPassiveGradeCap(ps, save.grade);
                const cost = getPassiveUpgradeCost(ps, lv);
                const bulk5 =
                  unlocked && onUpgradePassive
                    ? passiveBulk5Map[ps.id] ?? null
                    : null;
                const canUpgrade =
                  unlocked &&
                  Boolean(onUpgradePassive) &&
                  lv < cap &&
                  save.credits >= cost.credits &&
                  save.gold >= cost.gold &&
                  (save.materials.item_scroll ?? 0) >= cost.scrolls;

                return (
                  <div
                    key={ps.id}
                    className={`item-row ${lv > 0 ? 'equipped' : ''}`}
                    style={{ opacity: unlocked ? 1 : 0.62 }}
                  >
                    <img src={ps.icon} alt={ps.name} className="rpg-icon" loading="lazy" decoding="async" />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>{ps.name}</span>
                        <span className="tier-pill">{ps.shortTag}</span>
                        {unlocked ? (
                          <span className="grade-pill">
                            Lv.{lv}/{cap}
                          </span>
                        ) : (
                          <span className="section-sub">🔒 {ps.unlockGrade}학년 진급 해금</span>
                        )}
                      </div>
                      <div
                        className="item-stats"
                        style={{ color: '#7b4e16', fontWeight: 700, marginTop: 2 }}
                      >
                        {lv > 0 ? `현재: ${ps.formatEffect(lv)}` : '미습득 (Lv.0)'}
                        {unlocked && lv < cap ? ` → 다음: ${ps.formatEffect(lv + 1)}` : ''}
                      </div>
                      <div className="item-desc">{ps.description}</div>
                      {unlocked && lv < cap && (
                        <div className="item-desc" style={{ fontSize: 10, color: '#7e5c2f' }}>
                          비용: 학점 {cost.credits} · 골드 {cost.gold.toLocaleString()}G
                          {cost.scrolls > 0 ? ` · 📜 고대 주문서 ${cost.scrolls}장 (10단위 돌파)` : ''}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                      {!unlocked ? (
                        <span className="grade-pill" style={{ fontSize: 10 }}>
                          {ps.unlockGrade}학년 해금
                        </span>
                      ) : lv >= cap ? (
                        <span className="grade-pill" style={{ fontSize: 10 }}>
                          {lv >= ps.maxLevel ? 'MASTER' : `${save.grade}학년 상한`}
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ fontSize: 10.5, padding: '5px 8px', whiteSpace: 'nowrap' }}
                            disabled={!canUpgrade}
                            onClick={() => onUpgradePassive?.(ps.id, 1)}
                          >
                            {cost.isBreakthrough ? `🌟 Lv.${lv + 1} 돌파` : '강화 +1'}
                          </button>
                          {bulk5 && bulk5.steps >= 2 && (
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ fontSize: 9.5, padding: '4px 7px', whiteSpace: 'nowrap' }}
                              title={`학점 ${bulk5.totalCredits} · 골드 ${bulk5.totalGold.toLocaleString()}G${bulk5.totalScrolls > 0 ? ` · 주문서 ${bulk5.totalScrolls}장` : ''}`}
                              onClick={() => onUpgradePassive?.(ps.id, 5)}
                            >
                              연속 +{bulk5.steps}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 1C. CONSTELLATION SKILL TREE */}
        {subTab === 'constellation' &&
          (ResolvedConstellationTreeSection ? (
            <ResolvedConstellationTreeSection
              save={save}
              onUnlockNode={(nodeId) => onUnlockConstellationNode?.(nodeId)}
              onBulkUnlockSchool={(el) => onBulkUnlockConstellation?.(el)}
            />
          ) : (
            <Suspense fallback={<div className="subtab-lazy-fallback">마도서 펼치는 중...</div>}>
              <ConstellationTreeSection
                save={save}
                onUnlockNode={(nodeId) => onUnlockConstellationNode?.(nodeId)}
                onBulkUnlockSchool={(el) => onBulkUnlockConstellation?.(el)}
              />
            </Suspense>
          ))}

        {/* 2. PARTNER PETS & EXPEDITIONS */}
        {subTab === 'pets' && (
          <>
            <div className="section-card">
              <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
                <h2 className="section-title">
                  🐾 파트너 환수 {save.grade >= 2 ? '(메인 + 보조 2마리 동행!)' : '(1학년 4속성)'}
                </h2>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap', flexShrink: 0 }}
                  disabled={save.gold < 60}
                  onClick={onBuyBiscuit}
                >
                  ⭐ 비스킷 (60G · {treatsHave})
                </button>
              </div>

              {save.grade >= 2 && (
                <div className="resonance-banner">
                  {resonance ? (
                    <span>{resonance.label}</span>
                  ) : (
                    <span>
                      💡 2학년 특전: 메인·보조 환수 2마리를 동행시켜 <strong>동원소(+12% 피해)</strong>{' '}
                      또는 <strong>상성 인접(+8% 속도·마력)</strong> 원소 공명을 발동해 보세요!
                    </span>
                  )}
                </div>
              )}

              {ResolvedPetExpeditionSection ? (
                <ResolvedPetExpeditionSection
                  save={save}
                  nowMs={effectiveNowMs}
                  onDispatchExpedition={(slotIdx, routeId, petIds) =>
                    onDispatchExpedition?.(slotIdx, routeId, petIds)
                  }
                  onAutoDispatchAll={() => onAutoDispatchExpeditions?.()}
                  onClaimCompletedExpeditions={(slotIdx) => onClaimExpeditions?.(slotIdx)}
                />
              ) : (
                <Suspense fallback={<div className="subtab-lazy-fallback">마도서 펼치는 중...</div>}>
                  <PetExpeditionSection
                    save={save}
                    nowMs={effectiveNowMs}
                    onDispatchExpedition={(slotIdx, routeId, petIds) =>
                      onDispatchExpedition?.(slotIdx, routeId, petIds)
                    }
                    onAutoDispatchAll={() => onAutoDispatchExpeditions?.()}
                    onClaimCompletedExpeditions={(slotIdx) => onClaimExpeditions?.(slotIdx)}
                  />
                </Suspense>
              )}

              <div style={{ height: 10 }} />

            {onUpgradePetFeast && petFeastPlan && (() => {
              const { feastLv, fCost, canFeast, maxSteps, plan5Steps, plan5Treats, plan5Gold, maxTreats, maxGold } = petFeastPlan;
              return (
                <div
                  className="item-row"
                  style={{ marginBottom: 10, borderColor: '#c99b42', background: '#fdf8ec' }}
                >
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>🍰 파트너 펫 별빛 특제 만찬</span>
                      <span className="grade-pill">만찬 Lv.{feastLv}</span>
                    </div>
                    <div className="item-stats">
                      영구 효과: 마력 +{feastLv * 5} · 최대 HP +{feastLv * 40} · 속도 +{feastLv} · 펫 스킬 위력 +{feastLv * 2}%
                    </div>
                    <div className="item-desc">
                      다음 만찬 비용: 비스킷 {fCost.treats}개 + {fCost.gold.toLocaleString()}G (만렙·교감 이후 남는 비스킷 활용!)
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'stretch' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ fontSize: 11, padding: '5px 9px', whiteSpace: 'nowrap' }}
                      disabled={!canFeast}
                      onClick={() => onUpgradePetFeast(1)}
                    >
                      만찬 +1
                    </button>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ flex: 1, fontSize: 10, padding: '3px 5px', whiteSpace: 'nowrap' }}
                        disabled={maxSteps < 2}
                        title={
                          plan5Steps > 1
                            ? `+${plan5Steps}회 (비스킷 ${plan5Treats} · ${plan5Gold.toLocaleString()}G)`
                            : '2회 이상 열 자원 부족'
                        }
                        onClick={() => onUpgradePetFeast(5)}
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ flex: 1, fontSize: 10, padding: '3px 5px', whiteSpace: 'nowrap' }}
                        disabled={maxSteps < 2}
                        title={
                          maxSteps > 1
                            ? `최대 +${maxSteps}회 (비스킷 ${maxTreats} · ${maxGold.toLocaleString()}G)`
                            : '2회 이상 열 자원 부족'
                        }
                        onClick={() => onUpgradePetFeast(999)}
                      >
                        최대
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="item-list">
              {visiblePets.map((pet) => {
                const owned = save.ownedPets[pet.id];
                const petAff = save.petAffinity?.[pet.id] ?? 0;
                const isMain = mainPetId === pet.id;
                const isSub = subPetId === pet.id;
                const meta = ELEMENTS[pet.element];
                const isAwakenedMythic = Boolean(pet.awakensFromPetId);
                const isStoryRecruitPet = Boolean(pet.recruitStoryId);
                const awakenCheck = isAwakenedMythic ? canAwakenPet(save, pet.id) : null;
                const recruitCheck =
                  !owned && !isAwakenedMythic ? canRecruitPet(save, pet.id) : null;
                const srcPet = pet.awakensFromPetId ? PET_MAP[pet.awakensFromPetId] : null;
                const reqLesson = pet.recruitLessonLv ?? 2;
                const reqGold = pet.recruitGold ?? 220;
                const gradeLocked = pet.grade > save.grade;
                const lessonReady =
                  !isAwakenedMythic &&
                  !isStoryRecruitPet &&
                  !gradeLocked &&
                  (save.lessonLevels[pet.element] ?? 0) >= reqLesson;
                const canRecruit = Boolean(recruitCheck?.ok);
                const reqStory = pet.recruitStoryId ? STORY_MAP[pet.recruitStoryId] : undefined;
                const reqStoryLabel = reqStory?.code ?? pet.recruitStoryId ?? '';
                const matReqParts = pet.recruitMaterials
                  ? Object.entries(pet.recruitMaterials).map(
                      ([matId, qty]) => `${MATERIALS[matId]?.name ?? matId} ${qty}`
                    )
                  : [];
                const cannotFeed =
                  !owned || treatsHave <= 0 || (owned.level >= maxPetLv && petAff >= 100);
                const feedPlans = !cannotFeed ? petFeedPlanMap[pet.id] : undefined;
                const feed10Plan = feedPlans?.feed10 ?? null;
                const feedMaxPlan = feedPlans?.feedMax ?? null;

                return (
                  <div
                    key={pet.id}
                    className={`item-row ${isMain || isSub ? 'equipped' : ''}`}
                    style={{
                      alignItems: 'flex-start',
                      opacity: gradeLocked ? 0.55 : 1,
                    }}
                  >
                    <img
                      src={pet.sprite}
                      alt={pet.name}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: 64,
                        height: 64,
                        objectFit: 'contain',
                        opacity: owned ? 1 : 0.45,
                      }}
                    />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>{pet.name}</span>
                        {pet.grade >= 4 ? (
                          <span className="tier-pill t5">🌟성좌신수</span>
                        ) : (
                          <span className="grade-pill">{pet.grade}학년</span>
                        )}
                        <span
                          className="elem-pill"
                          style={{
                            background: meta.softBg,
                            color: meta.color,
                            borderColor: meta.borderColor,
                          }}
                        >
                          {meta.emoji} {pet.species}
                        </span>
                        {owned && (
                          <span className="section-sub">
                            Lv.{owned.level}/{maxPetLv} · 💗교감 Lv.
                            {getPetAffinityBonus(pet, petAff).level} ({petAff}/100)
                          </span>
                        )}
                      </div>
                      <div className="item-desc">
                        <strong>{pet.skillName}</strong>: {pet.skillDesc}
                      </div>
                      {pet.astralAuraLabel && (
                        <div className="item-stats" style={{ color: '#6b329c', fontWeight: 800 }}>
                          {pet.astralAuraLabel}
                          {isSub ? ' (보조 배치 시 50%)' : ''}
                        </div>
                      )}
                      <div className="item-stats">
                        패시브: {pet.passiveLabel} +
                        {Math.round(
                          pet.passivePerLv *
                            (owned?.level ?? 1) *
                            getPetAffinityBonus(pet, petAff).companionMult *
                            (isSub ? 0.5 : 1)
                        )}
                        {isSub ? ' (보조 50% 반영)' : ''}
                        {owned &&
                          owned.level < maxPetLv &&
                          ` · EXP ${owned.exp}/${expForNextPetLevel(owned.level)}`}
                      </div>
                      {owned && (
                        <div
                          className="item-stats"
                          style={{
                            color: petAff >= 20 ? '#3e7a48' : '#7c5821',
                          }}
                        >
                          💗 유대: {getPetAffinityBonus(pet, petAff).summaryLabel}
                        </div>
                      )}
                      {owned && (
                        <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>
                          "{pet.speech}"
                        </div>
                      )}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 7 }}>
                        {owned ? (
                          <>
                            <button
                              type="button"
                              className={isMain ? 'btn-secondary active' : 'btn-primary'}
                              style={{ fontSize: 11, padding: '5px 8px' }}
                              onClick={() => onSelectPet(pet.id, 0)}
                            >
                              {isMain ? '★ 메인 동행' : '메인 배치'}
                            </button>
                            {save.grade >= 2 && (
                              <button
                                type="button"
                                className={isSub ? 'btn-secondary active' : 'btn-secondary'}
                                style={{ fontSize: 11, padding: '5px 8px' }}
                                disabled={isMain}
                                onClick={() => onSelectPet(pet.id, 1)}
                              >
                                {isSub ? '☆ 보조 동행' : '보조 배치'}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ fontSize: 11, padding: '5px 8px' }}
                              disabled={cannotFeed}
                              onClick={() => onFeedPet(pet.id, 1)}
                            >
                              🍪 ×1
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ fontSize: 11, padding: '5px 8px' }}
                              disabled={cannotFeed || (feed10Plan?.count ?? 0) <= 0}
                              title={
                                feed10Plan && feed10Plan.count > 0
                                  ? `비스킷 ${feed10Plan.count}개 사용 → Lv.${feed10Plan.level} · 교감 ${feed10Plan.affinity}/100`
                                  : '사용할 비스킷 없음 또는 육성 완료'
                              }
                              onClick={() => onFeedPet(pet.id, 10)}
                            >
                              ⚡ 비스킷 +10
                            </button>
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ fontSize: 11, padding: '5px 8px' }}
                              disabled={cannotFeed || (feedMaxPlan?.count ?? 0) <= 0}
                              title={
                                feedMaxPlan && feedMaxPlan.count > 0
                                  ? `비스킷 ${feedMaxPlan.count}개 일괄 사용 → Lv.${feedMaxPlan.level} · 교감 ${feedMaxPlan.affinity}/100`
                                  : '사용할 비스킷 없음 또는 육성 완료'
                              }
                              onClick={() => onFeedPet(pet.id, treatsHave)}
                            >
                              ⚡ 최대 육성
                            </button>
                          </>
                        ) : gradeLocked ? (
                          <span className="section-sub">🔒 {pet.unlockHint}</span>
                        ) : isAwakenedMythic && pet.awakeningCost ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%' }}>
                            <div className="item-desc" style={{ fontSize: 10.5, color: '#6b329c', fontWeight: 700 }}>
                              조건: {srcPet?.name ?? '3학년 환수'} Lv.50 &amp; 교감 100 · 비용{' '}
                              {pet.awakeningCost.gold.toLocaleString()}G · 별결정 {pet.awakeningCost.starCrystals} · 태엽{' '}
                              {pet.awakeningCost.clockGears} · 📜{pet.awakeningCost.scrolls}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn-primary"
                                style={{ fontSize: 11, padding: '5px 10px' }}
                                disabled={!awakenCheck?.ok}
                                title={awakenCheck?.reason}
                                onClick={() => onAwakenPet?.(pet.id)}
                              >
                                🌟 성좌 초월 각성 (Lv.50 계승 · 기존 환수 도감 유지!)
                              </button>
                              {!awakenCheck?.ok && awakenCheck?.reason && (
                                <span style={{ fontSize: 10.5, color: '#9c4328', fontWeight: 600 }}>
                                  ({awakenCheck.reason})
                                </span>
                              )}
                            </div>
                          </div>
                        ) : isStoryRecruitPet ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%' }}>
                            <div className="item-desc" style={{ fontSize: 10.5, color: '#2b5e73', fontWeight: 700 }}>
                              조건: [{reqStoryLabel}] 클리어
                              {reqGold > 0 ? ` · 비용 ${reqGold.toLocaleString()}G` : ''}
                              {matReqParts.length > 0 ? ` · ${matReqParts.join(' · ')}` : ''}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn-primary"
                                style={{ fontSize: 11, padding: '5px 10px' }}
                                disabled={!canRecruit}
                                title={recruitCheck?.reason}
                                onClick={() => onRecruitPet(pet.id)}
                              >
                                ☁️ 천상 환수 영입
                              </button>
                              {!recruitCheck?.ok && recruitCheck?.reason && (
                                <span style={{ fontSize: 10.5, color: '#9c4328', fontWeight: 600 }}>
                                  ({recruitCheck.reason})
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ fontSize: 11, padding: '5px 10px' }}
                            disabled={!canRecruit}
                            onClick={() => onRecruitPet(pet.id)}
                          >
                            {lessonReady
                              ? `✨ ${meta.label} 수업 Lv.${reqLesson} 달성! 무료 영입`
                              : `친밀 영입 (${reqGold}G 또는 수업 Lv.${reqLesson})`}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
              {hasMorePets && (
                <div
                  ref={petSentinelRef}
                  style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 11.5, padding: '7px 14px' }}
                    onClick={loadMorePets}
                  >
                    🐾 환수 더 보기 ({visiblePets.length}/{PETS.length})
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* 3. GEAR, SHOP & ENHANCEMENT (+1..+5, 졸업생 +6..+10 신화 세공 & 심연 신화 세트) */}
        {subTab === 'gear' && (
          <div className="section-card" style={{ padding: '9px 10px' }}>
            <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px', marginBottom: 6 }}>
              <h2 className="section-title">
                🎒 루미아 장비 · 마력 세공(+{getMaxGearEnhanceLevel(save.grade)}
                {save.grade >= 4 ? ' 신화' : ''})
              </h2>
              <span className="section-sub">보유 {save.gold.toLocaleString()}G</span>
            </div>

            {/* v15.6.1 5-Slot Equipped Gear Overview (immediately visible above the fold) */}
            <div className="equipped-gear-slots-grid" aria-label="장착 중인 장비 슬롯">
              {GEAR_SLOTS_ORDER.map((slot) => {
                const eqId = save.equippedGear[slot];
                const eqItem = eqId ? GEAR_ITEM_MAP[eqId] : undefined;
                const eqEnh = eqId ? save.gearEnhancements[eqId] ?? 0 : 0;
                return (
                  <button
                    key={slot}
                    type="button"
                    data-gear-slot={slot}
                    className={`equipped-gear-slot-card${eqItem ? ' filled' : ''}`}
                    title={eqItem ? `${GEAR_SLOT_LABEL[slot]}: ${eqItem.name}${eqEnh > 0 ? ` +${eqEnh}` : ''}` : `${GEAR_SLOT_LABEL[slot]}: 미착용`}
                    onClick={() => {
                      loadMoreGear();
                      requestAnimationFrame(() =>
                        requestAnimationFrame(() => {
                          const target = document.querySelector(`[data-gear-item-slot="${slot}"]`);
                          if (target) target.scrollIntoView({ block: 'nearest' });
                        })
                      );
                    }}
                  >
                    {eqItem ? (
                      <img
                        src={eqItem.icon}
                        alt={eqItem.name}
                        className="equipped-gear-slot-icon"
                        width={26}
                        height={26}
                        decoding="async"
                      />
                    ) : (
                      <span style={{ fontSize: 16, lineHeight: '26px', opacity: 0.45 }}>＋</span>
                    )}
                    <span className="equipped-gear-slot-label">
                      {GEAR_SLOT_LABEL[slot]}
                      {eqEnh > 0 ? `+${eqEnh}` : ''}
                    </span>
                    <span className="equipped-gear-slot-name">
                      {eqItem ? eqItem.name : '비어있음'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Gear filter chips */}
            <div className="gear-filter-row" style={{ marginBottom: 7 }}>
              {(
                [
                  ['all', '전체'],
                  ['equipped', '착용중'],
                  ['g1', '1학년'],
                  ['g2', '2학년'],
                  ['g3', '3학년'],
                  ['g4', '🌌심연(졸업)'],
                ] as ['all' | 'equipped' | 'g1' | 'g2' | 'g3' | 'g4', string][]
              ).map(([fk, flabel]) => (
                <button
                  key={fk}
                  type="button"
                  className={`btn-secondary ${gearFilter === fk ? 'active' : ''}`}
                  style={{ padding: '4px 8px', fontSize: 10, minHeight: 28 }}
                  onClick={() => setGearFilter(fk)}
                >
                  {flabel}
                </button>
              ))}
            </div>

            <div className="item-list">
              {visibleGearItems.map((item) => {
                const maxEnhLv = getMaxGearEnhanceLevel(save.grade);
                const owned = save.ownedGearIds.includes(item.id);
                const equipped = save.equippedGear[item.slot] === item.id;
                const enhLv = save.gearEnhancements[item.id] ?? 0;
                const enhMult = 1 + enhLv * 0.1;
                const nextEnhMult = 1 + (enhLv + 1) * 0.1;
                const enhCost =
                  owned && enhLv < maxEnhLv ? getDiscountedGearEnhanceCost(save, item, enhLv) : null;
                const bulkEnh =
                  owned && enhLv < maxEnhLv && onEnhanceGearBulk
                    ? gearBulkEnhMap[item.id] ?? null
                    : null;
                const canEnhance =
                  Boolean(enhCost) &&
                  save.gold >= enhCost!.gold &&
                  (save.materials[enhCost!.materialId] ?? 0) >= enhCost!.materialQty;
                const matHave = item.costMaterialId
                  ? save.materials[item.costMaterialId] ?? 0
                  : 999;
                const gradeLocked = (item.grade ?? 1) > save.grade;
                const storyLocked = Boolean(
                  item.requiresStoryId && !save.completedStories.includes(item.requiresStoryId)
                );
                const canAfford =
                  !gradeLocked &&
                  !storyLocked &&
                  save.gold >= item.costGold &&
                  (!item.costMaterialQty || matHave >= item.costMaterialQty);
                const setDef = item.setId ? GEAR_SETS[item.setId] : undefined;
                const curSetPieces = setDef ? equippedSetCounts[setDef.id] ?? 0 : 0;
                const maxSetPieces = setDef
                  ? setDef.tiers[setDef.tiers.length - 1]?.pieces ?? 5
                  : 0;
                const nextSetTier = setDef
                  ? setDef.tiers.find((t) => t.pieces > curSetPieces)
                  : undefined;

                const statParts = [
                  item.matk > 0 ? `마력+${Math.round(item.matk * enhMult)}` : null,
                  item.hp > 0 ? `HP+${Math.round(item.hp * enhMult)}` : null,
                  item.def > 0 ? `방어+${Math.round(item.def * enhMult)}` : null,
                  item.spd > 0 ? `속도+${Math.round(item.spd * enhMult)}` : null,
                  item.allElementPct ? `🌌전속성+${item.allElementPct}%` : null,
                  item.elementBonus && item.elementPct
                    ? `${ELEMENTS[item.elementBonus].emoji}${ELEMENTS[item.elementBonus].label}+${item.elementPct}%`
                    : null,
                ].filter(Boolean);

                const nextDeltaParts =
                  owned && enhLv < maxEnhLv
                    ? [
                        item.matk > 0
                          ? `마력+${Math.round(item.matk * nextEnhMult) - Math.round(item.matk * enhMult)}`
                          : null,
                        item.hp > 0
                          ? `HP+${Math.round(item.hp * nextEnhMult) - Math.round(item.hp * enhMult)}`
                          : null,
                        item.def > 0
                          ? `방어+${Math.round(item.def * nextEnhMult) - Math.round(item.def * enhMult)}`
                          : null,
                        item.spd > 0
                          ? `속도+${Math.round(item.spd * nextEnhMult) - Math.round(item.spd * enhMult)}`
                          : null,
                      ].filter(Boolean)
                    : [];

                return (
                  <div
                    key={item.id}
                    data-gear-id={item.id}
                    data-gear-item-slot={item.slot}
                    className={`item-row ${equipped ? 'equipped' : ''}`}
                    style={{ opacity: (gradeLocked || storyLocked) && !owned ? 0.54 : 1 }}
                  >
                    <img src={item.icon} alt={item.name} className="rpg-icon" width={40} height={40} loading="lazy" decoding="async" />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>
                          {item.name}
                          {enhLv > 0 && (
                            <span
                              style={{
                                color: enhLv > 5 ? '#7b3fb3' : '#b46218',
                                marginLeft: 3,
                              }}
                            >
                              +{enhLv}
                            </span>
                          )}
                        </span>
                        {item.rarity === 'mythic' && (
                          <span className="tier-pill t5">🌌신화</span>
                        )}
                        {setDef && (
                          <span
                            className="gear-set-pill"
                            style={{ borderColor: setDef.accentColor }}
                            title={
                              equipped
                                ? `${setDef.name} (${curSetPieces}/${maxSetPieces}피스 착용 중)`
                                : `${setDef.name} (${curSetPieces}/${maxSetPieces}피스 착용 중${
                                    nextSetTier ? ` · 다음 ${nextSetTier.pieces}피스: ${nextSetTier.label}` : ''
                                  })`
                            }
                          >
                            {setDef.name}
                            {!equipped ? ` · 세트 ${curSetPieces}/${maxSetPieces}피스` : ''}
                          </span>
                        )}
                        <span className="section-sub">
                          {item.grade === 4
                            ? '졸업생 · '
                            : item.grade === 3
                              ? '🌟3학년 · '
                              : item.grade === 2
                                ? '2학년 · '
                                : ''}
                          {GEAR_SLOT_LABEL[item.slot]}
                        </span>
                      </div>
                      <div className="item-stats">{statParts.join(' · ')}</div>
                      {nextDeltaParts.length > 0 && (
                        <div style={{ fontSize: 10, color: '#6b4785', fontWeight: 600 }}>
                          다음 {enhLv >= 5 ? '신화 세공' : '세공'}(+{enhLv + 1}):{' '}
                          {nextDeltaParts.join(' · ')}
                        </div>
                      )}
                      <div className="item-desc">{item.description}</div>
                      {storyLocked && !owned && (
                        <div style={{ fontSize: 10.5, color: '#9c4328', marginTop: 2, fontWeight: 600 }}>
                          🔒 Ch.8-1 완료 후 해금
                        </div>
                      )}
                      {onEngraveGear && isGearEngravable(save, item) && (() => {
                        const lines = save.gearEngravings?.[item.id];
                        const hasLines = Boolean(lines && lines.length === 3);
                        const activeLocks = hasLines
                          ? (engravingLocks[item.id] ?? []).filter((i) => i >= 0 && i < 3).slice(0, 2)
                          : [];
                        const eCost = getGearEngravingCost(item.grade ?? 3, activeLocks.length);
                        const canEngrave =
                          save.gold >= eCost.gold &&
                          (save.materials.mat_star_crystal ?? 0) >= eCost.starCrystals &&
                          (save.materials.mat_clock_gear ?? 0) >= eCost.clockGears &&
                          (save.materials.item_scroll ?? 0) >= eCost.scrolls;
                        const pureGoldEngraveCost = getDiscountedPureGoldEngravingCost(
                          save,
                          item.grade ?? 3,
                          activeLocks.length
                        ).gold;
                        const canPureGoldEngrave = save.gold >= pureGoldEngraveCost;
                        return (
                          <div className="engraving-box">
                            <div className="engraving-header">
                              <span>✦ 별빛 3줄 각인 {equipped ? '(착용 적용 중)' : '(착용 시 발동)'}</span>
                              {hasLines && (
                                <span className="engraving-lock-hint">
                                  🔒 최대 2줄 잠금 ({activeLocks.length}/2)
                                </span>
                              )}
                            </div>
                            {hasLines && lines ? (
                              <div className="engraving-lines">
                                {lines.map((ln, lIdx) => {
                                  const locked = activeLocks.includes(lIdx);
                                  return (
                                    <div
                                      key={lIdx}
                                      className={`engraving-line tier-${ln.tier.toLowerCase()} ${locked ? 'locked' : ''}`}
                                    >
                                      <div className="engraving-line-text">
                                        <span className={`engraving-tier-pill tier-${ln.tier.toLowerCase()}`}>
                                          {ln.tier}
                                        </span>
                                        <span>{formatEngravingLine(ln)}</span>
                                      </div>
                                      <button
                                        type="button"
                                        className={`engraving-lock-btn ${locked ? 'locked' : ''}`}
                                        onClick={() => toggleEngravingLock(item.id, lIdx)}
                                        title={locked ? '잠금 해제' : '이 옵션 줄 잠금 (최대 2줄)'}
                                      >
                                        {locked ? '🔒잠금' : '🔓'}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="item-desc" style={{ fontSize: 10.5, color: '#5d3791' }}>
                                미각인 상태 — 별빛 결정과 태엽으로 A / S / SS 등급 잠재 능력 3줄을 각인합니다!
                              </div>
                            )}
                            <div className="engraving-footer" style={{ flexWrap: 'wrap', gap: 5 }}>
                              <span className="engraving-cost">
                                {eCost.gold.toLocaleString()}G · 별결정{eCost.starCrystals} · 태엽{eCost.clockGears}
                                {eCost.scrolls > 0 ? ` · 📜${eCost.scrolls}` : ''}
                              </span>
                              <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                                <button
                                  type="button"
                                  className="btn-primary"
                                  style={{ fontSize: 10, padding: '4px 7px', whiteSpace: 'nowrap' }}
                                  disabled={!canEngrave}
                                  onClick={() => onEngraveGear(item.id, activeLocks, false)}
                                >
                                  {hasLines
                                    ? activeLocks.length > 0
                                      ? `✦ 재각인(🔒${activeLocks.length})`
                                      : '✦ 재료 각인'
                                    : '✦ 각인 개방'}
                                </button>
                                <button
                                  type="button"
                                  className="btn-secondary"
                                  style={{
                                    fontSize: 10,
                                    padding: '4px 7px',
                                    whiteSpace: 'nowrap',
                                    borderColor: canPureGoldEngrave ? '#c5922e' : undefined,
                                    color: canPureGoldEngrave ? '#6b4710' : undefined,
                                  }}
                                  disabled={!canPureGoldEngrave}
                                  title="별결정·태엽·주문서 소모 없이 순수 골드만으로 즉시 각인합니다!"
                                  onClick={() => onEngraveGear(item.id, activeLocks, true)}
                                >
                                  🪙 황금각인({Math.round(pureGoldEngraveCost / 1000)}kG)
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <button
                        type="button"
                        className={
                          equipped
                            ? 'btn-secondary active'
                            : owned
                              ? 'btn-secondary'
                              : 'btn-primary'
                        }
                        style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
                        disabled={!owned && !canAfford}
                        onClick={() => onBuyOrEquipGear(item.id)}
                      >
                        {equipped ? (
                          '착용중'
                        ) : owned ? (
                          '착용하기'
                        ) : gradeLocked ? (
                          item.grade === 4 ? '🔒 졸업생' : `🔒 ${item.grade ?? 2}학년`
                        ) : storyLocked ? (
                          '🔒 Ch.8-1'
                        ) : (
                          <>
                            제작/구매
                            <div style={{ fontSize: 9, fontWeight: 600 }}>
                              {item.costGold.toLocaleString()}G
                              {item.costMaterialId && item.costMaterialQty
                                ? ` + ${MATERIALS[item.costMaterialId].name.split(' ')[0]}${item.costMaterialQty}`
                                : ''}
                            </div>
                          </>
                        )}
                      </button>

                      {owned && enhLv < maxEnhLv && enhCost && (
                        <>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: 10, padding: '4px 6px', whiteSpace: 'nowrap' }}
                            disabled={!canEnhance}
                            title={`세공 비용: ${enhCost.gold}G + ${MATERIALS[enhCost.materialId]?.name ?? ''} ×${enhCost.materialQty}`}
                            onClick={() => onEnhanceGear(item.id)}
                          >
                            {enhLv >= 5 ? `✦ 신화 +${enhLv + 1}` : `🔨 세공 +${enhLv + 1}`}
                            <div style={{ fontSize: 9, color: 'var(--ink-muted)' }}>
                              {enhCost.gold.toLocaleString()}G·
                              {MATERIALS[enhCost.materialId]?.name.split(' ')[0]}
                              {enhCost.materialQty}
                            </div>
                          </button>
                          {bulkEnh && bulkEnh.steps >= 2 && onEnhanceGearBulk && (
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{
                                fontSize: 9.5,
                                padding: '3px 5px',
                                whiteSpace: 'nowrap',
                                borderColor: '#b58634',
                                color: '#6b4714',
                              }}
                              title={`일괄 강화 비용: ${bulkEnh.totalGold.toLocaleString()}G + ${MATERIALS[bulkEnh.materialId]?.name ?? bulkEnh.materialId} ×${bulkEnh.totalMaterialQty}`}
                              onClick={() => onEnhanceGearBulk(item.id, maxEnhLv - enhLv)}
                            >
                              ⚡ 최대 강화 (+{bulkEnh.steps})
                            </button>
                          )}
                        </>
                      )}
                      {owned && enhLv >= maxEnhLv && (
                        <span className="grade-pill" style={{ textAlign: 'center' }}>
                          {maxEnhLv >= 10 ? '✦ 신화 MAX' : '세공 MAX'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {hasMoreGear && (
              <div
                ref={gearSentinelRef}
                style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}
              >
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: 11.5, padding: '7px 14px' }}
                  onClick={loadMoreGear}
                >
                  🎒 장비 더 보기 ({visibleGearItems.length}/{filteredGearItems.length})
                </button>
              </div>
            )}

            <div style={{ height: 10 }} />

            {/* Materials strip */}
            <div
              style={{
                display: 'flex',
                gap: 6,
                flexWrap: 'wrap',
                marginBottom: 10,
              }}
            >
              {Object.values(MATERIALS).map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'var(--parchment-deep)',
                    border: '1px solid var(--parchment-border)',
                    borderRadius: 8,
                    padding: '3px 7px',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  <img
                    src={m.icon}
                    alt={m.name}
                    loading="lazy"
                    decoding="async"
                    style={{ width: 16, height: 16, borderRadius: 3 }}
                  />
                  <span>
                    {m.name.split(' ')[0]} {save.materials[m.id] ?? 0}
                  </span>
                </div>
              ))}
            </div>

            {/* Pure-Gold Golden Astral Mana Furnace (Graduates) */}
            {renderGoldFurnaceCard()}

            {/* Campus Material Shop (x1 / x10 / x50) & Graduate Royal Boutique */}
            {onBuyCampusMaterial && (
              <div
                style={{
                  marginBottom: 12,
                  padding: '9px 10px',
                  borderRadius: 10,
                  background: 'var(--parchment-deep)',
                  border: '1px solid var(--parchment-border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '2px 6px',
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink-primary)' }}>
                    🏪 캠퍼스 채집 재료 잡화점
                  </span>
                  <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                    보유 {save.gold.toLocaleString()}G · 대량 매입 지원
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {CAMPUS_SHOP_ITEMS.map((entry) => {
                    const mat = MATERIALS[entry.materialId];
                    if (!mat) return null;
                    const unlocked = save.grade >= entry.minGrade;
                    const can1 = unlocked && save.gold >= entry.unitGold;
                    const can10 = unlocked && save.gold >= entry.unitGold * 10;
                    const can50 = unlocked && save.gold >= entry.unitGold * 50;
                    return (
                      <div
                        key={entry.materialId}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                          opacity: unlocked ? 1 : 0.5,
                          fontSize: 11,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                          <img
                            src={mat.icon}
                            alt={mat.name}
                            loading="lazy"
                            decoding="async"
                            style={{ width: 20, height: 20, borderRadius: 4, flexShrink: 0 }}
                          />
                          <span>
                            <strong>{mat.name}</strong> ({entry.unitGold.toLocaleString()}G · 보유{' '}
                            {save.materials[entry.materialId] ?? 0})
                          </span>
                        </div>
                        {unlocked ? (
                          <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '3px 6px', fontSize: 10 }}
                              disabled={!can1}
                              onClick={() => onBuyCampusMaterial(entry.materialId, 1)}
                            >
                              ×1
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '3px 6px', fontSize: 10 }}
                              disabled={!can10}
                              onClick={() => onBuyCampusMaterial(entry.materialId, 10)}
                            >
                              ×10
                            </button>
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ padding: '3px 6px', fontSize: 10 }}
                              disabled={!can50}
                              onClick={() => onBuyCampusMaterial(entry.materialId, 50)}
                            >
                              ×50
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                            🔒 {entry.minGrade}학년
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {furnaceUnlocked && (
                  <div
                    style={{
                      marginTop: 8,
                      paddingTop: 7,
                      borderTop: '1px dashed var(--parchment-border)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '2px 6px',
                        marginBottom: 5,
                      }}
                    >
                      <span style={{ fontSize: 11.5, fontWeight: 800, color: '#7a4b13' }}>
                        👑 졸업생 황실 고액 특선 매대
                      </span>
                      <span style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                        남는 골드로 성유물 정수·간식 대량 직구
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {GRADUATE_ROYAL_SHOP_ITEMS.map((entry) => {
                        const mat = MATERIALS[entry.materialId];
                        if (!mat) return null;
                        const batches = entry.batchOptions ?? [1, 5, 20];
                        return (
                          <div
                            key={entry.materialId}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 6,
                              fontSize: 11,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                              <img
                                src={mat.icon}
                                alt={mat.name}
                                loading="lazy"
                                decoding="async"
                                style={{ width: 20, height: 20, borderRadius: 4 }}
                              />
                              <span>
                                <strong>{mat.name}</strong> ({entry.unitGold.toLocaleString()}G · 보유{' '}
                                {save.materials[entry.materialId] ?? 0})
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
                              {batches.map((q, bIdx) => (
                                <button
                                  key={q}
                                  type="button"
                                  className={
                                    bIdx === batches.length - 1 ? 'btn-primary' : 'btn-secondary'
                                  }
                                  style={{ padding: '3px 6px', fontSize: 10 }}
                                  disabled={save.gold < entry.unitGold * q}
                                  onClick={() => onBuyCampusMaterial(entry.materialId, q)}
                                >
                                  ×{q}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Graduate Clocktower Starlight Relic */}
            {onUpgradeRelic && starlightRelicPlan && (save.grade >= 4 || save.completedStories.includes('ep_3_5')) && (() => {
              const { rLv, rCost, canRelic, maxSteps, plan5Steps, plan5Gold, plan5Stars, plan5Gears, maxGold, maxStars, maxGears } = starlightRelicPlan;
              return (
                <div
                  className="item-row"
                  style={{ marginBottom: 12, borderColor: '#8b5cc4', background: '#f8f3ff' }}
                >
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>⏳ 아스트라의 시계탑 성물 연성</span>
                      <span className="grade-pill">성물 Lv.{rLv}</span>
                    </div>
                    <div className="item-stats" style={{ color: '#5d3791' }}>
                      영구 효과: 마력 +{rLv * 9} · 최대 HP +{rLv * 65} · 방어 +{rLv * 5} · 전 속성 피해 +{rLv * 2}%
                    </div>
                    <div className="item-desc">
                      연성 비용: {rCost.gold.toLocaleString()}G · 별결정 {rCost.starCrystals} · 태엽{' '}
                      {rCost.clockGears}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'stretch' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ fontSize: 11, padding: '5px 9px', whiteSpace: 'nowrap' }}
                      disabled={!canRelic}
                      onClick={() => onUpgradeRelic(1)}
                    >
                      성물 +1
                    </button>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ flex: 1, fontSize: 10, padding: '3px 5px', whiteSpace: 'nowrap' }}
                        disabled={maxSteps < 2}
                        title={
                          plan5Steps > 1
                            ? `+${plan5Steps}회 (${plan5Gold.toLocaleString()}G · 별결정 ${plan5Stars} · 태엽 ${plan5Gears})`
                            : '2회 이상 연성 자원 부족'
                        }
                        onClick={() => onUpgradeRelic(5)}
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ flex: 1, fontSize: 10, padding: '3px 5px', whiteSpace: 'nowrap' }}
                        disabled={maxSteps < 2}
                        title={
                          maxSteps > 1
                            ? `최대 +${maxSteps}회 (${maxGold.toLocaleString()}G · 별결정 ${maxStars} · 태엽 ${maxGears})`
                            : '2회 이상 연성 자원 부족'
                        }
                        onClick={() => onUpgradeRelic(999)}
                      >
                        최대
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* v7.0 Active Gear Set Resonance Summary */}
            {(() => {
              const setBonuses = gearSetBonuses;
              if (setBonuses.activeSets.length === 0) return null;
              return (
                <div className="gear-set-banner">
                  <div className="gear-set-banner-title">
                    ✨ 세트 장비 공명 ({setBonuses.activeSets.length}종 착용 중)
                  </div>
                  {setBonuses.activeSets.map((entry) => {
                    const maxPieces =
                      entry.set.tiers[entry.set.tiers.length - 1]?.pieces ?? entry.equippedCount;
                    return (
                      <div
                        key={entry.set.id}
                        className="gear-set-entry"
                        style={{ borderColor: entry.set.accentColor }}
                      >
                        <div className="gear-set-entry-top">
                          <span>{entry.set.name}</span>
                          <span className="grade-pill">
                            {entry.equippedCount}/{maxPieces}피스
                          </span>
                        </div>
                        {entry.activeTiers.map((tier) => (
                          <div key={tier.pieces} className="gear-set-entry-tier">
                            ✓ {tier.pieces}세트: {tier.label}
                          </div>
                        ))}
                        {entry.nextTier && (
                          <div className="gear-set-entry-next">
                            다음 ({entry.nextTier.pieces}세트): {entry.nextTier.label}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}

          </div>
        )}

        {subTab === 'cards' &&
          (ResolvedMonsterCardVaultSection ? (
            <ResolvedMonsterCardVaultSection
              save={save}
              onEquipCard={(slot, monsterId) => onEquipMonsterCard?.(slot, monsterId)}
              onAutoEquipCards={onAutoEquipMonsterCards}
              onSelectZone={onSelectZone}
            />
          ) : (
            <Suspense fallback={<div className="subtab-lazy-fallback">마도서 펼치는 중...</div>}>
              <MonsterCardVaultSection
                save={save}
                onEquipCard={(slot, monsterId) => onEquipMonsterCard?.(slot, monsterId)}
                onAutoEquipCards={onAutoEquipMonsterCards}
                onSelectZone={onSelectZone}
              />
            </Suspense>
          ))}

        {subTab === 'alchemy' && (() => {
          const relicDustHave = save.materials.mat_relic_dust ?? 0;
          const visibleSchools =
            relicSchoolFilter === 'all'
              ? FOUNDING_RELIC_SCHOOLS
              : FOUNDING_RELIC_SCHOOLS.filter((s) => s.school === relicSchoolFilter);

          return (
            <>
              {renderGoldFurnaceCard()}

              {/* 1. Material Inventory Ribbon */}
              <div className="section-card">
                <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
                  <h2 className="section-title">⚗️ 루미아 마도 연금술 공방</h2>
                  <span className="section-sub">
                    정수 가루 {relicDustHave}개 · {save.gold.toLocaleString()}G
                  </span>
                </div>
                <div className="alchemy-mat-strip">
                  {[
                    'mat_herb',
                    'mat_crystal',
                    'mat_rune_shard',
                    'mat_moon_dew',
                    'mat_star_crystal',
                    'mat_clock_gear',
                    'item_scroll',
                    'mat_relic_dust',
                  ].map((mid) => {
                    const mat = MATERIALS[mid];
                    if (!mat) return null;
                    return (
                      <div key={mid} className="alchemy-mat-chip" title={mat.description}>
                        <img src={mat.icon} alt={mat.name} className="rpg-icon xs" loading="lazy" decoding="async" />
                        <span>{mat.name.split(' ')[0]}</span>
                        <strong>{save.materials[mid] ?? 0}</strong>
                      </div>
                    );
                  })}
                </div>

                <div className="item-list">
                  {ALCHEMY_RECIPES.map((rec) => {
                    const outMat = MATERIALS[rec.outputMaterialId];
                    const maxBatches = computeAlchemyMaxBatches(save, rec.id);
                    const check1 = canTransmuteAlchemy(save, rec.id, 1);
                    const gradeLocked = save.grade < rec.minGrade;

                    return (
                      <div
                        key={rec.id}
                        className="item-row"
                        style={{ opacity: gradeLocked ? 0.56 : 1 }}
                      >
                        {outMat && (
                          <img
                            src={outMat.icon}
                            alt={outMat.name}
                            className="rpg-icon md"
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                        <div className="item-info">
                          <div className="item-name-line">
                            <span>{rec.name}</span>
                            <span className="grade-pill">
                              → {outMat?.name ?? rec.outputMaterialId} ×{rec.outputQty}
                            </span>
                          </div>
                          <div className="item-desc">{rec.subtitle}</div>
                          <div className="item-stats">
                            재료:{' '}
                            {rec.inputs
                              .map((inp) => {
                                const m = MATERIALS[inp.materialId];
                                const have = save.materials[inp.materialId] ?? 0;
                                return `${m?.name.split(' ')[0] ?? inp.materialId} ${have}/${inp.qty}`;
                              })
                              .join(' · ')}{' '}
                            · {rec.goldCost.toLocaleString()}G
                          </div>
                          {gradeLocked && (
                            <div style={{ fontSize: 10.5, color: '#9c4328', marginTop: 2 }}>
                              🔒 {rec.minGrade}학년 진급 후 연성 가능
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <button
                            type="button"
                            className={check1.ok ? 'btn-primary' : 'btn-secondary'}
                            style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
                            disabled={!check1.ok || !onTransmuteAlchemy}
                            onClick={() => onTransmuteAlchemy?.(rec.id, 1)}
                          >
                            ⚗️ 연성 ×1
                          </button>
                          <div style={{ display: 'flex', gap: 3 }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ flex: 1, fontSize: 10, padding: '3px 5px' }}
                              disabled={maxBatches < 5 || !onTransmuteAlchemy}
                              onClick={() => onTransmuteAlchemy?.(rec.id, 5)}
                            >
                              ×5
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ flex: 1, fontSize: 10, padding: '3px 5px' }}
                              disabled={maxBatches < 10 || !onTransmuteAlchemy}
                              onClick={() => onTransmuteAlchemy?.(rec.id, 10)}
                            >
                              ×10
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. 12 Founding Relics Collection & 4-School Resonance */}
              <div className="section-card">
                <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
                  <h2 className="section-title">
                    🏛️ 루미아 창립 성유물 도감 ({relicBonuses.restoredCount}/{FOUNDING_RELICS.length})
                  </h2>
                  <span className="section-sub">
                    총 복원 단계 Lv.{relicBonuses.totalLevels}/{FOUNDING_RELICS.length * MAX_FOUNDING_RELIC_LEVEL}
                  </span>
                </div>

                <div
                  className={`relic-grand-banner ${relicBonuses.all12Restored ? 'unlocked' : ''}`}
                >
                  <div style={{ fontWeight: 800, fontSize: 12 }}>
                    {relicBonuses.all12Restored
                      ? '🌟 [발동 중] 창립자 루미아의 12성유물 대공명!'
                      : `🌟 12종 전종 복원 대공명 (${relicBonuses.restoredCount}/12)`}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.92, marginTop: 2 }}>
                    12종 모두 Lv.1 이상 복원 시: <strong>마력 +10% · 전 속성 +8% · 보스 피해 +8% · Tier-5 오리진 +10%</strong>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                    gap: 4,
                    marginBottom: 10,
                  }}
                >
                  <button
                    type="button"
                    className={relicSchoolFilter === 'all' ? 'btn-primary' : 'btn-secondary'}
                    style={{ fontSize: 10, padding: '5px 2px', minHeight: 32, whiteSpace: 'nowrap' }}
                    onClick={() => setRelicSchoolFilter('all')}
                  >
                    전체(12)
                  </button>
                  {(['fire', 'ice', 'earth', 'lightning'] as ElementType[]).map((el) => {
                    const meta = ELEMENTS[el];
                    const done = relicBonuses.completedSchools.includes(el);
                    return (
                      <button
                        key={el}
                        type="button"
                        className={relicSchoolFilter === el ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10, padding: '5px 2px', minHeight: 32, whiteSpace: 'nowrap' }}
                        onClick={() => setRelicSchoolFilter(el)}
                      >
                        {meta.emoji} {meta.label}
                        {done ? '✦' : ''}
                      </button>
                    );
                  })}
                </div>

                {visibleSchools.map((sMeta) => {
                  const schoolRelics = FOUNDING_RELICS.filter((r) => r.school === sMeta.school);
                  const restoredInSchool = schoolRelics.filter(
                    (r) => (save.foundingRelicLevels?.[r.id] ?? 0) > 0
                  ).length;
                  const setActive = restoredInSchool >= 3;

                  return (
                    <div key={sMeta.school} style={{ marginBottom: 12 }}>
                      <div className={`relic-school-header ${setActive ? 'active' : ''}`}>
                        <div style={{ fontWeight: 800, fontSize: 12 }}>
                          {sMeta.title} ({restoredInSchool}/3)
                        </div>
                        <div style={{ fontSize: 10.5 }}>
                          {setActive ? '✨ 세트 공명 발동: ' : '🔒 3종 복원 세트: '}
                          <strong>{sMeta.setBonusDesc}</strong>
                        </div>
                      </div>

                      <div className="item-list">
                        {schoolRelics.map((relic) => {
                          const lv = save.foundingRelicLevels?.[relic.id] ?? 0;
                          const isMax = lv >= MAX_FOUNDING_RELIC_LEVEL;
                          const cost = getFoundingRelicUpgradeCost(relic.id, lv);
                          const check = canUpgradeFoundingRelic(save, relic.id);
                          const catMat = MATERIALS[cost.catalystId];
                          let remGold = save.gold;
                          let remDust = relicDustHave;
                          let remCat = save.materials[cost.catalystId] ?? 0;
                          let simLv = lv;
                          let maxSteps = 0;
                          let maxGold = 0;
                          let maxDust = 0;
                          let maxCat = 0;
                          while (simLv < MAX_FOUNDING_RELIC_LEVEL) {
                            const c = getFoundingRelicUpgradeCost(relic.id, simLv);
                            if (remGold < c.gold || remDust < c.dustQty || remCat < c.catalystQty) {
                              break;
                            }
                            remGold -= c.gold;
                            remDust -= c.dustQty;
                            remCat -= c.catalystQty;
                            simLv += 1;
                            maxSteps += 1;
                            maxGold += c.gold;
                            maxDust += c.dustQty;
                            maxCat += c.catalystQty;
                          }

                          return (
                            <div
                              key={relic.id}
                              className={`item-row ${lv > 0 ? 'equipped' : ''}`}
                            >
                              <img
                                src={relic.icon}
                                alt={relic.name}
                                className="rpg-icon md"
                                style={{ opacity: lv > 0 ? 1 : 0.62 }}
                                loading="lazy"
                                decoding="async"
                              />
                              <div className="item-info">
                                <div className="item-name-line">
                                  <span>{relic.name}</span>
                                  <span className="grade-pill">
                                    {lv === 0
                                      ? '미복원'
                                      : isMax
                                        ? 'Lv.5 MAX'
                                        : `Lv.${lv}/${MAX_FOUNDING_RELIC_LEVEL}`}
                                  </span>
                                </div>
                                <div className="item-desc">{relic.lore}</div>
                                <div className="item-stats" style={{ color: '#6b491c' }}>
                                  ✨ {relic.bonusSummaryPerLv}
                                </div>
                                {!isMax && (
                                  <div className="item-stats">
                                    비용: 정수 {relicDustHave}/{cost.dustQty} ·{' '}
                                    {catMat?.name.split(' ')[0] ?? cost.catalystId}{' '}
                                    {save.materials[cost.catalystId] ?? 0}/{cost.catalystQty} ·{' '}
                                    {cost.gold.toLocaleString()}G
                                  </div>
                                )}
                              </div>
                              <div>
                                {isMax ? (
                                  <span className="grade-pill">✦ 완전 복원</span>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'stretch' }}>
                                    <button
                                      type="button"
                                      className={check.ok ? 'btn-primary' : 'btn-secondary'}
                                      style={{
                                        fontSize: 11,
                                        padding: '5px 9px',
                                        whiteSpace: 'nowrap',
                                      }}
                                      disabled={!check.ok || !onUpgradeFoundingRelic}
                                      onClick={() => onUpgradeFoundingRelic?.(relic.id, 1)}
                                    >
                                      {lv === 0 ? '🏛️ 성유물 복원' : `✦ 공명 +1`}
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-secondary"
                                      style={{
                                        fontSize: 10,
                                        padding: '3px 6px',
                                        whiteSpace: 'nowrap',
                                      }}
                                      disabled={maxSteps < 2 || !onUpgradeFoundingRelic}
                                      title={
                                        maxSteps > 1
                                          ? `최대 +${maxSteps}단계 (정수 ${maxDust} · 촉매 ${maxCat} · ${maxGold.toLocaleString()}G)`
                                          : '2단계 이상 연속 복원 자원 부족'
                                      }
                                      onClick={() =>
                                        onUpgradeFoundingRelic?.(relic.id, MAX_FOUNDING_RELIC_LEVEL)
                                      }
                                    >
                                      최대(Lv.5)
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()}

        {showcaseSpell && (
          <Suspense fallback={<div className="subtab-lazy-fallback">마도서 펼치는 중...</div>}>
            <SpellShowcaseModal
              spellId={showcaseSpell.id}
              initialGrade={showcaseInitialGrade}
              spellLevel={save.spellLevels[showcaseSpell.id] ?? 1}
              bonusProjectiles={constelBonuses?.bonusProjectiles[showcaseSpell.element] ?? 0}
              hasMeteorKeystone={Boolean(constelBonuses?.hasAstralMeteorKeystone)}
              onClose={() => setShowcaseSpellId(null)}
            />
          </Suspense>
        )}
      </>
    );
  }
);

DeckAndGearTab.displayName = 'DeckAndGearTab';
