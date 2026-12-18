import React from 'react';
import { ELEMENTS } from '../data/elements';
import { MONSTER_MAP, ZONES } from '../data/monsters';
import { STORIES } from '../data/stories';
import {
  getStoryAvailability,
  getTowerFloorConfig,
  isZoneUnlocked,
} from '../engine/progression';
import type { PlayerSaveState, StoryEpisodeData } from '../types/game';

interface StoryAndExamsTabProps {
  save: PlayerSaveState;
  isExamRunning: boolean;
  onSelectZone: (zoneId: string) => void;
  onLaunchStory: (story: StoryEpisodeData) => void;
  onMockBoss: (story: StoryEpisodeData) => void;
  onStartTower: (startFloor?: number) => void;
}

export const StoryAndExamsTab: React.FC<StoryAndExamsTabProps> = React.memo(
  ({ save, isExamRunning, onSelectZone, onLaunchStory, onMockBoss, onStartTower }) => {
    const mainStories = STORIES.filter((s) => !s.isSideStory);
    const sideStories = STORIES.filter((s) => s.isSideStory);
    const mainDone = mainStories.filter((s) => save.completedStories.includes(s.id)).length;
    const sideDone = sideStories.filter((s) => save.completedStories.includes(s.id)).length;
    const towerUnlocked = save.grade >= 4 || save.completedStories.includes('ep_3_5');
    const nextFloor = Math.max(1, save.infiniteTowerBestFloor + 1);
    const nextTowerCfg = getTowerFloorConfig(nextFloor);

    const renderStoryCard = (story: StoryEpisodeData) => {
      const { unlocked, completed, reason } = getStoryAvailability(save, story);
      const boss = story.examBossId ? MONSTER_MAP[story.examBossId] : null;
      const weakElem = boss ? ELEMENTS[ELEMENTS[boss.element].weakTo] : null;

      return (
        <div
          key={story.id}
          className={`item-row ${!completed && unlocked ? 'equipped' : ''}`}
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
            {!boss && !completed && (story.storyRewardGold || story.storyRewardCredits) && (
              <div className="item-stats">
                🎁 보상: {story.storyRewardGold ? `${story.storyRewardGold}G` : ''}
                {story.storyRewardGold && story.storyRewardCredits ? ' · ' : ''}
                {story.storyRewardCredits ? `학점 +${story.storyRewardCredits}` : ''}
              </div>
            )}
            {!unlocked && reason && (
              <div style={{ fontSize: 11, color: '#9c4328', marginTop: 2 }}>🔒 {reason}</div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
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
          </div>
        </div>
      );
    };

    return (
      <>
        {/* Endgame Infinite Clocktower Card (Unlocked after Graduation ep_3_5) */}
        <div className={`section-card tower-card ${towerUnlocked ? 'unlocked' : ''}`}>
          <div className="section-heading">
            <h2 className="section-title">⏳ 무한 시계탑 (졸업생 엔드게임)</h2>
            <span className="grade-pill">
              {towerUnlocked ? `최고 ${save.infiniteTowerBestFloor}층` : '🔒 졸업 시 개방'}
            </span>
          </div>
          {towerUnlocked ? (
            <>
              <p className="item-desc" style={{ margin: '0 0 8px' }}>
                매 층 돌파마다 골드·학점·별빛 결정/시계탑 태엽을 획득하며, <strong>5층마다 역대 보스</strong>가 등장합니다!
                <br />
                다음 도전: <strong>{nextFloor}층</strong> — {nextTowerCfg.name} (
                {ELEMENTS[nextTowerCfg.element].emoji}
                {ELEMENTS[nextTowerCfg.element].label})
              </p>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1, fontSize: 12, padding: '8px 10px' }}
                  disabled={isExamRunning}
                  onClick={() => onStartTower(nextFloor)}
                >
                  ⏳ {nextFloor}층 이어서 도전
                </button>
                {save.infiniteTowerBestFloor > 0 && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 11, padding: '8px 10px', whiteSpace: 'nowrap' }}
                    disabled={isExamRunning}
                    onClick={() => onStartTower(1)}
                  >
                    1층부터
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="item-desc" style={{ margin: 0 }}>
              🔒 3학년 최종 졸업시험(<strong>Ch.3-5 별빛 수호룡 아스트라</strong>)에 합격하고 졸업식을 마치면 무한 시계탑과 7인 선생님의 졸업 편지함이 개방됩니다.
            </p>
          )}
        </div>

        {/* Exploration Zones (Grade 1 · Grade 2 · Grade 3) */}
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">🗺️ 루미아 탐험 필드 (1~3학년)</h2>
            <span className="section-sub">방치 사냥터 선택</span>
          </div>
          <div className="item-list">
            {ZONES.map((zone) => {
              const unlocked = isZoneUnlocked(save, zone.id);
              const active = save.currentZoneId === zone.id;
              const kills = save.zoneKills[zone.id] ?? 0;
              return (
                <div
                  key={zone.id}
                  className={`item-row ${active ? 'equipped' : ''}`}
                  style={{ opacity: unlocked ? 1 : 0.52 }}
                >
                  <img
                    src={zone.background}
                    alt={zone.name}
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
                  </div>
                  <button
                    type="button"
                    className={active ? 'btn-secondary active' : 'btn-primary'}
                    style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                    disabled={!unlocked || active || isExamRunning}
                    onClick={() => onSelectZone(zone.id)}
                  >
                    {!unlocked ? '🔒 잠김' : active ? '탐험중' : '이동'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Story & Exam Timeline */}
        <div className="section-card">
          <div className="section-heading">
            <h2 className="section-title">📖 메인 스토리 &amp; 학년 진급·졸업시험</h2>
            <span className="section-sub">
              {mainDone} / {mainStories.length} 완료
            </span>
          </div>
          <div className="item-list">{mainStories.map(renderStoryCard)}</div>
        </div>

        {sideStories.length > 0 && (
          <div className="section-card">
            <div className="section-heading">
              <h2 className="section-title">☕ 캠퍼스 일상 · 비화 사이드 스토리</h2>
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
