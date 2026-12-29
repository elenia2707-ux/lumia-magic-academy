import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import { MATERIALS } from '../data/monsters';
import { SPELLS } from '../data/spells';
import { BOND_STORY_BY_TEACHER } from '../data/stories';
import {
  ALL_CLASSMATE_IDS,
  CLASSMATES,
  getClassmateSprite,
  isClassmateStrikerUnlocked,
} from '../data/classmates';
import { ALL_TEACHER_IDS, TEACHERS } from '../data/teachers';
import {
  applyHomeroomCreditBonus,
  canAttendTeacherSeminar,
  canDecodeScroll,
  canStudyWithClassmate,
  computeClassmateSynergyBonuses,
  formatClassmateActiveEffect,
  formatTeacherSeminarActiveEffect,
  getBestiaryPetBonusMult,
  getClassmateStudyCost,
  getInfirmaryElixirHealPct,
  getTacticsCombatBonuses,
  getWorkshopGoldDiscountPct,
  MAX_CLASSMATE_BOND_LEVEL,
  getAffinityLevel,
  getArcaneResearchCost,
  getHomeroomCreditBonusPct,
  getLessonCatchUpMultiplier,
  computeBulkSpellUpgrade,
  getLessonDurationSec,
  getMaxLessonLevel,
  getMaxSpellLevel,
  getSelfStudyDurationSec,
  getSpellLevelMultiplier,
  getSpellUpgradeCost,
  getStoryAvailability,
  getTeacherSeminarCost,
  isSpellUnlocked,
  MAX_TEACHER_SEMINAR_LEVEL,
} from '../engine/progression';
import { pinUiAsset } from '../engine/vfxTexturePool';
import type { ClassmateId, ElementType, PlayerSaveState, StoryEpisodeData, TeacherId } from '../types/game';

const SpellShowcaseModal = lazy(() =>
  import('./SpellShowcaseModal').then((m) => ({ default: m.SpellShowcaseModal }))
);

const SCROLL_SPELLS = SPELLS.filter((s) => Boolean(s.requiresScrollDecode));

interface ClassroomsTabProps {
  save: PlayerSaveState;
  isExamRunning?: boolean;
  onSelectLesson: (element: ElementType) => void;
  onGiftTeacher: (teacherId: TeacherId, qty?: number) => void;
  onUpgradeSpell: (spellId: string, maxSteps?: number) => void;
  onDecodeScroll: (spellId: string) => void;
  onResearchArcane?: (element: ElementType, maxSteps?: number) => void;
  onLaunchStory?: (story: StoryEpisodeData) => void;
  onAttendSeminar?: (teacherId: TeacherId) => void;
  onStudyWithClassmate?: (classmateId: ClassmateId, maxSteps?: number) => void;
  onToggleStriker?: (classmateId: ClassmateId) => void;
  onOverlayModalChange?: (open: boolean) => void;
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  if (m > 0) return `${m}분 ${s}초`;
  return `${s}초`;
}

export const ClassroomsTab: React.FC<ClassroomsTabProps> = React.memo(
  ({
    save,
    isExamRunning = false,
    onSelectLesson,
    onGiftTeacher,
    onUpgradeSpell,
    onDecodeScroll,
    onResearchArcane,
    onLaunchStory,
    onAttendSeminar,
    onStudyWithClassmate,
    onToggleStriker,
    onOverlayModalChange,
  }) => {
    const [selectedId, setSelectedId] = useState<TeacherId>(save.activeLesson.element);
    const [greetingIdx, setGreetingIdx] = useState(0);
    const [speechMode, setSpeechMode] = useState<'normal' | 'abyss'>('normal');
    const [classmateOutfitPref, setClassmateOutfitPref] = useState<'auto' | 'school' | 'grad'>('auto');
    const [abyssIdx, setAbyssIdx] = useState(0);
    const [selectedClassmateId, setSelectedClassmateId] = useState<ClassmateId>('leon');
    const [classmateLineIdx, setClassmateLineIdx] = useState(0);
    const [showcaseClassmateId, setShowcaseClassmateId] = useState<ClassmateId | null>(null);

    useEffect(() => {
      ALL_TEACHER_IDS.forEach((id) => {
        pinUiAsset(TEACHERS[id].sprite);
      });
      pinUiAsset('./assets/backgrounds/bg_classroom.webp');
      pinUiAsset('./assets/backgrounds/bg_courtyard.webp');
    }, []);

    const bondReadyByTeacher = useMemo(() => {
      const ready: Partial<Record<TeacherId, boolean>> = {};
      for (const id of ALL_TEACHER_IDS) {
        const bs = BOND_STORY_BY_TEACHER[id];
        if (!bs) continue;
        const st = getStoryAvailability(
          {
            completedStories: save.completedStories,
            grade: save.grade,
            level: save.level,
            zoneKills: save.zoneKills,
            teacherAffinity: save.teacherAffinity,
          } as PlayerSaveState,
          bs
        );
        if (st.unlocked && !st.completed) {
          ready[id] = true;
        }
      }
      return ready;
    }, [save.completedStories, save.grade, save.level, save.zoneKills, save.teacherAffinity]);

    useEffect(() => {
      onOverlayModalChange?.(Boolean(showcaseClassmateId));
      return () => {
        onOverlayModalChange?.(false);
      };
    }, [showcaseClassmateId, onOverlayModalChange]);

    const isGraduated = save.grade >= 4 || save.completedStories.includes('ep_3_5');

    const teacher = TEACHERS[selectedId];
    const affinityPts = save.teacherAffinity[selectedId] ?? 0;
    const affinityLv = getAffinityLevel(affinityPts);
    const giftId = teacher.favoriteGiftId ?? 'mat_herb';
    const giftMat = MATERIALS[giftId] ?? MATERIALS.mat_herb;
    const giftHave = save.materials[giftId] ?? 0;
    const bulkGiftQty = Math.min(10, giftHave);

    const maxLessonLv = getMaxLessonLevel(save.grade);
    const homeroomBonusPct = getHomeroomCreditBonusPct(save);
    const isElemTeacher = Boolean(teacher.element);
    const elem = teacher.element;
    const lessonLv = elem ? save.lessonLevels[elem] ?? 0 : 0;
    const isCapped = lessonLv >= maxLessonLv;
    const isEnrolled = elem === save.activeLesson.element;
    const catchUpMult = elem && !isCapped ? getLessonCatchUpMultiplier(save.lessonLevels, elem) : 1;
    const neededSec = elem
      ? isCapped
        ? getSelfStudyDurationSec(save.grade)
        : getLessonDurationSec(elem, lessonLv)
      : 30;
    const savedProgSec = elem
      ? isEnrolled
        ? save.activeLesson.progressSec
        : save.lessonProgressByElement?.[elem] ?? 0
      : 0;
    const progressPct = Math.min(100, (savedProgSec / Math.max(1, neededSec)) * 100);

    const teacherSpells = useMemo(
      () => (elem ? SPELLS.filter((s) => s.element === elem) : []),
      [elem]
    );
    const scrollQty = save.materials.item_scroll ?? 0;
    const teacherSpellBulk5Map = useMemo(() => {
      const map: Record<string, ReturnType<typeof computeBulkSpellUpgrade>> = {};
      if (!elem || teacherSpells.length === 0) return map;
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
      for (const sp of teacherSpells) {
        if (isSpellUnlocked(slice, sp.id)) {
          map[sp.id] = computeBulkSpellUpgrade(slice, sp.id, 5);
        }
      }
      return map;
    }, [
      elem,
      teacherSpells,
      save.grade,
      save.level,
      save.lessonLevels,
      save.decodedScrollIds,
      save.completedStories,
      save.spellLevels,
      save.credits,
      save.gold,
      scrollQty,
    ]);

    const handleSelectTeacher = (id: TeacherId) => {
      setSelectedId(id);
      setGreetingIdx((prev) => (prev + 1) % TEACHERS[id].greetings.length);
      setAbyssIdx(0);
    };

    const abyssLines = teacher.abyssEpilogueLines ?? [];
    const activeSpeechText =
      isGraduated && speechMode === 'abyss' && abyssLines.length > 0
        ? abyssLines[abyssIdx % abyssLines.length]
        : teacher.greetings[greetingIdx % teacher.greetings.length];
    const seminarLv = save.teacherSeminarLevels?.[selectedId] ?? 0;
    const seminarCost = getTeacherSeminarCost(selectedId, seminarLv);
    const seminarCheck = canAttendTeacherSeminar(save, selectedId);
    const seminarMat = MATERIALS[seminarCost.materialId];

    return (
      <>
        {/* Teacher Selector Strip */}
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">🏫 루미아 교직원 (11인)</h2>
            <span className="section-sub">
              학점 {save.credits}점
              {homeroomBonusPct > 0 ? ` (리나 +${homeroomBonusPct}%)` : ''}
            </span>
          </div>
          <div className="teacher-chip-grid">
            {ALL_TEACHER_IDS.map((id) => {
              const t = TEACHERS[id];
              const active = id === selectedId;
              const studying = t.element && t.element === save.activeLesson.element;
              return (
                <button
                  key={id}
                  type="button"
                  className={`teacher-chip ${active ? 'active' : ''}`}
                  onClick={() => handleSelectTeacher(id)}
                >
                  <img src={t.sprite} alt={t.name} width={44} height={52} decoding="async" />
                  <span>
                    {t.element
                      ? ELEMENTS[t.element].emoji
                      : id === 'homeroom'
                        ? '⭐'
                        : id === 'headmaster'
                          ? '🎩'
                          : id === 'librarian'
                            ? '📚'
                            : id === 'infirmary'
                              ? '🏥'
                              : id === 'workshop'
                                ? '⚒️'
                                : id === 'bestiary'
                                  ? '🐾'
                                  : '⚔️'}{' '}
                    {t.name
                      .replace(' 선생님', '')
                      .replace(' 교장', '')
                      .replace(' 사서', '')
                      .replace(' 주임', '')
                      .replace(' 교관', '')}
                  </span>
                  {studying && (
                    <span style={{ fontSize: 9, color: '#9c6817' }}>수강중</span>
                  )}
                  {(save.teacherSeminarLevels?.[id] ?? 0) > 0 && (
                    <span style={{ fontSize: 9, color: '#6d359c', fontWeight: 700 }}>
                      특강Lv.{save.teacherSeminarLevels?.[id]}
                    </span>
                  )}
                  {bondReadyByTeacher[id] && (
                    <span style={{ fontSize: 9, color: '#b83c28', fontWeight: 800 }}>
                      💌인연!
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Classroom Visual Banner */}
        <div className="teacher-hero-banner">
          <img
            src={
              selectedId === 'librarian' && save.grade >= 2
                ? './assets/backgrounds/bg_library_depths.webp'
                : selectedId === 'bestiary'
                  ? './assets/backgrounds/bg_misty_forest.webp'
                  : selectedId === 'tactics'
                    ? './assets/backgrounds/bg_clocktower_interior.webp'
                    : selectedId === 'headmaster' || selectedId === 'homeroom' || selectedId === 'workshop'
                      ? './assets/backgrounds/bg_courtyard.webp'
                      : './assets/backgrounds/bg_classroom.webp'
            }
            alt=""
            decoding="async"
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
          <img src={teacher.sprite} alt={teacher.name} className="teacher-portrait-lg" loading="lazy" decoding="async" />
          <div className="teacher-speech-box">
            <div className="teacher-speech-name" style={{ color: teacher.accentColor }}>
              {teacher.name} ·{' '}
              <span style={{ fontSize: 11, fontWeight: 500 }}>{teacher.title}</span>
            </div>
            <div className="teacher-speech-text">
              {isGraduated && speechMode === 'abyss' && abyssLines.length > 0 && (
                <span className="tier-pill t4" style={{ marginRight: 5, fontSize: 9.5 }}>
                  🌌 심연 후일담
                </span>
              )}
              "{activeSpeechText}"
            </div>
            {selectedId === 'homeroom' && (
              <div style={{ fontSize: 10, color: '#6b4785', fontWeight: 700, marginTop: 3 }}>
                ⭐ 현재 담임 보너스: 학점 +{homeroomBonusPct}% · 오프라인 효율 +
                {(affinityLv - 1) * 8}%
              </div>
            )}
            {selectedId === 'infirmary' && (
              <div style={{ fontSize: 10, color: '#2b755f', fontWeight: 700, marginTop: 3 }}>
                💖 현재 보건실 효과: 위기(HP≤32%) 1회 응급 비약 +{Math.round(getInfirmaryElixirHealPct(save) * 100)}% 회복+정화 · 영구 HP +{(affinityLv - 1) * 45}
              </div>
            )}
            {selectedId === 'workshop' && (
              <div style={{ fontSize: 10, color: '#8f4f1c', fontWeight: 700, marginTop: 3 }}>
                ⚒️ 현재 공방 단골 효과: 장착 장비 능력치 +{(affinityLv - 1) * 2.5}% · 세공/순수골드각인 -{getWorkshopGoldDiscountPct(save)}% 할인
              </div>
            )}
            {selectedId === 'bestiary' && (
              <div style={{ fontSize: 10, color: '#45702d', fontWeight: 700, marginTop: 3 }}>
                🐾 현재 사육장 교감 효과: 동행 파트너 펫 패시브·스킬 위력 +{Math.round((getBestiaryPetBonusMult(save) - 1) * 100)}% · 속도 +{affinityLv - 1}
              </div>
            )}
            {selectedId === 'tactics' && (
              <div style={{ fontSize: 10, color: '#334266', fontWeight: 700, marginTop: 3 }}>
                ⚔️ 현재 실전교관 효과: 보스 피해 +{getTacticsCombatBonuses(save).bossDmgPct}% · 치명타 +{getTacticsCombatBonuses(save).critRatePct}%p · 초기 ATB +{getTacticsCombatBonuses(save).startAtbBonus}
                {save.grade < 3 && !save.completedStories.includes('ep_2_4') ? ' (Ch.2-4 이후 정식 부임)' : ''}
              </div>
            )}
            <div
              style={{
                marginTop: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 5,
                fontSize: 11,
                color: 'var(--ink-muted)',
              }}
            >
              <span>
                호감도 Lv.{affinityLv} ({affinityPts}/100)
              </span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn-secondary ${speechMode === 'normal' && isGraduated ? 'active' : ''}`}
                  style={{ padding: '5px 8px', fontSize: 11, minHeight: 30, whiteSpace: 'nowrap' }}
                  onClick={() => {
                    setSpeechMode('normal');
                    setGreetingIdx((prev) => (prev + 1) % teacher.greetings.length);
                  }}
                >
                  💬 말 걸기
                </button>
                {isGraduated && abyssLines.length > 0 && (
                  <button
                    type="button"
                    className={`btn-secondary ${speechMode === 'abyss' ? 'active' : ''}`}
                    style={{ padding: '5px 8px', fontSize: 11, minHeight: 30, whiteSpace: 'nowrap' }}
                    onClick={() => {
                      if (speechMode !== 'abyss') {
                        setSpeechMode('abyss');
                      } else {
                        setAbyssIdx((prev) => (prev + 1) % abyssLines.length);
                      }
                    }}
                  >
                    🌌 심연담
                  </button>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '5px 8px', fontSize: 11, minHeight: 30, whiteSpace: 'nowrap' }}
                  title={`${giftMat.name} 선물하기`}
                  disabled={giftHave <= 0 || affinityPts >= 100}
                  onClick={() => onGiftTeacher(selectedId, 1)}
                >
                  🎁 ×1 ({giftHave})
                </button>
                {giftHave >= 2 && affinityPts < 100 && (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ padding: '5px 8px', fontSize: 11, minHeight: 30, whiteSpace: 'nowrap' }}
                    onClick={() => onGiftTeacher(selectedId, bulkGiftQty)}
                  >
                    {giftHave >= 10 ? '×10' : 'MAX'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Librarian Miriam's Ancient Scroll Decoding Desk (Tier-2, Tier-3 & Tier-4 5th-Job Awakening) */}
        {selectedId === 'librarian' && (
          <div className="section-card">
            <div className="section-heading">
              <h3 className="section-title">📜 고대 도서관 · Tier-2 비기 ~ Tier-4 초월 각성 해독</h3>
              <span className="section-sub">
                주문서 {save.materials.item_scroll ?? 0}개 보유
              </span>
            </div>
            <p className="item-desc" style={{ margin: '0 0 8px' }}>
              2학년 수업 Lv.11에서 <strong>Tier-2 비기</strong>, 3학년 수업 Lv.21에서{' '}
              <strong>Tier-3 궁극기</strong>, Lv.52 &amp; 수업 Lv.28에서{' '}
              <strong>Tier-4 초월 각성 대마법</strong>을 미리암 사서 선생님과 함께 해독합니다.
            </p>
            <div className="item-list">
              {SCROLL_SPELLS.map((sp) => {
                const decoded = save.decodedScrollIds.includes(sp.id);
                const check = canDecodeScroll(save, sp.id);
                const req = sp.requiresScrollDecode!;
                const mat = MATERIALS[req.costMaterialId];
                const meta = ELEMENTS[sp.element];
                const tierNum = sp.tier ?? 2;
                const reqGrade = tierNum >= 4 ? 3 : tierNum;
                return (
                  <div
                    key={sp.id}
                    className={`item-row ${decoded ? 'equipped' : ''}`}
                    style={{ opacity: save.grade >= reqGrade ? 1 : 0.56 }}
                  >
                    <img src={sp.icon} alt={sp.name} className="rpg-icon sm" loading="lazy" decoding="async" />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>{sp.name}</span>
                        <span
                          className={`tier-pill ${
                            tierNum >= 4 ? 't4' : tierNum >= 3 ? 't3' : ''
                          }`}
                        >
                          {tierNum >= 4 ? '✦ T4 각성' : tierNum >= 3 ? '✦ T3 궁극' : 'T2 비기'}
                        </span>
                        <span
                          className="elem-pill"
                          style={{
                            background: meta.softBg,
                            color: meta.color,
                            borderColor: meta.borderColor,
                          }}
                        >
                          {meta.emoji} {reqGrade}학년
                          {sp.requiresHeroLv ? `·Lv.${sp.requiresHeroLv}` : ''}
                        </span>
                      </div>
                      <div className="item-desc">{sp.description}</div>
                      {!decoded && (
                        <div className="item-stats">
                          조건:{' '}
                          {sp.requiresHeroLv ? `주인공 Lv.${sp.requiresHeroLv} · ` : ''}
                          {meta.label} 수업 Lv.{sp.unlockLessonLv} · {req.costGold.toLocaleString()}G · 주문서{' '}
                          {req.costScrolls} · {mat?.name.split(' ')[0] ?? req.costMaterialId}{' '}
                          {req.costMaterialQty}
                        </div>
                      )}
                    </div>
                    {decoded ? (
                      <span className="grade-pill">해독 완료</span>
                    ) : (
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                        disabled={!check.ok}
                        title={check.reason}
                        onClick={() => onDecodeScroll(sp.id)}
                      >
                        해독하기
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {onResearchArcane && (
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px dashed var(--parchment-border)' }}>
                <div className="section-heading" style={{ marginBottom: 6 }}>
                  <h3 className="section-title">🎓 4원소 마도 학위 연구 (남는 학점·주문서 투자)</h3>
                  <span className="section-sub">
                    학점 {save.credits.toLocaleString()} · 주문서 {save.materials.item_scroll ?? 0}
                  </span>
                </div>
                <p className="item-desc" style={{ margin: '0 0 8px' }}>
                  마법 승급 이후 남는 <strong>학점·고대 주문서·골드</strong>로 4원소 마도 학위를 끝없이 심화 연구해 영구 속성 화력과 기초 능력치를 높입니다.
                </p>
                <div className="item-list">
                  {ELEMENT_ORDER.map((elKey) => {
                    const meta = ELEMENTS[elKey];
                    const curLv = save.arcaneResearchLevels?.[elKey] ?? 0;
                    const cost = getArcaneResearchCost(curLv);
                    const canPay =
                      save.credits >= cost.credits &&
                      save.gold >= cost.gold &&
                      (save.materials.item_scroll ?? 0) >= cost.scrolls;
                    const bonusNote =
                      elKey === 'fire'
                        ? '🔥불꽃 +3% · 마력 +4'
                        : elKey === 'ice'
                          ? '❄️얼음 +3% · MP +10'
                          : elKey === 'earth'
                            ? '🌿대지 +3% · HP +28'
                            : '⚡번개 +3% · 속도 +1 · 마력 +2';
                    let remCredits = save.credits;
                    let remGold = save.gold;
                    let remScrolls = save.materials.item_scroll ?? 0;
                    let simLv = curLv;
                    let maxSteps = 0;
                    let plan5Steps = 0;
                    let plan5Credits = 0;
                    let plan5Gold = 0;
                    let plan5Scrolls = 0;
                    let maxCredits = 0;
                    let maxGold = 0;
                    let maxScrolls = 0;
                    while (maxSteps < 500) {
                      const c = getArcaneResearchCost(simLv);
                      if (remCredits < c.credits || remGold < c.gold || remScrolls < c.scrolls) {
                        break;
                      }
                      remCredits -= c.credits;
                      remGold -= c.gold;
                      remScrolls -= c.scrolls;
                      simLv += 1;
                      maxSteps += 1;
                      maxCredits += c.credits;
                      maxGold += c.gold;
                      maxScrolls += c.scrolls;
                      if (maxSteps <= 5) {
                        plan5Steps = maxSteps;
                        plan5Credits = maxCredits;
                        plan5Gold = maxGold;
                        plan5Scrolls = maxScrolls;
                      }
                    }
                    return (
                      <div key={elKey} className="item-row">
                        <div className="item-info">
                          <div className="item-name-line">
                            <span
                              className="elem-pill"
                              style={{
                                background: meta.softBg,
                                color: meta.color,
                                borderColor: meta.borderColor,
                              }}
                            >
                              {meta.emoji} {meta.label} 학위
                            </span>
                            <span className="grade-pill">연구 Lv.{curLv}</span>
                          </div>
                          <div className="item-stats">레벨당 영구 효과: {bonusNote}</div>
                          <div className="item-desc">
                            비용: 학점 {cost.credits} · 주문서 {cost.scrolls} ·{' '}
                            {cost.gold.toLocaleString()}G
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'stretch' }}>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ fontSize: 11, padding: '5px 9px', whiteSpace: 'nowrap' }}
                            disabled={!canPay}
                            onClick={() => onResearchArcane(elKey, 1)}
                          >
                            연구 +1
                          </button>
                          <div style={{ display: 'flex', gap: 3 }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ flex: 1, fontSize: 10, padding: '3px 5px', whiteSpace: 'nowrap' }}
                              disabled={maxSteps < 2}
                              title={
                                plan5Steps > 1
                                  ? `+${plan5Steps}단계 (학점 ${plan5Credits} · 주문서 ${plan5Scrolls} · ${plan5Gold.toLocaleString()}G)`
                                  : '2단계 이상 연속 연구할 자원 부족'
                              }
                              onClick={() => onResearchArcane(elKey, 5)}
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
                                  ? `최대 +${maxSteps}단계 (학점 ${maxCredits} · 주문서 ${maxScrolls} · ${maxGold.toLocaleString()}G)`
                                  : '2단계 이상 연속 연구할 자원 부족'
                              }
                              onClick={() => onResearchArcane(elKey, 999)}
                            >
                              최대
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Simultaneous Idle Lesson Control */}
        {isElemTeacher && elem && (
          <div className="section-card">
            <div className="section-heading">
              <h3 className="section-title">
                {ELEMENTS[elem].emoji} {teacher.lessonName} (Lv.{lessonLv}/{maxLessonLv})
                {catchUpMult > 1 && (
                  <span
                    className="grade-pill"
                    style={{ marginLeft: 5, fontSize: 9.5, verticalAlign: 'middle' }}
                  >
                    ⚡부전공 가속 +50%
                  </span>
                )}
              </h3>
              <button
                type="button"
                className={isEnrolled ? 'btn-secondary active' : 'btn-primary'}
                onClick={() => onSelectLesson(elem)}
              >
                {isEnrolled
                  ? isCapped
                    ? '🔬 자율 연구 중'
                    : '📖 현재 수강 중'
                  : savedProgSec > 0
                    ? '수업 이어듣기'
                    : '이 교실 수업 듣기'}
              </button>
            </div>
            <p className="item-desc" style={{ margin: '0 0 8px' }}>
              {teacher.passiveDesc} · 전투와 동시에 자동 진행됩니다. (다른 교실로 옮겨도 진행도가
              보존됩니다)
              {isCapped && (
                <>
                  <br />
                  <strong>✨ 심화 자율 연구 트랙 가동!</strong> 완료 시마다 학점 +
                  {applyHomeroomCreditBonus(save, 12)}, 골드 +{80 * save.grade}G, 호감도 +3을 무한
                  획득합니다.
                </>
              )}
            </p>
            {(isEnrolled || savedProgSec > 0) && (
              <div>
                <div className="lesson-mini-top" style={{ marginBottom: 4 }}>
                  <span>
                    {isEnrolled
                      ? isCapped
                        ? '🔬 심화 자율 연구 완료까지'
                        : catchUpMult > 1
                          ? '⚡ 부전공 1.5배속 진행 중'
                          : '다음 수업 레벨까지'
                      : '💾 보존된 수업 진행도'}
                  </span>
                  <span>
                    {formatSec(savedProgSec)} / {formatSec(neededSec)}
                  </span>
                </div>
                <div className="lesson-bar-track">
                  <div
                    className="lesson-bar-fill"
                    style={{
                      width: `${progressPct}%`,
                      background: ELEMENTS[elem].color,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Spells taught in this classroom (Skill Core Lv.1~50 including Tier-4 & Tier-5 Origin) */}
            <div className="item-list" style={{ marginTop: 10 }}>
              {teacherSpells.map((sp) => {
                const unlocked = isSpellUnlocked(save, sp.id);
                const lv = save.spellLevels[sp.id] ?? 1;
                const maxSpellLv = getMaxSpellLevel(save.grade);
                const cost = getSpellUpgradeCost(sp, lv);
                const bulk5 = unlocked ? teacherSpellBulk5Map[sp.id] ?? null : null;
                const canUpgrade =
                  unlocked &&
                  lv < maxSpellLv &&
                  save.credits >= cost.credits &&
                  save.gold >= cost.gold &&
                  (save.materials.item_scroll ?? 0) >= cost.scrolls;
                const lvMult = getSpellLevelMultiplier(lv);
                const totalPct = Math.round(sp.basePower * (sp.hits ?? 1) * lvMult * 100);
                const decodeCheck = sp.requiresScrollDecode
                  ? canDecodeScroll(save, sp.id)
                  : null;
                return (
                  <div key={sp.id} className="item-row">
                    <img
                      src={sp.icon}
                      alt={sp.name}
                      className="rpg-icon sm"
                      loading="lazy"
                      decoding="async"
                      style={{ opacity: unlocked ? 1 : 0.4 }}
                    />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>{sp.name}</span>
                        {sp.tier === 5 && <span className="tier-pill t5">🌟 T5 오리진</span>}
                        {sp.tier === 4 && <span className="tier-pill t4">✦ T4 각성</span>}
                        {sp.tier === 3 && <span className="tier-pill t3">✦ T3</span>}
                        {sp.tier === 2 && <span className="tier-pill">T2</span>}
                        {unlocked ? (
                          <span className="grade-pill">
                            Lv.{lv}/{maxSpellLv}
                          </span>
                        ) : (
                          <span className="section-sub">
                            {sp.isOrigin
                              ? '졸업시험(Lv.60) 합격 시 해금'
                              : sp.requiresScrollDecode
                                ? `${sp.requiresHeroLv ? `Lv.${sp.requiresHeroLv}·` : ''}수업 Lv.${sp.unlockLessonLv} + 해독`
                                : `수업 Lv.${sp.unlockLessonLv} 해금`}
                          </span>
                        )}
                      </div>
                      <div className="item-desc">
                        {unlocked && sp.kind !== 'buff' ? `[계수 ${totalPct}%] ` : ''}
                        {sp.description}
                      </div>
                    </div>
                    {!unlocked && sp.requiresScrollDecode && decodeCheck && (
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ fontSize: 11, padding: '6px 8px', whiteSpace: 'nowrap' }}
                        disabled={!decodeCheck.ok}
                        title={decodeCheck.reason}
                        onClick={() => onDecodeScroll(sp.id)}
                      >
                        주문서 해독
                      </button>
                    )}
                    {unlocked && lv < maxSpellLv && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ fontSize: 10.5, padding: '5px 7px', whiteSpace: 'nowrap' }}
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeSpell(sp.id, 1)}
                        >
                          {cost.isBreakthrough ? `🌟 Lv.${lv + 1} 돌파` : '강화 +1'}
                          <div style={{ fontSize: 9, fontWeight: 600 }}>
                            학점{cost.credits}·{cost.gold}G
                            {cost.scrolls > 0 ? `·📜${cost.scrolls}` : ''}
                          </div>
                        </button>
                        {bulk5 && bulk5.steps >= 2 && (
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: 9.5, padding: '3px 6px', whiteSpace: 'nowrap' }}
                            onClick={() => onUpgradeSpell(sp.id, 5)}
                          >
                            연속 +{bulk5.steps}
                          </button>
                        )}
                      </div>
                    )}
                    {unlocked && lv >= maxSpellLv && (
                      <span className="grade-pill">
                        {save.grade >= 4 ? 'MASTER' : `${save.grade}학년 상한`}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* v5.5 7-Teacher Post-Graduation Abyss Epilogues & Special Seminar Buffs (Lv.0..5) */}
        <div
          className={`section-card seminar-card ${isGraduated ? 'unlocked' : ''}`}
          style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 220px' }}
        >
          <div className="section-heading">
            <h3 className="section-title">
              🌟 {teacher.seminarTitle ?? '졸업생 심연 특강'} &amp; 후일담
            </h3>
            <span className="grade-pill">
              {isGraduated
                ? `특강 Lv.${seminarLv}/${MAX_TEACHER_SEMINAR_LEVEL}`
                : '🔒 졸업 시 개방'}
            </span>
          </div>

          {isGraduated ? (
            <>
              <div className="item-row equipped" style={{ marginBottom: 8 }}>
                <div className="item-info">
                  <div className="item-name-line">
                    <span>🎓 {teacher.name}의 졸업생 특별 세미나</span>
                    {seminarLv >= MAX_TEACHER_SEMINAR_LEVEL && (
                      <span className="tier-pill t5">MASTER</span>
                    )}
                  </div>
                  <div className="item-desc">{teacher.seminarBonusSummary}</div>
                  <div
                    className="item-stats"
                    style={{ color: seminarLv > 0 ? '#3e7a48' : '#7a541e', fontWeight: 700 }}
                  >
                    ✨ 현재 적용 효과: {formatTeacherSeminarActiveEffect(selectedId, seminarLv)}
                  </div>
                  {seminarLv < MAX_TEACHER_SEMINAR_LEVEL && (
                    <div className="item-stats" style={{ marginTop: 2 }}>
                      수강 조건: 호감도 Lv.3+ · 학점 {seminarCost.credits} ·{' '}
                      {seminarCost.gold.toLocaleString()}G ·{' '}
                      {seminarMat?.name.split(' ')[0] ?? seminarCost.materialId} ×
                      {seminarCost.materialQty} (보유{' '}
                      {save.materials[seminarCost.materialId] ?? 0})
                    </div>
                  )}
                  {!seminarCheck.ok &&
                    seminarLv < MAX_TEACHER_SEMINAR_LEVEL &&
                    seminarCheck.reason && (
                      <div style={{ fontSize: 11, color: '#9c4328', marginTop: 2 }}>
                        🔒 {seminarCheck.reason}
                      </div>
                    )}
                </div>

                {onAttendSeminar && seminarLv < MAX_TEACHER_SEMINAR_LEVEL && (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: 11, padding: '7px 10px', whiteSpace: 'nowrap' }}
                    disabled={!seminarCheck.ok}
                    title={seminarCheck.reason}
                    onClick={() => onAttendSeminar(selectedId)}
                  >
                    특강 +1
                  </button>
                )}
              </div>

              {abyssLines.length > 0 && (
                <div className="item-list">
                  <div className="section-sub">
                    🌌 {teacher.name}의 심연 서고 &amp; 무한 시계탑 후일담 기록
                  </div>
                  {abyssLines.map((quote, idx) => (
                    <div key={idx} className="abyss-quote-box">
                      <span className="tier-pill t4" style={{ flexShrink: 0, fontSize: 9.5 }}>
                        담화 {idx + 1}
                      </span>
                      <span>"{quote}"</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="item-desc" style={{ margin: 0 }}>
              🔒 3학년 최종 졸업시험(<strong>Ch.3-5 아스트라</strong>) 합격 후 {teacher.name}의{' '}
              <strong>심연·시계탑 후일담 대사 3종</strong>과{' '}
              <strong>영구 능력치 특별 세미나({teacher.seminarBonusSummary})</strong>가 개방됩니다.
            </p>
          )}
        </div>

        {/* Teacher Affinity Stories & Special Bond Episode */}
        <div
          className="section-card"
          style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 300px' }}
        >
          <div className="section-heading">
            <h3 className="section-title">💌 선생님 호감도 기록 &amp; 인연 스토리</h3>
            <span className="section-sub">Lv.{affinityLv} / 5 해금</span>
          </div>
          {(() => {
            const bondStory = BOND_STORY_BY_TEACHER[selectedId];
            if (!bondStory) return null;
            const avail = getStoryAvailability(save, bondStory);
            return (
              <div
                className={`item-row ${avail.unlocked && !avail.completed ? 'equipped' : ''}`}
                style={{
                  marginBottom: 8,
                  borderColor: avail.completed ? '#c99b42' : undefined,
                  opacity: avail.unlocked ? 1 : 0.72,
                }}
              >
                <div className="item-info">
                  <div className="item-name-line">
                    <span className="grade-pill">{bondStory.code}</span>
                    <span>{bondStory.title}</span>
                  </div>
                  <div className="item-desc">{bondStory.subtitle}</div>
                  {bondStory.bondBlessingLabel && (
                    <div
                      className="item-stats"
                      style={{ color: avail.completed ? '#3e7a48' : '#7c5821' }}
                    >
                      {avail.completed ? '✨ 적용 중 — ' : '🎁 완료 시 — '}
                      {bondStory.bondBlessingLabel}
                    </div>
                  )}
                  {!avail.unlocked && avail.reason && (
                    <div style={{ fontSize: 11, color: '#9c4328', marginTop: 2 }}>
                      🔒 {avail.reason}
                    </div>
                  )}
                </div>
                {onLaunchStory && (
                  <button
                    type="button"
                    className={
                      avail.completed
                        ? 'btn-secondary'
                        : avail.unlocked
                          ? 'btn-primary'
                          : 'btn-secondary'
                    }
                    style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                    disabled={!avail.unlocked || isExamRunning}
                    onClick={() => onLaunchStory(bondStory)}
                  >
                    {avail.completed ? '다시보기' : '💌 인연 감상'}
                  </button>
                )}
              </div>
            );
          })()}
          <div className="item-list">
            {teacher.affinityLines.map((line, i) => {
              const unlocked = affinityLv >= i + 1;
              return (
                <div
                  key={i}
                  className="item-row"
                  style={{ opacity: unlocked ? 1 : 0.52 }}
                >
                  <span className="grade-pill">Lv.{i + 1}</span>
                  <div className="item-desc" style={{ margin: 0 }}>
                    {unlocked ? `"${line}"` : `호감도 Lv.${i + 1} 달성 시 해금됩니다.`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* v6.1 Homeroom 4 Classmates Joint Study & Cheer Squad Panel */}
        {(() => {
          const cm = CLASSMATES[selectedClassmateId];
          const cmElem = ELEMENTS[cm.element];
          const gradeKey: 1 | 2 | 3 | 4 =
            save.grade >= 4 ? 4 : save.grade === 3 ? 3 : save.grade === 2 ? 2 : 1;
          const cmLines = cm.gradeLines[gradeKey];
          const cmText = cmLines[classmateLineIdx % cmLines.length];
          const bondLv = save.classmateBondLevels?.[selectedClassmateId] ?? 0;
          const studyCost = getClassmateStudyCost(bondLv);
          const studyCheck = canStudyWithClassmate(save, selectedClassmateId);
          const synergy = computeClassmateSynergyBonuses(save.classmateBondLevels);
          const useGradRegalia =
            gradeKey >= 4 && classmateOutfitPref !== 'school';
          const activeCmSprite = getClassmateSprite(selectedClassmateId, useGradRegalia);
          const activeCmTag = useGradRegalia ? cm.gradPersonalityTag : cm.personalityTag;
          const activeCmTitle = useGradRegalia ? cm.gradTitle : cm.title;

          return (
            <div
              className="section-card"
              style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 360px' }}
            >
              <div className="section-heading" style={{ flexWrap: 'wrap', gap: 6 }}>
                <h3 className="section-title">
                  {useGradRegalia
                    ? '⚔️ 마왕토벌 동기 원정대 4인방 · 전술 연대'
                    : '🧑‍🎓 우리 반 단짝 동기 4인방 · 합동 스터디'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {gradeKey >= 4 && (
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '2px 8px', fontSize: 10 }}
                      onClick={() =>
                        setClassmateOutfitPref((prev) =>
                          prev === 'school' ? 'grad' : 'school'
                        )
                      }
                    >
                      {useGradRegalia ? '🏫 학창 교복 보기' : '⚔️ 토벌 예장 보기'}
                    </button>
                  )}
                  <span className="section-sub">
                    결속 합계 Lv.{synergy.totalLevels}/20
                  </span>
                </div>
              </div>

              <div className="teacher-chip-grid" style={{ marginBottom: 8 }}>
                {ALL_CLASSMATE_IDS.map((cid) => {
                  const friend = CLASSMATES[cid];
                  const fLv = save.classmateBondLevels?.[cid] ?? 0;
                  const fElem = ELEMENTS[friend.element];
                  const active = cid === selectedClassmateId;
                  const isActiveStriker = save.activeStrikerClassmateId === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      className={`teacher-chip ${active ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedClassmateId(cid);
                        setClassmateLineIdx((prev) => prev + 1);
                      }}
                    >
                      <img src={getClassmateSprite(cid, useGradRegalia)} alt={friend.name} width={44} height={52} loading="lazy" decoding="async" />
                      <span>
                        {isActiveStriker ? '⚔️ ' : ''}
                        {fElem.emoji} {friend.name}
                      </span>
                      <span style={{ fontSize: 9, color: fLv >= 5 ? '#6d359c' : '#8a5d1b', fontWeight: 700 }}>
                        우정 Lv.{fLv}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="teacher-hero-banner" style={{ marginBottom: 8 }}>
                <img
                  src={
                    useGradRegalia
                      ? './assets/backgrounds/bg_demon_obsidian_frontier.webp'
                      : './assets/backgrounds/bg_courtyard.webp'
                  }
                  alt=""
                  loading="lazy"
                  decoding="async"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    pointerEvents: 'none',
                    zIndex: 0,
                  }}
                />
                <img src={activeCmSprite} alt={cm.name} className="teacher-portrait-lg" loading="lazy" decoding="async" />
                <div className="teacher-speech-box">
                  <div className="teacher-speech-name" style={{ color: cm.accentColor }}>
                    {cmElem.emoji} {cm.name} ·{' '}
                    <span style={{ fontSize: 11, fontWeight: 600 }}>{activeCmTag}</span>
                  </div>
                  <div className="teacher-speech-text">"{cmText}"</div>
                  <div style={{ fontSize: 10, color: cm.accentColor, fontWeight: 700, marginTop: 4 }}>
                    ✨ {formatClassmateActiveEffect(selectedClassmateId, bondLv)}
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 5,
                      fontSize: 11,
                      color: 'var(--ink-muted)',
                    }}
                  >
                    <span>
                      합동 스터디 Lv.{bondLv}/{MAX_CLASSMATE_BOND_LEVEL}
                    </span>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '5px 9px', fontSize: 11, minHeight: 32, whiteSpace: 'nowrap' }}
                        onClick={() => setClassmateLineIdx((prev) => prev + 1)}
                      >
                        💬 수다 떨기
                      </button>
                      {onStudyWithClassmate && bondLv < MAX_CLASSMATE_BOND_LEVEL && (() => {
                        let remCredits = save.credits;
                        let remGold = save.gold;
                        let remTreats = save.materials.item_pet_treat ?? 0;
                        let simLv = bondLv;
                        let maxSteps = 0;
                        let maxCredits = 0;
                        let maxGold = 0;
                        let maxTreats = 0;
                        while (simLv < MAX_CLASSMATE_BOND_LEVEL) {
                          const c = getClassmateStudyCost(simLv);
                          if (
                            remCredits < c.credits ||
                            remGold < c.gold ||
                            remTreats < c.treats
                          ) {
                            break;
                          }
                          remCredits -= c.credits;
                          remGold -= c.gold;
                          remTreats -= c.treats;
                          simLv += 1;
                          maxSteps += 1;
                          maxCredits += c.credits;
                          maxGold += c.gold;
                          maxTreats += c.treats;
                        }
                        return (
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ padding: '5px 10px', fontSize: 11, minHeight: 32, whiteSpace: 'nowrap' }}
                              disabled={!studyCheck.ok}
                              title={studyCheck.reason}
                              onClick={() => onStudyWithClassmate(selectedClassmateId, 1)}
                            >
                              📖 스터디 +1
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '5px 9px', fontSize: 10.5, minHeight: 32, whiteSpace: 'nowrap' }}
                              disabled={maxSteps < 2}
                              title={
                                maxSteps > 1
                                  ? `최대 +${Math.min(5, maxSteps)}단계 연속 스터디`
                                  : '2단계 이상 연속 스터디 자원 부족'
                              }
                              onClick={() => onStudyWithClassmate(selectedClassmateId, 5)}
                            >
                              +5
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: '5px 9px', fontSize: 10.5, minHeight: 32, whiteSpace: 'nowrap' }}
                              disabled={maxSteps < 2}
                              title={
                                maxSteps > 1
                                  ? `최대 +${maxSteps}단계 (학점 ${maxCredits} · ${maxGold.toLocaleString()}G · 비스킷 ${maxTreats})`
                                  : '2단계 이상 연속 스터디 자원 부족'
                              }
                              onClick={() =>
                                onStudyWithClassmate(selectedClassmateId, MAX_CLASSMATE_BOND_LEVEL)
                              }
                            >
                              최대
                            </button>
                          </div>
                        );
                      })()}
                      {bondLv >= MAX_CLASSMATE_BOND_LEVEL && (
                        <span className="tier-pill t5">단짝 MASTER</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="item-row equipped">
                <div className="item-info">
                  <div className="item-name-line">
                    <span>🤝 {cm.name}의 스터디 시너지 ({activeCmTitle})</span>
                  </div>
                  <div className="item-desc">{cm.studyBonusSummary}</div>
                  <div
                    className="item-stats"
                    style={{ color: cm.accentColor, fontWeight: 700, marginTop: 3 }}
                  >
                    ⚔️ 합동 지원기: {cm.strikerSkill.name} — {cm.strikerSkill.summary}
                  </div>
                  {onToggleStriker && (() => {
                    const unlocked = isClassmateStrikerUnlocked(save, selectedClassmateId);
                    const isActive = save.activeStrikerClassmateId === selectedClassmateId;
                    return (
                      <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        <button
                          type="button"
                          className={isActive ? 'btn-secondary active' : 'btn-primary'}
                          style={{ fontSize: 11, padding: '6px 10px', minHeight: 32 }}
                          disabled={!unlocked && !isActive}
                          title={
                            unlocked || isActive
                              ? `${cm.name} 합동 전투 지원기 활성화/해제`
                              : '합동 스터디 Lv.1 달성 시 동행 가능'
                          }
                          onClick={() => onToggleStriker(selectedClassmateId)}
                        >
                          {isActive ? '✅ 동행 중 (해제)' : '⚔️ 전투 스트라이커 동행'}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: 11, padding: '6px 10px', minHeight: 32 }}
                          onClick={() => setShowcaseClassmateId(selectedClassmateId)}
                        >
                          🎬 합동 연출
                        </button>
                      </div>
                    );
                  })()}
                  {bondLv < MAX_CLASSMATE_BOND_LEVEL && (
                    <div className="item-stats" style={{ marginTop: 4 }}>
                      다음 합동 스터디 비용: 학점 {studyCost.credits} · {studyCost.gold.toLocaleString()}G · 간식 비스킷 ×{studyCost.treats} (보유 {save.materials.item_pet_treat ?? 0})
                    </div>
                  )}
                  <div
                    className="item-stats"
                    style={{
                      marginTop: 3,
                      color: synergy.resonanceLabel ? '#3e7a48' : '#7c5821',
                      fontWeight: 700,
                    }}
                  >
                    {synergy.resonanceLabel
                      ? synergy.resonanceLabel
                      : `🎯 동기 4인 전원 우정 Lv.3 달성 시 [우리 반 4원소 우정 공명(전속성 +8% · 보스 +6%)] 발동! (현재 최저 Lv.${synergy.minLevel})`}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {showcaseClassmateId && (
          <Suspense fallback={<div className="subtab-lazy-fallback">합동 연출 불러오는 중...</div>}>
            <SpellShowcaseModal
              previewClassmateId={showcaseClassmateId}
              initialGrade={save.skinGrade}
              onClose={() => setShowcaseClassmateId(null)}
            />
          </Suspense>
        )}
      </>
    );
  }
);

ClassroomsTab.displayName = 'ClassroomsTab';
