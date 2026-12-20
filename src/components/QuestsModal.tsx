import React, { useState } from 'react';
import { MATERIALS } from '../data/monsters';
import {
  ACHIEVEMENTS,
  DAILY_QUESTS,
  ensureDailyReset,
  isHonorTitleUnlocked,
  type QuestReward,
} from '../data/quests';
import { HONOR_TITLE_MAP, HONOR_TITLES } from '../data/titles';
import type { PlayerSaveState } from '../types/game';

export type QuestsModalTab = 'daily' | 'achievements' | 'titles';

interface QuestsModalProps {
  save: PlayerSaveState;
  initialTab?: QuestsModalTab;
  onClose: () => void;
  onClaimDaily: (questId: string) => void;
  onClaimAchievement: (achievementId: string) => void;
  onEquipTitle?: (titleId: string | null) => void;
}

function formatReward(reward: QuestReward): string {
  const parts: string[] = [];
  if (reward.gold) parts.push(`${reward.gold.toLocaleString()}G`);
  if (reward.credits) parts.push(`학점 +${reward.credits}`);
  if (reward.materialId && reward.materialQty) {
    const matName = MATERIALS[reward.materialId]?.name.split(' ')[0] ?? reward.materialId;
    parts.push(`${matName} ×${reward.materialQty}`);
  }
  return parts.join(' · ');
}

export const QuestsModal: React.FC<QuestsModalProps> = ({
  save,
  initialTab = 'daily',
  onClose,
  onClaimDaily,
  onClaimAchievement,
  onEquipTitle,
}) => {
  const [tab, setTab] = useState<QuestsModalTab>(initialTab);
  const fresh = ensureDailyReset(save);

  const dailyReadyCount = DAILY_QUESTS.filter(
    (q) => !fresh.dailyClaimedIds.includes(q.id) && q.getProgress(fresh) >= q.target
  ).length;
  const achReadyCount = ACHIEVEMENTS.filter(
    (a) => !fresh.claimedAchievementIds.includes(a.id) && a.getProgress(fresh) >= a.target
  ).length;
  const unlockedTitleCount = HONOR_TITLES.filter((t) => isHonorTitleUnlocked(fresh, t.id)).length;
  const equippedTitle = fresh.equippedTitleId ? HONOR_TITLE_MAP[fresh.equippedTitleId] : null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="section-heading">
          <h2 className="section-title">📋 과제 · 업적 &amp; 명예 칭호</h2>
          <button type="button" className="btn-secondary" onClick={onClose}>
            닫기
          </button>
        </div>

        <div className="subtab-row" style={{ marginBottom: 10 }}>
          <button
            type="button"
            className={`subtab-btn ${tab === 'daily' ? 'active' : ''}`}
            onClick={() => setTab('daily')}
          >
            ☀️ 일일 {dailyReadyCount > 0 ? `(${dailyReadyCount})` : ''}
          </button>
          <button
            type="button"
            className={`subtab-btn ${tab === 'achievements' ? 'active' : ''}`}
            onClick={() => setTab('achievements')}
          >
            🏆 업적 {achReadyCount > 0 ? `(${achReadyCount})` : ''}
          </button>
          <button
            type="button"
            className={`subtab-btn ${tab === 'titles' ? 'active' : ''}`}
            onClick={() => setTab('titles')}
          >
            🎖️ 칭호 ({unlockedTitleCount}/{HONOR_TITLES.length})
          </button>
        </div>

        {tab === 'daily' && (
          <div className="item-list">
            <div className="section-sub" style={{ marginBottom: 2 }}>
              매일 자정 초기화 · 기준일 {fresh.dailyDateKey}
            </div>
            {DAILY_QUESTS.map((q) => {
              const prog = Math.min(q.target, q.getProgress(fresh));
              const claimed = fresh.dailyClaimedIds.includes(q.id);
              const ready = !claimed && prog >= q.target;
              const reward = q.getReward(fresh.grade);

              return (
                <div
                  key={q.id}
                  className={`item-row ${ready ? 'equipped' : ''}`}
                  style={{ opacity: claimed ? 0.62 : 1 }}
                >
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>{q.title}</span>
                      <span className="section-sub">
                        {prog} / {q.target}
                      </span>
                    </div>
                    <div className="item-desc">{q.description}</div>
                    <div className="item-stats">🎁 {formatReward(reward)}</div>
                  </div>
                  <button
                    type="button"
                    className={ready ? 'btn-primary' : 'btn-secondary'}
                    style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                    disabled={!ready}
                    onClick={() => onClaimDaily(q.id)}
                  >
                    {claimed ? '완료' : ready ? '받기' : '진행중'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'achievements' && (
          <div className="item-list">
            <div className="section-sub" style={{ marginBottom: 2 }}>
              달성 {fresh.claimedAchievementIds.length} / {ACHIEVEMENTS.length} · 졸업 심연 &amp; 시계탑 업적 수록
            </div>
            {ACHIEVEMENTS.map((a) => {
              const prog = Math.min(a.target, a.getProgress(fresh));
              const claimed = fresh.claimedAchievementIds.includes(a.id);
              const ready = !claimed && prog >= a.target;
              const linkedTitle = a.honorTitleId ? HONOR_TITLE_MAP[a.honorTitleId] : null;

              return (
                <div
                  key={a.id}
                  className={`item-row ${ready ? 'equipped' : ''}`}
                  style={{ opacity: claimed ? 0.65 : 1 }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: a.isEndgame ? '#efe5fb' : 'var(--parchment-deep)',
                      border: `1px solid ${a.isEndgame ? '#b89be0' : 'var(--parchment-border)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 17,
                      flexShrink: 0,
                    }}
                  >
                    {a.icon}
                  </div>
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>{a.title}</span>
                      {a.isEndgame && (
                        <span className="tier-pill t4" style={{ fontSize: 9.5 }}>
                          심연·시계탑
                        </span>
                      )}
                      <span className="section-sub">
                        {prog}/{a.target}
                      </span>
                    </div>
                    <div className="item-desc">{a.description}</div>
                    <div className="item-stats">🎁 {formatReward(a.reward)}</div>
                    {linkedTitle && (
                      <div
                        className="item-stats"
                        style={{
                          color: claimed ? '#3e7a48' : '#6d359c',
                          fontWeight: 700,
                          marginTop: 1,
                        }}
                      >
                        🎖️ 칭호 배지: [{linkedTitle.badge}] ({linkedTitle.bonusLabel})
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className={ready ? 'btn-primary' : 'btn-secondary'}
                    style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                    disabled={!ready}
                    onClick={() => onClaimAchievement(a.id)}
                  >
                    {claimed ? '수령됨' : ready ? '받기' : '미달성'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'titles' && (
          <div className="item-list">
            <div className="title-active-banner">
              {equippedTitle ? (
                <>
                  <div className="item-name-line" style={{ justifyContent: 'space-between' }}>
                    <span>
                      현재 장착 칭호:{' '}
                      <span
                        className="honor-title-pill"
                        style={{ background: equippedTitle.accentColor }}
                      >
                        {equippedTitle.badge}
                      </span>
                    </span>
                    {onEquipTitle && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ fontSize: 10.5, padding: '3px 8px' }}
                        onClick={() => onEquipTitle(null)}
                      >
                        해제
                      </button>
                    )}
                  </div>
                  <div className="item-stats" style={{ marginTop: 4, color: '#4a3216' }}>
                    ✨ 장착 오라 효과: <strong>{equippedTitle.bonusLabel}</strong>
                  </div>
                </>
              ) : (
                <div className="item-desc" style={{ margin: 0 }}>
                  🎖️ 학교 업적을 수령해 해금한 명예 칭호 배지를 장착하면 상단 학생증에 표시되며{' '}
                  <strong>전용 전투 오라 보너스</strong>가 적용됩니다.
                </div>
              )}
            </div>

            {HONOR_TITLES.map((t) => {
              const unlocked = isHonorTitleUnlocked(fresh, t.id);
              const isEquipped = fresh.equippedTitleId === t.id;
              const parentAch = ACHIEVEMENTS.find((a) => a.id === t.achievementId);

              return (
                <div
                  key={t.id}
                  className={`item-row ${isEquipped ? 'equipped' : ''}`}
                  style={{ opacity: unlocked ? 1 : 0.56 }}
                >
                  <div className="item-info">
                    <div className="item-name-line">
                      <span
                        className="honor-title-pill"
                        style={{ background: unlocked ? t.accentColor : '#7c7062' }}
                      >
                        {t.badge}
                      </span>
                      {isEquipped && <span className="grade-pill">장착중</span>}
                    </div>
                    <div className="item-stats" style={{ marginTop: 3 }}>
                      ✨ 장착 효과: {t.bonusLabel}
                    </div>
                    {!unlocked && parentAch && (
                      <div className="item-desc" style={{ color: '#9c4328', marginTop: 2 }}>
                        🔒 업적 [{parentAch.title}] 보상 수령 시 해금 ({parentAch.description})
                      </div>
                    )}
                  </div>

                  {onEquipTitle && (
                    <button
                      type="button"
                      className={isEquipped ? 'btn-secondary active' : 'btn-primary'}
                      style={{ fontSize: 11, padding: '6px 9px', whiteSpace: 'nowrap' }}
                      disabled={!unlocked}
                      onClick={() => onEquipTitle(isEquipped ? null : t.id)}
                    >
                      {!unlocked ? '미해금' : isEquipped ? '해제' : '장착'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
