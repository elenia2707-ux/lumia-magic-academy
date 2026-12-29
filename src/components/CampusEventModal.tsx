import React, { useEffect } from 'react';
import { CAMPUS_BUFF_DEFS, type CampusEventData } from '../data/campusEvents';
import { CLASSMATES } from '../data/classmates';
import { TEACHERS } from '../data/teachers';
import type { PlayerSaveState } from '../types/game';

export interface CampusEventModalProps {
  event: CampusEventData | null;
  save: PlayerSaveState;
  onSelectChoice: (eventId: string, choiceIndex: number) => void;
  onClose: () => void;
}

export const CampusEventModal: React.FC<CampusEventModalProps> = ({
  event,
  save,
  onSelectChoice,
  onClose,
}) => {
  useEffect(() => {
    if (!event) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const isGradClassmate = Boolean(save.grade >= 4 && event.classmateId);
  const portraitSrc =
    isGradClassmate && event.classmateId
      ? CLASSMATES[event.classmateId].gradSprite
      : event.sprite;
  const speakerTitle =
    isGradClassmate && event.classmateId
      ? CLASSMATES[event.classmateId].gradTitle
      : event.speakerTitle;
  const gradeLabel = event.minGrade >= 4 ? '졸업생' : `${event.minGrade}학년+`;
  const formattedDialogue = event.dialogue.replaceAll(
    '{{playerName}}',
    save.playerName || '학생'
  );

  return (
    <div
      className="modal-backdrop campus-event-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="campus-event-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="dialog-card campus-event-card"
        style={{
          background:
            'linear-gradient(180deg, #fdf8ee 0%, #f5ebd5 100%)',
          border: '2px solid var(--brass)',
          boxShadow: '0 18px 44px rgba(18, 11, 6, 0.65), inset 0 0 0 1px rgba(201, 161, 85, 0.35)',
          padding: 15,
          maxWidth: 420,
          width: '100%',
        }}
      >
        <div
          className="campus-event-header"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div className="campus-event-header-meta" style={{ minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 5,
                marginBottom: 4,
              }}
            >
              <span
                className="campus-event-grade-pill"
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: event.accentColor,
                  color: '#fff8ea',
                  letterSpacing: '-0.01em',
                }}
              >
                {gradeLabel} 캠퍼스 이벤트
              </span>
              <span
                className="campus-event-location-pill"
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: 'rgba(133, 101, 44, 0.14)',
                  color: 'var(--ink-secondary)',
                  border: '1px solid rgba(133, 101, 44, 0.28)',
                }}
              >
                {event.locationTag}
              </span>
            </div>
            <h2
              id="campus-event-modal-title"
              className="campus-event-title"
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontSize: 17,
                lineHeight: 1.3,
                color: 'var(--ink-primary)',
              }}
            >
              {event.title}
            </h2>
          </div>
          <button
            type="button"
            className="campus-event-close-btn"
            aria-label="나중에 하기"
            onClick={onClose}
            style={{
              flexShrink: 0,
              width: 28,
              height: 28,
              borderRadius: '50%',
              border: '1px solid var(--parchment-border)',
              background: '#f8f0df',
              color: 'var(--ink-secondary)',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        <div
          className="campus-event-hero"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            padding: 10,
            marginBottom: 12,
            borderRadius: 13,
            background: 'rgba(255, 252, 244, 0.88)',
            border: '1px solid var(--parchment-border)',
          }}
        >
          <div
            className="campus-event-portrait-frame"
            style={{
              flexShrink: 0,
              width: 82,
              height: 98,
              borderRadius: 11,
              background: `radial-gradient(circle at 50% 35%, #fffdf7 0%, ${event.accentColor}22 100%)`,
              border: `1.5px solid ${event.accentColor}55`,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <img
              src={portraitSrc}
              alt={event.speakerName}
              className="campus-event-portrait"
              loading="lazy"
              decoding="async"
              style={{
                width: '96%',
                height: '96%',
                objectFit: 'contain',
                objectPosition: 'bottom center',
                filter: 'drop-shadow(0 3px 5px rgba(0, 0, 0, 0.24))',
              }}
            />
          </div>

          <div
            className="campus-event-speaker-panel"
            style={{ flex: 1, minWidth: 0 }}
          >
            <div
              className="campus-event-speaker-badge"
              style={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 5,
                marginBottom: 6,
                padding: '2px 9px',
                borderRadius: 999,
                background: event.accentColor,
                color: '#fff9ed',
              }}
            >
              <span
                className="campus-event-speaker-name"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {event.speakerName}
              </span>
              <span
                className="campus-event-speaker-title"
                style={{
                  fontSize: 10,
                  opacity: 0.9,
                }}
              >
                · {speakerTitle}
              </span>
            </div>
            <p
              className="campus-event-dialogue"
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontSize: 13.5,
                lineHeight: 1.56,
                color: 'var(--ink-primary)',
                wordBreak: 'keep-all',
              }}
            >
              “{formattedDialogue}”
            </p>
          </div>
        </div>

        <div
          className="campus-event-choices-label"
          style={{
            fontSize: 11,
            fontWeight: 800,
            color: 'var(--brass-dark)',
            marginBottom: 7,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>선택지를 고르면 30분 버프와 선물을 받습니다</span>
          <span style={{ fontWeight: 600, color: 'var(--ink-muted)' }}>
            {event.choices.length}택
          </span>
        </div>

        <div
          className="campus-event-choices"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {event.choices.map((choice, choiceIndex) => {
            const buff = CAMPUS_BUFF_DEFS[choice.buffId];
            return (
              <button
                key={`${event.id}-choice-${choiceIndex}`}
                type="button"
                className="campus-event-choice"
                onClick={() => onSelectChoice(event.id, choiceIndex)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '10px 11px',
                  borderRadius: 12,
                  border: '1.5px solid var(--parchment-border)',
                  borderLeft: `4px solid ${buff.accentColor}`,
                  background: '#fffdf8',
                  color: 'var(--ink-primary)',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(52, 38, 30, 0.08)',
                  transition: 'transform 0.1s ease, border-color 0.15s ease',
                }}
              >
                <div
                  className="campus-event-choice-top"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginBottom: 6,
                  }}
                >
                  <span
                    className="campus-event-choice-index"
                    style={{
                      flexShrink: 0,
                      width: 19,
                      height: 19,
                      borderRadius: '50%',
                      background: buff.accentColor,
                      color: '#fff9ed',
                      fontSize: 10.5,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {choiceIndex + 1}
                  </span>
                  <span
                    className="campus-event-choice-label"
                    style={{
                      fontSize: 13.5,
                      fontWeight: 800,
                      color: 'var(--ink-primary)',
                      lineHeight: 1.3,
                    }}
                  >
                    {choice.label}
                  </span>
                </div>

                <div
                  className="campus-event-buff-row"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 5,
                    marginBottom: 6,
                  }}
                >
                  <span
                    className="campus-event-buff-badge"
                    style={{
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: 999,
                      background: `${buff.accentColor}1a`,
                      color: buff.accentColor,
                      border: `1px solid ${buff.accentColor}44`,
                    }}
                  >
                    {buff.label} · 30분
                  </span>
                  <span
                    className="campus-event-buff-desc"
                    style={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {buff.description}
                  </span>
                </div>

                <div
                  className="campus-event-rewards"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 4,
                  }}
                >
                  {choice.gold > 0 && (
                    <span
                      className="campus-event-reward-chip campus-event-reward-gold"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: 6,
                        background: '#f8efd4',
                        color: '#7a5713',
                        border: '1px solid #e1c88b',
                      }}
                    >
                      🪙 +{choice.gold.toLocaleString()}G
                    </span>
                  )}
                  {choice.credits > 0 && (
                    <span
                      className="campus-event-reward-chip campus-event-reward-credits"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: 6,
                        background: '#ece8f7',
                        color: '#533d78',
                        border: '1px solid #cfc4e5',
                      }}
                    >
                      🎓 학점 +{choice.credits}
                    </span>
                  )}
                  {choice.scrolls !== undefined && choice.scrolls > 0 && (
                    <span
                      className="campus-event-reward-chip campus-event-reward-scrolls"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: 6,
                        background: '#f4e7da',
                        color: '#7b4620',
                        border: '1px solid #dfc1a3',
                      }}
                    >
                      📜 주문서 ×{choice.scrolls}
                    </span>
                  )}
                  {choice.petTreats !== undefined && choice.petTreats > 0 && (
                    <span
                      className="campus-event-reward-chip campus-event-reward-treats"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: 6,
                        background: '#e5f2e3',
                        color: '#2e6435',
                        border: '1px solid #b9d8b5',
                      }}
                    >
                      🍪 비스킷 ×{choice.petTreats}
                    </span>
                  )}
                  {choice.randomCardDrops !== undefined &&
                    choice.randomCardDrops > 0 && (
                      <span
                        className="campus-event-reward-chip campus-event-reward-cards"
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: '#e4eff7',
                          color: '#23557a',
                          border: '1px solid #b3d0e6',
                        }}
                      >
                        🃏 마물 카드 ×{choice.randomCardDrops}
                      </span>
                    )}
                  {choice.teacherAffinity &&
                    choice.teacherAffinity.amount > 0 && (
                      <span
                        className="campus-event-reward-chip campus-event-reward-affinity"
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: '#f9e6ec',
                          color: '#8f3051',
                          border: '1px solid #e7bccb',
                        }}
                      >
                        💗 {TEACHERS[choice.teacherAffinity.teacherId].name}{' '}
                        호감도 +{choice.teacherAffinity.amount}
                      </span>
                    )}
                </div>
              </button>
            );
          })}
        </div>

        <div
          className="campus-event-footer-hint"
          style={{
            marginTop: 10,
            textAlign: 'center',
            fontSize: 10.5,
            color: 'var(--ink-muted)',
          }}
        >
          모든 선택지는 불이익이 없으며, 같은 버프는 30분으로 새롭게 갱신됩니다.
        </div>
      </div>
    </div>
  );
};
