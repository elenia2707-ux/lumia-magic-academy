import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ELEMENTS } from '../data/elements';
import { BOSS_CODEX_TIERS, CODEX_TIERS, MONSTERS, ZONE_MAP } from '../data/monsters';
import { PETS } from '../data/pets';
import { SPELL_MAP, SPELLS } from '../data/spells';
import {
  ALL_CLASSMATE_IDS,
  CLASSMATES,
  formatClassmateActiveEffect,
  isClassmateStrikerUnlocked,
} from '../data/classmates';
import { ALL_TEACHER_IDS, TEACHERS } from '../data/teachers';
import { getHeroArtbookSrc, getHeroPortraitSrc } from '../engine/assets';
import { pinUiAsset } from '../engine/vfxTexturePool';
import { MAX_HERO_LEVEL } from '../engine/progression';
import {
  ABYSS_CHAPTER_STORY_IDS,
  computeFoundingRelicsBonuses,
  FOUNDING_RELICS,
  MAX_FOUNDING_RELIC_LEVEL,
  BOND_STORY_IDS,
  CHRONICLE_STORY_IDS,
  computeHeroStats,
  expForNextStarlightMastery,
  getAffinityLevel,
  getCodexTier,
  getCompletedBondCount,
  getCompletedChronicleCount,
  getPetAffinityBonus,
  isSpellUnlocked,
} from '../engine/progression';
import { computeConstellationBonuses } from '../data/constellationTree';
import { getEligibleTrophyIds, normalizeUnlockedTrophyIds } from '../data/trophies';
import type {
  ClassmateId,
  DormRoomThemeId,
  ElementType,
  HeroSkinGrade,
  MonsterData,
  PlayerSaveState,
} from '../types/game';

import type { DormitoryRoomSection as DormitoryRoomSectionComp } from './DormitoryRoomSection';

let ResolvedDormitoryRoomSection: typeof DormitoryRoomSectionComp | null = null;
const preloadCodexSubtabs = () =>
  import('./DormitoryRoomSection').then((m) => {
    ResolvedDormitoryRoomSection = m.DormitoryRoomSection;
    return { default: m.DormitoryRoomSection };
  });
const DormitoryRoomSection = lazy(preloadCodexSubtabs);
const SpellShowcaseModal = lazy(() =>
  import('./SpellShowcaseModal').then((m) => ({ default: m.SpellShowcaseModal }))
);

interface CodexTabProps {
  save: PlayerSaveState;
  onChangeUniformElement?: (element: ElementType) => void;
  onChangeSkinGrade?: (skinGrade: HeroSkinGrade) => void;
  onChangeDormRoomTheme?: (themeId: DormRoomThemeId) => void;
  onClaimTrophies?: (trophyIds?: string[]) => void;
  onOverlayModalChange?: (open: boolean) => void;
}

type GalleryFilter =
  | 'all'
  | 'boss'
  | 'monster'
  | 'pet'
  | 'character'
  | 'aetheria'
  | 'starsea'
  | 'tirnanog';

interface ArtbookGalleryItem {
  key: string;
  category: Exclude<GalleryFilter, 'all' | 'aetheria' | 'starsea' | 'tirnanog'>;
  isAetheria?: boolean;
  isStarSea?: boolean;
  isTirNaNog?: boolean;
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge: string;
  artbookSrc: string;
  unlocked: boolean;
  unlockHint: string;
  lore: string;
  metaItems: string[];
}

const BONUS_LABEL = {
  matk: '마력',
  hp: '최대 HP',
  def: '방어력',
  spd: '행동속도',
};

const HERO_ARTBOOK_META: Array<{
  grade: HeroSkinGrade;
  badgeLabel: string;
  title: string;
  subtitle: string;
  lore: string;
}> = [
  {
    grade: 1,
    badgeLabel: '1학년 (14세)',
    title: '1학년 신입 견습 마법사',
    subtitle: '14세 신입생 견습 로브 · 참나무 수정 지팡이',
    lore: '설렘과 긴장을 품고 루미아 정문을 처음 들어서던 열네 살 신입생 시절의 기록. 캠퍼스 오솔길의 따스한 봄 햇살 속에서 기초 4원소 마법을 익히기 시작했습니다.',
  },
  {
    grade: 2,
    badgeLabel: '2학년 (16세)',
    title: '2학년 상급 학도 마법사',
    subtitle: '16세 테일러드 상급 코트 · 은세공 수정 지팡이',
    lore: '키가 훌쩍 자라고 이목구비가 또렷해진 열여섯 살 상급생 시절. 낡은 견습 로브를 벗고 단정한 상급생 테일러드 코트와 학원 금장 브로치를 착용한 채 두 마리 파트너 펫과의 원소 공명을 터득했습니다.',
  },
  {
    grade: 3,
    badgeLabel: '3학년 (18세)',
    title: '3학년 수석 졸업반 마도사',
    subtitle: '18세 성좌 금장 예복 테일코트 · 황금 천구의 지팡이',
    lore: '별빛 천문대와 시계탑 외벽 방어전을 이끌며 늠름한 청년으로 성장한 열여덟 살 수석 졸업반 시절. 별자리가 수놓인 반망토와 금장 견장 테일코트를 두르고 아스트라의 졸업 시련을 돌파했습니다.',
  },
  {
    grade: 4,
    badgeLabel: '졸업 토벌대 (20세)',
    title: '졸업 대마도사 · 마왕토벌 사령관',
    subtitle: '20세 황금 날개 성좌 대예장 · 천체 헤일로 대마도장',
    lore: '루미아 졸업 후 스무 살 성인 대마도사로 완성된 마왕성 원정 사령관의 모습. 황금 날개 성좌 견장과 성좌석 흉장, 밤하늘의 은하가 깃든 대망토와 천체 헤일로 대마도장을 갖추고 동기 원정대 4인방과 함께 천 년 성식의 마왕 말레우스 앞에 당당히 섰습니다.',
  },
];

export const CodexTab: React.FC<CodexTabProps> = React.memo(
  ({
    save,
    onChangeUniformElement,
    onChangeSkinGrade,
    onChangeDormRoomTheme,
    onClaimTrophies,
    onOverlayModalChange,
  }) => {
    const [sub, setSub] = useState<'monsters' | 'spells' | 'gallery' | 'room' | 'stats'>('monsters');
    const [monsterRegion, setMonsterRegion] = useState<
      'all' | 'academy' | 'abyss' | 'aetheria' | 'starsea' | 'tirnanog'
    >('all');
    const [petRegion, setPetRegion] = useState<'all' | 'aetheria' | 'starsea'>('all');
    const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('all');
    const [selectedArtbookKey, setSelectedArtbookKey] = useState<string | null>(null);
    const [showcaseSpellId, setShowcaseSpellId] = useState<string | null>(null);
    const [showcaseBoss, setShowcaseBoss] = useState<MonsterData | null>(null);
    const [showcaseClassmateId, setShowcaseClassmateId] = useState<ClassmateId | null>(null);

    useEffect(() => {
      void preloadCodexSubtabs();
      MONSTERS.slice(0, 6).forEach((m) => {
        pinUiAsset(m.sprite);
      });
    }, []);

    const stats = useMemo(
      () =>
        sub === 'stats'
          ? computeHeroStats({
              level: save.level,
              starlightMasteryLv: save.starlightMasteryLv,
              lessonLevels: save.lessonLevels,
              equippedGear: save.equippedGear,
              gearEnhancements: save.gearEnhancements,
              gearEngravings: save.gearEngravings,
              ownedPets: save.ownedPets,
              petAffinity: save.petAffinity,
              activePetId: save.activePetId,
              activePetIds: save.activePetIds,
              monsterKills: save.monsterKills,
              grade: save.grade,
              completedStories: save.completedStories,
              arcaneResearchLevels: save.arcaneResearchLevels,
              foundingRelicLevels: save.foundingRelicLevels,
              goldFurnaceLevels: save.goldFurnaceLevels,
              relicLevel: save.relicLevel,
              petFeastLevel: save.petFeastLevel,
              passiveLevels: save.passiveLevels,
              equippedTitleId: save.equippedTitleId,
              teacherAffinity: save.teacherAffinity,
              teacherSeminarLevels: save.teacherSeminarLevels,
              classmateBondLevels: save.classmateBondLevels,
              ownedMonsterCards: save.ownedMonsterCards,
              equippedMonsterCards: save.equippedMonsterCards,
              unlockedConstellationNodes: save.unlockedConstellationNodes,
              activeCampusBuffs: save.activeCampusBuffs,
              unlockedTrophyIds: save.unlockedTrophyIds,
            })
          : null,
      [
        sub,
        save.level,
        save.starlightMasteryLv,
        save.lessonLevels,
        save.equippedGear,
        save.gearEnhancements,
        save.gearEngravings,
        save.ownedPets,
        save.petAffinity,
        save.activePetId,
        save.activePetIds,
        save.monsterKills,
        save.grade,
        save.completedStories,
        save.arcaneResearchLevels,
        save.foundingRelicLevels,
        save.goldFurnaceLevels,
        save.relicLevel,
        save.petFeastLevel,
        save.passiveLevels,
        save.equippedTitleId,
        save.teacherAffinity,
        save.teacherSeminarLevels,
        save.classmateBondLevels,
        save.ownedMonsterCards,
        save.equippedMonsterCards,
        save.unlockedConstellationNodes,
        save.activeCampusBuffs,
        save.unlockedTrophyIds,
      ]
    );

    const unlockedTrophySet = useMemo(
      () => new Set(normalizeUnlockedTrophyIds(save.unlockedTrophyIds)),
      [save.unlockedTrophyIds]
    );
    const unclaimedTrophyCount = useMemo(
      () =>
        getEligibleTrophyIds({
          starterElement: save.starterElement,
          grade: save.grade,
          completedStories: save.completedStories,
          monsterKills: save.monsterKills,
          infiniteTowerBestFloor: save.infiniteTowerBestFloor,
          bossRushBestWave: save.bossRushBestWave,
          ownedMonsterCards: save.ownedMonsterCards,
          unlockedConstellationNodes: save.unlockedConstellationNodes,
          foundingRelicLevels: save.foundingRelicLevels,
          classmateBondLevels: save.classmateBondLevels,
          ownedPets: save.ownedPets,
          goldFurnaceLevels: save.goldFurnaceLevels,
          starlightMasteryLv: save.starlightMasteryLv,
        } as PlayerSaveState).filter((id) => !unlockedTrophySet.has(id)).length,
      [
        unlockedTrophySet,
        save.starterElement,
        save.grade,
        save.completedStories,
        save.monsterKills,
        save.infiniteTowerBestFloor,
        save.bossRushBestWave,
        save.ownedMonsterCards,
        save.unlockedConstellationNodes,
        save.foundingRelicLevels,
        save.classmateBondLevels,
        save.ownedPets,
        save.goldFurnaceLevels,
        save.starlightMasteryLv,
      ]
    );
    const constelBonuses = useMemo(
      () =>
        showcaseSpellId !== null
          ? computeConstellationBonuses(save.unlockedConstellationNodes)
          : null,
      [showcaseSpellId, save.unlockedConstellationNodes]
    );
    const showcaseSpell = showcaseSpellId ? SPELL_MAP[showcaseSpellId] ?? null : null;
    const showcaseInitialGrade = Math.max(1, Math.min(4, save.grade)) as 1 | 2 | 3 | 4;

    const discoveredMonsters = useMemo(
      () => MONSTERS.filter((m) => (save.monsterKills[m.id] ?? 0) > 0).length,
      [save.monsterKills]
    );
    const unlockedSpellsCount = useMemo(() => {
      const spellInput = {
        grade: save.grade,
        completedStories: save.completedStories,
        level: save.level,
        lessonLevels: save.lessonLevels,
        decodedScrollIds: save.decodedScrollIds,
      } as PlayerSaveState;
      return SPELLS.filter((s) => isSpellUnlocked(spellInput, s.id)).length;
    }, [
      save.grade,
      save.completedStories,
      save.level,
      save.lessonLevels,
      save.decodedScrollIds,
    ]);
    const ownedPetsCount = useMemo(
      () => Object.keys(save.ownedPets).length,
      [save.ownedPets]
    );
    const totalCodexItems = MONSTERS.length + SPELLS.length + PETS.length;
    const completedCodexItems = discoveredMonsters + unlockedSpellsCount + ownedPetsCount;
    const codexPct = Math.round((completedCodexItems / Math.max(1, totalCodexItems)) * 100);

    const medal =
      codexPct >= 95
        ? { label: '🌟 루미아 수석 대마도사 훈장', tier: 'grandmaster' }
        : codexPct >= 75
          ? { label: '🥇 황금 성좌 도감 훈장', tier: 'gold' }
          : codexPct >= 45
            ? { label: '🥈 은빛 학자 도감 훈장', tier: 'silver' }
            : { label: '🥉 청동 견습 도감 배지', tier: 'bronze' };

    const isGraduated = save.grade >= 4 || save.completedStories.includes('ep_3_5');

    const relicSummary = useMemo(
      () => (sub === 'stats' ? computeFoundingRelicsBonuses(save.foundingRelicLevels) : null),
      [sub, save.foundingRelicLevels]
    );

    const needArtbooks = sub === 'gallery' || sub === 'stats' || selectedArtbookKey !== null;

    const artbookCountsSummary = useMemo(() => {
      let total = 0;
      let unlocked = 0;
      for (const mon of MONSTERS) {
        if (!mon.artbook) continue;
        total += 1;
        if ((save.monsterKills[mon.id] ?? 0) > 0) unlocked += 1;
      }
      for (const pet of PETS) {
        if (!pet.artbook) continue;
        total += 1;
        if (save.ownedPets[pet.id]) unlocked += 1;
      }
      for (const h of HERO_ARTBOOK_META) {
        total += 1;
        if (save.grade >= h.grade) unlocked += 1;
      }
      const enrolled =
        save.completedStories.includes('ep_0_1') || save.completedStories.length > 0;
      for (const tid of ALL_TEACHER_IDS) {
        const t = TEACHERS[tid];
        if (!t.artbook) continue;
        total += 1;
        const affPts = save.teacherAffinity[tid] ?? 0;
        const lessonLv = t.element ? save.lessonLevels[t.element] ?? 0 : 0;
        const isUnlocked =
          tid === 'tactics'
            ? save.grade >= 3 || save.completedStories.includes('ep_2_4') || affPts > 5
            : tid === 'homeroom' || enrolled || affPts > 0 || lessonLv > 0;
        if (isUnlocked) unlocked += 1;
      }
      for (const cid of ALL_CLASSMATE_IDS) {
        const bondLv = save.classmateBondLevels?.[cid] ?? 0;
        total += 3;
        if (enrolled || bondLv > 0) unlocked += 1;
        if (isGraduated) unlocked += 1;
        if (
          isClassmateStrikerUnlocked({ classmateBondLevels: save.classmateBondLevels }, cid) ||
          bondLv >= 1 ||
          isGraduated
        ) {
          unlocked += 1;
        }
      }
      return { unlocked, total };
    }, [
      save.monsterKills,
      save.ownedPets,
      save.grade,
      save.completedStories,
      save.teacherAffinity,
      save.lessonLevels,
      save.classmateBondLevels,
      isGraduated,
    ]);

    // Unified 337-plate watercolor artbook collection (lazy-built only when gallery, stats, or lightbox is open)
    const allArtbooks = useMemo<ArtbookGalleryItem[]>(() => {
      if (!needArtbooks) return [];
      const items: ArtbookGalleryItem[] = [];

      const bosses = MONSTERS.filter((m) => m.isBoss);
      const regulars = MONSTERS.filter((m) => !m.isBoss);

      for (const mon of [...bosses, ...regulars]) {
        if (!mon.artbook) continue;
        const kills = save.monsterKills[mon.id] ?? 0;
        const discovered = kills > 0;
        const elemMeta = ELEMENTS[mon.element];
        const tier = getCodexTier(kills, Boolean(mon.isBoss));
        items.push({
          key: `mon:${mon.id}`,
          category: mon.isBoss ? 'boss' : 'monster',
          isAetheria: mon.zoneId.startsWith('aetheria_'),
          isStarSea: mon.zoneId.startsWith('starsea_'),
          isTirNaNog: mon.zoneId.startsWith('tirnanog_'),
          eyebrow: `🎨 LUMIA WATERCOLOR ARTBOOK · ${elemMeta.emoji} ${elemMeta.label}${
            mon.isBoss ? ' · BOSS' : ' · MONSTER'
          }`,
          title: mon.name,
          subtitle: mon.bossTitle,
          badge: mon.isBoss ? `👑 보스 · ${elemMeta.emoji}` : `👾 마물 · ${elemMeta.emoji}`,
          artbookSrc: mon.artbook,
          unlocked: discovered,
          unlockHint: mon.isBoss
            ? '시험·토벌 보스 조우 및 처치 시 해금'
            : '탐험 구역에서 1회 이상 처치 시 해금',
          lore: mon.lore,
          metaItems: [
            `HP ${mon.baseHp.toLocaleString()}`,
            `공격 ${mon.baseAtk}`,
            `방어 ${mon.baseDef}`,
            `처치 ${kills.toLocaleString()}회 (연구 Lv.${tier}/3)`,
          ],
        });
      }

      for (const pet of PETS) {
        if (!pet.artbook) continue;
        const owned = save.ownedPets[pet.id];
        const elemMeta = ELEMENTS[pet.element];
        const gradeTag = pet.grade >= 4 ? '🌟성좌신수' : `${pet.grade}학년 파트너`;
        items.push({
          key: `pet:${pet.id}`,
          category: 'pet',
          isAetheria: Boolean(pet.recruitStoryId?.startsWith('ep_7_')),
          isStarSea: pet.id.startsWith('pet_starsea_'),
          isTirNaNog: pet.id.startsWith('pet_tirnanog_'),
          eyebrow: `🎨 LUMIA WATERCOLOR ARTBOOK · ${elemMeta.emoji} ${elemMeta.label} · ${gradeTag}`,
          title: `${pet.name} (${pet.species})`,
          subtitle: pet.astralAuraLabel ?? `고유 기술: ${pet.skillName}`,
          badge: pet.grade >= 4 ? `🌟 성좌신수 · ${elemMeta.emoji}` : `🐾 ${pet.grade}학년 펫 · ${elemMeta.emoji}`,
          artbookSrc: pet.artbook,
          unlocked: Boolean(owned),
          unlockHint: pet.unlockHint,
          lore: `"${pet.speech}" — ${pet.skillDesc}`,
          metaItems: [
            gradeTag,
            owned
              ? `Lv.${owned.level} · 💗교감 Lv.${getAffinityLevel(save.petAffinity?.[pet.id] ?? 0)}/5`
              : '미영입',
            `${pet.passiveLabel} +${pet.passivePerLv}/Lv`,
          ],
        });
      }

      for (const h of HERO_ARTBOOK_META) {
        const unlocked = save.grade >= h.grade;
        items.push({
          key: `hero:${h.grade}`,
          category: 'character',
          eyebrow: `🎨 LUMIA WATERCOLOR ARTBOOK · 🎓 주인공 성장 연대기`,
          title: `${save.playerName} — ${h.title}`,
          subtitle: h.subtitle,
          badge: `🎓 주인공 · ${h.badgeLabel}`,
          artbookSrc: getHeroArtbookSrc(h.grade),
          unlocked,
          unlockHint:
            h.grade === 4
              ? '최종 졸업시험(Ch.3-5) 통과 및 졸업 달성 시 성인 토벌 원화 해금'
              : `${h.grade}학년 진급 달성 시 성장 원화 해금`,
          lore: h.lore,
          metaItems: [
            h.badgeLabel,
            `현재 Lv.${save.level}`,
            isGraduated ? '⚔️ 마왕토벌 사령관' : `현재 ${Math.min(3, save.grade)}학년 재학`,
          ],
        });
      }

      const enrolled =
        save.completedStories.includes('ep_0_1') || save.completedStories.length > 0;
      for (const tid of ALL_TEACHER_IDS) {
        const t = TEACHERS[tid];
        if (!t.artbook) continue;
        const affPts = save.teacherAffinity[tid] ?? 0;
        const affLv = getAffinityLevel(affPts);
        const lessonLv = t.element ? save.lessonLevels[t.element] ?? 0 : 0;
        const unlocked =
          tid === 'tactics'
            ? save.grade >= 3 || save.completedStories.includes('ep_2_4') || affPts > 5
            : tid === 'homeroom' || enrolled || affPts > 0 || lessonLv > 0;
        const elemBadge = t.element ? ELEMENTS[t.element].emoji : '🏫';
        items.push({
          key: `teacher:${tid}`,
          category: 'character',
          eyebrow: `🎨 LUMIA WATERCOLOR ARTBOOK · ${elemBadge} 루미아 교직원`,
          title: t.name,
          subtitle: t.title,
          badge: `🏫 교직원 · ${elemBadge}`,
          artbookSrc: t.artbook,
          unlocked,
          unlockHint: tid === 'tactics' ? '2학년 진급 실기(Ch.2-4) 완료 후 정식 부임 시 해금' : '입학식 완료 또는 교실 수업·선물 시 해금',
          lore:
            isGraduated && t.graduationLetter
              ? `"${t.graduationLetter}"`
              : `${t.passiveDesc} — "${t.greetings[0]}"`,
          metaItems: [
            `호감도 Lv.${affLv}/5`,
            t.element ? `${t.lessonName} Lv.${lessonLv}` : '학사·전술 멘토',
            isGraduated ? '💌 졸업 편지 수록' : '교실 상주',
          ],
        });
      }

      for (const cid of ALL_CLASSMATE_IDS) {
        const cm = CLASSMATES[cid];
        const cmMeta = ELEMENTS[cm.element];
        const bondLv = save.classmateBondLevels?.[cid] ?? 0;
        const schoolGradeKey: 1 | 2 | 3 =
          save.grade >= 3 ? 3 : save.grade === 2 ? 2 : 1;
        items.push({
          key: `classmate:${cid}`,
          category: 'character',
          eyebrow: `🎨 LUMIA WATERCOLOR ARTBOOK · ${cmMeta.emoji} 우리 반 단짝 동기 (학창 시절)`,
          title: `${cm.name} — 학창 교복 (${cm.personalityTag})`,
          subtitle: cm.title,
          badge: `🧑‍🎓 학창 동기 · ${cmMeta.emoji}${cmMeta.label}`,
          artbookSrc: cm.artbook,
          unlocked: enrolled || bondLv > 0,
          unlockHint: '입학식(Ch.0-1) 완료 시 우리 반 동기 학창 원화 해금',
          lore: `${cm.lore} — "${cm.gradeLines[schoolGradeKey][0]}"`,
          metaItems: [
            `우정 스터디 Lv.${bondLv}/5`,
            `${cmMeta.emoji} ${cmMeta.label} 학파`,
            '🏫 루미아 재학 시절',
          ],
        });

        items.push({
          key: `classmate_grad:${cid}`,
          category: 'character',
          eyebrow: `🎨 LUMIA WATERCOLOR ARTBOOK · ⚔️ 마왕토벌 동기 원정대 (20세 성인)`,
          title: `${cm.name} — 마왕토벌 예장 (${cm.gradPersonalityTag})`,
          subtitle: cm.gradTitle,
          badge: `⚔️ 토벌 원정대 · ${cmMeta.emoji}${cmMeta.label}`,
          artbookSrc: cm.gradArtbook,
          unlocked: isGraduated,
          unlockHint: '최종 졸업시험(Ch.3-5) 완료 후 마왕토벌 원정대 합류 시 성인 예장 원화 해금',
          lore: `${cm.gradLore} — "${cm.gradeLines[4][0]}"`,
          metaItems: [
            '20세 성인 전투예장',
            `우정 스터디 Lv.${bondLv}/5`,
            '⚔️ 마왕성 원정 선봉',
          ],
        });

        items.push({
          key: `classmate_action:${cid}`,
          category: 'character',
          eyebrow: `🎨 LUMIA WATERCOLOR ARTBOOK · ⚡ 동기 합동 오의 (${cmMeta.emoji} ${cmMeta.label})`,
          title: `${cm.name} — 합동 오의 (${cm.strikerSkill.name})`,
          subtitle: cm.strikerSkill.summary,
          badge: `⚡ 합동 오의 · ${cmMeta.emoji}${cmMeta.label}`,
          artbookSrc: cm.actionArtbook,
          unlocked:
            isClassmateStrikerUnlocked({ classmateBondLevels: save.classmateBondLevels }, cid) ||
            bondLv >= 1 ||
            isGraduated,
          unlockHint: '우정 스터디 Lv.1 달성 또는 졸업(Ch.3-5) 완료 시 합동 오의 액션 화보 해금',
          lore: `${cm.strikerSkill.summary} — ${cm.lore}`,
          metaItems: [
            `쿨타임 ${cm.strikerSkill.cooldownHeroTurns}턴`,
            `기본 위력 ${Math.round(cm.strikerSkill.basePower * 100)}%`,
            `우정 스터디 Lv.${bondLv}/5`,
          ],
        });
      }

      return items;
    }, [
      needArtbooks,
      save.monsterKills,
      save.ownedPets,
      save.petAffinity,
      save.grade,
      save.playerName,
      save.level,
      save.completedStories,
      save.teacherAffinity,
      save.lessonLevels,
      save.classmateBondLevels,
      isGraduated,
    ]);

    const artbookMap = useMemo(
      () => Object.fromEntries(allArtbooks.map((item) => [item.key, item])),
      [allArtbooks]
    );

    const unlockedArtbooks = useMemo(
      () => allArtbooks.filter((item) => item.unlocked),
      [allArtbooks]
    );

    const filteredMonsters = useMemo(
      () =>
        MONSTERS.filter((m) => {
          const isTirNaNog = m.zoneId.startsWith('tirnanog_');
          const isStarSea = m.zoneId.startsWith('starsea_');
          const isAetheria = m.zoneId.startsWith('aetheria_');
          if (monsterRegion === 'tirnanog') return isTirNaNog;
          if (monsterRegion === 'starsea') return isStarSea;
          if (monsterRegion === 'aetheria') return isAetheria;
          if (monsterRegion === 'abyss') {
            return (
              !isAetheria &&
              !isStarSea &&
              !isTirNaNog &&
              (ZONE_MAP[m.zoneId]?.grade ?? 1) >= 4
            );
          }
          if (monsterRegion === 'academy') {
            return (
              !isAetheria &&
              !isStarSea &&
              !isTirNaNog &&
              (ZONE_MAP[m.zoneId]?.grade ?? 1) <= 3
            );
          }
          return true;
        }),
      [monsterRegion]
    );

    const filteredPets = useMemo(
      () =>
        petRegion === 'starsea'
          ? PETS.filter((p) => p.id.startsWith('pet_starsea_'))
          : petRegion === 'aetheria'
            ? PETS.filter((p) => Boolean(p.recruitStoryId?.startsWith('ep_7_')))
            : PETS,
      [petRegion]
    );

    const filteredGalleryItems = useMemo(
      () =>
        galleryFilter === 'all'
          ? allArtbooks
          : galleryFilter === 'tirnanog'
            ? allArtbooks.filter((item) => item.isTirNaNog)
            : galleryFilter === 'starsea'
              ? allArtbooks.filter((item) => item.isStarSea)
              : galleryFilter === 'aetheria'
                ? allArtbooks.filter((item) => item.isAetheria)
                : allArtbooks.filter((item) => item.category === galleryFilter),
      [allArtbooks, galleryFilter]
    );

    const categoryCounts = useMemo(() => {
      const countFor = (cat: GalleryFilter) => {
        const subset =
          cat === 'all'
            ? allArtbooks
            : cat === 'tirnanog'
              ? allArtbooks.filter((i) => i.isTirNaNog)
              : cat === 'starsea'
                ? allArtbooks.filter((i) => i.isStarSea)
                : cat === 'aetheria'
                  ? allArtbooks.filter((i) => i.isAetheria)
                  : allArtbooks.filter((i) => i.category === cat);
        const u = subset.filter((i) => i.unlocked).length;
        return { unlocked: u, total: subset.length };
      };
      return {
        all: countFor('all'),
        boss: countFor('boss'),
        monster: countFor('monster'),
        pet: countFor('pet'),
        character: countFor('character'),
        aetheria: countFor('aetheria'),
        starsea: countFor('starsea'),
        tirnanog: countFor('tirnanog'),
      };
    }, [allArtbooks]);

    const activeArtbook =
      selectedArtbookKey && artbookMap[selectedArtbookKey]?.unlocked
        ? artbookMap[selectedArtbookKey]
        : null;

    const activeUnlockedIdx = activeArtbook
      ? unlockedArtbooks.findIndex((i) => i.key === activeArtbook.key)
      : -1;

    const monsterFilterKey = monsterRegion;
    const [monsterPageState, setMonsterPageState] = useState<{ key: string; limit: number }>({
      key: monsterFilterKey,
      limit: 6,
    });
    const visibleMonsterLimit =
      monsterPageState.key === monsterFilterKey ? monsterPageState.limit : 6;
    const visibleMonsters = useMemo(
      () => filteredMonsters.slice(0, visibleMonsterLimit),
      [filteredMonsters, visibleMonsterLimit]
    );
    const loadMoreMonsters = useCallback(() => {
      setMonsterPageState((prev) => ({
        key: monsterFilterKey,
        limit: (prev.key === monsterFilterKey ? prev.limit : 6) + 24,
      }));
    }, [monsterFilterKey]);
    const monsterSentinelRef = useRef<HTMLDivElement | null>(null);
    const hasMoreMonsters = visibleMonsterLimit < filteredMonsters.length;

    useEffect(() => {
      if (sub !== 'monsters' || !hasMoreMonsters) return;
      const el = monsterSentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const rootEl = el.closest('.tab-content') as HTMLElement | null;
      const observer = new IntersectionObserver(
        (entries) => {
          if ((rootEl?.scrollTop ?? 0) <= 4) return;
          if (entries.some((e) => e.isIntersecting)) {
            loadMoreMonsters();
          }
        },
        { root: rootEl, rootMargin: '60px 0px' }
      );
      observer.observe(el);
      const onScroll = () => {
        if (!rootEl || rootEl.scrollTop <= 4) return;
        const er = el.getBoundingClientRect(); const rr = rootEl.getBoundingClientRect(); if (er.bottom >= rr.top - 180 && er.top <= rr.bottom + 180) {
          loadMoreMonsters();
        }
      };
      rootEl?.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        observer.disconnect();
        rootEl?.removeEventListener('scroll', onScroll);
      };
    }, [sub, hasMoreMonsters, visibleMonsterLimit, loadMoreMonsters]);

    const galleryFilterKey = galleryFilter;
    const [galleryPageState, setGalleryPageState] = useState<{ key: string; limit: number }>({
      key: galleryFilterKey,
      limit: 6,
    });
    const visibleGalleryLimit =
      galleryPageState.key === galleryFilterKey ? galleryPageState.limit : 6;
    const visibleGalleryItems = useMemo(
      () => filteredGalleryItems.slice(0, visibleGalleryLimit),
      [filteredGalleryItems, visibleGalleryLimit]
    );
    const loadMoreGallery = useCallback(() => {
      setGalleryPageState((prev) => ({
        key: galleryFilterKey,
        limit: (prev.key === galleryFilterKey ? prev.limit : 6) + 24,
      }));
    }, [galleryFilterKey]);
    const gallerySentinelRef = useRef<HTMLDivElement | null>(null);
    const hasMoreGallery = visibleGalleryLimit < filteredGalleryItems.length;

    useEffect(() => {
      if (sub !== 'gallery' || !hasMoreGallery) return;
      const el = gallerySentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const rootEl = el.closest('.tab-content') as HTMLElement | null;
      const observer = new IntersectionObserver(
        (entries) => {
          if ((rootEl?.scrollTop ?? 0) <= 4) return;
          if (entries.some((e) => e.isIntersecting)) {
            loadMoreGallery();
          }
        },
        { root: rootEl, rootMargin: '60px 0px' }
      );
      observer.observe(el);
      const onScroll = () => {
        if (!rootEl || rootEl.scrollTop <= 4) return;
        const er = el.getBoundingClientRect(); const rr = rootEl.getBoundingClientRect(); if (er.bottom >= rr.top - 180 && er.top <= rr.bottom + 180) {
          loadMoreGallery();
        }
      };
      rootEl?.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        observer.disconnect();
        rootEl?.removeEventListener('scroll', onScroll);
      };
    }, [sub, hasMoreGallery, visibleGalleryLimit, loadMoreGallery]);

    const hasOverlayModal = Boolean(
      activeArtbook || showcaseClassmateId || showcaseBoss || showcaseSpell
    );
    useEffect(() => {
      onOverlayModalChange?.(hasOverlayModal);
    }, [hasOverlayModal, onOverlayModalChange]);
    useEffect(() => {
      return () => {
        onOverlayModalChange?.(false);
      };
    }, [onOverlayModalChange]);

    const stepArtbook = (delta: -1 | 1) => {
      if (unlockedArtbooks.length <= 1 || activeUnlockedIdx < 0) return;
      const nextIdx =
        (activeUnlockedIdx + delta + unlockedArtbooks.length) % unlockedArtbooks.length;
      setSelectedArtbookKey(unlockedArtbooks[nextIdx].key);
    };

    const selectSub = useCallback((next: 'monsters' | 'spells' | 'gallery' | 'room' | 'stats') => {
      setSub(next);
      const tc = document.querySelector('.tab-content');
      if (tc) tc.scrollTop = 0;
    }, []);

    return (
      <>
        <div className="subtab-row five-cols">
          <button
            type="button"
            className={`subtab-btn ${sub === 'monsters' ? 'active' : ''}`}
            title={`마물 도감 (${discoveredMonsters}/${MONSTERS.length})`}
            onClick={() => selectSub('monsters')}
          >
            👾 마물
          </button>
          <button
            type="button"
            className={`subtab-btn ${sub === 'spells' ? 'active' : ''}`}
            title={`마법·펫 도감 (${unlockedSpellsCount}/${SPELLS.length})`}
            onClick={() => selectSub('spells')}
          >
            📚 마법·펫
          </button>
          <button
            type="button"
            className={`subtab-btn ${sub === 'gallery' ? 'active' : ''}`}
            title={`원화 화보 (${artbookCountsSummary.unlocked}/${artbookCountsSummary.total})`}
            onClick={() => selectSub('gallery')}
          >
            🎨 화보
          </button>
          <button
            type="button"
            className={`subtab-btn ${sub === 'room' ? 'active' : ''}`}
            title={
              unclaimedTrophyCount > 0
                ? `마이룸 · 수령 가능한 트로피 ${unclaimedTrophyCount}개`
                : '기숙사 마이룸 · 트로피 진열장'
            }
            onClick={() => selectSub('room')}
          >
            🏠 마이룸
            {unclaimedTrophyCount > 0 && <span className="subtab-ready-dot pulse" />}
          </button>
          <button
            type="button"
            className={`subtab-btn ${sub === 'stats' ? 'active' : ''}`}
            title={isGraduated ? '졸업 기록부' : '내 기록부'}
            onClick={() => selectSub('stats')}
          >
            {isGraduated ? '🎓 졸업록' : '📊 기록'}
          </button>
        </div>

        {sub === 'monsters' && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">📚 미리암 사서의 몬스터 도감</h2>
              <span className="section-sub">일반 10·50·150 / 보스 1·3·7</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
              {(
                [
                  ['all', `전체(${MONSTERS.length})`],
                  ['academy', '학원'],
                  ['abyss', '심연·마계'],
                  ['aetheria', '☁️ 에테리아'],
                  ['starsea', '🌌 별바다'],
                  ['tirnanog', '🧚 요정계'],
                ] as const
              ).map(([rKey, label]) => (
                <button
                  key={rKey}
                  type="button"
                  className={`artbook-filter-pill${monsterRegion === rKey ? ' active' : ''}`}
                  onClick={() => setMonsterRegion(rKey)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="codex-grid">
              {visibleMonsters.map((mon) => {
                const kills = save.monsterKills[mon.id] ?? 0;
                const discovered = kills > 0;
                const tiers = mon.isBoss ? BOSS_CODEX_TIERS : CODEX_TIERS;
                const tier = getCodexTier(kills, Boolean(mon.isBoss));
                const nextGoal = tiers[tier] ?? tiers[tiers.length - 1];
                const meta = ELEMENTS[mon.element];
                const hasArtbook = Boolean(mon.artbook && discovered);

                return (
                  <div
                    key={mon.id}
                    className={`codex-card codex-card-item ${discovered ? '' : 'undiscovered'} ${
                      hasArtbook ? 'has-artbook' : ''
                    }`}
                    onClick={() => {
                      if (hasArtbook) setSelectedArtbookKey(`mon:${mon.id}`);
                    }}
                  >
                    {hasArtbook && (
                      <button
                        type="button"
                        className="artbook-pill-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedArtbookKey(`mon:${mon.id}`);
                        }}
                      >
                        🎨 원화 화보
                      </button>
                    )}
                    <img src={mon.sprite} alt={mon.name} loading="lazy" decoding="async" />
                    <div style={{ fontSize: 12, fontWeight: 800 }}>
                      {discovered ? mon.name : '???'}
                    </div>
                    <span
                      className="elem-pill"
                      style={{
                        background: meta.softBg,
                        color: meta.color,
                        borderColor: meta.borderColor,
                      }}
                    >
                      {meta.emoji} {meta.label} {mon.isBoss ? '· 보스' : ''}
                    </span>
                    <div style={{ fontSize: 10, color: 'var(--ink-secondary)' }}>
                      처치 {kills}회 · 연구 Lv.{tier}/3
                      {tier < 3 ? ` (다음 ${nextGoal})` : ' ✨MAX'}
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: '#7c5821' }}>
                      영구 {BONUS_LABEL[mon.codexBonusType]} +{tier * mon.codexBonusValue}
                    </div>
                    {discovered && (
                      <div
                        style={{
                          fontSize: 10,
                          color: 'var(--ink-muted)',
                          lineHeight: 1.35,
                        }}
                      >
                        {mon.lore}
                      </div>
                    )}
                    {mon.isBoss && discovered && (
                      <button
                        type="button"
                        className="boss-showcase-btn"
                        style={{ marginTop: 'auto' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowcaseClassmateId(null);
                          setShowcaseSpellId(null);
                          setShowcaseBoss(mon);
                        }}
                      >
                        🎬 패턴 연출
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {hasMoreMonsters && (
              <div
                ref={monsterSentinelRef}
                style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}
              >
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: 11.5, padding: '7px 14px' }}
                  onClick={loadMoreMonsters}
                >
                  더 보기 ({visibleMonsterLimit}/{filteredMonsters.length})
                </button>
              </div>
            )}
          </div>
        )}

        {sub === 'spells' && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">✨ 4속성 마법서(32종) &amp; 파트너 펫 도감</h2>
              <span className="section-sub">Tier-4 초월 각성·Tier-5 오리진 수록</span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 6,
                marginBottom: 12,
              }}
            >
              {SPELLS.map((sp) => {
                const unlocked = isSpellUnlocked(save, sp.id);
                const lv = save.spellLevels[sp.id] ?? 1;
                return (
                  <div
                    key={sp.id}
                    className="deck-slot"
                    style={{ opacity: unlocked ? 1 : 0.38, cursor: 'default' }}
                  >
                    <img src={sp.icon} alt={sp.name} className="rpg-icon sm" loading="lazy" decoding="async" />
                    {unlocked && (
                      <span className="deck-slot-lv">
                        {sp.tier === 5
                          ? `🌟${lv}`
                          : sp.tier === 4
                            ? `T4·${lv}`
                            : sp.tier === 3
                              ? `T3·${lv}`
                              : sp.tier === 2
                                ? `T2·${lv}`
                                : `Lv.${lv}`}
                      </span>
                    )}
                    <span className="deck-slot-name">
                      {sp.isOrigin ? sp.name.replace('오리진 : ', '🌟') : sp.name}
                    </span>
                    <button
                      type="button"
                      className="spell-showcase-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowcaseClassmateId(null);
                        setShowcaseBoss(null);
                        setShowcaseSpellId(sp.id);
                      }}
                    >
                      🎬 연출
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
              {(
                [
                  ['all', `전체 펫(${PETS.length})`],
                  ['aetheria', '☁️ 에테리아'],
                  ['starsea', '🌌 별바다'],
                ] as const
              ).map(([rKey, label]) => (
                <button
                  key={rKey}
                  type="button"
                  className={`artbook-filter-pill${petRegion === rKey ? ' active' : ''}`}
                  onClick={() => setPetRegion(rKey)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="codex-grid">
              {filteredPets.map((pet) => {
                const owned = save.ownedPets[pet.id];
                const hasArtbook = Boolean(pet.artbook && owned);
                return (
                  <div
                    key={pet.id}
                    className={`codex-card codex-card-item ${owned ? '' : 'undiscovered'} ${
                      hasArtbook ? 'has-artbook' : ''
                    }`}
                    onClick={() => {
                      if (hasArtbook) setSelectedArtbookKey(`pet:${pet.id}`);
                    }}
                  >
                    {hasArtbook && (
                      <button
                        type="button"
                        className="artbook-pill-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedArtbookKey(`pet:${pet.id}`);
                        }}
                      >
                        🎨 원화 화보
                      </button>
                    )}
                    <img src={pet.sprite} alt={pet.name} loading="lazy" decoding="async" />
                    <div style={{ fontSize: 12, fontWeight: 800 }}>
                      {pet.name} ({pet.species})
                    </div>
                    <span className="grade-pill">{pet.grade >= 4 ? '🌟성좌신수' : `${pet.grade}학년`}</span>
                    <div style={{ fontSize: 10, color: 'var(--ink-secondary)' }}>
                      {owned
                        ? `Lv.${owned.level} · 💗교감 Lv.${getAffinityLevel(save.petAffinity?.[pet.id] ?? 0)}/5`
                        : pet.unlockHint}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {sub === 'gallery' && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">🎨 루미아 수채화 설정집 갤러리</h2>
              <span className="section-sub">
                수집 {unlockedArtbooks.length}/{allArtbooks.length}장 (
                {Math.round((unlockedArtbooks.length / Math.max(1, allArtbooks.length)) * 100)}%)
              </span>
            </div>

            <div className="artbook-filter-row" role="tablist" aria-label="원화 화보 분류">
              {(
                [
                  { id: 'all', label: `전체 ${categoryCounts.all.unlocked}/${categoryCounts.all.total}` },
                  { id: 'boss', label: `👑 보스 ${categoryCounts.boss.unlocked}/${categoryCounts.boss.total}` },
                  {
                    id: 'monster',
                    label: `👾 마물 ${categoryCounts.monster.unlocked}/${categoryCounts.monster.total}`,
                  },
                  { id: 'pet', label: `🐾 펫 ${categoryCounts.pet.unlocked}/${categoryCounts.pet.total}` },
                  {
                    id: 'character',
                    label: `🏫 인물 ${categoryCounts.character.unlocked}/${categoryCounts.character.total}`,
                  },
                  {
                    id: 'aetheria',
                    label: `☁️ 에테리아 ${categoryCounts.aetheria.unlocked}/${categoryCounts.aetheria.total}`,
                  },
                  {
                    id: 'starsea',
                    label: `🌌 별바다 ${categoryCounts.starsea.unlocked}/${categoryCounts.starsea.total}`,
                  },
                  {
                    id: 'tirnanog',
                    label: `🧚 요정계 ${categoryCounts.tirnanog.unlocked}/${categoryCounts.tirnanog.total}`,
                  },
                ] as Array<{ id: GalleryFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`artbook-filter-pill ${galleryFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setGalleryFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="artbook-gallery-grid">
              {visibleGalleryItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`artbook-frame-card codex-card-item ${item.unlocked ? 'unlocked' : 'locked'}`}
                  disabled={!item.unlocked}
                  onClick={() => {
                    if (item.unlocked) setSelectedArtbookKey(item.key);
                  }}
                >
                  <div className="artbook-frame-thumb-wrap">
                    {item.unlocked ? (
                      <img
                        src={item.artbookSrc}
                        alt={`${item.title} 수채화 화보`}
                        className="artbook-frame-thumb"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="artbook-frame-locked">
                        <span className="artbook-frame-lock-icon">🔒</span>
                        <span className="artbook-frame-lock-hint">{item.unlockHint}</span>
                      </div>
                    )}
                    <span className="artbook-frame-badge">{item.badge}</span>
                  </div>
                  <div className="artbook-frame-caption">
                    <div className="artbook-frame-title">
                      {item.unlocked ? item.title : '미해금 수채화 원화'}
                    </div>
                    {item.unlocked && item.subtitle && (
                      <div className="artbook-frame-sub">{item.subtitle}</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
            {hasMoreGallery && (
              <div
                ref={gallerySentinelRef}
                style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}
              >
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: 11.5, padding: '7px 14px' }}
                  onClick={loadMoreGallery}
                >
                  더 보기 ({visibleGalleryLimit}/{filteredGalleryItems.length})
                </button>
              </div>
            )}
          </div>
        )}

        {sub === 'room' &&
          (ResolvedDormitoryRoomSection ? (
            <ResolvedDormitoryRoomSection
              save={save}
              onClaimTrophies={onClaimTrophies ?? (() => {})}
              onChangeDormRoomTheme={onChangeDormRoomTheme}
            />
          ) : (
            <Suspense fallback={<div className="subtab-lazy-fallback">도감 화보 펼치는 중...</div>}>
              <DormitoryRoomSection
                save={save}
                onClaimTrophies={onClaimTrophies ?? (() => {})}
                onChangeDormRoomTheme={onChangeDormRoomTheme}
              />
            </Suspense>
          ))}

        {sub === 'stats' && stats && (
          <>
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">📊 학생 기록부 — {save.playerName}</h2>
                <span className="grade-pill">전투력 {stats.powerScore}</span>
              </div>

              {/* Codex Completion Graduation Medal */}
              <div className={`medal-badge medal-${medal.tier}`}>
                <span>{medal.label}</span>
                <span>
                  도감 완성도 {codexPct}% ({completedCodexItems}/{totalCodexItems})
                </span>
              </div>

              <div className="item-list">
                <div className="item-row">
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <img
                      src={getHeroPortraitSrc(save.skinGrade, save.starterElement)}
                      alt="주인공"
                      loading="lazy"
                      decoding="async"
                      style={{ width: 66, height: 100, objectFit: 'contain' }}
                    />
                    <button
                      type="button"
                      className="artbook-inline-btn"
                      onClick={() => setSelectedArtbookKey(`hero:${save.skinGrade}`)}
                    >
                      🎨 성장 화보
                    </button>
                  </div>
                  <div className="item-info">
                    <div className="item-name-line">
                      {save.grade >= 4
                        ? '🌟 루미아 마법학교 수석 졸업생'
                        : save.grade >= 3
                          ? '🎓 3학년 졸업반 대마도사'
                          : save.grade >= 2
                            ? '🎓 2학년 중급 마법사'
                            : '1학년 견습 마법사'}{' '}
                      · Lv.{save.level}
                    </div>
                    <div className="item-stats">
                      최대 HP {stats.maxHp} · 최대 MP {stats.maxMp}
                    </div>
                    <div className="item-stats">
                      마력 {stats.matk} · 방어 {stats.def} · 속도 {stats.spd}
                    </div>
                    <div className="item-desc">
                      🔥+{stats.elementBonusPct.fire}% · ❄️+{stats.elementBonusPct.ice}% · 🌿+
                      {stats.elementBonusPct.earth}% · ⚡+{stats.elementBonusPct.lightning}%
                    </div>
                    {isGraduated && save.equippedOriginSpell && SPELL_MAP[save.equippedOriginSpell] && (
                      <div className="item-stats" style={{ color: '#6b329c' }}>
                        🌟 장착 오리진(수동): {SPELL_MAP[save.equippedOriginSpell].name} Lv.
                        {save.spellLevels[save.equippedOriginSpell] ?? 1}
                        {stats.originDamagePct > 0 ? ` · 위력 +${stats.originDamagePct}%` : ''}
                        {stats.originChargeBonusPct > 0 ? ` · 충전 +${stats.originChargeBonusPct}%` : ''}
                      </div>
                    )}
                    {(() => {
                      const ch5Done = ABYSS_CHAPTER_STORY_IDS.filter((id) =>
                        save.completedStories.includes(id)
                      ).length;
                      const engravedCount = Object.values(save.equippedGear).filter(
                        (gid) => gid && (save.gearEngravings?.[gid]?.length ?? 0) === 3
                      ).length;
                      if (ch5Done === 0 && engravedCount === 0) return null;
                      return (
                        <div className="item-stats" style={{ color: '#5c2d91' }}>
                          {ch5Done > 0 ? `🌌 Ch.5 심연·창립자 축복 ${ch5Done}/5` : ''}
                          {ch5Done > 0 && engravedCount > 0 ? ' · ' : ''}
                          {engravedCount > 0 ? `✦ 착용 별빛 각인 ${engravedCount}부위` : ''}
                        </div>
                      );
                    })()}
                    {stats.resonance && (
                      <div className="item-stats">{stats.resonance.label}</div>
                    )}
                    {(() => {
                      const bondedPets = PETS.filter(
                        (p) =>
                          Boolean(save.ownedPets[p.id]) &&
                          getPetAffinityBonus(p, save.petAffinity?.[p.id] ?? 0).tier > 0
                      ).length;
                      const tBonds = getCompletedBondCount(save.completedStories);
                      const cBonds = getCompletedChronicleCount(save.completedStories);
                      return (
                        <>
                          {(tBonds > 0 || bondedPets > 0) && (
                            <div className="item-stats" style={{ color: '#3e7a48' }}>
                              💌 스승 인연 {tBonds}/{BOND_STORY_IDS.length} · 💗 펫 유대{' '}
                              {bondedPets}/{PETS.length} 적용 중
                            </div>
                          )}
                          {cBonds > 0 && (
                            <div className="item-stats" style={{ color: '#6b4785' }}>
                              ⏳ 시계탑 외전 연대기 축복 {cBonds}/{CHRONICLE_STORY_IDS.length} 적용 중
                            </div>
                          )}
                        </>
                      );
                    })()}
                    {(save.level >= MAX_HERO_LEVEL || save.starlightMasteryLv > 0) && (
                      <div className="item-stats" style={{ color: '#6b4785' }}>
                        ✦ 별빛 마력 각성 Lv.{save.starlightMasteryLv} (마력 +
                        {save.starlightMasteryLv * 6} · HP +{save.starlightMasteryLv * 28} · EXP{' '}
                        {save.exp.toLocaleString()}/
                        {expForNextStarlightMastery(save.starlightMasteryLv).toLocaleString()})
                      </div>
                    )}
                    {(() => {
                      const arcTotal =
                        (save.arcaneResearchLevels?.fire ?? 0) +
                        (save.arcaneResearchLevels?.ice ?? 0) +
                        (save.arcaneResearchLevels?.earth ?? 0) +
                        (save.arcaneResearchLevels?.lightning ?? 0);
                      const rLv = save.relicLevel ?? 0;
                      const fLv = save.petFeastLevel ?? 0;
                      const pTotal = Object.values(save.passiveLevels ?? {}).reduce(
                        (acc, v) => acc + (typeof v === 'number' ? v : 0),
                        0
                      );
                      if (arcTotal === 0 && rLv === 0 && fLv === 0 && pTotal === 0) return null;
                      return (
                        <div className="item-stats" style={{ color: '#7c5821' }}>
                          📖 패시브 총 Lv.{pTotal} · 🎓 마도 학위 총 Lv.{arcTotal} · 🍰 펫 만찬 Lv.{fLv}
                          {rLv > 0 ? ` · ⏳ 시계탑 성물 Lv.${rLv}` : ''}
                        </div>
                      );
                    })()}
                    {save.infiniteTowerBestFloor > 0 && (
                      <div className="item-stats">
                        ⏳ 무한 시계탑 최고 기록: {save.infiniteTowerBestFloor}층
                      </div>
                    )}
                  </div>
                </div>

                {/* Wardrobe */}
                {onChangeSkinGrade && (
                  <div
                    className="item-row"
                    style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}
                  >
                    <div className="item-name-line" style={{ justifyContent: 'space-between' }}>
                      <span>🎩 성장 옷장 (14세 신입생 → 20세 토벌 대마도사)</span>
                      <span className="section-sub">
                        {save.grade >= 4
                          ? '전 연령·토벌예장 자유 전환'
                          : save.grade >= 3
                            ? '1~3학년 전환 가능'
                            : save.grade >= 2
                              ? '1·2학년 전환 가능'
                              : '진급·졸업 시 해금'}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 5 }}>
                      <button
                        type="button"
                        className={save.skinGrade === 1 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10.5, padding: '6px 6px' }}
                        onClick={() => onChangeSkinGrade(1)}
                      >
                        🎒 1학년 견습복 (14세)
                      </button>
                      <button
                        type="button"
                        className={save.skinGrade === 2 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10.5, padding: '6px 6px' }}
                        disabled={save.grade < 2}
                        onClick={() => onChangeSkinGrade(2)}
                      >
                        {save.grade >= 2 ? '🧥 2학년 상급코트 (16세)' : '🔒 2학년 (16세)'}
                      </button>
                      <button
                        type="button"
                        className={save.skinGrade === 3 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10.5, padding: '6px 6px' }}
                        disabled={save.grade < 3}
                        onClick={() => onChangeSkinGrade(3)}
                      >
                        {save.grade >= 3 ? '🌟 3학년 수석정복 (18세)' : '🔒 3학년 (18세)'}
                      </button>
                      <button
                        type="button"
                        className={save.skinGrade === 4 ? 'btn-primary' : 'btn-secondary'}
                        style={{ fontSize: 10.5, padding: '6px 6px' }}
                        disabled={save.grade < 4}
                        onClick={() => onChangeSkinGrade(4)}
                      >
                        {save.grade >= 4 ? '⚔️ 졸업 토벌예장 (20세)' : '🔒 졸업 토벌복 (20세)'}
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                      {([1, 2, 3, 4] as HeroSkinGrade[]).map((g) => {
                        const label = g === 4 ? '토벌 화보' : `${g}학년 화보`;
                        return (
                          <button
                            key={g}
                            type="button"
                            className="artbook-inline-btn"
                            style={{ fontSize: 10, padding: '4px 3px' }}
                            disabled={save.grade < g}
                            onClick={() => setSelectedArtbookKey(`hero:${g}`)}
                          >
                            {save.grade >= g ? `🎨 ${label}` : `🔒 ${label}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {onChangeUniformElement && (
                  <div
                    className="item-row"
                    style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}
                  >
                    <div className="item-name-line" style={{ justifyContent: 'space-between' }}>
                      <span>🧥 교복 &amp; 지팡이 속성 색상</span>
                      <span className="section-sub">전투·대사 실시간 반영</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                      {(['fire', 'ice', 'earth', 'lightning'] as ElementType[]).map((el) => {
                        const active = (save.starterElement ?? 'ice') === el;
                        const meta = ELEMENTS[el];
                        return (
                          <button
                            key={el}
                            type="button"
                            className={active ? 'btn-primary' : 'btn-secondary'}
                            style={{
                              padding: '6px 4px',
                              fontSize: 11,
                              borderColor: active ? meta.borderColor : undefined,
                            }}
                            onClick={() => onChangeUniformElement(el)}
                          >
                            {meta.emoji} {meta.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {relicSummary && (
                  <div className="item-row">
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>🏛️ 창립 12성유물 복원 기록</span>
                        <span className="grade-pill">
                          {relicSummary.restoredCount}/{FOUNDING_RELICS.length}종 · Lv.{relicSummary.totalLevels}/
                          {FOUNDING_RELICS.length * MAX_FOUNDING_RELIC_LEVEL}
                        </span>
                      </div>
                      <div className="item-desc">
                        학파 세트 공명 {relicSummary.completedSchools.length}/4학파 활성
                        {relicSummary.all12Restored
                          ? ' · 🌟 12성유물 대공명 발동 중!'
                          : ' · 마법/펫 탭 [⚗️ 연금·유물]에서 복원 및 강화 가능'}
                      </div>
                    </div>
                  </div>
                )}

                <div className="item-row">
                  <div className="item-info">
                    <div className="item-name-line">4속성 순환 상성 &amp; 해골 연쇄표</div>
                    <div className="item-desc">
                      🔥 불꽃 &gt; ❄️ 얼음 &gt; 🌿 대지 &gt; ⚡ 번개 &gt; 🔥 불꽃 (유리 시 피해{' '}
                      <strong>+35%</strong>)
                      <br />• 화상 + ❄️얼음 → <strong>열충격</strong> (+30% &amp; 잔여 화상 폭발)
                      <br />• 빙결/둔화 + 🌿대지 → <strong>쇄빙</strong> (+28% &amp; 파란 해골)
                      <br />• 방깎/중독 + ⚡번개 → <strong>과전도</strong> (+28% &amp; ATB +22)
                      <br />• 감전/검은 해골 + 🔥불꽃 → <strong>과부하</strong> (+32% &amp; 빨간 해골)
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 7-Teacher Faculty Artbook & Graduation Letters Box */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">
                  {isGraduated ? '💌 11인 선생님의 졸업 편지함' : '🏫 루미아 11인 교직원 기록 & 편지함'}
                </h2>
                <span className="section-sub">
                  {isGraduated ? '졸업 편지 & 원화 화보' : '원화 감상 · 편지는 졸업 시 개봉'}
                </span>
              </div>
              <div className="item-list">
                {ALL_TEACHER_IDS.map((id) => {
                  const t = TEACHERS[id];
                  const affLv = getAffinityLevel(save.teacherAffinity[id] ?? 0);
                  const teacherArtUnlocked = Boolean(artbookMap[`teacher:${id}`]?.unlocked);
                  return (
                    <div key={id} className="grad-letter-card">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          marginBottom: 5,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <img
                            src={t.sprite}
                            alt={t.name}
                            loading="lazy"
                            decoding="async"
                            style={{
                              width: 38,
                              height: 46,
                              objectFit: 'contain',
                              objectPosition: 'top center',
                            }}
                          />
                          <div>
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 800,
                                color: t.accentColor,
                              }}
                            >
                              {t.name}
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                              {t.title} · 호감도 Lv.{affLv}/5
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="artbook-inline-btn"
                          disabled={!teacherArtUnlocked}
                          onClick={() => setSelectedArtbookKey(`teacher:${id}`)}
                        >
                          {teacherArtUnlocked ? '🎨 인물 화보' : '🔒 미해금'}
                        </button>
                      </div>
                      {isGraduated ? (
                        <>
                          <div className="grad-letter-body">"{t.graduationLetter}"</div>
                          {t.graduationPs && (
                            <div
                              className={`grad-letter-ps ${affLv >= 5 ? 'unlocked' : ''}`}
                            >
                              {affLv >= 5
                                ? `✨ ${t.graduationPs}`
                                : '🔒 호감도 Lv.5 달성 시 선생님의 비밀 추신(P.S.)이 해금됩니다.'}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="grad-letter-ps">
                          🔒 3학년 졸업시험(Ch.3-5) 합격 후 {t.name}의 친필 졸업 축하 편지가 개봉됩니다.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* v6.1 4-Classmate Yearbook & Artbook Box */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">🧑‍🎓 우리 반 동기 4인방 우정록 &amp; 화보</h2>
                <span className="section-sub">교실 탭에서 합동 스터디 가능</span>
              </div>
              <div className="item-list">
                {ALL_CLASSMATE_IDS.map((cid) => {
                  const cm = CLASSMATES[cid];
                  const cmMeta = ELEMENTS[cm.element];
                  const bondLv = save.classmateBondLevels?.[cid] ?? 0;
                  const cmArtUnlocked = Boolean(artbookMap[`classmate:${cid}`]?.unlocked);
                  const cmGradArtUnlocked = Boolean(artbookMap[`classmate_grad:${cid}`]?.unlocked);
                  const cmActionArtUnlocked = Boolean(
                    artbookMap[`classmate_action:${cid}`]?.unlocked
                  );
                  const shownSprite = isGraduated ? cm.gradSprite : cm.sprite;
                  const shownTag = isGraduated ? cm.gradPersonalityTag : cm.personalityTag;
                  const shownTitle = isGraduated ? cm.gradTitle : cm.title;
                  return (
                    <div key={cid} className="grad-letter-card">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 8,
                          marginBottom: 5,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: '1 1 180px' }}>
                          <img
                            src={shownSprite}
                            alt={cm.name}
                            loading="lazy"
                            decoding="async"
                            style={{
                              width: 42,
                              height: 50,
                              objectFit: 'contain',
                              objectPosition: 'top center',
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 800, color: cm.accentColor, wordBreak: 'keep-all', overflowWrap: 'break-word' }}>
                              {cmMeta.emoji} {cm.name} ({shownTag})
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--ink-muted)', wordBreak: 'keep-all', overflowWrap: 'break-word' }}>
                              {shownTitle} · 우정 스터디 Lv.{bondLv}/5
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          <button
                            type="button"
                            className="artbook-inline-btn"
                            disabled={!cmArtUnlocked}
                            onClick={() => setSelectedArtbookKey(`classmate:${cid}`)}
                          >
                            {cmArtUnlocked ? '🏫 학창 화보' : '🔒 미해금'}
                          </button>
                          <button
                            type="button"
                            className="artbook-inline-btn"
                            disabled={!cmGradArtUnlocked}
                            onClick={() => setSelectedArtbookKey(`classmate_grad:${cid}`)}
                          >
                            {cmGradArtUnlocked ? '⚔️ 토벌 화보' : '🔒 졸업 후'}
                          </button>
                          <button
                            type="button"
                            className="artbook-inline-btn"
                            disabled={!cmActionArtUnlocked}
                            onClick={() => setSelectedArtbookKey(`classmate_action:${cid}`)}
                          >
                            {cmActionArtUnlocked ? '⚡ 합동 화보' : '🔒 합동 후'}
                          </button>
                          <button
                            type="button"
                            className="boss-showcase-btn"
                            onClick={() => {
                              setShowcaseBoss(null);
                              setShowcaseSpellId(null);
                              setShowcaseClassmateId(cid);
                            }}
                          >
                            🎬 합동 연출
                          </button>
                        </div>
                      </div>
                      <div className="grad-letter-body">{isGraduated ? cm.gradLore : cm.lore}</div>
                      <div className={`grad-letter-ps ${bondLv > 0 ? 'unlocked' : ''}`}>
                        ✨ {formatClassmateActiveEffect(cid, bondLv)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Full Hand-Painted Watercolor Artbook Lightbox Viewer */}
        {activeArtbook && (
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeArtbook.title} 원화 화보`}
            onClick={() => setSelectedArtbookKey(null)}
          >
            <div className="artbook-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="artbook-modal-header">
                <div style={{ minWidth: 0, flex: '1 1 auto' }}>
                  <div className="artbook-modal-eyebrow">{activeArtbook.eyebrow}</div>
                  <h3 className="artbook-modal-title">{activeArtbook.title}</h3>
                  {activeArtbook.subtitle && (
                    <div className="artbook-modal-subtitle">{activeArtbook.subtitle}</div>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '5px 11px', fontSize: 12, minHeight: 32, flexShrink: 0, whiteSpace: 'nowrap' }}
                  onClick={() => setSelectedArtbookKey(null)}
                >
                  닫기
                </button>
              </div>
              <div className="artbook-plate-frame">
                <img
                  src={activeArtbook.artbookSrc}
                  alt={`${activeArtbook.title} 수채화 원화`}
                  className="artbook-plate-img"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <p className="artbook-modal-lore">{activeArtbook.lore}</p>
              <div className="artbook-modal-meta">
                {activeArtbook.metaItems.map((m, idx) => (
                  <span key={idx}>{m}</span>
                ))}
              </div>
              {unlockedArtbooks.length > 1 && (
                <div className="artbook-nav-bar">
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '5px 11px', fontSize: 11.5 }}
                    onClick={() => stepArtbook(-1)}
                  >
                    ◂ 이전 원화
                  </button>
                  <span className="artbook-nav-count">
                    {activeUnlockedIdx + 1} / {unlockedArtbooks.length}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '5px 11px', fontSize: 11.5 }}
                    onClick={() => stepArtbook(1)}
                  >
                    다음 원화 ▸
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {showcaseClassmateId ? (
          <Suspense fallback={<div className="subtab-lazy-fallback">도감 화보 펼치는 중...</div>}>
            <SpellShowcaseModal
              previewClassmateId={showcaseClassmateId}
              initialGrade={showcaseInitialGrade}
              onClose={() => setShowcaseClassmateId(null)}
            />
          </Suspense>
        ) : showcaseBoss ? (
          <Suspense fallback={<div className="subtab-lazy-fallback">도감 화보 펼치는 중...</div>}>
            <SpellShowcaseModal
              previewBoss={showcaseBoss}
              initialGrade={showcaseInitialGrade}
              onClose={() => setShowcaseBoss(null)}
            />
          </Suspense>
        ) : (
          showcaseSpell && (
            <Suspense fallback={<div className="subtab-lazy-fallback">도감 화보 펼치는 중...</div>}>
              <SpellShowcaseModal
                spellId={showcaseSpell.id}
                initialGrade={showcaseInitialGrade}
                spellLevel={save.spellLevels[showcaseSpell.id] ?? 1}
                bonusProjectiles={constelBonuses?.bonusProjectiles[showcaseSpell.element] ?? 0}
                hasMeteorKeystone={Boolean(constelBonuses?.hasAstralMeteorKeystone)}
                onClose={() => setShowcaseSpellId(null)}
              />
            </Suspense>
          )
        )}
      </>
    );
  }
);

CodexTab.displayName = 'CodexTab';
