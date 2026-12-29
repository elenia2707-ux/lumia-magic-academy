import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BOSS_RUSH_MAX_WAVE,
  BOSS_RUSH_MILESTONES,
  getBossRushCheckpoints,
  getBossRushWaveConfig,
  isBossRushUnlocked,
} from '../data/bossRush';
import { ELEMENTS } from '../data/elements';
import { MATERIALS, MONSTER_MAP, ZONE_MAP, ZONES } from '../data/monsters';
import { STORIES, STORY_MAP } from '../data/stories';
import { getEffectiveZoneKills } from '../engine/pacing';
import {
  getStoryAvailability,
  getTowerCheckpoints,
  getTowerFloorConfig,
  isZoneUnlocked,
} from '../engine/progression';
import type { BattleState, PlayerSaveState, StoryEpisodeData } from '../types/game';

interface StoryAndExamsTabProps {
  save: PlayerSaveState;
  isExamRunning: boolean;
  battleMode?: BattleState['mode'];
  currentTowerFloor?: number;
  currentBossRushWave?: number;
  currentExamEpisodeId?: string;
  focusGoalNonce?: number;
  onRetreatSpecialBattle?: () => void;
  onAutoRecommendBossRushDeck?: (wave: number) => void;
  onSelectZone: (zoneId: string) => void;
  onLaunchStory: (story: StoryEpisodeData) => void;
  onMockBoss: (story: StoryEpisodeData) => void;
  onStartTower: (startFloor?: number) => void;
  onStartBossRush?: (startWave?: number) => void;
  onAutoRecommendTowerDeck?: (floor: number) => void;
  onToggleAutoAdvanceZone?: () => void;
}

export const StoryAndExamsTab: React.FC<StoryAndExamsTabProps> = React.memo(
  ({
    save,
    isExamRunning,
    battleMode,
    currentTowerFloor,
    currentBossRushWave,
    currentExamEpisodeId,
    focusGoalNonce = 0,
    onRetreatSpecialBattle,
    onAutoRecommendBossRushDeck,
    onSelectZone,
    onLaunchStory,
    onMockBoss,
    onStartTower,
    onStartBossRush,
    onAutoRecommendTowerDeck,
    onToggleAutoAdvanceZone,
  }) => {
    const effectiveBattleMode: BattleState['mode'] =
      battleMode ?? (isExamRunning ? 'exam' : 'farm');
    const [zoneGradeFilter, setZoneGradeFilter] = useState<
      'all' | 1 | 2 | 3 | 4 | 'aetheria' | 'starsea' | 'tirnanog'
    >('all');
    const [unlockedZonesOnly, setUnlockedZonesOnly] = useState(false);
    const [storyChapterFilter, setStoryChapterFilter] = useState<
      'active' | 'all' | 'academy' | 'abyss' | 'aetheria' | 'starsea' | 'tirnanog'
    >('all');
    const goalCardRef = useRef<HTMLDivElement | null>(null);
    const [lastHandledGoalNonce, setLastHandledGoalNonce] = useState(0);
    const [activeHighlightNonce, setActiveHighlightNonce] = useState(0);

    if (focusGoalNonce > 0 && focusGoalNonce !== lastHandledGoalNonce) {
      setLastHandledGoalNonce(focusGoalNonce);
      setStoryChapterFilter('all');
      setActiveHighlightNonce(focusGoalNonce);
    }

    const goalHighlightActive = activeHighlightNonce > 0;

    useEffect(() => {
      if (activeHighlightNonce <= 0) return;
      const rafId = window.requestAnimationFrame(() => {
        goalCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      const timer = window.setTimeout(() => {
        setActiveHighlightNonce(0);
      }, 1600);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timer);
      };
    }, [activeHighlightNonce]);

    const g1Count = useMemo(() => ZONES.filter((z) => z.grade === 1).length, []);
    const g2Count = useMemo(() => ZONES.filter((z) => z.grade === 2).length, []);
    const g3Count = useMemo(() => ZONES.filter((z) => z.grade === 3).length, []);
    const g4Count = useMemo(
      () =>
        ZONES.filter(
          (z) =>
            z.grade >= 4 &&
            !z.id.startsWith('aetheria_') &&
            !z.id.startsWith('starsea_') &&
            !z.id.startsWith('tirnanog_')
        ).length,
      []
    );
    const aetheriaCount = useMemo(
      () => ZONES.filter((z) => z.id.startsWith('aetheria_')).length,
      []
    );
    const starseaCount = useMemo(
      () => ZONES.filter((z) => z.id.startsWith('starsea_')).length,
      []
    );
    const tirnanogCount = useMemo(
      () => ZONES.filter((z) => z.id.startsWith('tirnanog_')).length,
      []
    );

    const filteredZones = useMemo(
      () =>
        ZONES.filter((z) => {
          if (zoneGradeFilter === 'tirnanog') {
            if (!z.id.startsWith('tirnanog_')) return false;
          } else if (zoneGradeFilter === 'starsea') {
            if (!z.id.startsWith('starsea_')) return false;
          } else if (zoneGradeFilter === 'aetheria') {
            if (!z.id.startsWith('aetheria_')) return false;
          } else if (zoneGradeFilter === 4) {
            if (
              z.grade < 4 ||
              z.id.startsWith('aetheria_') ||
              z.id.startsWith('starsea_') ||
              z.id.startsWith('tirnanog_')
            ) {
              return false;
            }
          } else if (zoneGradeFilter !== 'all' && z.grade !== zoneGradeFilter) {
            return false;
          }
          if (unlockedZonesOnly && !isZoneUnlocked(save, z.id)) {
            return false;
          }
          return true;
        }),
      [zoneGradeFilter, unlockedZonesOnly, save]
    );

    const mainStories = useMemo(() => STORIES.filter((s) => !s.isSideStory), []);
    const filteredMainStories = useMemo(
      () =>
        mainStories.filter((s) => {
          if (storyChapterFilter === 'active') return !save.completedStories.includes(s.id);
          if (storyChapterFilter === 'academy') return s.grade <= 3;
          if (storyChapterFilter === 'tirnanog') {
            return s.id.startsWith('ep_9_') || s.code.startsWith('Ch.9');
          }
          if (storyChapterFilter === 'starsea') {
            return s.id.startsWith('ep_8_') || s.code.startsWith('Ch.8');
          }
          if (storyChapterFilter === 'aetheria') {
            return s.id.startsWith('ep_7_') || s.code.startsWith('Ch.7');
          }
          if (storyChapterFilter === 'abyss') {
            return (
              s.grade >= 4 &&
              !s.id.startsWith('ep_7_') &&
              !s.code.startsWith('Ch.7') &&
              !s.id.startsWith('ep_8_') &&
              !s.code.startsWith('Ch.8') &&
              !s.id.startsWith('ep_9_') &&
              !s.code.startsWith('Ch.9')
            );
          }
          return true;
        }),
      [mainStories, storyChapterFilter, save.completedStories]
    );
    const chronicleStories = STORIES.filter((s) => s.isSideStory && s.isChronicleStory);
    const bondStories = STORIES.filter((s) => s.isSideStory && s.isBondStory);
    const sideStories = STORIES.filter(
      (s) => s.isSideStory && !s.isBondStory && !s.isChronicleStory
    );

    const mainDone = mainStories.filter((s) => save.completedStories.includes(s.id)).length;
    const chronicleDone = chronicleStories.filter((s) =>
      save.completedStories.includes(s.id)
    ).length;
    const bondDone = bondStories.filter((s) => save.completedStories.includes(s.id)).length;
    const sideDone = sideStories.filter((s) => save.completedStories.includes(s.id)).length;

    const towerUnlocked = save.grade >= 4 || save.completedStories.includes('ep_3_5');
    const nextFloor = Math.max(1, save.infiniteTowerBestFloor + 1);
    const [pickedCheckpoint, setPickedCheckpoint] = useState<{
      forBestFloor: number;
      floor: number;
    } | null>(null);
    const selectedFloor =
      pickedCheckpoint && pickedCheckpoint.forBestFloor === save.infiniteTowerBestFloor
        ? pickedCheckpoint.floor
        : nextFloor;

    const displayCheckpoints = useMemo(() => {
      const all = getTowerCheckpoints(save.infiniteTowerBestFloor);
      if (all.length <= 9) return all;
      // Compact view for deep climbers (45F+): 1F + 10F milestones + last three 5F checkpoints + nextFloor
      const recentCutoff = Math.max(5, save.infiniteTowerBestFloor - 15);
      return all.filter(
        (f) => f === 1 || f === nextFloor || f % 10 === 0 || f >= recentCutoff
      );
    }, [save.infiniteTowerBestFloor, nextFloor]);

    const bestRushWave = Math.max(0, save.bossRushBestWave ?? 0);
    const peakRushWave = Math.min(BOSS_RUSH_MAX_WAVE, bestRushWave + 1);
    const [pickedRushWave, setPickedRushWave] = useState<{
      forBestWave: number;
      wave: number;
    } | null>(null);
    const bossRushCheckpoints = useMemo(
      () => getBossRushCheckpoints(bestRushWave),
      [bestRushWave]
    );
    const selectedRushWave =
      pickedRushWave && pickedRushWave.forBestWave === bestRushWave
        ? Math.max(1, Math.min(peakRushWave, pickedRushWave.wave))
        : peakRushWave;

    const clampedSelectedFloor = Math.max(1, Math.min(nextFloor, selectedFloor));
    const selectedTowerCfg = getTowerFloorConfig(clampedSelectedFloor);
    const selectedWeakElem = ELEMENTS[ELEMENTS[selectedTowerCfg.element].weakTo];
    const selectedTrial = selectedTowerCfg.towerTrial;
    const isUnclaimed10FMilestone =
      clampedSelectedFloor > save.infiniteTowerBestFloor && clampedSelectedFloor % 10 === 0;

    const renderStoryCard = (story: StoryEpisodeData) => {
      const { unlocked, completed, reason } = getStoryAvailability(save, story);
      const boss = story.examBossId ? MONSTER_MAP[story.examBossId] : null;
      const weakElem = boss ? ELEMENTS[ELEMENTS[boss.element].weakTo] : null;
      const isThisStoryRunning =
        (effectiveBattleMode === 'exam' || effectiveBattleMode === 'mock') &&
        currentExamEpisodeId === story.id;

      const rewardParts: string[] = [];
      if (story.storyRewardGold) rewardParts.push(`${story.storyRewardGold.toLocaleString()}G`);
      if (story.storyRewardCredits) rewardParts.push(`학점 +${story.storyRewardCredits}`);
      if (story.storyRewardMaterials) {
        for (const [matId, qty] of Object.entries(story.storyRewardMaterials)) {
          rewardParts.push(`${MATERIALS[matId]?.name.split(' ')[0] ?? matId} ×${qty}`);
        }
      }

      return (
        <div
          key={story.id}
          className={`item-row story-ep-card ${!completed && unlocked ? 'equipped' : ''}`}
          style={{ opacity: unlocked ? 1 : 0.56 }}
        >
          <div className="item-info">
            <div className="item-name-line">
              <span className="grade-pill">{story.code}</span>
              <span>{story.title}</span>
            </div>
            <div className="item-desc">{story.subtitle}</div>
            {boss && weakElem && (
              <div className="item-stats">
                🎓 보스: {boss.name} ({ELEMENTS[boss.element].emoji} · 약점 {weakElem.emoji}
                {weakElem.label})
              </div>
            )}
            {!completed && rewardParts.length > 0 && (
              <div className="item-stats">🎁 첫 클리어 보너스: {rewardParts.join(' · ')}</div>
            )}
            {story.bondBlessingLabel && (
              <div
                className="item-stats"
                style={{ color: completed ? '#3e7a48' : '#7c5821' }}
              >
                {completed ? '✨ 적용 중 — ' : '💌 인연 효과 — '}
                {story.bondBlessingLabel}
              </div>
            )}
            {!unlocked && reason && (
              <div style={{ fontSize: 11, color: '#9c4328', marginTop: 2 }}>🔒 {reason}</div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {isThisStoryRunning ? (
              <button
                type="button"
                className="btn-primary retreat-inline-btn"
                style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                onClick={() => onRetreatSpecialBattle?.()}
              >
                🚪 시험 중단
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={
                    completed ? 'btn-secondary' : unlocked ? 'btn-primary' : 'btn-secondary'
                  }
                  style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                  disabled={!unlocked || isExamRunning}
                  onClick={() => onLaunchStory(story)}
                >
                  {completed
                    ? '다시보기'
                    : story.examBossId
                      ? '🎓 시험 도전'
                      : story.isBondStory
                        ? '💌 인연 감상'
                        : story.isChronicleStory
                          ? '⏳ 외전 감상'
                          : '📖 감상'}
                </button>
                {completed && story.examBossId && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 10.5, padding: '4px 8px', whiteSpace: 'nowrap' }}
                    disabled={isExamRunning}
                    onClick={() => onMockBoss(story)}
                  >
                    ⚔️ 모의전
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      );
    };

    const nextMainStory = mainStories.find((s) => !save.completedStories.includes(s.id)) ?? null;
    const nextMainAvail = nextMainStory ? getStoryAvailability(save, nextMainStory) : null;
    const nextMainUnlockZones = nextMainStory
      ? ZONES.filter(
          (z) =>
            z.unlockStoryId === nextMainStory.id ||
            (nextMainStory.unlocksZoneId && z.id === nextMainStory.unlocksZoneId)
        )
      : [];
    const nextMainReqZoneId = nextMainStory?.requiresZoneKills?.zoneId;
    const nextMainKillsNeed = nextMainStory?.requiresZoneKills?.count ?? 0;
    const nextMainKillsHave = nextMainReqZoneId
      ? getEffectiveZoneKills(save, nextMainReqZoneId)
      : 0;
    const canJumpToReqZone = Boolean(
      nextMainStory &&
        nextMainAvail &&
        !nextMainAvail.unlocked &&
        nextMainReqZoneId &&
        nextMainKillsHave < nextMainKillsNeed &&
        isZoneUnlocked(save, nextMainReqZoneId) &&
        save.currentZoneId !== nextMainReqZoneId
    );
    const reqZoneObj = nextMainReqZoneId ? ZONE_MAP[nextMainReqZoneId] : null;

    return (
      <>
        {/* v6.6 Pinned Current Academic Goal & Next Zone Unlock Guide */}
        <div
          ref={goalCardRef}
          className={`section-card goal-guide-card${goalHighlightActive ? ' goal-highlight-pulse' : ''}`}
        >
          <div className="section-heading">
            <h2 className="section-title">📌 현재 학업 목표 &amp; 다음 사냥터 해금 가이드</h2>
            <span className="grade-pill">
              {nextMainStory ? nextMainStory.code : '🎓 본편 완주'}
            </span>
          </div>
          {nextMainStory && nextMainAvail ? (
            <div className="item-row equipped" style={{ margin: 0 }}>
              <div className="item-info">
                <div className="item-name-line">
                  <span className="grade-pill">{nextMainStory.code}</span>
                  <span>{nextMainStory.title}</span>
                </div>
                {nextMainUnlockZones.length > 0 && (
                  <div className="item-stats" style={{ color: '#2b5e73' }}>
                    🗺️ 클리어 시 해금:{' '}
                    {nextMainUnlockZones.map((z) => z.name).join(', ')}
                  </div>
                )}
                {nextMainAvail.unlocked ? (
                  <div className="item-stats" style={{ color: '#2f6d3a', fontWeight: 700 }}>
                    ✨ 지금 바로 진행 가능!
                  </div>
                ) : (
                  <div style={{ fontSize: 11.5, color: '#9c4328', marginTop: 2 }}>
                    🔒 남은 조건: {nextMainAvail.reason}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {nextMainAvail.unlocked ? (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: 11.5, padding: '7px 10px', whiteSpace: 'nowrap' }}
                    disabled={isExamRunning}
                    onClick={() => onLaunchStory(nextMainStory)}
                  >
                    {nextMainStory.examBossId ? '🎓 시험 도전' : '📖 바로 감상'}
                  </button>
                ) : canJumpToReqZone && nextMainReqZoneId ? (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: 11, padding: '7px 10px', whiteSpace: 'nowrap' }}
                    disabled={isExamRunning}
                    title={reqZoneObj ? `${reqZoneObj.name} 사냥터로 이동` : '해당 사냥터로 이동'}
                    onClick={() => onSelectZone(nextMainReqZoneId)}
                  >
                    🗺️ 해당 사냥터로 이동
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="item-desc" style={{ margin: 0 }}>
              ✨ 모든 메인 학업과 마왕성·에테리아 천공 원정을 완료했습니다! 무한 시계탑과 남은 인연·외전 스토리를 자유롭게 즐겨보세요.
            </p>
          )}
        </div>

        {/* Endgame Infinite Clocktower & Constellation Trial Floors (Unlocked after Graduation ep_3_5) */}
        <div className={`section-card tower-card ${towerUnlocked ? 'unlocked' : ''}`}>
          <div className="section-heading">
            <h2 className="section-title">⏳ 무한 시계탑 · 성좌 시련층</h2>
            <span className="grade-pill">
              {towerUnlocked ? `최고 돌파 ${save.infiniteTowerBestFloor}층` : '🔒 졸업 시 개방'}
            </span>
          </div>
          {towerUnlocked ? (
            <>
              <p className="item-desc" style={{ margin: '0 0 8px' }}>
                <strong>5층마다 수호 보스</strong>, <strong>11층부터 6종 성좌 시련 기믹</strong>(시침 가속·공명 프리즘·마력 폭풍·황금 보물층·상성 결계·30층+ 초월 대시련)이 순환합니다!
              </p>

              {/* 5-Floor Checkpoint Direct Entry Strip */}
              {displayCheckpoints.length > 1 && (
                <div style={{ marginBottom: 8 }}>
                  <div className="section-sub" style={{ marginBottom: 4 }}>
                    체크포인트 직행 선택 (해금된 5층 단위 &amp; 최고 도전층)
                  </div>
                  <div className="tower-checkpoint-row">
                    {displayCheckpoints.map((cp) => {
                      const isNext = cp === nextFloor;
                      const isActive = cp === clampedSelectedFloor;
                      const cpTrial = getTowerFloorConfig(cp).towerTrial;
                      return (
                        <button
                          key={cp}
                          type="button"
                          className={`tower-checkpoint-chip ${isActive ? 'active' : ''} ${
                            isNext ? 'next-peak' : ''
                          }`}
                          disabled={isExamRunning}
                          onClick={() => setPickedCheckpoint({ forBestFloor: save.infiniteTowerBestFloor, floor: cp })}
                        >
                          {isNext ? `🚩${cp}층` : `${cp}층`}
                          {cpTrial?.id === 'trial_astral_sanctuary' ? ' 🌟' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selected Floor & Constellation Trial Briefing Box */}
              <div className="tower-trial-box">
                <div className="tower-trial-header">
                  <span style={{ fontWeight: 700, color: '#3b2814', fontSize: 12.5 }}>
                    {selectedTowerCfg.isMilestoneBoss ? '👑 ' : '⚔️ '}
                    {selectedTowerCfg.name}
                  </span>
                  <span className="section-sub" style={{ fontWeight: 700, color: '#7a4b15' }}>
                    {ELEMENTS[selectedTowerCfg.element].emoji}
                    {ELEMENTS[selectedTowerCfg.element].label} · 약점 {selectedWeakElem.emoji}
                    {selectedWeakElem.label}
                  </span>
                </div>

                {selectedTrial ? (
                  <div className="tower-trial-rule-row">
                    <span
                      className="tower-trial-pill"
                      style={{ background: selectedTrial.accentColor }}
                    >
                      {selectedTrial.badge}
                    </span>
                    <span className="tower-trial-rule-text">{selectedTrial.shortRule}</span>
                  </div>
                ) : (
                  <div className="tower-trial-rule-row">
                    <span className="tower-trial-pill" style={{ background: '#5b6f47' }}>
                      ✨ 기본 회랑
                    </span>
                    <span className="tower-trial-rule-text">
                      특수 시련 패널티 없음 (졸업생 적응 &amp; Ch.4 시계탑 연대기 구간)
                    </span>
                  </div>
                )}

                <div className="item-stats" style={{ marginTop: 4 }}>
                  🎁 층 보상: {selectedTowerCfg.rewardGold.toLocaleString()}G · 학점 +
                  {selectedTowerCfg.rewardCredits}
                  {selectedTowerCfg.rewardMaterialId
                    ? ` · ${
                        MATERIALS[selectedTowerCfg.rewardMaterialId]?.name.split(' ')[0] ?? '재료'
                      } ×${selectedTowerCfg.isMilestoneBoss ? 2 : 1}`
                    : ''}
                  {(selectedTowerCfg.rewardScrolls ?? 0) > 0
                    ? ` · 📜고대 주문서 ×${selectedTowerCfg.rewardScrolls} 확정`
                    : ''}
                </div>
                {isUnclaimed10FMilestone && (
                  <div
                    className="item-stats"
                    style={{ color: '#6d359c', fontWeight: 700, marginTop: 2 }}
                  >
                    🌟 10층 단위 최초 돌파 보너스: 주문서 ×2 · 별빛 결정 ×3 · 시계탑 태엽 ×3 추가 지급!
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                {effectiveBattleMode === 'tower' ? (
                  <button
                    type="button"
                    className="btn-primary retreat-inline-btn"
                    style={{ flex: 1, fontSize: 12, padding: '8px 10px' }}
                    onClick={() => onRetreatSpecialBattle?.()}
                  >
                    🚪 시계탑 등반 중단하고 나가기 (진행 중: {currentTowerFloor ?? 1}층)
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ flex: 1, fontSize: 12, padding: '8px 10px' }}
                      disabled={isExamRunning}
                      onClick={() => onStartTower(clampedSelectedFloor)}
                    >
                      ⏳ {clampedSelectedFloor}층 도전 시작
                    </button>
                    {onAutoRecommendTowerDeck && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ fontSize: 11.5, padding: '8px 10px', whiteSpace: 'nowrap' }}
                        disabled={isExamRunning}
                        onClick={() => onAutoRecommendTowerDeck(clampedSelectedFloor)}
                      >
                        ✨ {clampedSelectedFloor}층 맞춤 덱
                      </button>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <p className="item-desc" style={{ margin: 0 }}>
              🔒 3학년 최종 졸업시험(<strong>Ch.3-5 별빛 수호룡 아스트라</strong>)에 합격하고
              졸업식을 마치면 무한 시계탑과 7인 선생님의 졸업 편지함이 개방됩니다.
            </p>
          )}
        </div>

        {/* v12.0 Dimensional Eclipse Boss Rush (Checkpoints & Deck Setup, unlocked at Grade 2) */}
        {(() => {
          const bossRushUnlocked = isBossRushUnlocked(save);
          const claimedMilestones = save.bossRushClaimedMilestones ?? [];
          const selectedWaveCfg = getBossRushWaveConfig(selectedRushWave);
          const rushWeakElem = ELEMENTS[ELEMENTS[selectedWaveCfg.element].weakTo];

          return (
            <div className={`section-card boss-rush-card ${bossRushUnlocked ? 'unlocked' : ''}`}>
              <div className="section-heading">
                <h2 className="section-title">⚔️ 차원 성식 보스 러시</h2>
                <span className="grade-pill">
                  {bossRushUnlocked
                    ? `최고 돌파 Wave ${bestRushWave} / ${BOSS_RUSH_MAX_WAVE}`
                    : '🔒 2학년 진급 시 개방'}
                </span>
              </div>
              {bossRushUnlocked ? (
                <>
                  <p className="item-desc" style={{ margin: '0 0 8px' }}>
                    역대 <strong>{BOSS_RUSH_MAX_WAVE}종의 핵심 보스</strong>를 연속으로 돌파하는 토벌 연전입니다.{' '}
                    {BOSS_RUSH_MILESTONES.join('·')} Wave 최초 돌파 시 대량 골드·주문서·<strong>확정 보스 카드</strong>를 획득합니다!
                  </p>

                  <div className="milestone-chip-row" style={{ marginBottom: 8 }}>
                    {BOSS_RUSH_MILESTONES.map((mWave) => {
                      const mCfg = getBossRushWaveConfig(mWave);
                      const claimed = claimedMilestones.includes(mWave);
                      return (
                        <div
                          key={mWave}
                          className={`milestone-chip ${claimed ? 'claimed' : ''}`}
                          title={
                            mCfg.milestoneBonus
                              ? `W${mWave} 최초 보상: ${mCfg.milestoneBonus.gold.toLocaleString()}G · 주문서+${mCfg.milestoneBonus.scrolls} · 보스 카드 확정`
                              : `Wave ${mWave}`
                          }
                        >
                          <span>
                            {claimed ? '✅' : '🎁'} W{mWave}
                          </span>
                          {mCfg.milestoneBonus && (
                            <span style={{ opacity: 0.85, fontSize: 9.5 }}>
                              📜{mCfg.milestoneBonus.scrolls}·🃏1
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {bossRushCheckpoints.length > 1 && (
                    <div style={{ marginBottom: 8 }}>
                      <div className="section-sub" style={{ marginBottom: 4 }}>
                        체크포인트 직행 선택 (해금된 5Wave 단위 &amp; 최고 도전층)
                      </div>
                      <div className="tower-checkpoint-row">
                        {bossRushCheckpoints.map((cpWave) => {
                          const isPeak = cpWave === peakRushWave;
                          const isActive = cpWave === selectedRushWave;
                          return (
                            <button
                              key={cpWave}
                              type="button"
                              className={`tower-checkpoint-chip ${isActive ? 'active' : ''} ${
                                isPeak ? 'next-peak' : ''
                              }`}
                              disabled={isExamRunning && effectiveBattleMode !== 'boss_rush'}
                              onClick={() =>
                                setPickedRushWave({
                                  forBestWave: bestRushWave,
                                  wave: cpWave,
                                })
                              }
                            >
                              {isPeak ? `🚩${cpWave}W` : `${cpWave}W`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="tower-trial-box">
                    <div className="tower-trial-header">
                      <span style={{ fontWeight: 700, color: '#3b2814', fontSize: 12.5 }}>
                        👑 선택 웨이브: Wave {selectedRushWave} · {selectedWaveCfg.name}
                      </span>
                      <span className="section-sub" style={{ fontWeight: 700, color: '#7a4b15' }}>
                        {ELEMENTS[selectedWaveCfg.element].emoji}
                        {ELEMENTS[selectedWaveCfg.element].label} · 약점 {rushWeakElem.emoji}
                        {rushWeakElem.label}
                      </span>
                    </div>
                    <div className="item-stats">
                      🎁 돌파 보상: {selectedWaveCfg.rewardGold.toLocaleString()}G · 학점 +
                      {selectedWaveCfg.rewardCredits} · 유물정수 +{selectedWaveCfg.rewardRelicDust} · 보스 카드{' '}
                      {Math.round(selectedWaveCfg.cardDropChance * 100)}%
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                    {effectiveBattleMode === 'boss_rush' ? (
                      <button
                        type="button"
                        className="btn-primary retreat-inline-btn"
                        style={{ flex: 1, fontSize: 12, padding: '8px 10px' }}
                        onClick={() => onRetreatSpecialBattle?.()}
                      >
                        🚪 보스 러시 중단하고 나가기 (진행 중: W{currentBossRushWave ?? 1})
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ flex: 1, fontSize: 12, padding: '8px 10px' }}
                          disabled={isExamRunning || !onStartBossRush}
                          onClick={() => onStartBossRush?.(selectedRushWave)}
                        >
                          ⚔️ 보스 러시 출격 (W{selectedRushWave})
                        </button>
                        {onAutoRecommendBossRushDeck && (
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: 11.5, padding: '8px 10px', whiteSpace: 'nowrap' }}
                            disabled={isExamRunning}
                            onClick={() => onAutoRecommendBossRushDeck(selectedRushWave)}
                          >
                            ✨ W{selectedRushWave} 맞춤 풀세팅
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </>
              ) : (
                <p className="item-desc" style={{ margin: 0 }}>
                  🔒 <strong>2학년 진급(Ch.1-5 합격)</strong> 시 {BOSS_RUSH_MAX_WAVE}연전 차원 성식 보스 러시와
                  마일스톤 확정 보스 카드 보상이 개방됩니다.
                </p>
              )}
            </div>
          );
        })()}

        {/* Ch.4 Post-Graduation & Infinite Clocktower Chronicles (v3.8) */}
        {chronicleStories.length > 0 && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">⏳ Ch.4 졸업 후 외전 · 무한 시계탑 연대기</h2>
              <span className="section-sub">
                {chronicleDone} / {chronicleStories.length} 완료 · 시계탑 축복
              </span>
            </div>
            <p className="item-desc" style={{ margin: '0 0 8px' }}>
              3학년 졸업 후 특별 조교로 모교에 남은 주인공과 동료들이 무한 시계탑{' '}
              <strong>5층·10층·15층·20층</strong>의 비밀을 밝히는 후일담 연대기입니다.
            </p>
            <div className="item-list">{chronicleStories.map(renderStoryCard)}</div>
          </div>
        )}

        {/* Exploration Zones (Grade 1 · Grade 2 · Grade 3 · Post-Grad Abyss · Ch.7 Aetheria) */}
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">
              🗺️ 루미아 탐험 필드 (1~3학년 · 심연 · 에테리아 · 별바다 · 요정계 · {ZONES.length}구역)
            </h2>
            <span className="section-sub">방치 사냥터 선택</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(
                [
                  ['all', `전체(${ZONES.length})`],
                  [1, `1학년(${g1Count})`],
                  [2, `2학년(${g2Count})`],
                  [3, `3학년(${g3Count})`],
                  [4, `심연·마계(${g4Count})`],
                  ['aetheria', `☁️ 에테리아(${aetheriaCount})`],
                  ['starsea', `🌌 별바다(${starseaCount})`],
                  ['tirnanog', `🧚 요정계(${tirnanogCount})`],
                ] as const
              ).map(([gradeKey, label]) => (
                <button
                  key={String(gradeKey)}
                  type="button"
                  className={`artbook-filter-pill${zoneGradeFilter === gradeKey ? ' active' : ''}`}
                  onClick={() => setZoneGradeFilter(gradeKey)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
              <button
                type="button"
                className={`btn-secondary${unlockedZonesOnly ? ' active' : ''}`}
                style={{ fontSize: 10.5, padding: '6px 10px', minHeight: 32, borderRadius: 999 }}
                onClick={() => setUnlockedZonesOnly((prev) => !prev)}
              >
                {unlockedZonesOnly ? '✓ 해금된 곳만 보기' : '해금된 곳만 보기'}
              </button>
              {onToggleAutoAdvanceZone && (
                <button
                  type="button"
                  className={`btn-secondary${save.autoAdvanceZone !== false ? ' active' : ''}`}
                  style={{ fontSize: 10.5, padding: '6px 10px', minHeight: 32, borderRadius: 999 }}
                  aria-pressed={save.autoAdvanceZone !== false}
                  onClick={onToggleAutoAdvanceZone}
                >
                  🧭 새 사냥터 자동 이동 {save.autoAdvanceZone !== false ? 'ON' : 'OFF'}
                </button>
              )}
            </div>
          </div>
          <div className="item-list">
            {filteredZones.length === 0 ? (
              <div
                style={{
                  padding: '14px 10px',
                  textAlign: 'center',
                  fontSize: 11.5,
                  color: 'var(--ink-muted)',
                  background: 'var(--parchment-deep)',
                  borderRadius: 9,
                  border: '1px dashed var(--parchment-border)',
                }}
              >
                선택한 조건에 해당하는 사냥터가 없습니다.
              </div>
            ) : (
              filteredZones.map((zone) => {
                const unlocked = isZoneUnlocked(save, zone.id);
                const active = save.currentZoneId === zone.id;
                const kills = save.zoneKills[zone.id] ?? 0;
                const unlockStory = zone.unlockStoryId ? STORY_MAP[zone.unlockStoryId] : undefined;
                return (
                  <div
                    key={zone.id}
                    className={`item-row zone-card-item ${active ? 'equipped' : ''}`}
                    style={{ opacity: unlocked ? 1 : 0.62 }}
                  >
                    <img
                      src={zone.background}
                      alt={zone.name}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: 62,
                        height: 48,
                        borderRadius: 8,
                        objectFit: 'cover',
                        border: '1px solid var(--parchment-border)',
                      }}
                    />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>{zone.name}</span>
                        <span className="section-sub">권장 Lv.{zone.recommendedLv}</span>
                      </div>
                      <div className="item-desc">
                        출현 속성:{' '}
                        {zone.dominantElements
                          .map((e) => `${ELEMENTS[e].emoji}${ELEMENTS[e].label}`)
                          .join(' ')}
                        {' · '}누적 처치 {kills}회
                      </div>
                      {!unlocked && unlockStory && (
                        <div style={{ fontSize: 11, color: '#9c4328', marginTop: 2 }}>
                          🔒 해금 조건: [{unlockStory.code} {unlockStory.title}] 클리어
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className={active ? 'btn-secondary active' : 'btn-primary'}
                      style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                      disabled={!unlocked || (effectiveBattleMode === 'farm' && active)}
                      onClick={() => onSelectZone(zone.id)}
                    >
                      {!unlocked
                        ? '🔒 잠김'
                        : effectiveBattleMode !== 'farm'
                          ? '🚪 복귀·이동'
                          : active
                            ? '탐험중'
                            : '이동'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Main Story & Exam Timeline */}
        <div className="section-card">
          <div className="section-heading" style={{ flexWrap: 'wrap', gap: '4px 8px' }}>
            <h2 className="section-title">📖 메인 스토리 &amp; 진급·졸업·심연·에테리아·별바다·요정계</h2>
            <span className="section-sub">
              {mainDone} / {mainStories.length} 완료
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
            {(
              [
                ['active', '📌 진행중'],
                ['all', '전체'],
                ['academy', '학원편(Ch.0~3)'],
                ['abyss', '심연·마왕편(Ch.5~6)'],
                ['aetheria', '☁️ 에테리아편(Ch.7)'],
                ['starsea', '🌌 별바다편(Ch.8)'],
                ['tirnanog', '🧚 요정계편(Ch.9)'],
              ] as const
            ).map(([cKey, label]) => (
              <button
                key={cKey}
                type="button"
                className={`artbook-filter-pill${storyChapterFilter === cKey ? ' active' : ''}`}
                onClick={() => setStoryChapterFilter(cKey)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="item-list">
            {filteredMainStories.length === 0 ? (
              <div
                style={{
                  padding: '14px 10px',
                  textAlign: 'center',
                  fontSize: 11.5,
                  color: 'var(--ink-muted)',
                  background: 'var(--parchment-deep)',
                  borderRadius: 9,
                  border: '1px dashed var(--parchment-border)',
                }}
              >
                {storyChapterFilter === 'active'
                  ? '모든 메인 스토리를 완료했습니다! [전체]나 챕터 버튼을 눌러 다시 감상할 수 있습니다.'
                  : '선택한 챕터에 해당하는 스토리가 없습니다.'}
              </div>
            ) : (
              filteredMainStories.map(renderStoryCard)
            )}
          </div>
        </div>

        {/* 7-Teacher Affinity Bond Stories (v3.7) */}
        {bondStories.length > 0 && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">💌 7인 선생님 호감도 인연 스토리</h2>
              <span className="section-sub">
                {bondDone} / {bondStories.length} 완료 · 영구 축복
              </span>
            </div>
            <p className="item-desc" style={{ margin: '0 0 8px' }}>
              교실에서 수업과 선물로 선생님 호감도를 올리면 각 선생님의 숨겨진 비화와{' '}
              <strong>영구 능력치 인연 축복</strong>이 해금됩니다.
            </p>
            <div className="item-list">{bondStories.map(renderStoryCard)}</div>
          </div>
        )}

        {sideStories.length > 0 && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">☕ 캠퍼스 일상 · 중간보스 &amp; EX 사이드 스토리</h2>
              <span className="section-sub">
                {sideDone} / {sideStories.length} 완료
              </span>
            </div>
            <div className="item-list">{sideStories.map(renderStoryCard)}</div>
          </div>
        )}
      </>
    );
  }
);

StoryAndExamsTab.displayName = 'StoryAndExamsTab';
