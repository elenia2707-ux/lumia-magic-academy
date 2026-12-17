import React from 'react';
import { ELEMENTS } from '../data/elements';
import { MATERIALS } from '../data/monsters';
import { TEACHERS } from '../data/teachers';
import type { OfflineRewardSummary } from '../types/game';

interface OfflineRewardModalProps {
  summary: OfflineRewardSummary;
  onClaim: () => void;
}

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}시간 ${m}분`;
  return `${Math.max(1, m)}분`;
}

export const OfflineRewardModal: React.FC<OfflineRewardModalProps> = ({
  summary,
  onClaim,
}) => {
  const lina = TEACHERS.homeroom;
  const lessonElem = ELEMENTS[summary.lessonElement];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="dialog-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <img
            src={lina.sprite}
            alt={lina.name}
            style={{
              width: 72,
              height: 112,
              objectFit: 'contain',
              filter: 'drop-shadow(0 4px 5px rgba(0,0,0,0.28))',
            }}
          />
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#764f8a',
                marginBottom: 2,
              }}
            >
              ⭐ 리나 담임선생님의 출석부 정산
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontSize: 17,
              }}
            >
              {formatDuration(summary.elapsedSec)} 동안의 방치 성과!
            </h2>
            <p
              style={{
                margin: '5px 0 0',
                fontSize: 12,
                color: 'var(--ink-secondary)',
                lineHeight: 1.45,
              }}
            >
              "{lina.offlineLine}"
            </p>
          </div>
        </div>

        <div className="item-list" style={{ marginBottom: 14 }}>
          <div className="item-row">
            <img
              src="./assets/icons/items/mat_gold.webp"
              alt="골드"
              className="rpg-icon sm"
            />
            <div className="item-info">
              <div className="item-name-line">탐험 전투 정산 ({summary.killsGained}마리 처치)</div>
              <div className="item-stats">
                EXP +{summary.expGained.toLocaleString()} · 골드 +{summary.goldGained.toLocaleString()}G
                {summary.petExpGained > 0 && ` · 펫 EXP +${summary.petExpGained.toLocaleString()}`}
              </div>
            </div>
          </div>

          <div className="item-row">
            <img
              src="./assets/icons/items/item_grimoire.webp"
              alt="수업"
              className="rpg-icon sm"
            />
            <div className="item-info">
              <div className="item-name-line">
                {lessonElem.emoji} {lessonElem.label} 교실 수업 &amp; 자율 연구
              </div>
              <div className="item-stats">
                {summary.lessonsCompleted > 0 || summary.selfStudiesCompleted > 0 ? (
                  <>
                    {summary.lessonsCompleted > 0 && `수업 Lv +${summary.lessonsCompleted} `}
                    {summary.selfStudiesCompleted > 0 &&
                      `심화 자율 연구 ${summary.selfStudiesCompleted}회 `}
                    (학점 +{summary.creditsGained})
                  </>
                ) : (
                  '수업 진도가 차곡차곡 쌓였습니다!'
                )}
              </div>
            </div>
          </div>

          {(Object.keys(summary.materialsGained).length > 0 ||
            summary.petTreatsGained > 0) && (
            <div className="item-row">
              <img
                src="./assets/icons/items/item_pet_treat.webp"
                alt="전리품"
                className="rpg-icon sm"
              />
              <div className="item-info">
                <div className="item-name-line">획득한 재료 &amp; 펫 간식</div>
                <div className="item-desc">
                  {Object.entries(summary.materialsGained)
                    .map(([id, qty]) => `${MATERIALS[id]?.name ?? id} ×${qty}`)
                    .join(', ')}
                  {summary.petTreatsGained > 0
                    ? `${Object.keys(summary.materialsGained).length > 0 ? ', ' : ''}별빛 펫 비스킷 ×${summary.petTreatsGained}`
                    : ''}
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%', padding: '11px', fontSize: 14 }}
          onClick={onClaim}
        >
          출석 도장 찍고 보상 받기 ✨
        </button>
      </div>
    </div>
  );
};
