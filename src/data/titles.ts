export interface HonorTitleDef {
  id: string;
  achievementId: string;
  badge: string;
  name: string;
  accentColor: string;
  bonusLabel: string;
  matkFlat?: number;
  hpFlat?: number;
  defFlat?: number;
  mpFlat?: number;
  spdFlat?: number;
  matkPct?: number;
  hpPct?: number;
  allElemPct?: number;
  bossDmgPct?: number;
  originDmgPct?: number;
  originChargePct?: number;
  astralBindPct?: number;
  critRatePct?: number;
  critDmgPct?: number;
  reactionPct?: number;
  mpRegenFlat?: number;
}

export const HONOR_TITLES: HonorTitleDef[] = [
  {
    id: 'title_campus_guardian',
    achievementId: 'ach_kills_1000',
    badge: '🔥 캠퍼스 수호자',
    name: '캠퍼스 수호자',
    accentColor: '#b8432e',
    bonusLabel: '최대 HP +120 · 방어력 +12',
    hpFlat: 120,
    defFlat: 12,
  },
  {
    id: 'title_beloved_disciple',
    achievementId: 'ach_affinity_max',
    badge: '💌 은사들의 자랑',
    name: '은사들의 자랑',
    accentColor: '#9e4770',
    bonusLabel: '전체 마력 +3% · 최대 MP +45',
    matkPct: 3,
    mpFlat: 45,
  },
  {
    id: 'title_valedictorian',
    achievementId: 'ach_graduated',
    badge: '🎓 수석 졸업생',
    name: '루미아 수석 졸업생',
    accentColor: '#3a5985',
    bonusLabel: '전속성 피해 +5% · 마력 +18',
    allElemPct: 5,
    matkFlat: 18,
  },
  {
    id: 'title_chrono_challenger',
    achievementId: 'ach_tower_30',
    badge: '⏳ 시침의 도전자',
    name: '시침의 도전자',
    accentColor: '#9c681c',
    bonusLabel: '행동 속도 +6 · 보스 피해 +6%',
    spdFlat: 6,
    bossDmgPct: 6,
  },
  {
    id: 'title_clocktower_sovereign',
    achievementId: 'ach_tower_50',
    badge: '🏛️ 시계탑 지배자',
    name: '무한 시계탑의 지배자',
    accentColor: '#7a4b15',
    bonusLabel: '보스 피해 +12% · 오리진 충전 속도 +8%',
    bossDmgPct: 12,
    originChargePct: 8,
  },
  {
    id: 'title_eternal_transcendent',
    achievementId: 'ach_tower_75',
    badge: '🌌 영원회랑 초월자',
    name: '영원 회랑의 초월자',
    accentColor: '#56318c',
    bonusLabel: '전속성 피해 +10% · Tier-5 오리진 피해 +12%',
    allElemPct: 10,
    originDmgPct: 12,
  },
  {
    id: 'title_founder_heir',
    achievementId: 'ach_ch5_clear',
    badge: '✨ 창립자의 계승자',
    name: '창립자의 계승자',
    accentColor: '#6d359c',
    bonusLabel: '전체 마력 +5% · 최대 HP +6%',
    matkPct: 5,
    hpPct: 6,
  },
  {
    id: 'title_astral_tamer',
    achievementId: 'ach_awakened_pets_4',
    badge: '🐉 성좌 신수의 벗',
    name: '성좌 신수의 벗',
    accentColor: '#2d7a6e',
    bonusLabel: '4원소 해골 연쇄 +15% · 성좌 결박 피해 +10%',
    reactionPct: 15,
    astralBindPct: 10,
  },
  {
    id: 'title_abyss_archmage',
    achievementId: 'ach_mythic_gear_5',
    badge: '👑 심연 대마도사',
    name: '심연의 대마도사',
    accentColor: '#4c2c7a',
    bonusLabel: '전속성 피해 +8% · 치명타 확률 +4%p',
    allElemPct: 8,
    critRatePct: 4,
  },
  {
    id: 'title_mythic_artisan',
    achievementId: 'ach_enhance_10',
    badge: '⚒️ 별빛 세공 명장',
    name: '별빛 세공 명장',
    accentColor: '#8c5319',
    bonusLabel: '치명타 피해 +18%p · 방어력 +25',
    critDmgPct: 18,
    defFlat: 25,
  },
  {
    id: 'title_starlight_engraver',
    achievementId: 'ach_engraving_ss',
    badge: '💎 성좌 각인사',
    name: '성좌 각인사',
    accentColor: '#2b6cb0',
    bonusLabel: '치명타 확률 +3%p · 치명타 피해 +12%p',
    critRatePct: 3,
    critDmgPct: 12,
  },
  {
    id: 'title_grand_chronicler',
    achievementId: 'ach_codex_all',
    badge: '📖 명예 대백과 학자',
    name: '대도서관 명예 학자',
    accentColor: '#5c4573',
    bonusLabel: '전체 마력 +4% · 턴당 MP 회복 +6',
    matkPct: 4,
    mpRegenFlat: 6,
  },
  {
    id: 'title_demon_king_slayer',
    achievementId: 'ach_demon_king_slayer',
    badge: '👑 마왕 토벌 대영웅',
    name: '루미아의 구원자 · 마왕 토벌자',
    accentColor: '#7b1fa2',
    bonusLabel: '전체 마력 +8% · 전속성 피해 +12% · Tier-5 오리진 피해 +15%',
    matkPct: 8,
    allElemPct: 12,
    originDmgPct: 15,
  },
];

export const HONOR_TITLE_MAP: Record<string, HonorTitleDef> = Object.fromEntries(
  HONOR_TITLES.map((t) => [t.id, t])
);

export const HONOR_TITLE_BY_ACHIEVEMENT: Record<string, HonorTitleDef> = Object.fromEntries(
  HONOR_TITLES.map((t) => [t.achievementId, t])
);
