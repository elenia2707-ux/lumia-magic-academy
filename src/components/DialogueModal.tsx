import React, { useState } from 'react';
import { ELEMENT_ORDER, ELEMENTS } from '../data/elements';
import { PET_MAP, STARTER_PET_BY_ELEMENT } from '../data/pets';
import { CLASSMATES, getClassmateSprite } from '../data/classmates';
import { TEACHERS } from '../data/teachers';
import { getHeroPortraitSrc } from '../engine/assets';
import type {
  ClassmateId,
  DialogueLine,
  ElementType,
  HeroSkinGrade,
  StoryEpisodeData,
} from '../types/game';

interface DialogueModalProps {
  story: StoryEpisodeData;
  lines: DialogueLine[];
  playerName: string;
  skinGrade: HeroSkinGrade;
  starterElement?: ElementType | null;
  activePet?: { name: string; sprite: string; speech: string } | null;
  showStarterPicker?: boolean;
  isUnread?: boolean;
  onFinish: () => void;
  onChooseStarter?: (element: ElementType) => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  story,
  lines,
  playerName,
  skinGrade,
  starterElement,
  activePet,
  showStarterPicker,
  isUnread = false,
  onFinish,
  onChooseStarter,
}) => {
  const [index, setIndex] = useState(0);
  const [skipArmed, setSkipArmed] = useState(false);

  const current = lines[Math.min(index, lines.length - 1)];
  const isLastLine = index >= lines.length - 1;
  const showingPicker = Boolean(showStarterPicker && isLastLine);
  const isPostGradStory = story.grade >= 4;

  const petName = activePet?.name ?? '파트너 펫';
  const formatText = (raw: string) =>
    raw
      .replaceAll('{{playerName}}', playerName || '신입생')
      .replaceAll('{{petName}}', petName);

  const getPortrait = (line: DialogueLine): string | null => {
    if (line.sprite) return line.sprite;
    if (line.speakerId === 'hero') {
      // Match story era naturally: Ch.4~Ch.6 post-graduation stories show 20yo Archmage regalia (skinGrade 4),
      // while Grade 1~3 school memories cap to the episode's school year so archive replays reflect each era!
      const effectiveSkin: HeroSkinGrade = isPostGradStory
        ? 4
        : (Math.min(skinGrade, Math.max(1, story.grade)) as HeroSkinGrade);
      return getHeroPortraitSrc(effectiveSkin, starterElement);
    }
    if (line.speakerId === 'pet') {
      return activePet?.sprite ?? './assets/pets/pet_fire_01.webp';
    }
    if (line.speakerId === 'raven' || line.speakerId === 'mystery') {
      return './assets/monsters/boss_masked_raven.webp';
    }
    if (line.speakerId === 'astra') {
      return './assets/monsters/boss_astra_dragon.webp';
    }
    if (line.speakerId === 'crow') {
      return './assets/monsters/boss_night_crow.webp';
    }
    if (line.speakerId === 'narrator') return null;
    if (line.speakerId in CLASSMATES) {
      return getClassmateSprite(line.speakerId as ClassmateId, isPostGradStory);
    }
    return TEACHERS[line.speakerId as keyof typeof TEACHERS]?.sprite ?? null;
  };

  const portrait = current ? getPortrait(current) : null;

  const handleAdvance = () => {
    if (showingPicker) return;
    setSkipArmed(false);
    if (index < lines.length - 1) {
      setIndex(index + 1);
    } else {
      onFinish();
    }
  };

  const handleSkipClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isUnread && !skipArmed) {
      setSkipArmed(true);
      return;
    }
    if (showStarterPicker) {
      setIndex(lines.length - 1);
      setSkipArmed(false);
    } else {
      onFinish();
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div
        className="vn-modal"
        style={{ backgroundImage: `url(${story.background})` }}
      >
        <div className="vn-header">
          <div>
            <div className="vn-ep-code">{story.code}</div>
            <div className="vn-ep-title">{story.title}</div>
          </div>
          {!showingPicker && (
            <button type="button" className="speed-pill" onClick={handleSkipClick}>
              {skipArmed ? '정말 건너뛰기 ⏭' : '건너뛰기 ⏭'}
            </button>
          )}
        </div>

        <div className="vn-speaker-stage">
          {portrait && (
            <img
              key={`${index}-${portrait}`}
              src={portrait}
              alt={current.speakerName}
              className="vn-portrait"
            />
          )}
        </div>

        {showingPicker && onChooseStarter ? (
          <div>
            <div
              className="vn-box"
              style={{ marginBottom: 8, padding: '10px 12px', cursor: 'default' }}
            >
              <div className="vn-nameplate">
                ✨ 적성 테스트 — 첫 속성 · 신입 교복 &amp; 파트너 펫 선택
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                선택한 속성에 맞춰 신입 교복·지팡이 색상과 1학년 파트너 펫이 함께 정해집니다!
              </div>
            </div>
            <div className="starter-grid">
              {ELEMENT_ORDER.map((el) => {
                const meta = ELEMENTS[el];
                const pet = PET_MAP[STARTER_PET_BY_ELEMENT[el]];
                return (
                  <button
                    key={el}
                    type="button"
                    className="starter-card"
                    style={{ borderColor: meta.borderColor }}
                    onClick={() => onChooseStarter(el)}
                  >
                    <img src={pet.sprite} alt={pet.name} />
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: meta.color,
                      }}
                    >
                      {meta.emoji} {meta.label} · {pet.name}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--ink-muted)' }}>
                      {pet.species} · {pet.passiveLabel}↑
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="vn-box" onClick={handleAdvance}>
            <div className="vn-box-top">
              <div className="vn-nameplate">
                {current ? formatText(current.speakerName) : ''}
              </div>
              <button
                type="button"
                className={`vn-thumb-skip ${skipArmed ? 'armed' : ''}`}
                onClick={handleSkipClick}
              >
                {skipArmed ? '한 번 더 탭 ⏭' : '건너뛰기 ⏭'}
              </button>
            </div>
            <div className="vn-text">{current ? formatText(current.text) : ''}</div>
            <div className="vn-footer">
              <span>
                {index + 1} / {lines.length}
              </span>
              <span style={{ fontWeight: 700, color: '#8f6523' }}>
                {isLastLine ? '완료하기 ▸' : '터치해서 계속 ▸'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
