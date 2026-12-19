export type PassiveSkillId =
  | 'passive_spell_amp'
  | 'passive_vitality'
  | 'passive_crit_insight'
  | 'passive_mana_flow'
  | 'passive_boss_slayer'
  | 'passive_arcane_overdrive';

export interface PassiveSkillData {
  id: PassiveSkillId;
  name: string;
  icon: string;
  unlockGrade: 1 | 2 | 3;
  maxLevel: number;
  shortTag: string;
  description: string;
  formatEffect: (lv: number) => string;
}

export const PASSIVE_SKILLS: PassiveSkillData[] = [
  {
    id: 'passive_spell_amp',
    name: '마력 증폭',
    icon: './assets/icons/spells/passive_spell_amp.webp',
    unlockGrade: 1,
    maxLevel: 30,
    shortTag: '주문력% · 마력',
    description: '마도서 영창 회로를 정교하게 다듬어 기본 마력과 최종 주문력(%)을 증폭시킵니다.',
    formatEffect: (lv) => `주문력 +${lv * 2}% · 마력 +${lv * 3}`,
  },
  {
    id: 'passive_vitality',
    name: '생명력 단련',
    icon: './assets/icons/spells/passive_vitality.webp',
    unlockGrade: 1,
    maxLevel: 30,
    shortTag: '최대 체력% · 방어',
    description: '자연의 생명 마력을 신체에 순환시켜 최대 체력(%)과 방어력을 단단히 높입니다.',
    formatEffect: (lv) => `최대 HP +${lv * 3}% · 방어 +${lv * 2}`,
  },
  {
    id: 'passive_crit_insight',
    name: '예리한 마안',
    icon: './assets/icons/spells/passive_crit_insight.webp',
    unlockGrade: 1,
    maxLevel: 20,
    shortTag: '치명타 확률 · 치명타 피해',
    description: '적의 마력 결점을 꿰뚫어 보아 치명타 확률과 치명타 피해 배율을 크게 끌어올립니다.',
    formatEffect: (lv) =>
      `치명타 확률 +${(lv * 1.2).toFixed(1).replace(/\.0$/, '')}%p · 치명타 피해 +${lv * 3}%p`,
  },
  {
    id: 'passive_mana_flow',
    name: '마력 순환 호흡',
    icon: './assets/icons/spells/passive_mana_flow.webp',
    unlockGrade: 1,
    maxLevel: 20,
    shortTag: '최대 MP% · 턴당 MP 회복',
    description: '호흡과 마력 맥동을 일치시켜 최대 MP를 늘리고 매 행동 턴마다 MP를 자동 회복합니다.',
    formatEffect: (lv) => `최대 MP +${lv * 4}% · 턴당 MP +${lv}`,
  },
  {
    id: 'passive_boss_slayer',
    name: '거수 토벌학',
    icon: './assets/icons/spells/passive_boss_slayer.webp',
    unlockGrade: 2,
    maxLevel: 20,
    shortTag: '보스 몬스터 피해%',
    description: '시험관·중간보스·시계탑 수호자 등 거대 보스를 상대로 주는 최종 피해량이 증가합니다.',
    formatEffect: (lv) =>
      `보스 대상 피해 +${(lv * 2.5).toFixed(1).replace(/\.0$/, '')}%`,
  },
  {
    id: 'passive_arcane_overdrive',
    name: '초월 영창 가속',
    icon: './assets/icons/spells/passive_arcane_overdrive.webp',
    unlockGrade: 3,
    maxLevel: 20,
    shortTag: '행동 속도% · 원소 연쇄 딜%',
    description: '시계탑의 시간 술식을 응용해 행동 속도와 4원소 해골 연쇄 폭발 피해량을 가속합니다.',
    formatEffect: (lv) =>
      `행동 속도 +${(lv * 1.5).toFixed(1).replace(/\.0$/, '')}% · 원소 연쇄 피해 +${lv * 3}%`,
  },
];

export const PASSIVE_MAP: Record<string, PassiveSkillData> = Object.fromEntries(
  PASSIVE_SKILLS.map((p) => [p.id, p])
);

export function getPassiveGradeCap(skill: PassiveSkillData, grade: number): number {
  if (grade < skill.unlockGrade) return 0;
  if (grade <= 1) return Math.min(skill.maxLevel, 10);
  if (grade === 2) return Math.min(skill.maxLevel, 20);
  return skill.maxLevel;
}

export function getPassiveUpgradeCost(
  skill: PassiveSkillData,
  currentLv: number
): {
  credits: number;
  gold: number;
  scrolls: number;
  isBreakthrough: boolean;
} {
  const lv = Math.max(0, Math.floor(currentLv));
  const nextLv = lv + 1;
  const tierMult = skill.unlockGrade >= 3 ? 1.35 : skill.unlockGrade === 2 ? 1.18 : 1.0;
  const isBreakthrough = nextLv % 10 === 0;
  return {
    credits: Math.round((10 + lv * 4) * tierMult),
    gold: Math.round((120 + lv * 85 + lv * lv * 10) * tierMult),
    scrolls: isBreakthrough ? Math.floor(nextLv / 10) : 0,
    isBreakthrough,
  };
}
