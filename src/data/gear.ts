import type { GearItemData, GearSetId, GearSlot } from '../types/game';

export const GEAR_ITEMS: GearItemData[] = [
  // ===== 1학년 지팡이 (4속성 완비) =====
  {
    id: 'staff_apprentice',
    name: '입학생 나무 지팡이',
    slot: 'staff',
    setId: 'set_g1_apprentice',
    grade: 1,
    icon: './assets/icons/items/staff_apprentice.webp',
    rarity: 'common',
    matk: 8,
    hp: 10,
    def: 0,
    spd: 1,
    costGold: 0,
    description: '루미아 입학식 때 지급되는 소박한 나무 지팡이. 노끈으로 작은 마력석이 묶여 있다.',
  },
  {
    id: 'staff_fire',
    name: '루비 불꽃 지팡이',
    slot: 'staff',
    setId: 'set_elemental_school',
    grade: 1,
    icon: './assets/icons/items/staff_fire.webp',
    rarity: 'rare',
    elementBonus: 'fire',
    elementPct: 18,
    matk: 24,
    hp: 20,
    def: 2,
    spd: 2,
    costGold: 260,
    costMaterialId: 'mat_crystal',
    costMaterialQty: 3,
    description: '카일라 선생님이 추천한 루비 지팡이. 불꽃 마법 위력을 18% 증폭한다.',
  },
  {
    id: 'staff_ice',
    name: '수정 얼음 지팡이',
    slot: 'staff',
    setId: 'set_elemental_school',
    grade: 1,
    icon: './assets/icons/items/staff_ice.webp',
    rarity: 'rare',
    elementBonus: 'ice',
    elementPct: 18,
    matk: 24,
    hp: 30,
    def: 5,
    spd: 2,
    costGold: 260,
    costMaterialId: 'mat_crystal',
    costMaterialQty: 3,
    description: '수정 동굴의 냉기를 담은 은빛 지팡이. 얼음 마법 위력을 18% 증폭한다.',
  },
  {
    id: 'staff_earth',
    name: '떡갈나무 대지 지팡이',
    slot: 'staff',
    setId: 'set_elemental_school',
    grade: 1,
    icon: './assets/icons/items/staff_earth.webp',
    rarity: 'rare',
    elementBonus: 'earth',
    elementPct: 18,
    matk: 23,
    hp: 42,
    def: 5,
    spd: 2,
    costGold: 260,
    costMaterialId: 'mat_herb',
    costMaterialQty: 4,
    description: '브람 선생님이 깎아준 단단한 떡갈나무 지팡이. 대지 마법 위력과 체력을 함께 높여준다.',
  },
  {
    id: 'staff_lightning',
    name: '구리 코일 번개 지팡이',
    slot: 'staff',
    setId: 'set_elemental_school',
    grade: 1,
    icon: './assets/icons/items/staff_lightning.webp',
    rarity: 'epic',
    elementBonus: 'lightning',
    elementPct: 22,
    matk: 34,
    hp: 25,
    def: 3,
    spd: 6,
    costGold: 520,
    costMaterialId: 'mat_crystal',
    costMaterialQty: 6,
    description: '제논 선생님의 시제품 번개 지팡이. 행동 속도와 번개 마법을 크게 강화한다.',
  },

  // ===== 1학년 방어구 / 장신구 =====
  {
    id: 'gear_robe',
    name: '루미아 정식 교복 코트',
    slot: 'robe',
    setId: 'set_g1_apprentice',
    grade: 1,
    icon: './assets/icons/items/gear_robe.webp',
    rarity: 'common',
    matk: 4,
    hp: 45,
    def: 6,
    spd: 0,
    costGold: 0,
    description: '단정하게 재단된 루미아 마법학교 1학년 기본 코트.',
  },
  {
    id: 'gear_hat',
    name: '별무늬 견습 고깔모자',
    slot: 'hat',
    setId: 'set_g1_apprentice',
    grade: 1,
    icon: './assets/icons/items/gear_hat.webp',
    rarity: 'rare',
    matk: 14,
    hp: 40,
    def: 6,
    spd: 2,
    costGold: 220,
    costMaterialId: 'mat_herb',
    costMaterialQty: 4,
    description: '금빛 별 자수가 수놓인 마법 모자. 마력 집중도를 높여준다.',
  },
  {
    id: 'gear_boots',
    name: '가죽 탐험 부츠',
    slot: 'boots',
    setId: 'set_g1_apprentice',
    grade: 1,
    icon: './assets/icons/items/gear_boots.webp',
    rarity: 'rare',
    matk: 6,
    hp: 55,
    def: 8,
    spd: 5,
    costGold: 240,
    costMaterialId: 'mat_herb',
    costMaterialQty: 4,
    description: '뒷산과 안개 숲을 오래 걸어도 발이 편한 튼튼한 가죽 부츠.',
  },
  {
    id: 'gear_brooch',
    name: '황금 별빛 학교 메달',
    slot: 'accessory',
    setId: 'set_g1_apprentice',
    grade: 1,
    icon: './assets/icons/items/gear_brooch.webp',
    rarity: 'epic',
    elementBonus: 'earth',
    elementPct: 18,
    matk: 20,
    hp: 95,
    def: 12,
    spd: 4,
    costGold: 600,
    costMaterialId: 'item_scroll',
    costMaterialQty: 4,
    description: '우수한 1학년 학생에게 허락되는 루미아 황금 메달. 대지 마법과 생존력을 크게 올려준다.',
  },
  {
    id: 'item_grimoire',
    name: '고대 4원소 마도서',
    slot: 'accessory',
    setId: 'set_elemental_school',
    grade: 1,
    icon: './assets/icons/items/item_grimoire.webp',
    rarity: 'epic',
    matk: 30,
    hp: 75,
    def: 10,
    spd: 5,
    costGold: 780,
    costMaterialId: 'item_scroll',
    costMaterialQty: 6,
    description: '미리암 사서가 추천한 고대 입문서. 네 원소 모두의 마력을 고르게 끌어올린다.',
  },

  // ===== 2학년 중급 보석 지팡이 4속성 =====
  {
    id: 'staff_g2_fire',
    name: '홍옥 폭염 보석 지팡이',
    slot: 'staff',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/staff_g2_fire.webp',
    rarity: 'epic',
    elementBonus: 'fire',
    elementPct: 28,
    matk: 58,
    hp: 55,
    def: 7,
    spd: 5,
    costGold: 1350,
    costMaterialId: 'mat_rune_shard',
    costMaterialQty: 6,
    description: '2학년 중급 불꽃 마법사를 위한 홍옥 지팡이. 화염 폭풍의 화력을 폭발적으로 끌어올린다.',
  },
  {
    id: 'staff_g2_ice',
    name: '달빛 빙정 보석 지팡이',
    slot: 'staff',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/staff_g2_ice.webp',
    rarity: 'epic',
    elementBonus: 'ice',
    elementPct: 28,
    matk: 56,
    hp: 72,
    def: 11,
    spd: 5,
    costGold: 1350,
    costMaterialId: 'mat_moon_dew',
    costMaterialQty: 6,
    description: '얼어붙은 호수의 달빛 결정을 깎아 박은 중급 지팡이. 냉기 마력과 방어력이 뛰어나다.',
  },
  {
    id: 'staff_g2_earth',
    name: '비취 세계수 지팡이',
    slot: 'staff',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/staff_g2_earth.webp',
    rarity: 'epic',
    elementBonus: 'earth',
    elementPct: 28,
    matk: 54,
    hp: 110,
    def: 13,
    spd: 4,
    costGold: 1350,
    costMaterialId: 'mat_moon_dew',
    costMaterialQty: 6,
    description: '버려진 온실의 고목과 비취로 만든 중급 지팡이. 대지 술식과 회복량을 크게 늘려준다.',
  },
  {
    id: 'staff_g2_lightning',
    name: '황동 룬 번개 지팡이',
    slot: 'staff',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/staff_g2_lightning.webp',
    rarity: 'epic',
    elementBonus: 'lightning',
    elementPct: 28,
    matk: 60,
    hp: 58,
    def: 8,
    spd: 10,
    costGold: 1450,
    costMaterialId: 'mat_rune_shard',
    costMaterialQty: 7,
    description: '제논과 레이븐의 옛 설계를 개량한 2학년 룬 지팡이. 압도적인 속도로 번개를 쏟아낸다.',
  },

  // ===== 2학년 중급 실전 장비 세트 =====
  {
    id: 'gear_g2_robe',
    name: '2학년 중급 실전 코트',
    slot: 'robe',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/gear_g2_robe.webp',
    rarity: 'epic',
    matk: 26,
    hp: 155,
    def: 20,
    spd: 4,
    costGold: 1200,
    costMaterialId: 'mat_rune_shard',
    costMaterialQty: 5,
    description: '결계 조사에 나서는 2학년을 위해 마력 저항 실로 짠 중급 실전 코트.',
  },
  {
    id: 'gear_g2_hat',
    name: '별빛 서클릿 모자',
    slot: 'hat',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/gear_g2_hat.webp',
    rarity: 'epic',
    matk: 34,
    hp: 110,
    def: 14,
    spd: 5,
    costGold: 1150,
    costMaterialId: 'mat_moon_dew',
    costMaterialQty: 5,
    description: '도서관 지하 룬 문양이 새겨진 2학년 마법사 모자. 깊은 집중력을 부여한다.',
  },
  {
    id: 'gear_g2_boots',
    name: '서리바람 룬 부츠',
    slot: 'boots',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/gear_g2_boots.webp',
    rarity: 'epic',
    matk: 18,
    hp: 120,
    def: 16,
    spd: 11,
    costGold: 1150,
    costMaterialId: 'mat_moon_dew',
    costMaterialQty: 5,
    description: '빙판과 덩굴 숲에서도 미끄러지지 않도록 룬을 새긴 2학년 고급 부츠.',
  },
  {
    id: 'gear_g2_crest',
    name: '시계탑 별빛 문장',
    slot: 'accessory',
    setId: 'set_g2_warden',
    grade: 2,
    icon: './assets/icons/items/gear_g2_crest.webp',
    rarity: 'epic',
    matk: 48,
    hp: 180,
    def: 20,
    spd: 9,
    costGold: 1900,
    costMaterialId: 'mat_rune_shard',
    costMaterialQty: 8,
    description: '시계탑 결계석의 공명을 담은 2학년 명예 문장. 모든 능력치를 비약적으로 끌어올린다.',
  },

  // ===== 🎓 3학년 졸업반 전설 아스트라 지팡이 4속성 =====
  {
    id: 'staff_g3_fire',
    name: '아스트라 태양 홍염 지팡이',
    slot: 'staff',
    setId: 'set_g3_astral',
    grade: 3,
    icon: './assets/icons/items/staff_g3_fire.webp',
    rarity: 'epic',
    elementBonus: 'fire',
    elementPct: 38,
    matk: 122,
    hp: 125,
    def: 16,
    spd: 12,
    costGold: 4200,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 8,
    description: '별빛 결정과 태양핵을 벼려낸 3학년 졸업반 불꽃 지팡이. 메테오 스트라이크의 화력을 극대화한다.',
  },
  {
    id: 'staff_g3_ice',
    name: '아스트라 은하 빙정 지팡이',
    slot: 'staff',
    setId: 'set_g3_astral',
    grade: 3,
    icon: './assets/icons/items/staff_g3_ice.webp',
    rarity: 'epic',
    elementBonus: 'ice',
    elementPct: 38,
    matk: 118,
    hp: 155,
    def: 22,
    spd: 12,
    costGold: 4200,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 8,
    description: '은하수의 서릿발을 결정화한 3학년 얼음 지팡이. 절대영도의 빙결 제어력과 방어력이 압도적이다.',
  },
  {
    id: 'staff_g3_earth',
    name: '아스트라 성수 대지 지팡이',
    slot: 'staff',
    setId: 'set_g3_clockwork',
    grade: 3,
    icon: './assets/icons/items/staff_g3_earth.webp',
    rarity: 'epic',
    elementBonus: 'earth',
    elementPct: 38,
    matk: 115,
    hp: 230,
    def: 26,
    spd: 10,
    costGold: 4200,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 8,
    description: '시계탑 뿌리를 지탱하는 고대 성수의 가지로 깎은 지팡이. 가이아의 분노와 치유력을 극한으로 높인다.',
  },
  {
    id: 'staff_g3_lightning',
    name: '아스트라 천명 번개 지팡이',
    slot: 'staff',
    setId: 'set_g3_clockwork',
    grade: 3,
    icon: './assets/icons/items/staff_g3_lightning.webp',
    rarity: 'epic',
    elementBonus: 'lightning',
    elementPct: 38,
    matk: 126,
    hp: 130,
    def: 18,
    spd: 19,
    costGold: 4400,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 9,
    description: '제논과 레이븐이 합작해 완성한 궁극의 마도공학 지팡이. 천둥신의 심판을 번개처럼 내리꽂는다.',
  },

  // ===== 🎓 3학년 졸업반 대마도사 전설 장비 세트 =====
  {
    id: 'gear_g3_robe',
    name: '3학년 대마도사 정복 코트',
    slot: 'robe',
    setId: 'set_g3_astral',
    grade: 3,
    icon: './assets/icons/items/gear_g3_robe.webp',
    rarity: 'epic',
    matk: 64,
    hp: 340,
    def: 42,
    spd: 10,
    costGold: 3800,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 7,
    description: '루미아 최우수 3학년에게만 수여되는 은하 자수 정복 코트. 강력한 마력 결계가 깃들어 있다.',
  },
  {
    id: 'gear_g3_hat',
    name: '별빛 천문관 모자',
    slot: 'hat',
    setId: 'set_g3_astral',
    grade: 3,
    icon: './assets/icons/items/gear_g3_hat.webp',
    rarity: 'epic',
    matk: 76,
    hp: 240,
    def: 30,
    spd: 12,
    costGold: 3600,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 7,
    description: '별빛 천문대의 성좌가 수놓아진 3학년 고급 모자. 궁극 마법의 집중력을 완벽히 끌어올린다.',
  },
  {
    id: 'gear_g3_boots',
    name: '시공 도약 태엽 부츠',
    slot: 'boots',
    setId: 'set_g3_clockwork',
    grade: 3,
    icon: './assets/icons/items/gear_g3_boots.webp',
    rarity: 'epic',
    matk: 44,
    hp: 260,
    def: 34,
    spd: 22,
    costGold: 3600,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 7,
    description: '고대 시계탑의 황금 태엽을 굽에 박아 넣은 전설 부츠. 전투 템포가 비약적으로 빨라진다.',
  },
  {
    id: 'gear_g3_crest',
    name: '아스트라 수호룡의 인장',
    slot: 'accessory',
    setId: 'set_g3_astral',
    grade: 3,
    icon: './assets/icons/items/gear_g3_crest.webp',
    rarity: 'epic',
    matk: 105,
    hp: 420,
    def: 44,
    spd: 18,
    costGold: 5600,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 10,
    description: '별빛 수호룡 아스트라의 비늘 조각을 품은 루미아 최고 영예의 졸업 인장.',
  },

  // ===== 🌌 졸업생 전용 [4-1 별빛 심연의 서고] 창세 신화 장비 세트 (Grade 4 Mythic) =====
  {
    id: 'staff_g4_abyss_astra',
    name: '성좌의 심연 아스트라 지팡이',
    slot: 'staff',
    setId: 'set_g4_abyss',
    grade: 4,
    icon: './assets/icons/items/staff_g4_abyss_astra.webp',
    rarity: 'mythic',
    allElementPct: 44,
    matk: 185,
    hp: 260,
    def: 30,
    spd: 24,
    costGold: 64000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 16,
    description:
      '별빛 심연의 서고 최심부에서 벼려낸 졸업생 전용 신화 지팡이. 4원소 모든 마법과 Tier-5 오리진 위력을 +44% 동시에 증폭한다.',
  },
  {
    id: 'gear_g4_abyss_robe',
    name: '별빛 심연 대마도사 예복',
    slot: 'robe',
    setId: 'set_g4_abyss',
    grade: 4,
    icon: './assets/icons/items/gear_g4_abyss_robe.webp',
    rarity: 'mythic',
    matk: 98,
    hp: 560,
    def: 68,
    spd: 16,
    costGold: 48000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 14,
    description:
      '은하수 성운을 수놓은 졸업생 수석 대마도사의 심연 예복. 무한 시계탑 고층의 맹공을 우아하게 흘려보낸다.',
  },
  {
    id: 'gear_g4_abyss_crown',
    name: '영원의 성좌 티아라 관모',
    slot: 'hat',
    setId: 'set_g4_abyss',
    grade: 4,
    icon: './assets/icons/items/gear_g4_abyss_crown.webp',
    rarity: 'mythic',
    allElementPct: 8,
    matk: 118,
    hp: 390,
    def: 48,
    spd: 18,
    costGold: 46000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 14,
    description:
      '황금 황도 12궁의 성좌 고리가 공명하는 신화 관모. 착용자의 마력 집중과 4원소 조율(+8%)을 극한으로 끌어올린다.',
  },
  {
    id: 'gear_g4_abyss_boots',
    name: '시간 여행자의 성좌 부츠',
    slot: 'boots',
    setId: 'set_g4_abyss',
    grade: 4,
    icon: './assets/icons/items/gear_g4_abyss_boots.webp',
    rarity: 'mythic',
    matk: 74,
    hp: 410,
    def: 52,
    spd: 34,
    costGold: 46000,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 14,
    description:
      '시간의 날개와 별빛 태엽이 맞물린 심연 신화 부츠. 차원을 가로지르는 영창 속도를 선사한다.',
  },
  {
    id: 'gear_g4_abyss_seal',
    name: '창세의 별빛 혼천의 인장',
    slot: 'accessory',
    setId: 'set_g4_abyss',
    grade: 4,
    icon: './assets/icons/items/gear_g4_abyss_seal.webp',
    rarity: 'mythic',
    allElementPct: 12,
    matk: 162,
    hp: 640,
    def: 68,
    spd: 26,
    costGold: 68000,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 18,
    description:
      '루미아 창립 대마도사의 별빛 혼천의 인장. 착용 시 전 속성 피해 +12%와 압도적인 신화 마력을 부여한다.',
  },

  // ===== 🌑 v7.0 마왕성·성식 일식군주 최종 신화 장비 세트 (Grade 4 Eclipse Mythic) =====
  {
    id: 'staff_g4_eclipse_sovereign',
    name: '성식 일식군주의 대마도장',
    slot: 'staff',
    setId: 'set_g4_eclipse',
    grade: 4,
    icon: './assets/icons/items/staff_g4_eclipse_sovereign.webp',
    rarity: 'mythic',
    allElementPct: 50,
    matk: 215,
    hp: 300,
    def: 36,
    spd: 28,
    costGold: 110000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 24,
    description:
      '칠흑 성식과 창세의 별빛이 하나로 맞물린 최종 신화 지팡이. 4원소 모든 마법과 Tier-5 오리진 위력을 +50% 증폭한다.',
  },
  {
    id: 'gear_g4_eclipse_robe',
    name: '칠흑 일식 대마도사 성의',
    slot: 'robe',
    setId: 'set_g4_eclipse',
    grade: 4,
    icon: './assets/icons/items/gear_g4_eclipse_robe.webp',
    rarity: 'mythic',
    matk: 118,
    hp: 660,
    def: 80,
    spd: 20,
    costGold: 85000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 20,
    description:
      '개기일식의 코로나와 은하수 성운을 직조한 최종 신화 예복. 마왕성 결전과 보스 러시의 격렬한 맹공을 받아낸다.',
  },
  {
    id: 'gear_g4_eclipse_crown',
    name: '성식 황혼의 성좌 관모',
    slot: 'hat',
    setId: 'set_g4_eclipse',
    grade: 4,
    icon: './assets/icons/items/gear_g4_eclipse_crown.webp',
    rarity: 'mythic',
    allElementPct: 12,
    matk: 138,
    hp: 450,
    def: 56,
    spd: 22,
    costGold: 82000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 22,
    description:
      '성식된 태양 고리와 별자리 티아라가 공명하는 최종 신화 관모. 전 속성 피해 +12%와 압도적인 마력 집중을 부여한다.',
  },
  {
    id: 'gear_g4_eclipse_boots',
    name: '일식 시공의 태엽 성화',
    slot: 'boots',
    setId: 'set_g4_eclipse',
    grade: 4,
    icon: './assets/icons/items/gear_g4_eclipse_boots.webp',
    rarity: 'mythic',
    matk: 90,
    hp: 480,
    def: 62,
    spd: 40,
    costGold: 82000,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 22,
    description:
      '시간의 틈새 회랑을 가르는 최종 신화 태엽 부츠. 극한으로 끌어올린 영창 속도와 기동력을 선사한다.',
  },
  {
    id: 'gear_g4_eclipse_ring',
    name: '종언 성식의 혼천의 반지',
    slot: 'accessory',
    setId: 'set_g4_eclipse',
    grade: 4,
    icon: './assets/icons/items/gear_g4_eclipse_ring.webp',
    rarity: 'mythic',
    allElementPct: 16,
    matk: 188,
    hp: 740,
    def: 80,
    spd: 30,
    costGold: 120000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 28,
    description:
      '성식의 권능과 창세의 궤도를 한 손에 품은 최종 신화 반지. 전 속성 피해 +16%와 절정의 마도 권능을 일깨운다.',
  },

  // ===== ☁️ v11.0 천공 에테리아 창세 신화 장비 세트 (Grade 4 Aetheria Mythic) =====
  {
    id: 'staff_g4_aetheria_seraph',
    name: '천공 세라프의 창세 대마도장',
    slot: 'staff',
    setId: 'set_g4_aetheria',
    grade: 4,
    icon: './assets/icons/items/staff_g4_aetheria_seraph.webp',
    rarity: 'mythic',
    allElementPct: 58,
    matk: 265,
    hp: 360,
    def: 46,
    spd: 34,
    costGold: 185000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 30,
    description:
      '에테리아 천상 왕좌의 백옥과 세라프의 여섯 깃털을 벼려낸 창세 신화 대마도장. 4원소 모든 마법과 Tier-5 오리진 위력을 +58% 증폭한다.',
  },
  {
    id: 'gear_g4_aetheria_robe',
    name: '에테리아 창공 대마도사 성의',
    slot: 'robe',
    setId: 'set_g4_aetheria',
    grade: 4,
    icon: './assets/icons/items/gear_g4_aetheria_robe.webp',
    rarity: 'mythic',
    matk: 148,
    hp: 820,
    def: 98,
    spd: 24,
    costGold: 145000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 24,
    description:
      '무지개 구름과 성운 산호의 빛줄기로 직조한 천공 대마도사의 신화 성의. 천상 수호신장의 심판광조차 우아하게 흩어 버린다.',
  },
  {
    id: 'gear_g4_aetheria_diadem',
    name: '천상 루미나스 서광 티아라',
    slot: 'hat',
    setId: 'set_g4_aetheria',
    grade: 4,
    icon: './assets/icons/items/gear_g4_aetheria_diadem.webp',
    rarity: 'mythic',
    allElementPct: 16,
    matk: 172,
    hp: 560,
    def: 70,
    spd: 28,
    costGold: 140000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 26,
    description:
      '에테리아 창공의 여명을 품은 다이아몬드 서광 티아라. 전 속성 피해 +16%와 절정의 마력 공명을 선사한다.',
  },
  {
    id: 'gear_g4_aetheria_greaves',
    name: '무지개 구름 천구의 성화',
    slot: 'boots',
    setId: 'set_g4_aetheria',
    grade: 4,
    icon: './assets/icons/items/gear_g4_aetheria_greaves.webp',
    rarity: 'mythic',
    matk: 114,
    hp: 600,
    def: 78,
    spd: 48,
    costGold: 140000,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 26,
    description:
      '거꾸로 흐르는 별물 폭포와 무지개 운해를 가르는 천공 신화 성화. 한층 더 경쾌해진 시공 영창 속도를 끌어낸다.',
  },
  {
    id: 'gear_g4_aetheria_astrolabe',
    name: '창세 에테리아 백옥 천구의',
    slot: 'accessory',
    setId: 'set_g4_aetheria',
    grade: 4,
    icon: './assets/icons/items/gear_g4_aetheria_astrolabe.webp',
    rarity: 'mythic',
    allElementPct: 20,
    matk: 232,
    hp: 920,
    def: 98,
    spd: 36,
    costGold: 190000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 32,
    description:
      '천공 부유대륙의 모든 별자리를 품에 안은 백옥 천구의 인장. 전 속성 피해 +20%와 창세의 권능을 깨운다.',
  },

  // ===== 🌌 v13.0 Ch.8 별바다 아스트라리아 창세 신화 장비 세트 (Grade 4 Star-Sea Mythic) =====
  {
    id: 'staff_g4_starsea_dawn',
    name: '영원한 새벽의 별바다 대마도장',
    slot: 'staff',
    setId: 'set_g4_starsea',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_starsea_staff.webp',
    rarity: 'mythic',
    allElementPct: 68,
    matk: 320,
    hp: 440,
    def: 58,
    spd: 40,
    costGold: 260000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 36,
    requiresStoryId: 'ep_8_1',
    description:
      '영원한 새벽의 창세 왕좌를 비추는 아스트라리아 최후의 신화 대마도장. 4원소 모든 마법과 Tier-5 오리진 위력을 +68% 증폭한다.',
  },
  {
    id: 'gear_g4_starsea_robe',
    name: '별바다 아스트라리아 창세 성의',
    slot: 'robe',
    setId: 'set_g4_starsea',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_starsea_robe.webp',
    rarity: 'mythic',
    matk: 182,
    hp: 980,
    def: 118,
    spd: 29,
    costGold: 210000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 30,
    requiresStoryId: 'ep_8_1',
    description:
      '은하수 파도와 새벽빛 성운으로 직조한 별바다 대마도사의 궁극 성의. 창세신의 성광조차 온화한 빛으로 흩어 버린다.',
  },
  {
    id: 'gear_g4_starsea_crown',
    name: '새벽 성좌 아스트라리아 왕관',
    slot: 'hat',
    setId: 'set_g4_starsea',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_starsea_crown.webp',
    rarity: 'mythic',
    allElementPct: 20,
    matk: 210,
    hp: 680,
    def: 86,
    spd: 34,
    costGold: 205000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 32,
    requiresStoryId: 'ep_8_1',
    description:
      '별바다의 모든 등대와 유성 고리가 공명하는 창세 왕관. 전 속성 피해 +20%와 절대적인 성좌 집중력을 선사한다.',
  },
  {
    id: 'gear_g4_starsea_boots',
    name: '무중력 은하 항해 성화',
    slot: 'boots',
    setId: 'set_g4_starsea',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_starsea_boots.webp',
    rarity: 'mythic',
    matk: 140,
    hp: 720,
    def: 94,
    spd: 56,
    costGold: 205000,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 32,
    requiresStoryId: 'ep_8_1',
    description:
      '무중력 수정 시계 유적의 톱니와 별바람을 깃들인 궁극 항해 성화. 압도적인 영창 속도와 시공 도약력을 부여한다.',
  },
  {
    id: 'gear_g4_starsea_astrolabe',
    name: '태초 별바다 창세 혼천의',
    slot: 'accessory',
    setId: 'set_g4_starsea',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_starsea_astrolabe.webp',
    rarity: 'mythic',
    allElementPct: 24,
    matk: 280,
    hp: 1100,
    def: 118,
    spd: 42,
    costGold: 270000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 38,
    requiresStoryId: 'ep_8_1',
    description:
      '태초 성좌의 방주와 영원한 새벽의 궤도를 한 손에 담은 창세 혼천의. 전 속성 피해 +24%와 최후의 창세 권능을 일깨운다.',
  },

  // ===== 🧚 v14.0 Ch.9 요정계 티르 나 노그 사계절 신화 장비 세트 (46 -> 51) =====
  {
    id: 'staff_g4_tirnanog_worldtree',
    name: '세계수 사계절의 태초 대마도장',
    slot: 'staff',
    setId: 'set_g4_tirnanog',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_tirnanog_staff.webp',
    rarity: 'mythic',
    allElementPct: 78,
    matk: 385,
    hp: 530,
    def: 72,
    spd: 46,
    costGold: 360000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 44,
    requiresStoryId: 'ep_9_1',
    description:
      '천년 세계수의 에메랄드 뿌리와 사계절 화관의 마력을 하나로 빚은 궁극 신화 대마도장. 4원소 모든 마법과 Tier-5 오리진 위력을 +78% 증폭한다.',
  },
  {
    id: 'gear_g4_tirnanog_robe',
    name: '티르 나 노그 사계절 요정 성의',
    slot: 'robe',
    setId: 'set_g4_tirnanog',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_tirnanog_robe.webp',
    rarity: 'mythic',
    matk: 218,
    hp: 1180,
    def: 142,
    spd: 35,
    costGold: 295000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 38,
    requiresStoryId: 'ep_9_1',
    description:
      '봄꽃·여름비·가을단풍·겨울눈의 실로 직조한 요정계 대마도사 성의. 태초 여왕 티타니아의 격렬한 사계절 심판마저 포근히 받아 낸다.',
  },
  {
    id: 'gear_g4_tirnanog_crown',
    name: '태초 사계절 요정 화관 왕관',
    slot: 'hat',
    setId: 'set_g4_tirnanog',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_tirnanog_crown.webp',
    rarity: 'mythic',
    allElementPct: 24,
    matk: 252,
    hp: 820,
    def: 104,
    spd: 40,
    costGold: 285000,
    costMaterialId: 'mat_star_crystal',
    costMaterialQty: 40,
    requiresStoryId: 'ep_9_1',
    description:
      '시들지 않는 사계절 꽃봉오리와 별빛 진주가 어우러진 요정계 왕관. 전 속성 피해 +24%와 극한의 마력 집중력을 부여한다.',
  },
  {
    id: 'gear_g4_tirnanog_boots',
    name: '은빛 안개 요정숲 날개 성화',
    slot: 'boots',
    setId: 'set_g4_tirnanog',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_tirnanog_boots.webp',
    rarity: 'mythic',
    matk: 168,
    hp: 860,
    def: 114,
    spd: 64,
    costGold: 285000,
    costMaterialId: 'mat_clock_gear',
    costMaterialQty: 40,
    requiresStoryId: 'ep_9_1',
    description:
      '안개 호수 수면과 거대 버섯 숲을 가볍게 내딛는 요정 날개 성화. 시공을 넘나드는 쾌속 영창과 기동력을 선사한다.',
  },
  {
    id: 'gear_g4_tirnanog_brooch',
    name: '영원 사계절 세계수 브로치',
    slot: 'accessory',
    setId: 'set_g4_tirnanog',
    grade: 4,
    icon: './assets/icons/gear/gear_g4_tirnanog_brooch.webp',
    rarity: 'mythic',
    allElementPct: 28,
    matk: 336,
    hp: 1320,
    def: 142,
    spd: 49,
    costGold: 375000,
    costMaterialId: 'mat_relic_dust',
    costMaterialQty: 46,
    requiresStoryId: 'ep_9_1',
    description:
      '세계수 심장부의 호박빛 수액과 네 계절의 인장을 담은 최종 신화 브로치. 전 속성 피해 +28%와 루미아 최정점의 신화 권능을 깨운다.',
  },
];

export const GEAR_MAP: Record<string, GearItemData> = Object.fromEntries(
  GEAR_ITEMS.map((g) => [g.id, g])
);

export const GEAR_SLOT_LABEL: Record<string, string> = {
  staff: '지팡이',
  robe: '교복 로브',
  hat: '모자',
  boots: '부츠',
  accessory: '장신구',
};

export interface GearSetTierDef {
  pieces: number;
  label: string;
  matkFlat?: number;
  hpFlat?: number;
  defFlat?: number;
  spdFlat?: number;
  allElemPct?: number;
  bossDmgPct?: number;
  reactionPct?: number;
  originDmgPct?: number;
  originChargePct?: number;
  critRatePct?: number;
  critDmgPct?: number;
}

export interface GearSetDef {
  id: GearSetId;
  name: string;
  grade: 1 | 2 | 3 | 4;
  accentColor: string;
  tiers: GearSetTierDef[];
}

export interface ActiveGearSetStatus {
  set: GearSetDef;
  equippedCount: number;
  activeTiers: GearSetTierDef[];
  nextTier: GearSetTierDef | null;
}

export interface GearSetBonusSummary {
  activeSets: ActiveGearSetStatus[];
  matkFlat: number;
  hpFlat: number;
  defFlat: number;
  spdFlat: number;
  allElemPct: number;
  bossDmgPct: number;
  reactionPct: number;
  originDmgPct: number;
  originChargePct: number;
  critRatePct: number;
  critDmgPct: number;
}

// IMPORTANT compatibility rules:
// - No set may grant matkPct or hpPct (preserves exact flat delta stat tests).
// - Only set_g4_eclipse, set_g4_aetheria, set_g4_starsea, and set_g4_tirnanog grant allElemPct and originChargePct (preserves Abyss +64% and G3 originCharge === 18 tests).
export const GEAR_SETS: Record<GearSetId, GearSetDef> = {
  set_g1_apprentice: {
    id: 'set_g1_apprentice',
    name: '루미아 견습생 세트',
    grade: 1,
    accentColor: '#78ab7d',
    tiers: [
      {
        pieces: 2,
        label: '마력 +4 · 최대 HP +25 · 방어 +3',
        matkFlat: 4,
        hpFlat: 25,
        defFlat: 3,
      },
      {
        pieces: 4,
        label: '마력 +6 · 최대 HP +45 · 방어 +4 · 속도 +3',
        matkFlat: 6,
        hpFlat: 45,
        defFlat: 4,
        spdFlat: 3,
      },
    ],
  },
  set_elemental_school: {
    id: 'set_elemental_school',
    name: '4원소 학파 공명 세트',
    grade: 1,
    accentColor: '#d97757',
    tiers: [
      {
        pieces: 2,
        label: '마력 +8 · 원소 반응 +8% · 치명타율 +3%',
        matkFlat: 8,
        reactionPct: 8,
        critRatePct: 3,
      },
    ],
  },
  set_g2_warden: {
    id: 'set_g2_warden',
    name: '결계 수호자 세트',
    grade: 2,
    accentColor: '#6da5cd',
    tiers: [
      {
        pieces: 2,
        label: '마력 +8 · 최대 HP +55 · 방어 +8',
        matkFlat: 8,
        hpFlat: 55,
        defFlat: 8,
      },
      {
        pieces: 4,
        label: '마력 +10 · 최대 HP +90 · 속도 +6 · 원소 반응 +8%',
        matkFlat: 10,
        hpFlat: 90,
        spdFlat: 6,
        reactionPct: 8,
      },
      {
        pieces: 5,
        label: '방어 +10 · 보스 피해 +6% · 치명타 피해 +10%',
        defFlat: 10,
        bossDmgPct: 6,
        critDmgPct: 10,
      },
    ],
  },
  set_g3_clockwork: {
    id: 'set_g3_clockwork',
    name: '시계탑 태엽공학 세트',
    grade: 3,
    accentColor: '#d4a63a',
    tiers: [
      {
        pieces: 2,
        label: '마력 +18 · 속도 +10 · 치명타율 +5% · 원소 반응 +10%',
        matkFlat: 18,
        spdFlat: 10,
        critRatePct: 5,
        reactionPct: 10,
      },
    ],
  },
  set_g3_astral: {
    id: 'set_g3_astral',
    name: '아스트라 성좌 세트',
    grade: 3,
    accentColor: '#9b72cf',
    tiers: [
      {
        pieces: 2,
        label: '마력 +14 · 최대 HP +110 · 방어 +12',
        matkFlat: 14,
        hpFlat: 110,
        defFlat: 12,
      },
      {
        pieces: 4,
        label: '마력 +16 · 최대 HP +180 · 보스 피해 +10% · 치명타 피해 +14%',
        matkFlat: 16,
        hpFlat: 180,
        bossDmgPct: 10,
        critDmgPct: 14,
      },
    ],
  },
  set_g4_abyss: {
    id: 'set_g4_abyss',
    name: '별빛 심연 신화 세트',
    grade: 4,
    accentColor: '#6f52b8',
    tiers: [
      {
        pieces: 2,
        label: '마력 +45 · 최대 HP +260 · 방어 +24 · 원소 반응 +10%',
        matkFlat: 45,
        hpFlat: 260,
        defFlat: 24,
        reactionPct: 10,
      },
      {
        pieces: 4,
        label: '마력 +65 · 최대 HP +380 · 속도 +16 · 보스 피해 +14% · 치명타 피해 +18%',
        matkFlat: 65,
        hpFlat: 380,
        spdFlat: 16,
        bossDmgPct: 14,
        critDmgPct: 18,
      },
      {
        pieces: 5,
        label: '마력 +75 · 오리진 피해 +18% · 보스 피해 +10% · 원소 반응 +12%',
        matkFlat: 75,
        originDmgPct: 18,
        bossDmgPct: 10,
        reactionPct: 12,
      },
    ],
  },
  set_g4_eclipse: {
    id: 'set_g4_eclipse',
    name: '칠흑 성식 일식군주 세트',
    grade: 4,
    accentColor: '#c9963b',
    tiers: [
      {
        pieces: 2,
        label: '마력 +70 · 최대 HP +380 · 전 속성 +10% · 치명타율 +5%',
        matkFlat: 70,
        hpFlat: 380,
        allElemPct: 10,
        critRatePct: 5,
      },
      {
        pieces: 4,
        label: '마력 +95 · 최대 HP +520 · 속도 +22 · 전 속성 +14% · 보스 피해 +20% · 치명타 피해 +26%',
        matkFlat: 95,
        hpFlat: 520,
        spdFlat: 22,
        allElemPct: 14,
        bossDmgPct: 20,
        critDmgPct: 26,
      },
      {
        pieces: 5,
        label: '마력 +120 · 방어 +55 · 전 속성 +16% · 원소 반응 +24% · 오리진 피해 +28% · 오리진 충전 +12%',
        matkFlat: 120,
        defFlat: 55,
        allElemPct: 16,
        reactionPct: 24,
        originDmgPct: 28,
        originChargePct: 12,
      },
    ],
  },
  set_g4_aetheria: {
    id: 'set_g4_aetheria',
    name: '천공 에테리아 창세 세트',
    grade: 4,
    accentColor: '#4fa8d5',
    tiers: [
      {
        pieces: 2,
        label: '마력 +95 · 최대 HP +500 · 전 속성 +14% · 치명타율 +7%',
        matkFlat: 95,
        hpFlat: 500,
        allElemPct: 14,
        critRatePct: 7,
      },
      {
        pieces: 4,
        label: '마력 +130 · 최대 HP +680 · 속도 +30 · 전 속성 +18% · 보스 피해 +26% · 치명타 피해 +34%',
        matkFlat: 130,
        hpFlat: 680,
        spdFlat: 30,
        allElemPct: 18,
        bossDmgPct: 26,
        critDmgPct: 34,
      },
      {
        pieces: 5,
        label: '마력 +165 · 방어 +75 · 전 속성 +20% · 원소 반응 +30% · 오리진 피해 +36% · 오리진 충전 +16%',
        matkFlat: 165,
        defFlat: 75,
        allElemPct: 20,
        reactionPct: 30,
        originDmgPct: 36,
        originChargePct: 16,
      },
    ],
  },
  set_g4_starsea: {
    id: 'set_g4_starsea',
    name: '별바다 아스트라리아 창세 세트',
    grade: 4,
    accentColor: '#7a5cd6',
    tiers: [
      {
        pieces: 2,
        label: '마력 +120 · 최대 HP +620 · 전 속성 +18% · 치명타율 +9%',
        matkFlat: 120,
        hpFlat: 620,
        allElemPct: 18,
        critRatePct: 9,
      },
      {
        pieces: 4,
        label: '마력 +165 · 최대 HP +840 · 속도 +36 · 전 속성 +22% · 보스 피해 +32% · 치명타 피해 +42%',
        matkFlat: 165,
        hpFlat: 840,
        spdFlat: 36,
        allElemPct: 22,
        bossDmgPct: 32,
        critDmgPct: 42,
      },
      {
        pieces: 5,
        label: '마력 +210 · 방어 +95 · 전 속성 +24% · 원소 반응 +36% · 오리진 피해 +44% · 오리진 충전 +20%',
        matkFlat: 210,
        defFlat: 95,
        allElemPct: 24,
        reactionPct: 36,
        originDmgPct: 44,
        originChargePct: 20,
      },
    ],
  },
  set_g4_tirnanog: {
    id: 'set_g4_tirnanog',
    name: '태초 요정계 사계절 신화 세트',
    grade: 4,
    accentColor: '#2ea889',
    tiers: [
      {
        pieces: 2,
        label: '마력 +150 · 최대 HP +760 · 전 속성 +22% · 치명타율 +11%',
        matkFlat: 150,
        hpFlat: 760,
        allElemPct: 22,
        critRatePct: 11,
      },
      {
        pieces: 4,
        label: '마력 +205 · 최대 HP +1020 · 속도 +42 · 전 속성 +26% · 보스 피해 +38% · 치명타 피해 +50%',
        matkFlat: 205,
        hpFlat: 1020,
        spdFlat: 42,
        allElemPct: 26,
        bossDmgPct: 38,
        critDmgPct: 50,
      },
      {
        pieces: 5,
        label: '마력 +260 · 방어 +118 · 전 속성 +28% · 원소 반응 +42% · 오리진 피해 +52% · 오리진 충전 +24%',
        matkFlat: 260,
        defFlat: 118,
        allElemPct: 28,
        reactionPct: 42,
        originDmgPct: 52,
        originChargePct: 24,
      },
    ],
  },
};

export const GEAR_SET_LIST: GearSetDef[] = Object.values(GEAR_SETS);

const GEAR_SLOTS: readonly GearSlot[] = ['staff', 'robe', 'hat', 'boots', 'accessory'];

export function computeGearSetBonuses(
  equippedGear: Partial<Record<GearSlot, string>>
): GearSetBonusSummary {
  const summary: GearSetBonusSummary = {
    activeSets: [],
    matkFlat: 0,
    hpFlat: 0,
    defFlat: 0,
    spdFlat: 0,
    allElemPct: 0,
    bossDmgPct: 0,
    reactionPct: 0,
    originDmgPct: 0,
    originChargePct: 0,
    critRatePct: 0,
    critDmgPct: 0,
  };

  const counts: Partial<Record<GearSetId, number>> = {};
  for (const slot of GEAR_SLOTS) {
    const itemId = equippedGear[slot];
    if (!itemId) continue;
    const item = GEAR_MAP[itemId];
    if (!item?.setId) continue;
    counts[item.setId] = (counts[item.setId] ?? 0) + 1;
  }

  for (const set of GEAR_SET_LIST) {
    const equippedCount = counts[set.id] ?? 0;
    if (equippedCount <= 0) continue;

    const activeTiers: GearSetTierDef[] = [];
    let nextTier: GearSetTierDef | null = null;

    for (const tier of set.tiers) {
      if (equippedCount >= tier.pieces) {
        activeTiers.push(tier);
        summary.matkFlat += tier.matkFlat ?? 0;
        summary.hpFlat += tier.hpFlat ?? 0;
        summary.defFlat += tier.defFlat ?? 0;
        summary.spdFlat += tier.spdFlat ?? 0;
        summary.allElemPct += tier.allElemPct ?? 0;
        summary.bossDmgPct += tier.bossDmgPct ?? 0;
        summary.reactionPct += tier.reactionPct ?? 0;
        summary.originDmgPct += tier.originDmgPct ?? 0;
        summary.originChargePct += tier.originChargePct ?? 0;
        summary.critRatePct += tier.critRatePct ?? 0;
        summary.critDmgPct += tier.critDmgPct ?? 0;
      } else if (!nextTier) {
        nextTier = tier;
      }
    }

    summary.activeSets.push({
      set,
      equippedCount,
      activeTiers,
      nextTier,
    });
  }

  return summary;
}

export function getMaxGearEnhanceLevel(grade: number): number {
  return grade >= 4 ? 10 : 5;
}

export function getGearEnhanceCost(
  item: GearItemData,
  currentLevel: number
): { gold: number; materialId: string; materialQty: number } {
  const nextLv = currentLevel + 1;
  const baseGold = item.costGold > 0 ? item.costGold : 140;
  const grade = item.grade ?? 1;

  // Graduate Mythic Enhancement (+6 ~ +10): endgame sink for Abyss/Clocktower gold & Grade 3/4 materials
  if (nextLv > 5) {
    const stepOver5 = nextLv - 5;
    const mythicBase = grade >= 4 ? Math.max(baseGold, 46000) : Math.max(baseGold, 6500);
    const gold = Math.round(
      mythicBase * (0.75 + stepOver5 * 0.55 + stepOver5 * stepOver5 * 0.18)
    );
    const materialId =
      item.slot === 'boots' || item.slot === 'accessory'
        ? 'mat_clock_gear'
        : 'mat_star_crystal';
    const materialQty = Math.max(3, (nextLv - 4) * 2 + (grade >= 4 ? 3 : 1));
    return { gold, materialId, materialQty };
  }

  const gold = Math.round(baseGold * (0.4 + nextLv * 0.35));
  const materialId =
    item.costMaterialId ??
    (grade >= 3 ? 'mat_star_crystal' : grade >= 2 ? 'mat_rune_shard' : 'mat_herb');
  const materialQty = Math.max(1, nextLv + (grade >= 4 ? 3 : grade >= 2 ? 1 : 0));
  return { gold, materialId, materialQty };
}
