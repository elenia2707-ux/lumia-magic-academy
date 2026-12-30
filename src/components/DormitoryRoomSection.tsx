import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CLASSMATES, getClassmateSprite } from '../data/classmates';
import { PET_MAP } from '../data/pets';
import {
  DORM_ROOM_THEMES,
  DORM_ROOM_THEME_MAP,
  TROPHIES,
  TROPHY_MAP,
  computeTrophyBonuses,
  getEligibleTrophyIds,
  isDormRoomThemeUnlocked,
  normalizeUnlockedTrophyIds,
  type TrophyData,
  type TrophyRarity,
} from '../data/trophies';
import { getHeroPortraitSrc } from '../engine/assets';
import { pinUiAsset, prewarmStageAsset } from '../engine/vfxTexturePool';
import type { DormRoomThemeId, PlayerSaveState } from '../types/game';

interface DormitoryRoomSectionProps {
  save: PlayerSaveState;
  onClaimTrophies: (trophyIds?: string[]) => void;
  onChangeDormRoomTheme?: (themeId: DormRoomThemeId) => void;
}

type DormSpeaker = 'hero' | 'pet' | 'classmate';

const RARITY_META: Record<
  TrophyRarity,
  { label: string; color: string; bg: string; border: string; glow: string }
> = {
  bronze: {
    label: '동장',
    color: '#5f3c20',
    bg: 'linear-gradient(180deg, #f3e0c8 0%, #d9b489 100%)',
    border: '#a67446',
    glow: 'rgba(182, 128, 74, 0.35)',
  },
  silver: {
    label: '은장',
    color: '#34475a',
    bg: 'linear-gradient(180deg, #f2f6fb 0%, #cedae6 100%)',
    border: '#7d96ae',
    glow: 'rgba(148, 178, 206, 0.45)',
  },
  gold: {
    label: '금장',
    color: '#5e3d08',
    bg: 'linear-gradient(180deg, #fff5cc 0%, #e7be5e 100%)',
    border: '#c38c26',
    glow: 'rgba(235, 187, 74, 0.55)',
  },
  mythic: {
    label: '신화',
    color: '#4f1e6b',
    bg: 'linear-gradient(180deg, #fcedff 0%, #e0b8ff 50%, #f5d88c 100%)',
    border: '#9d62d9',
    glow: 'rgba(186, 124, 248, 0.6)',
  },
};

const HERO_LINES_BY_GRADE: Record<1 | 2 | 3 | 4, string[]> = {
  1: [
    '벽난로 앞에서 따뜻한 코코아 한 잔! 입학 첫날이 아직도 생생해.',
    '진열장에 첫 기념패를 올릴 때마다 진짜 마법학교 학생이 된 기분이야.',
    '오늘 배운 마법 노트를 다시 정리하고, 내일은 동기들이랑 뒷산에 가볼까?',
  ],
  2: [
    '2학년이 되니 방 안의 마도서도 두 배로 늘었어. 차근차근 다 읽어보자!',
    '방과후 서재에 햇살이 길게 들 때가 제일 좋아. 파트너와 복습하기 딱이지.',
    '시계탑 너머엔 아직 어떤 비밀이 숨어 있을까? 조금씩 실력이 붙는 느낌이야.',
  ],
  3: [
    '3년 동안 모은 추억과 트로피들이 반짝이네. 졸업시험도 절대 흔들리지 않겠어.',
    '모두가 함께 써 내려간 기록들이 이 방을 이렇게 따뜻하게 채워주고 있어.',
    '잠깐 숨을 돌리고 차 한 모금 마시면, 다시 앞으로 나아갈 힘이 솟아나.',
  ],
  4: [
    '별빛 심연과 마왕성까지 다녀온 뒤에도, 돌아올 기숙사 벽난로는 언제나 포근해.',
    '반짝이는 진열장을 보고 있으면 선생님들과 동기들 웃음소리가 들리는 것 같아.',
    '다음 원정 전까지는 잠시 지팡이를 내려놓고, 따뜻한 차와 함께 쉬어가자.',
  ],
};

function getGradeKey(grade: number): 1 | 2 | 3 | 4 {
  if (grade >= 4) return 4;
  if (grade === 3) return 3;
  if (grade === 2) return 2;
  return 1;
}

function getShortTrophyName(name: string): string {
  return name.length > 8 ? `${name.slice(0, 7)}…` : name;
}

function chunkShelves(items: TrophyData[], perShelf: number): TrophyData[][] {
  const shelves: TrophyData[][] = [];
  for (let i = 0; i < items.length; i += perShelf) {
    shelves.push(items.slice(i, i + perShelf));
  }
  return shelves;
}

const DORM_STYLES = `          .dorm-root {
            display: flex;
            flex-direction: column;
            gap: 10px;
            width: 100%;
          }

          .dorm-diorama-card {
            position: relative;
            border-radius: 14px;
            overflow: hidden;
            border: 2px solid var(--brass-dark);
            background: var(--wood-deep);
            box-shadow: 0 8px 20px rgba(24, 15, 9, 0.34), inset 0 1px 0 rgba(255, 232, 182, 0.32);
          }

          .dorm-diorama-stage {
            position: relative;
            height: 222px;
            width: 100%;
            background-size: cover;
            background-position: center;
            overflow: hidden;
          }

          .dorm-diorama-atmosphere {
            position: absolute;
            inset: 0;
            pointer-events: none;
          }

          .dorm-diorama-atmosphere.is-hearth {
            background:
              radial-gradient(circle at 22% 72%, rgba(255, 168, 72, 0.28) 0%, rgba(255, 120, 32, 0) 46%),
              linear-gradient(180deg, rgba(28, 17, 10, 0.32) 0%, rgba(28, 17, 10, 0.06) 45%, rgba(24, 14, 8, 0.62) 100%);
          }

          .dorm-diorama-atmosphere.is-study {
            background:
              radial-gradient(circle at 78% 18%, rgba(255, 238, 178, 0.3) 0%, rgba(255, 224, 130, 0) 48%),
              linear-gradient(180deg, rgba(38, 28, 16, 0.22) 0%, rgba(38, 28, 16, 0.04) 48%, rgba(26, 17, 11, 0.56) 100%);
          }

          .dorm-diorama-atmosphere.is-greenhouse {
            background:
              radial-gradient(circle at 26% 16%, rgba(188, 245, 198, 0.28) 0%, rgba(120, 200, 140, 0) 50%),
              radial-gradient(circle at 78% 28%, rgba(255, 244, 188, 0.22) 0%, rgba(255, 220, 140, 0) 45%),
              linear-gradient(180deg, rgba(20, 38, 24, 0.22) 0%, rgba(20, 38, 24, 0.04) 48%, rgba(14, 28, 18, 0.58) 100%);
          }

          .dorm-diorama-atmosphere.is-aetheria {
            background:
              radial-gradient(circle at 50% 10%, rgba(186, 232, 255, 0.34) 0%, rgba(130, 198, 255, 0) 55%),
              radial-gradient(circle at 80% 35%, rgba(255, 240, 206, 0.22) 0%, rgba(255, 220, 168, 0) 42%),
              linear-gradient(180deg, rgba(26, 46, 76, 0.2) 0%, rgba(32, 54, 88, 0.04) 50%, rgba(18, 30, 54, 0.56) 100%);
          }

          .dorm-diorama-atmosphere.is-starsea {
            background:
              radial-gradient(circle at 28% 18%, rgba(178, 144, 255, 0.3) 0%, rgba(108, 82, 210, 0) 52%),
              radial-gradient(circle at 76% 24%, rgba(114, 232, 255, 0.26) 0%, rgba(64, 178, 224, 0) 48%),
              linear-gradient(180deg, rgba(14, 16, 44, 0.3) 0%, rgba(18, 22, 56, 0.08) 48%, rgba(10, 12, 34, 0.64) 100%);
          }

          .dorm-room-topbar {
            position: relative;
            z-index: 4;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 5px;
            padding: 8px 9px 0;
          }

          .dorm-room-badge {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 3px 8px;
            border-radius: 999px;
            background: rgba(31, 21, 14, 0.9);
            border: 1px solid rgba(226, 197, 136, 0.55);
            color: #fae8bf;
            font-family: var(--font-serif);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: -0.02em;
          }

          .dorm-room-toggle {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 2px;
            padding: 2px;
            border-radius: 12px;
            background: rgba(29, 20, 14, 0.92);
            border: 1px solid rgba(201, 161, 85, 0.6);
          }

          .dorm-room-toggle-btn {
            border: none;
            background: transparent;
            color: #e6d5b7;
            font-size: 9.5px;
            font-weight: 700;
            padding: 3px 6px;
            border-radius: 999px;
            cursor: pointer;
            transition: background 0.18s ease, color 0.18s ease;
            white-space: nowrap;
          }

          .dorm-room-toggle-btn.is-locked {
            opacity: 0.58;
            cursor: not-allowed;
          }

          .dorm-room-toggle-btn.is-active {
            background: linear-gradient(180deg, #ecd08d 0%, #c6963e 100%);
            color: #23160c;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
          }

          .dorm-bubble-wrap {
            position: relative;
            z-index: 4;
            padding: 7px 10px 0;
            display: flex;
            justify-content: center;
          }

          .dorm-bubble-wrap.pos-pet {
            justify-content: flex-start;
          }

          .dorm-bubble-wrap.pos-classmate {
            justify-content: flex-end;
          }

          .dorm-speech-bubble {
            position: relative;
            max-width: 92%;
            padding: 7px 11px;
            border-radius: 12px;
            background: rgba(252, 246, 233, 0.94);
            border: 1.5px solid #b9934c;
            box-shadow: 0 4px 12px rgba(20, 12, 6, 0.28);
            color: var(--ink-primary);
            animation: dormBubblePop 0.22s ease;
          }

          .dorm-speech-bubble::after {
            content: '';
            position: absolute;
            bottom: -6px;
            width: 10px;
            height: 10px;
            background: rgba(252, 246, 233, 0.94);
            border-right: 1.5px solid #b9934c;
            border-bottom: 1.5px solid #b9934c;
            transform: rotate(45deg);
          }

          .dorm-bubble-wrap.pos-hero .dorm-speech-bubble::after {
            left: 50%;
            margin-left: -5px;
          }

          .dorm-bubble-wrap.pos-pet .dorm-speech-bubble::after {
            left: 44px;
          }

          .dorm-bubble-wrap.pos-classmate .dorm-speech-bubble::after {
            right: 44px;
          }

          .dorm-speech-head {
            display: flex;
            align-items: center;
            gap: 5px;
            margin-bottom: 2px;
          }

          .dorm-speech-name {
            font-family: var(--font-serif);
            font-size: 11px;
            font-weight: 700;
            color: #5b3b12;
          }

          .dorm-speech-role {
            font-size: 9.5px;
            font-weight: 600;
            color: var(--ink-muted);
          }

          .dorm-speech-text {
            font-size: 11px;
            line-height: 1.38;
            color: var(--ink-primary);
            word-break: keep-all;
          }

          .dorm-cast-row {
            position: absolute;
            left: 0;
            right: 0;
            bottom: 8px;
            z-index: 3;
            display: flex;
            align-items: flex-end;
            justify-content: space-around;
            padding: 0 10px;
            gap: 6px;
          }

          .dorm-actor-btn {
            position: relative;
            border: none;
            background: transparent;
            padding: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            cursor: pointer;
            transition: transform 0.16s ease;
            outline: none;
          }

          .dorm-actor-btn:hover {
            transform: translateY(-2px);
          }

          .dorm-actor-btn:active {
            transform: translateY(1px) scale(0.97);
          }

          .dorm-actor-sprite-wrap {
            position: relative;
            display: flex;
            align-items: flex-end;
            justify-content: center;
          }

          .dorm-actor-shadow {
            position: absolute;
            bottom: 1px;
            width: 68%;
            height: 11px;
            border-radius: 50%;
            background: radial-gradient(ellipse at center, rgba(16, 9, 4, 0.56) 0%, rgba(16, 9, 4, 0) 74%);
            pointer-events: none;
          }

          .dorm-actor-img {
            position: relative;
            z-index: 1;
            object-fit: contain;
          }

          .dorm-actor-btn.is-speaking .dorm-actor-img {
          }

          .dorm-actor-img.is-hero {
            width: 102px;
            height: 116px;
          }

          .dorm-actor-img.is-pet {
            width: 78px;
            height: 82px;
          }

          .dorm-actor-img.is-classmate {
            width: 88px;
            height: 104px;
          }

          .dorm-actor-tag {
            margin-top: 2px;
            padding: 1px 7px;
            border-radius: 999px;
            background: rgba(28, 19, 13, 0.78);
            border: 1px solid rgba(226, 197, 136, 0.48);
            color: #f8e8c6;
            font-size: 9.5px;
            font-weight: 700;
            white-space: nowrap;
          }

          .dorm-actor-btn.is-speaking .dorm-actor-tag {
            background: linear-gradient(180deg, #ecd08d 0%, #c1923d 100%);
            color: #21140b;
            border-color: #ffe8ad;
          }

          .dorm-empty-seat {
            width: 82px;
            height: 76px;
            margin-bottom: 4px;
            border-radius: 12px;
            border: 1.5px dashed rgba(235, 210, 158, 0.48);
            background: rgba(28, 19, 13, 0.36);
            color: #eedbb4;
            font-size: 9.5px;
            font-weight: 600;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            padding: 4px;
            gap: 2px;
            line-height: 1.25;
          }

          .dorm-diorama-hint {
            background: linear-gradient(180deg, #2d2017 0%, #231811 100%);
            border-top: 1px solid rgba(201, 161, 85, 0.45);
            color: #e2cfa8;
            font-size: 10px;
            text-align: center;
            padding: 4px 8px;
          }

          /* Middle Aura Banner */
          .dorm-aura-banner {
            display: flex;
            flex-direction: column;
            gap: 7px;
            padding: 9px 11px;
            border-radius: 12px;
            border: 1.5px solid #c39a4b;
            background: linear-gradient(180deg, #fffaf0 0%, #f1e3c4 100%);
            box-shadow: 0 3px 10px rgba(42, 26, 12, 0.12);
          }

          .dorm-aura-stats {
            font-family: var(--font-serif);
            font-size: 11.5px;
            font-weight: 700;
            color: #3a2614;
            text-align: center;
            line-height: 1.45;
            word-break: keep-all;
          }

          .dorm-claim-all-btn {
            width: 100%;
            border: 1.5px solid #8a5e13;
            border-radius: 10px;
            padding: 8px 12px;
            background: linear-gradient(180deg, #ffe391 0%, #dca437 100%);
            color: #2b1906;
            font-size: 12px;
            font-weight: 800;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            box-shadow: 0 3px 10px rgba(182, 128, 28, 0.34);
            animation: dormGoldPulse 2s ease-in-out infinite;
          }

          .dorm-claim-all-btn:active {
            transform: scale(0.98);
          }

          .dorm-claim-count {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 20px;
            height: 18px;
            padding: 0 5px;
            border-radius: 999px;
            background: #5a3408;
            color: #fff3cc;
            font-size: 10px;
            font-weight: 800;
          }

          /* Wooden Trophy Cabinet */
          .dorm-cabinet {
            position: relative;
            border-radius: 14px;
            padding: 10px 8px 12px;
            border: 3px solid #6b4728;
            background:
              linear-gradient(90deg, rgba(16, 9, 4, 0.45) 0%, rgba(16, 9, 4, 0) 6%, rgba(16, 9, 4, 0) 94%, rgba(16, 9, 4, 0.45) 100%),
              linear-gradient(180deg, #3c291d 0%, #2a1c13 55%, #22160e 100%);
            box-shadow:
              0 10px 22px rgba(20, 11, 5, 0.38),
              inset 0 2px 0 rgba(226, 197, 136, 0.25),
              inset 0 0 18px rgba(0, 0, 0, 0.52);
          }

          .dorm-cabinet-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 4px 8px;
            border-bottom: 1px solid rgba(201, 161, 85, 0.35);
            margin-bottom: 9px;
          }

          .dorm-cabinet-title {
            font-family: var(--font-serif);
            font-size: 13px;
            font-weight: 700;
            color: #f7e4b6;
            letter-spacing: -0.02em;
          }

          .dorm-cabinet-progress {
            font-size: 10.5px;
            font-weight: 700;
            color: #e4c686;
            padding: 2px 7px;
            border-radius: 999px;
            background: rgba(18, 11, 6, 0.6);
            border: 1px solid rgba(201, 161, 85, 0.4);
          }

          .dorm-shelves {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .dorm-shelf-row {
            position: relative;
            padding: 4px 3px 0;
          }

          .dorm-shelf-grid {
            display: grid;
            grid-template-columns: repeat(6, minmax(0, 1fr));
            gap: 4px;
            padding: 0 2px 4px;
            position: relative;
            z-index: 2;
          }

          .dorm-shelf-plank {
            height: 9px;
            border-radius: 2px 2px 4px 4px;
            background: linear-gradient(180deg, #986b3e 0%, #6f4a27 48%, #472d16 100%);
            border-top: 1px solid rgba(242, 206, 148, 0.42);
            box-shadow: 0 4px 7px rgba(0, 0, 0, 0.55);
          }

          .dorm-slot {
            position: relative;
            border-radius: 8px;
            padding: 4px 2px 3px;
            min-height: 70px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            gap: 2px;
            cursor: pointer;
            transition: transform 0.14s ease, box-shadow 0.14s ease;
          }

          .dorm-slot:active {
            transform: scale(0.95);
          }

          .dorm-slot.is-displayed {
            border: 1px solid rgba(235, 198, 108, 0.72);
            background: linear-gradient(180deg, rgba(255, 232, 164, 0.2) 0%, rgba(125, 84, 30, 0.34) 100%);
            box-shadow: inset 0 1px 6px rgba(255, 224, 140, 0.24), 0 2px 6px rgba(0, 0, 0, 0.32);
          }

          .dorm-slot.is-claimable {
            border: 1.5px dashed #ffd86b;
            background: linear-gradient(180deg, rgba(255, 224, 118, 0.34) 0%, rgba(158, 106, 20, 0.45) 100%);
            animation: dormSlotReady 1.6s ease-in-out infinite;
          }

          .dorm-slot.is-locked {
            border: 1px solid rgba(168, 140, 104, 0.24);
            background: rgba(18, 12, 8, 0.46);
          }

          .dorm-slot.is-selected {
            outline: 2px solid #ffe49b;
            outline-offset: 1px;
            z-index: 3;
          }

          .dorm-ready-badge {
            position: absolute;
            top: -8px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 4;
            padding: 1px 4px;
            border-radius: 999px;
            background: linear-gradient(180deg, #ffe37a 0%, #e19f1f 100%);
            border: 1px solid #724505;
            color: #2c1803;
            font-size: 7.5px;
            font-weight: 800;
            line-height: 1.15;
            white-space: nowrap;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.45);
            animation: dormBadgePulse 1.2s ease-in-out infinite;
          }

          .dorm-slot-icon-box {
            position: relative;
            width: 34px;
            height: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .dorm-slot-icon {
            width: 32px;
            height: 32px;
            object-fit: contain;
            border-radius: 5px;
          }

          .dorm-slot.is-displayed .dorm-slot-icon-box {
            box-shadow: 0 0 6px rgba(255, 224, 130, 0.4);
            border-radius: 6px;
          }

          .dorm-slot.is-locked .dorm-slot-icon {
            opacity: 0.24;
          }

          .dorm-slot-lock {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          }

          .dorm-slot-plaque {
            width: 100%;
            border-radius: 3px;
            padding: 1px 2px;
            font-size: 7.5px;
            font-weight: 700;
            line-height: 1.15;
            text-align: center;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }

          .dorm-slot.is-displayed .dorm-slot-plaque {
            background: linear-gradient(180deg, #fae094 0%, #c89438 100%);
            color: #261505;
            border: 0.5px solid #f7e6b2;
          }

          .dorm-slot.is-claimable .dorm-slot-plaque {
            background: linear-gradient(180deg, #fff1b8 0%, #e1aa3f 100%);
            color: #2f1b05;
          }

          .dorm-slot.is-locked .dorm-slot-plaque {
            background: rgba(60, 44, 31, 0.72);
            color: #ab977f;
            border: 0.5px solid rgba(130, 108, 82, 0.35);
          }

          .dorm-rarity-dot {
            position: absolute;
            top: 3px;
            right: 3px;
            width: 5px;
            height: 5px;
            border-radius: 50%;
            border: 0.5px solid rgba(255, 255, 255, 0.75);
          }

          /* Selected Trophy Inspection Plaque */
          .dorm-detail-card {
            display: flex;
            flex-direction: column;
            gap: 7px;
            padding: 10px 11px;
            border-radius: 12px;
            background: var(--parchment-card);
            border: 1.5px solid var(--parchment-border);
            box-shadow: 0 3px 8px rgba(40, 24, 12, 0.08);
          }

          .dorm-detail-top {
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .dorm-detail-icon-frame {
            flex-shrink: 0;
            width: 48px;
            height: 48px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1.5px solid var(--parchment-border);
          }

          .dorm-detail-icon-frame img {
            width: 40px;
            height: 40px;
            object-fit: contain;
          }

          .dorm-detail-icon-frame.is-locked img {
            opacity: 0.38;
            opacity: 0.35;
          }

          .dorm-detail-info {
            min-width: 0;
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 2px;
          }

          .dorm-detail-badges {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 4px;
          }

          .dorm-detail-chip {
            padding: 1px 6px;
            border-radius: 999px;
            font-size: 9.5px;
            font-weight: 700;
            border: 1px solid transparent;
          }

          .dorm-detail-name {
            font-family: var(--font-serif);
            font-size: 13px;
            font-weight: 700;
            color: var(--ink-primary);
            word-break: keep-all;
          }

          .dorm-detail-hint {
            font-size: 10.5px;
            color: var(--ink-secondary);
            line-height: 1.35;
            word-break: keep-all;
          }

          .dorm-detail-stats {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
          }

          .dorm-stat-pill {
            padding: 2px 7px;
            border-radius: 999px;
            background: var(--parchment-deep);
            border: 1px solid var(--parchment-border);
            font-size: 10px;
            font-weight: 700;
            color: #4f351c;
          }

          .dorm-detail-claim-btn {
            border: 1.5px solid #966816;
            border-radius: 8px;
            padding: 6px 10px;
            background: linear-gradient(180deg, #ffe28c 0%, #d89f31 100%);
            color: #291705;
            font-size: 11px;
            font-weight: 800;
            cursor: pointer;
          }

          @keyframes dormBubblePop {
            from {
              opacity: 0;
              transform: translateY(4px) scale(0.97);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          @keyframes dormBadgePulse {
            0%, 100% {
              transform: translateX(-50%) scale(1);
            }
            50% {
              transform: translateX(-50%) scale(1.07);
            }
          }

          @keyframes dormSlotReady {
            0%, 100% {
              box-shadow: 0 0 0 0 rgba(255, 214, 102, 0.35), inset 0 0 6px rgba(255, 224, 122, 0.35);
            }
            50% {
              box-shadow: 0 0 10px 2px rgba(255, 214, 102, 0.65), inset 0 0 10px rgba(255, 232, 150, 0.55);
            }
          }

          @keyframes dormGoldPulse {
            0%, 100% {
              box-shadow: 0 3px 10px rgba(182, 128, 28, 0.32);
            }
            50% {
              box-shadow: 0 3px 16px rgba(235, 180, 56, 0.62);
            }
          }`;

let dormStylesInjected = false;
function ensureDormStylesInjected(): void {
  if (dormStylesInjected || typeof document === 'undefined') return;
  dormStylesInjected = true;
  if (document.getElementById('lumia-dorm-styles')) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'lumia-dorm-styles';
  styleEl.textContent = DORM_STYLES;
  document.head.appendChild(styleEl);
}

export const DormitoryRoomSection: React.FC<DormitoryRoomSectionProps> = React.memo(
  ({ save, onClaimTrophies, onChangeDormRoomTheme }) => {
    const [localRoom, setLocalRoom] = useState<DormRoomThemeId>(() => save.dormRoomTheme ?? 'hearth');
    const [activeSpeaker, setActiveSpeaker] = useState<DormSpeaker>('hero');
    const [lineIndices, setLineIndices] = useState<Record<DormSpeaker, number>>({
      hero: 0,
      pet: 0,
      classmate: 0,
    });
    const [selectedTrophyId, setSelectedTrophyId] = useState<string | null>(null);

    const requestedRoom: DormRoomThemeId = onChangeDormRoomTheme
      ? save.dormRoomTheme ?? localRoom
      : localRoom;
    const room: DormRoomThemeId =
      DORM_ROOM_THEME_MAP[requestedRoom] && isDormRoomThemeUnlocked(save, requestedRoom)
        ? requestedRoom
        : 'hearth';
    const roomMeta = DORM_ROOM_THEME_MAP[room] ?? DORM_ROOM_THEME_MAP.hearth;

    useEffect(() => {
      prewarmStageAsset(`dorm_bg:${roomMeta.bg}`, roomMeta.bg);
      pinUiAsset(roomMeta.bg);
    }, [roomMeta.bg]);

    const handleSelectRoom = (themeId: DormRoomThemeId) => {
      if (!isDormRoomThemeUnlocked(save, themeId)) return;
      setLocalRoom(themeId);
      onChangeDormRoomTheme?.(themeId);
    };

    const gradeKey = getGradeKey(save.grade ?? 1);
    const heroPortraitSrc = useMemo(
      () => getHeroPortraitSrc(save.skinGrade, save.starterElement ?? 'fire'),
      [save.skinGrade, save.starterElement]
    );

    const mainPetId = save.activePetIds?.[0] ?? save.activePetId ?? null;
    const mainPet = mainPetId ? PET_MAP[mainPetId] ?? null : null;

    const strikerClassmate =
      save.activeStrikerClassmateId && CLASSMATES[save.activeStrikerClassmateId]
        ? CLASSMATES[save.activeStrikerClassmateId]
        : null;
    const strikerSpriteSrc = strikerClassmate
      ? getClassmateSprite(strikerClassmate.id, (save.grade ?? 1) >= 4)
      : null;

    const displayedIds = useMemo(
      () => normalizeUnlockedTrophyIds(save.unlockedTrophyIds),
      [save.unlockedTrophyIds]
    );
    const displayedSet = useMemo(() => new Set(displayedIds), [displayedIds]);

    const eligibleIds = useMemo(
      () =>
        getEligibleTrophyIds({
          starterElement: save.starterElement,
          grade: save.grade,
          completedStories: save.completedStories,
          monsterKills: save.monsterKills,
          infiniteTowerBestFloor: save.infiniteTowerBestFloor,
          bossRushBestWave: save.bossRushBestWave,
          ownedMonsterCards: save.ownedMonsterCards,
          unlockedConstellationNodes: save.unlockedConstellationNodes,
          foundingRelicLevels: save.foundingRelicLevels,
          classmateBondLevels: save.classmateBondLevels,
          ownedPets: save.ownedPets,
          goldFurnaceLevels: save.goldFurnaceLevels,
          starlightMasteryLv: save.starlightMasteryLv,
        } as PlayerSaveState),
      [
        save.starterElement,
        save.grade,
        save.completedStories,
        save.monsterKills,
        save.infiniteTowerBestFloor,
        save.bossRushBestWave,
        save.ownedMonsterCards,
        save.unlockedConstellationNodes,
        save.foundingRelicLevels,
        save.classmateBondLevels,
        save.ownedPets,
        save.goldFurnaceLevels,
        save.starlightMasteryLv,
      ]
    );
    const eligibleSet = useMemo(() => new Set(eligibleIds), [eligibleIds]);

    const claimableIds = useMemo(
      () => eligibleIds.filter((id) => !displayedSet.has(id)),
      [eligibleIds, displayedSet]
    );

    const bonuses = useMemo(
      () => computeTrophyBonuses({ unlockedTrophyIds: save.unlockedTrophyIds }),
      [save.unlockedTrophyIds]
    );
    const shelves = useMemo(() => chunkShelves(TROPHIES, 6), []);
    const [visibleShelfCount, setVisibleShelfCount] = useState(2);
    const visibleShelves = useMemo(
      () => shelves.slice(0, visibleShelfCount),
      [shelves, visibleShelfCount]
    );
    const hasMoreShelves = visibleShelfCount < shelves.length;
    const shelfSentinelRef = useRef<HTMLDivElement | null>(null);
    const expandAllShelves = useCallback(() => {
      setVisibleShelfCount(shelves.length);
    }, [shelves.length]);

    useEffect(() => {
      if (!hasMoreShelves) return;
      const el = shelfSentinelRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return;
      const rootEl = el.closest('.tab-content') as HTMLElement | null;
      const observer = new IntersectionObserver(
        (entries) => {
          if ((rootEl?.scrollTop ?? 0) <= 4) return;
          if (entries.some((e) => e.isIntersecting)) {
            setVisibleShelfCount((prev) => Math.min(shelves.length, prev + 3));
          }
        },
        { root: rootEl, rootMargin: '60px 0px' }
      );
      observer.observe(el);
      const onScroll = () => {
        if (!rootEl || rootEl.scrollTop <= 4) return;
        const er = el.getBoundingClientRect(); const rr = rootEl.getBoundingClientRect(); if (er.bottom >= rr.top - 180 && er.top <= rr.bottom + 180) {
          setVisibleShelfCount((prev) => Math.min(shelves.length, prev + 3));
        }
      };
      rootEl?.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        observer.disconnect();
        rootEl?.removeEventListener('scroll', onScroll);
      };
    }, [hasMoreShelves, shelves.length]);

    const doneAetheriaStart = save.completedStories.includes('ep_7_1');
    const doneAetheriaEnd = save.completedStories.includes('ep_7_7');
    const doneTirnanogStart = save.completedStories.includes('ep_9_1');
    const doneTirnanogEnd = save.completedStories.includes('ep_9_6');

    const heroLines = useMemo(() => {
      const base = [...HERO_LINES_BY_GRADE[gradeKey]];
      if (bonuses.displayedCount >= TROPHIES.length) {
        base.push(`진열장 ${TROPHIES.length}칸을 전부 채웠어! 루미아 최고의 전설 기숙사 완성이다!`);
      } else if (claimableIds.length > 0) {
        base.push(`새로 얻은 트로피가 ${claimableIds.length}개나 있어! 얼른 진열장에 올려두자.`);
      }
      if (room === 'study') {
        base.push('조용한 방과후 서재에서 책장을 넘기니 마음이 차분하게 가라앉아.');
      } else if (room === 'greenhouse') {
        base.push('유리온실 다과방에 가득한 허브티 향기! 비 오는 날에도 햇살처럼 포근해.');
      } else if (room === 'aetheria') {
        base.push('에테리아 천공 발코니 바람이 시원해. 구름 바다를 내려다보며 쉬기 딱 좋네.');
      } else if (room === 'starsea') {
        base.push('별바다 천문 라운지의 유리 돔 너머로 오로라와 은하 고래가 지나가는 게 보여!');
      }
      if (doneTirnanogEnd) {
        base.push(
          '티르 나 노그 사계절의 화관 왕좌까지 완주했어! 봄·여름·가을·겨울이 모두 우리 기숙사에 깃든 기분이야.'
        );
      } else if (doneTirnanogStart) {
        base.push(
          '안개 호수의 은빛 나루터를 건너 티르 나 노그에 다녀왔어! 반딧불이 버섯 숲이 정말 신비로웠지.'
        );
      } else if (doneAetheriaEnd) {
        base.push(
          '에테리아 천공 황궁까지 다녀오다니, 꿈처럼 찬란한 여정이었어. 그래도 돌아올 곳은 언제나 여기야.'
        );
        base.push(
          '구름 바다 위에서 본 오로라 빛깔을 수채화 일기에 가득 그려두었어. 다음에 또 같이 날아오르자!'
        );
      } else if (doneAetheriaStart) {
        base.push(
          '무지개 구름 선착장 너머 바람이 얼마나 포근하던지! 내일은 천공 제도의 더 높은 하늘로 떠나볼까?'
        );
      }
      return base;
    }, [
      gradeKey,
      bonuses.displayedCount,
      claimableIds.length,
      room,
      doneAetheriaStart,
      doneAetheriaEnd,
      doneTirnanogStart,
      doneTirnanogEnd,
    ]);

    const petLines = useMemo(() => {
      if (!mainPet) return [];
      const roomLine =
        room === 'hearth'
          ? '벽난로 옆 양탄자가 제일 따뜻해~ 잠깐만 여기서 웅크릴래!'
          : room === 'study'
            ? '서재 창가 햇살 냄새 좋다! 다음 모험 지도 같이 보자!'
            : room === 'greenhouse'
              ? '다과방 쿠키 냄새 솔솔 나~ 초록 잎사귀 사이에서 낮잠 자야지!'
              : room === 'aetheria'
                ? '천공 발코니 구름이 손에 닿을 것 같아! 바람도 달콤하고 시원해!'
                : '유리 수조 속 별 물고기가 반짝반짝 헤엄쳐! 나도 같이 둥실둥실~';
      const gradeLine =
        gradeKey >= 4
          ? '대마도사가 되어도 간식 시간은 절대 빼먹지 말기! 약속!'
          : '네가 트로피를 하나씩 모을 때마다 나도 꼬리가 저절로 흔들려!';
      const lines = [mainPet.speech, roomLine, gradeLine];
      if (doneTirnanogEnd) {
        lines.push('티르 나 노그 여왕님 화관도 멋졌지만, 네 옆에서 먹는 요정 마카롱이 최고야!');
      } else if (doneTirnanogStart) {
        lines.push('거대 버섯 숲 반딧불이들이 내 꼬리를 따라다니더라! 다음에도 꼭 같이 가자~');
      } else if (doneAetheriaEnd) {
        lines.push('천공 성좌의 바람도 시원했지만, 네 옆에서 먹는 간식이 세상에서 제일 달콤해!');
      } else if (doneAetheriaStart) {
        lines.push('에테리아 구름은 솜사탕 같았어! 얼른 다음 하늘 섬에도 놀러 가자~');
      }
      return lines;
    }, [mainPet, room, gradeKey, doneAetheriaStart, doneAetheriaEnd, doneTirnanogStart, doneTirnanogEnd]);

    const classmateLines = useMemo(() => {
      if (!strikerClassmate) return [];
      const lines = [...(strikerClassmate.gradeLines[gradeKey] ?? [])];
      if (doneTirnanogEnd) {
        const faeEndBanter: Record<string, string> = {
          leon: '티타니아 여왕의 사계절 왕좌까지 돌파했어! 이제 루미아 전설 연대기 맨 첫 장은 우리 이름이야!',
          yuna: '티르 나 노그 단풍 서고에서 얻은 고대 요정 문헌 정리 끝났어. 유리온실 다과방에서 같이 읽자.',
          toby: '요정여왕님 유리 다과회 마카롱 레시피 받아 왔어! 별바다 천문 라운지에서 파티하자!',
          fina: '사계절이 영원히 피어나는 화관처럼, 우리의 인연도 영원히 변치 않을 거야. 고마워!',
        };
        if (faeEndBanter[strikerClassmate.id]) lines.push(faeEndBanter[strikerClassmate.id]);
      } else if (doneTirnanogStart) {
        const faeStartBanter: Record<string, string> = {
          leon: '안개 호수 은빛 나루터 분위기 엄청나더라! 다음은 거대 버섯 숲이니까 든든하게 챙기자!',
          yuna: '요정계 티르 나 노그는 시간 흐름이 달라. 출발 전에 나침반이랑 장비 세팅을 한 번 더 확인해.',
          toby: '은빛 백조 배 타고 건널 때 물안개가 무지개빛으로 빛났어! 진짜 동화 속 같았지?',
          fina: '요정들의 하프 소리가 마음까지 포근하게 감싸줬어. 끝까지 함께 걸어가자, 파트너!',
        };
        if (faeStartBanter[strikerClassmate.id]) lines.push(faeStartBanter[strikerClassmate.id]);
      } else if (doneAetheriaEnd) {
        const endBanter: Record<string, string> = {
          leon: '천공 황궁에서 마주 본 오로라는 평생 못 잊을 거야. 우리 동기들, 정말 최고의 원정대지!',
          yuna: '에테리아에서 가져온 비취 서고 기록 정리 끝났어. 벽난로 앞에서 차 마시면서 같이 읽어볼래?',
          toby: '하늘고래 성운을 지날 때 들린 노랫소리가 아직 귓가에 맴돌아! 다음엔 다 같이 하늘 피크닉 가자!',
          fina: '영원히 지지 않을 것 같던 빛의 서약까지 완수했어. 이제는 모교에서 느긋하게 별을 세어보자.',
        };
        if (endBanter[strikerClassmate.id]) lines.push(endBanter[strikerClassmate.id]);
      } else if (doneAetheriaStart) {
        const startBanter: Record<string, string> = {
          leon: '에테리아 구름 선착장 바람이 상쾌했지? 다음 구역도 내가 선봉에 서서 길 열어줄게!',
          yuna: '부유석 항로의 기류 계산을 마쳐뒀어. 천공 원정 출발하기 전에 잠깐 확인해 줘.',
          toby: '구름 위의 솜사탕 바람이 엄청 간지러웠어! 내일도 간식 잔뜩 챙겨서 하늘로 출발하자!',
          fina: '거꾸로 솟아오르는 별비를 가까이서 보니 정말 아름다웠어. 더 높은 성소에도 꼭 함께 가자.',
        };
        if (startBanter[strikerClassmate.id]) lines.push(startBanter[strikerClassmate.id]);
      }
      return lines;
    }, [strikerClassmate, gradeKey, doneAetheriaStart, doneAetheriaEnd, doneTirnanogStart, doneTirnanogEnd]);

    const resolvedSpeaker: DormSpeaker =
      activeSpeaker === 'pet' && !mainPet
        ? 'hero'
        : activeSpeaker === 'classmate' && !strikerClassmate
          ? 'hero'
          : activeSpeaker;

    const currentDialogue = useMemo(() => {
      if (resolvedSpeaker === 'pet' && mainPet && petLines.length > 0) {
        return {
          name: mainPet.name,
          role: mainPet.species,
          text: petLines[lineIndices.pet % petLines.length],
        };
      }
      if (resolvedSpeaker === 'classmate' && strikerClassmate && classmateLines.length > 0) {
        return {
          name: strikerClassmate.name,
          role: gradeKey >= 4 ? strikerClassmate.gradPersonalityTag : strikerClassmate.personalityTag,
          text: classmateLines[lineIndices.classmate % classmateLines.length],
        };
      }
      return {
        name: save.playerName || '루미아 수련생',
        role: gradeKey >= 4 ? '졸업 대마도사' : `${gradeKey}학년 마법학생`,
        text: heroLines[lineIndices.hero % heroLines.length],
      };
    }, [
      resolvedSpeaker,
      mainPet,
      petLines,
      strikerClassmate,
      classmateLines,
      gradeKey,
      heroLines,
      lineIndices,
      save.playerName,
    ]);

    const handleCharacterTap = (speaker: DormSpeaker) => {
      if (resolvedSpeaker === speaker) {
        setLineIndices((curr) => ({ ...curr, [speaker]: curr[speaker] + 1 }));
      } else {
        setActiveSpeaker(speaker);
      }
    };

    const resolvedSelectedTrophy: TrophyData = useMemo(() => {
      if (selectedTrophyId && TROPHY_MAP[selectedTrophyId]) {
        return TROPHY_MAP[selectedTrophyId];
      }
      if (claimableIds.length > 0 && TROPHY_MAP[claimableIds[0]]) {
        return TROPHY_MAP[claimableIds[0]];
      }
      if (displayedIds.length > 0) {
        const lastDisplayed = displayedIds[displayedIds.length - 1];
        if (TROPHY_MAP[lastDisplayed]) return TROPHY_MAP[lastDisplayed];
      }
      return TROPHIES[0];
    }, [selectedTrophyId, claimableIds, displayedIds]);

    const handleSlotClick = (trophy: TrophyData) => {
      setSelectedTrophyId(trophy.id);
      if (eligibleSet.has(trophy.id) && !displayedSet.has(trophy.id)) {
        onClaimTrophies([trophy.id]);
      }
    };

    const selectedIsDisplayed = displayedSet.has(resolvedSelectedTrophy.id);
    const selectedIsClaimable =
      eligibleSet.has(resolvedSelectedTrophy.id) && !selectedIsDisplayed;
    const selectedRarity = RARITY_META[resolvedSelectedTrophy.rarity];

    ensureDormStylesInjected();

    return (
      <section className="dorm-root" aria-label="기숙사 방 및 트로피 진열장">

        {/* Top Watercolor Dormitory Diorama */}
        <div className="dorm-diorama-card">
          <div className="dorm-diorama-stage">
            <img
              src={roomMeta.bg}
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
              }}
            />
            <div className={`dorm-diorama-atmosphere is-${room}`} />

            <div className="dorm-room-topbar">
              <span className="dorm-room-badge">🏠 {roomMeta.badge}</span>
              <div className="dorm-room-toggle" role="group" aria-label="기숙사 배경 전환">
                {DORM_ROOM_THEMES.map((theme) => {
                  const unlocked = isDormRoomThemeUnlocked(save, theme.id);
                  const active = room === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      className={[
                        'dorm-room-toggle-btn',
                        active ? 'is-active' : '',
                        !unlocked ? 'is-locked' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      aria-pressed={active}
                      disabled={!unlocked}
                      title={unlocked ? theme.label : `🔒 ${theme.unlockHint}`}
                      onClick={() => handleSelectRoom(theme.id)}
                    >
                      {unlocked ? theme.label : `🔒 ${theme.label}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`dorm-bubble-wrap pos-${resolvedSpeaker}`}>
              <div
                key={`${resolvedSpeaker}-${lineIndices[resolvedSpeaker]}`}
                className="dorm-speech-bubble"
                role="status"
                aria-live="polite"
              >
                <div className="dorm-speech-head">
                  <span className="dorm-speech-name">{currentDialogue.name}</span>
                  <span className="dorm-speech-role">· {currentDialogue.role}</span>
                </div>
                <div className="dorm-speech-text">{currentDialogue.text}</div>
              </div>
            </div>

            <div className="dorm-cast-row">
              {/* Main Partner Pet */}
              {mainPet ? (
                <button
                  type="button"
                  className={`dorm-actor-btn ${resolvedSpeaker === 'pet' ? 'is-speaking' : ''}`}
                  onClick={() => handleCharacterTap('pet')}
                  aria-label={`${mainPet.name} 대화 보기`}
                >
                  <div className="dorm-actor-sprite-wrap">
                    <span className="dorm-actor-shadow" />
                    <img
                      src={mainPet.sprite}
                      alt={mainPet.name}
                      className="dorm-actor-img is-pet"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <span className="dorm-actor-tag">🐾 {mainPet.name}</span>
                </button>
              ) : (
                <div className="dorm-empty-seat">
                  <span>🐾</span>
                  <span>동행 환수<br />미배치</span>
                </div>
              )}

              {/* Hero */}
              <button
                type="button"
                className={`dorm-actor-btn ${resolvedSpeaker === 'hero' ? 'is-speaking' : ''}`}
                onClick={() => handleCharacterTap('hero')}
                aria-label={`${save.playerName || '주인공'} 대화 보기`}
              >
                <div className="dorm-actor-sprite-wrap">
                  <span className="dorm-actor-shadow" />
                  <img
                    src={heroPortraitSrc}
                    alt={save.playerName || '주인공'}
                    className="dorm-actor-img is-hero"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span className="dorm-actor-tag">
                  ✨ {save.playerName || '루미아 수련생'}
                </span>
              </button>

              {/* Active Striker Classmate */}
              {strikerClassmate && strikerSpriteSrc ? (
                <button
                  type="button"
                  className={`dorm-actor-btn ${resolvedSpeaker === 'classmate' ? 'is-speaking' : ''}`}
                  onClick={() => handleCharacterTap('classmate')}
                  aria-label={`${strikerClassmate.name} 대화 보기`}
                >
                  <div className="dorm-actor-sprite-wrap">
                    <span className="dorm-actor-shadow" />
                    <img
                      src={strikerSpriteSrc}
                      alt={strikerClassmate.name}
                      className="dorm-actor-img is-classmate"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <span className="dorm-actor-tag">🤝 {strikerClassmate.name}</span>
                </button>
              ) : (
                <div className="dorm-empty-seat">
                  <span>🤝</span>
                  <span>합동 동기<br />미배치</span>
                </div>
              )}
            </div>
          </div>

          <div className="dorm-diorama-hint">
            캐릭터를 탭하면 학년에 어울리는 일상 대화를 볼 수 있습니다.
          </div>
        </div>

        {/* Middle Aura Bonus Banner */}
        <div className="dorm-aura-banner">
          <div className="dorm-aura-stats">
            진열 {bonuses.displayedCount}/{TROPHIES.length} · 마력 +{bonuses.matkFlat.toLocaleString()} · HP +{bonuses.hpFlat.toLocaleString()} · 골드 +{bonuses.goldBonusPct}% · 학점 +{bonuses.creditBonusPct}%
          </div>
          {claimableIds.length > 0 && (
            <button
              type="button"
              className="dorm-claim-all-btn"
              onClick={() => onClaimTrophies(claimableIds)}
            >
              <span>🏆 달성 트로피 일괄 진열</span>
              <span className="dorm-claim-count">{claimableIds.length}</span>
            </button>
          )}
        </div>

        {/* Bottom 6-Shelf Wooden Trophy Cabinet (6x6 = 36) */}
        <div className="dorm-cabinet">
          <div className="dorm-cabinet-head">
            <span className="dorm-cabinet-title">🏆 루미아 명예 트로피 진열장</span>
            <span className="dorm-cabinet-progress">
              {bonuses.displayedCount} / {TROPHIES.length}
            </span>
          </div>

          <div className="dorm-shelves">
            {visibleShelves.map((shelfItems, shelfIndex) => (
              <div key={shelfIndex} className="dorm-shelf-row">
                <div className="dorm-shelf-grid">
                  {shelfItems.map((trophy) => {
                    const isDisplayed = displayedSet.has(trophy.id);
                    const isClaimable = eligibleSet.has(trophy.id) && !isDisplayed;
                    const isSelected = resolvedSelectedTrophy.id === trophy.id;
                    const rarityMeta = RARITY_META[trophy.rarity];

                    return (
                      <button
                        key={trophy.id}
                        type="button"
                        className={[
                          'dorm-slot',
                          isDisplayed ? 'is-displayed' : isClaimable ? 'is-claimable' : 'is-locked',
                          isSelected ? 'is-selected' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => handleSlotClick(trophy)}
                        aria-label={`${trophy.name} (${isDisplayed ? '진열 중' : isClaimable ? '진열 가능' : '잠김'})`}
                      >
                        {isClaimable && <span className="dorm-ready-badge">진열 가능!</span>}

                        <span
                          className="dorm-rarity-dot"
                          style={{
                            background: rarityMeta.border,
                            opacity: isDisplayed || isClaimable ? 1 : 0.35,
                          }}
                        />

                        <div className="dorm-slot-icon-box">
                          <img
                            src={trophy.iconSrc || trophy.icon}
                            alt={trophy.name}
                            className="dorm-slot-icon"
                            loading="lazy"
                            decoding="async"
                          />
                          {!isDisplayed && !isClaimable && (
                            <span className="dorm-slot-lock" aria-hidden="true">
                              🔒
                            </span>
                          )}
                        </div>

                        <div className="dorm-slot-plaque">{getShortTrophyName(trophy.name)}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="dorm-shelf-plank" aria-hidden="true" />
              </div>
            ))}
          </div>
          {hasMoreShelves && (
            <div
              ref={shelfSentinelRef}
              style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}
            >
              <button
                type="button"
                className="btn-secondary"
                style={{ fontSize: 11, padding: '5px 12px' }}
                onClick={expandAllShelves}
              >
                🏆 진열장 전체 선반 펼치기 ({visibleShelves.length * 6}/{TROPHIES.length})
              </button>
            </div>
          )}
        </div>

        {/* Selected Trophy Details */}
        <div className="dorm-detail-card">
          <div className="dorm-detail-top">
            <div
              className={`dorm-detail-icon-frame ${!selectedIsDisplayed && !selectedIsClaimable ? 'is-locked' : ''}`}
              style={{
                background: selectedIsDisplayed || selectedIsClaimable ? selectedRarity.bg : 'var(--parchment-deep)',
                borderColor: selectedIsDisplayed || selectedIsClaimable ? selectedRarity.border : 'var(--parchment-border)',
                boxShadow: selectedIsDisplayed ? `0 0 12px ${selectedRarity.glow}` : undefined,
              }}
            >
              <img
                src={resolvedSelectedTrophy.iconSrc || resolvedSelectedTrophy.icon}
                alt={resolvedSelectedTrophy.name}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="dorm-detail-info">
              <div className="dorm-detail-badges">
                <span
                  className="dorm-detail-chip"
                  style={{
                    background: selectedRarity.bg,
                    borderColor: selectedRarity.border,
                    color: selectedRarity.color,
                  }}
                >
                  {selectedRarity.label}
                </span>
                <span
                  className="dorm-detail-chip"
                  style={{
                    background: 'var(--parchment-deep)',
                    borderColor: 'var(--parchment-border)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  {resolvedSelectedTrophy.category}
                </span>
                <span
                  className="dorm-detail-chip"
                  style={{
                    background: selectedIsDisplayed
                      ? '#e5f2e0'
                      : selectedIsClaimable
                        ? '#fff1bf'
                        : '#ece4d6',
                    borderColor: selectedIsDisplayed
                      ? '#6d9b62'
                      : selectedIsClaimable
                        ? '#d09b2c'
                        : '#cbb793',
                    color: selectedIsDisplayed
                      ? '#2e5d24'
                      : selectedIsClaimable
                        ? '#6c4706'
                        : '#715e4d',
                  }}
                >
                  {selectedIsDisplayed ? '진열 중' : selectedIsClaimable ? '진열 가능!' : '🔒 미달성'}
                </span>
              </div>
              <div className="dorm-detail-name">{resolvedSelectedTrophy.name}</div>
              <div className="dorm-detail-hint">{resolvedSelectedTrophy.unlockHint}</div>
            </div>
          </div>

          <div className="dorm-detail-stats">
            {resolvedSelectedTrophy.matkFlat > 0 && (
              <span className="dorm-stat-pill">마력 +{resolvedSelectedTrophy.matkFlat}</span>
            )}
            {resolvedSelectedTrophy.hpFlat > 0 && (
              <span className="dorm-stat-pill">HP +{resolvedSelectedTrophy.hpFlat}</span>
            )}
            {resolvedSelectedTrophy.goldBonusPct > 0 && (
              <span className="dorm-stat-pill">골드 +{resolvedSelectedTrophy.goldBonusPct}%</span>
            )}
            {resolvedSelectedTrophy.creditBonusPct > 0 && (
              <span className="dorm-stat-pill">학점 +{resolvedSelectedTrophy.creditBonusPct}%</span>
            )}
          </div>

          {selectedIsClaimable && (
            <button
              type="button"
              className="dorm-detail-claim-btn"
              onClick={() => onClaimTrophies([resolvedSelectedTrophy.id])}
            >
              ✨ 이 트로피 진열하기
            </button>
          )}
        </div>
      </section>
    );
  }
);

DormitoryRoomSection.displayName = 'DormitoryRoomSection';
