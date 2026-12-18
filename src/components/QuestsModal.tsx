import React, { useState } from 'react';
import { MATERIALS } from '../data/monsters';
import {
  ACHIEVEMENTS,
  DAILY_QUESTS,
  ensureDailyReset,
  type QuestReward,
} from '../data/quests';
import type { PlayerSaveState } from '../types/game';

interface QuestsModalProps {
  save: PlayerSaveState;
  onClose: () => void;
  onClaimDaily: (questId: string) => void;
  onClaimAchievement: (achievementId: string) => void;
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
  onClose,
  onClaimDaily,
  onClaimAchievement,
}) => {
  const [tab, setTab] = useState<'daily' | 'achievements'>('daily');
  const fresh = ensureDailyReset(save);

  const dailyReadyCount = DAILY_QUESTS.filter(
    (q) => !fresh.dailyClaimedIds.includes(q.id) && q.getProgress(fresh) >= q.target
  ).length;
  const achReadyCount = ACHIEVEMENTS.filter(
    (a) => !fresh.claimedAchievementIds.includes(a.id) && a.getProgress(fresh) >= a.target
  ).length;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="section-heading">
          <h2 className="section-title">📋 루미아 과제 &amp; 학교 업적</h2>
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
            ☀️ 일일 과제 {dailyReadyCount > 0 ? `(${dailyReadyCount})` : ''}
          </button>
          <button
            type="button"
            className={`subtab-btn ${tab === 'achievements' ? 'active' : ''}`}
            onClick={() => setTab('achievements')}
          >
            🏆 학교 업적 {achReadyCount > 0 ? `(${achReadyCount})` : ''}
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
              달성 {fresh.claimedAchievementIds.length} / {ACHIEVEMENTS.length}
            </div>
            {ACHIEVEMENTS.map((a) => {
              const prog = Math.min(a.target, a.getProgress(fresh));
              const claimed = fresh.claimedAchievementIds.includes(a.id);
              const ready = !claimed && prog >= a.target;

              return (
                <div
                  key={a.id}
                  className={`item-row ${ready ? 'equipped' : ''}`}
                  style={{ opacity: claimed ? 0.62 : 1 }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: 'var(--parchment-deep)',
                      border: '1px solid var(--parchment-border)',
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
                      <span className="section-sub">
                        {prog}/{a.target}
                      </span>
                    </div>
                    <div className="item-desc">{a.description}</div>
                    <div className="item-stats">🎁 {formatReward(a.reward)}</div>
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
      </div>
    </div>
  );
};
