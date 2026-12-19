import type { ElementType, StatusEffectId } from '../types/game';

export const ELEMENTS: Record<
  ElementType,
  {
    id: ElementType;
    label: string;
    emoji: string;
    beats: ElementType;
    weakTo: ElementType;
    color: string;
    softBg: string;
    borderColor: string;
    vfxGradient: string;
  }
> = {
  fire: {
    id: 'fire',
    label: '불꽃',
    emoji: '🔥',
    beats: 'ice',
    weakTo: 'lightning',
    color: '#b83c28',
    softBg: '#fae8e2',
    borderColor: '#d97757',
    vfxGradient:
      'radial-gradient(circle, rgba(255,155,70,0.85) 0%, rgba(196,52,32,0.35) 55%, transparent 75%)',
  },
  ice: {
    id: 'ice',
    label: '얼음',
    emoji: '❄️',
    beats: 'earth',
    weakTo: 'fire',
    color: '#2e6e9e',
    softBg: '#e4f0f8',
    borderColor: '#6da5cd',
    vfxGradient:
      'radial-gradient(circle, rgba(165,222,255,0.88) 0%, rgba(56,128,186,0.35) 55%, transparent 75%)',
  },
  earth: {
    id: 'earth',
    label: '대지',
    emoji: '🌿',
    beats: 'lightning',
    weakTo: 'ice',
    color: '#3e7a48',
    softBg: '#e6f2e5',
    borderColor: '#78ab7d',
    vfxGradient:
      'radial-gradient(circle, rgba(154,214,128,0.85) 0%, rgba(62,122,72,0.35) 55%, transparent 75%)',
  },
  lightning: {
    id: 'lightning',
    label: '번개',
    emoji: '⚡',
    beats: 'fire',
    weakTo: 'earth',
    color: '#a37517',
    softBg: '#f9f2da',
    borderColor: '#d4a63a',
    vfxGradient:
      'radial-gradient(circle, rgba(255,232,120,0.92) 0%, rgba(198,146,32,0.35) 55%, transparent 75%)',
  },
};

export const ELEMENT_ORDER: ElementType[] = ['fire', 'ice', 'earth', 'lightning'];

export function getElementMultiplier(
  attacker: ElementType,
  defender: ElementType
): { mult: number; relation: 'advantage' | 'disadvantage' | 'neutral' } {
  if (ELEMENTS[attacker].beats === defender) {
    return { mult: 1.35, relation: 'advantage' };
  }
  if (ELEMENTS[attacker].weakTo === defender) {
    return { mult: 0.75, relation: 'disadvantage' };
  }
  return { mult: 1.0, relation: 'neutral' };
}

export const STATUS_META: Record<
  StatusEffectId,
  { label: string; badge: string; color: string; desc: string }
> = {
  burn: { label: '화상', badge: '🔥', color: '#c84b2c', desc: '매 턴 지속 피해' },
  freeze: { label: '빙결', badge: '❄️', color: '#3983b8', desc: '행동 게이지 일시 정지' },
  slow_yellow: { label: '노란 해골', badge: '💀', color: '#c79b1e', desc: '민첩 감소(행동 둔화)' },
  atk_down_red: { label: '빨간 해골', badge: '💀', color: '#b53838', desc: '공격력 20% 감소' },
  def_down_blue: { label: '파란 해골', badge: '💀', color: '#356ea8', desc: '방어력 25% 감소' },
  blind_black: {
    label: '검은 해골',
    badge: '💀',
    color: '#3c3645',
    desc: '명중률 -22% · 공격력 -10%',
  },
  poison: { label: '중독', badge: '☠️', color: '#6b4796', desc: '매 턴 독 피해' },
  shock: { label: '감전', badge: '⚡', color: '#c48f18', desc: '받는 피해 +18%' },
  shield: { label: '보호막', badge: '🛡️', color: '#3b7ea8', desc: '피해 흡수' },
  haste: { label: '신속', badge: '✨', color: '#b88820', desc: '행동 속도 +25%' },
  astral_bind: {
    label: '성좌 결박',
    badge: '🌟',
    color: '#7640b5',
    desc: '오리진 결박 · 행동 정지 & 받는 피해 +20%',
  },
};
