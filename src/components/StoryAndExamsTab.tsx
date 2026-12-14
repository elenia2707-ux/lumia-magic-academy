import React from 'react';
import { ELEMENTS } from '../data/elements';
import { MONSTER_MAP, ZONES } from '../data/monsters';
import { STORIES } from '../data/stories';
import { getStoryAvailability, isZoneUnlocked } from '../engine/progression';
import type { PlayerSaveState, StoryEpisodeData } from '../types/game';

interface StoryAndExamsTabProps {
  save: PlayerSaveState;
  isExamRunning: boolean;
  onSelectZone: (zoneId: string) => void;
  onLaunchStory: (story: StoryEpisodeData) => void;
}

export const StoryAndExamsTab: React.FC<StoryAndExamsTabProps> = ({
  save,
  isExamRunning,
  onSelectZone,
  onLaunchStory,
}) => {
  return (
    <>
      {/* Exploration Zones */}
      <div className="section-card">
        <div className="section-heading">
          <h2 className="section-title">🗺️ 1학년 탐험 필드</h2>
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
      {(() => {
        const mainStories = STORIES.filter((s) => !s.isSideStory);
        const sideStories = STORIES.filter((s) => s.isSideStory);
        const mainDone = mainStories.filter((s) =>
          save.completedStories.includes(s.id)
        ).length;
        const sideDone = sideStories.filter((s) =>
          save.completedStories.includes(s.id)
        ).length;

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
                    🎓 보스: {boss.name} ({ELEMENTS[boss.element].emoji} · 약점{' '}
                    {weakElem.emoji}
                    {weakElem.label})
                  </div>
                )}
                {!boss && !completed && (story.storyRewardGold || story.storyRewardCredits) && (
                  <div className="item-stats">
                    🎁 보상:{' '}
                    {story.storyRewardGold ? `${story.storyRewardGold}G` : ''}
                    {story.storyRewardGold && story.storyRewardCredits ? ' · ' : ''}
                    {story.storyRewardCredits ? `학점 +${story.storyRewardCredits}` : ''}
                  </div>
                )}
                {!unlocked && reason && (
                  <div style={{ fontSize: 11, color: '#9c4328', marginTop: 2 }}>
                    🔒 {reason}
                  </div>
                )}
              </div>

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
            </div>
          );
        };

        return (
          <>
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">📖 1학년 메인 스토리 & 진급시험</h2>
                <span className="section-sub">
                  {mainDone} / {mainStories.length} 완료
                </span>
              </div>
              <div className="item-list">{mainStories.map(renderStoryCard)}</div>
            </div>

            {sideStories.length > 0 && (
              <div className="section-card">
                <div className="section-heading">
                  <h2 className="section-title">☕ 1학년 일상 사이드 스토리</h2>
                  <span className="section-sub">
                    {sideDone} / {sideStories.length} 완료
                  </span>
                </div>
                <div className="item-list">{sideStories.map(renderStoryCard)}</div>
              </div>
            )}
          </>
        );
      })()}
    </>
  );
};
