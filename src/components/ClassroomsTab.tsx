import React, { useState } from 'react';
import { ELEMENTS } from '../data/elements';
import { MATERIALS } from '../data/monsters';
import { SPELLS } from '../data/spells';
import { ALL_TEACHER_IDS, TEACHERS } from '../data/teachers';
import {
  getAffinityLevel,
  getLessonDurationSec,
  isSpellUnlocked,
} from '../engine/progression';
import type { ElementType, PlayerSaveState, TeacherId } from '../types/game';

interface ClassroomsTabProps {
  save: PlayerSaveState;
  onSelectLesson: (element: ElementType) => void;
  onGiftTeacher: (teacherId: TeacherId) => void;
  onUpgradeSpell: (spellId: string) => void;
}

export const ClassroomsTab: React.FC<ClassroomsTabProps> = ({
  save,
  onSelectLesson,
  onGiftTeacher,
  onUpgradeSpell,
}) => {
  const [selectedId, setSelectedId] = useState<TeacherId>(save.activeLesson.element);
  const [greetingIdx, setGreetingIdx] = useState(0);

  const teacher = TEACHERS[selectedId];
  const affinityPts = save.teacherAffinity[selectedId] ?? 0;
  const affinityLv = getAffinityLevel(affinityPts);
  const giftId = teacher.favoriteGiftId ?? 'mat_herb';
  const giftMat = MATERIALS[giftId];
  const giftHave = save.materials[giftId] ?? 0;

  const isElemTeacher = Boolean(teacher.element);
  const elem = teacher.element;
  const lessonLv = elem ? save.lessonLevels[elem] ?? 0 : 0;
  const isEnrolled = elem === save.activeLesson.element;
  const neededSec = elem ? getLessonDurationSec(elem, lessonLv) : 25;
  const progressPct = isEnrolled
    ? Math.min(100, (save.activeLesson.progressSec / Math.max(1, neededSec)) * 100)
    : 0;

  const teacherSpells = elem ? SPELLS.filter((s) => s.element === elem) : [];

  const handleSelectTeacher = (id: TeacherId) => {
    setSelectedId(id);
    setGreetingIdx((prev) => (prev + 1) % TEACHERS[id].greetings.length);
  };

  return (
    <>
      {/* Teacher Selector Strip */}
      <div className="section-card">
        <div className="section-heading">
          <h2 className="section-title">🏫 루미아 교직원 (7인)</h2>
          <span className="section-sub">학점 {save.credits}점</span>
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
                <img src={t.sprite} alt={t.name} />
                <span>
                  {t.element ? ELEMENTS[t.element].emoji : id === 'homeroom' ? '⭐' : id === 'headmaster' ? '🎩' : '📚'}{' '}
                  {t.name.replace(' 선생님', '').replace(' 교장', '').replace(' 사서', '')}
                </span>
                {studying && (
                  <span style={{ fontSize: 9, color: '#9c6817' }}>수강중</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Classroom Visual Banner */}
      <div
        className="teacher-hero-banner"
        style={{
          backgroundImage: `url(${
            selectedId === 'headmaster' || selectedId === 'homeroom'
              ? './assets/backgrounds/bg_courtyard.webp'
              : './assets/backgrounds/bg_classroom.webp'
          })`,
        }}
      >
        <img src={teacher.sprite} alt={teacher.name} className="teacher-portrait-lg" />
        <div className="teacher-speech-box">
          <div className="teacher-speech-name" style={{ color: teacher.accentColor }}>
            {teacher.name} · <span style={{ fontSize: 11, fontWeight: 500 }}>{teacher.title}</span>
          </div>
          <div className="teacher-speech-text">
            "{teacher.greetings[greetingIdx % teacher.greetings.length]}"
          </div>
          <div
            style={{
              marginTop: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              fontSize: 11,
              color: 'var(--ink-muted)',
            }}
          >
            <span>호감도 Lv.{affinityLv} ({affinityPts}/100)</span>
            <div style={{ display: 'flex', gap: 5 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '4px 8px', fontSize: 11 }}
                onClick={() =>
                  setGreetingIdx((prev) => (prev + 1) % teacher.greetings.length)
                }
              >
                💬 말 걸기
              </button>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '4px 8px', fontSize: 11 }}
                title={`${giftMat.name} 선물하기`}
                disabled={giftHave <= 0 || affinityPts >= 100}
                onClick={() => onGiftTeacher(selectedId)}
              >
                🎁 {giftMat.name} ({giftHave})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simultaneous Idle Lesson Control */}
      {isElemTeacher && elem && (
        <div className="section-card">
          <div className="section-heading">
            <h3 className="section-title">
              {ELEMENTS[elem].emoji} {teacher.lessonName} (Lv.{lessonLv}/10)
            </h3>
            <button
              type="button"
              className={isEnrolled ? 'btn-secondary active' : 'btn-primary'}
              onClick={() => onSelectLesson(elem)}
            >
              {isEnrolled ? '📖 현재 수강 중' : '이 교실 수업 듣기'}
            </button>
          </div>
          <p className="item-desc" style={{ margin: '0 0 8px' }}>
            {teacher.passiveDesc} · 전투와 동시에 자동 진행됩니다.
          </p>
          {isEnrolled && lessonLv < 10 && (
            <div>
              <div className="lesson-mini-top" style={{ marginBottom: 4 }}>
                <span>다음 수업 레벨까지</span>
                <span>
                  {Math.floor(save.activeLesson.progressSec)}초 / {neededSec}초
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

          {/* Spells taught in this classroom */}
          <div className="item-list" style={{ marginTop: 10 }}>
            {teacherSpells.map((sp) => {
              const unlocked = isSpellUnlocked(save, sp.id);
              const lv = save.spellLevels[sp.id] ?? 1;
              const creditCost = lv * 20;
              const scrollCost = lv >= 2 ? 2 : 1;
              const canUpgrade =
                unlocked &&
                lv < 3 &&
                save.credits >= creditCost &&
                (save.materials.item_scroll ?? 0) >= scrollCost;
              return (
                <div key={sp.id} className="item-row">
                  <img
                    src={sp.icon}
                    alt={sp.name}
                    className="rpg-icon sm"
                    style={{ opacity: unlocked ? 1 : 0.4 }}
                  />
                  <div className="item-info">
                    <div className="item-name-line">
                      <span>{sp.name}</span>
                      {unlocked ? (
                        <span className="grade-pill">Lv.{lv}</span>
                      ) : (
                        <span className="section-sub">수업 Lv.{sp.unlockLessonLv} 해금</span>
                      )}
                    </div>
                    <div className="item-desc">{sp.description}</div>
                  </div>
                  {unlocked && lv < 3 && (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ fontSize: 11, padding: '6px 8px' }}
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeSpell(sp.id)}
                    >
                      승급
                      <div style={{ fontSize: 9, fontWeight: 600 }}>
                        학점{creditCost}·주문서{scrollCost}
                      </div>
                    </button>
                  )}
                  {unlocked && lv >= 3 && (
                    <span className="grade-pill">MAX</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Teacher Affinity Stories */}
      <div className="section-card">
        <div className="section-heading">
          <h3 className="section-title">💌 선생님 호감도 기록</h3>
          <span className="section-sub">Lv.{affinityLv} / 5 해금</span>
        </div>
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
    </>
  );
};
