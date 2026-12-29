import type { BossSignatureVisualSpec, BossSkillRank } from '../types/game';

export interface RankVisualRow {
  title: string;
  beamCount: number;
  projectileCount: number;
  spireCount: number;
  ringCount: number;
  hasEclipseCorona?: boolean;
}

export interface BossSpecTableEntry {
  normal: RankVisualRow;
  signature: RankVisualRow;
  ultimate: RankVisualRow;
}

export const BOSS_SPECS: Record<string, BossSpecTableEntry> = {
  // --- Academy Exam & Guardian Bosses (15) ---
  boss_scarecrow_golem: {
    normal: { title: '짚단 불씨 타격', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '짚단 회오리 불꽃', beamCount: 1, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '추수 화염 태풍진', beamCount: 2, projectileCount: 6, spireCount: 1, ringCount: 3 },
  },
  boss_scarecrow_overcharged: {
    normal: { title: '제논 방전 스파크', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '제논 코어 스파크 방전', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '과부하 뇌전 대폭주', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 3 },
  },
  boss_crystal_slime_king: {
    normal: { title: '수정 젤리 탄환', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '수정 광선 방벽', beamCount: 1, projectileCount: 4, spireCount: 3, ringCount: 2 },
    ultimate: { title: '왕관 수정 프리즘 산란', beamCount: 2, projectileCount: 6, spireCount: 4, ringCount: 3 },
  },
  boss_coral_archturtle: {
    normal: { title: '물보라 산호탄', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '산호 해류 방벽', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    ultimate: { title: '심해 산호 대소용돌이', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 4 },
  },
  boss_vellum_gargoyle: {
    normal: { title: '고문서 석상 강타', beamCount: 0, projectileCount: 1, spireCount: 1, ringCount: 1 },
    signature: { title: '금서 봉인 사슬진', beamCount: 1, projectileCount: 3, spireCount: 3, ringCount: 2 },
    ultimate: { title: '천년 양피지 교차 봉인', beamCount: 2, projectileCount: 5, spireCount: 4, ringCount: 3 },
  },
  boss_owl_guardian: {
    normal: { title: '청동 깃털 뇌탄', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '별빛 심판의 뇌성 날개', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '성좌 올빼미 뇌광 강림', beamCount: 3, projectileCount: 7, spireCount: 1, ringCount: 3 },
  },
  boss_grimoire_archon: {
    normal: { title: '고문서 룬 마탄', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '금서 룬 폭뢰', beamCount: 2, projectileCount: 5, spireCount: 0, ringCount: 2 },
    ultimate: { title: '대도서관 금서 폭주진', beamCount: 3, projectileCount: 7, spireCount: 2, ringCount: 3 },
  },
  boss_frost_colossus: {
    normal: { title: '만년설 얼음 파편', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '서리 결계파', beamCount: 1, projectileCount: 3, spireCount: 4, ringCount: 2 },
    ultimate: { title: '빙결 거수 절대 동결', beamCount: 2, projectileCount: 6, spireCount: 6, ringCount: 3 },
  },
  boss_mandragora_queen: {
    normal: { title: '황혼 덩굴 가시탄', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '달빛 가시 포자진', beamCount: 1, projectileCount: 4, spireCount: 3, ringCount: 2 },
    ultimate: { title: '만드라고라 장미 독무', beamCount: 2, projectileCount: 6, spireCount: 5, ringCount: 3 },
  },
  boss_comet_drake_elder: {
    normal: { title: '유성 꼬리 불꽃', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '성좌 혜성 브레스', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '은하수 혜성 유성우', beamCount: 4, projectileCount: 6, spireCount: 0, ringCount: 3 },
  },
  boss_solar_chimera_sage: {
    normal: { title: '태양로 불꽃 발톱', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '백양의 성염 포효', beamCount: 2, projectileCount: 4, spireCount: 0, ringCount: 3 },
    ultimate: { title: '혼천의 천양 대폭염', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 4 },
  },
  boss_chrono_hound_alpha: {
    normal: { title: '황동 이빨 뇌격', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '시침 가속 돌진', beamCount: 1, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '시계탑 시간 추적 연격', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 3 },
  },
  boss_clockwork_warden: {
    normal: { title: '태엽 철퇴 강타', beamCount: 0, projectileCount: 1, spireCount: 1, ringCount: 1 },
    signature: { title: '시침 결계 충격', beamCount: 1, projectileCount: 3, spireCount: 2, ringCount: 3 },
    ultimate: { title: '대시계톱 황금 심판검', beamCount: 2, projectileCount: 5, spireCount: 3, ringCount: 4 },
  },
  boss_masked_raven: {
    normal: { title: '고압 번개 연타', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '암흑 과부하 방출', beamCount: 3, projectileCount: 4, spireCount: 0, ringCount: 2 },
    ultimate: { title: '칠흑 전류 대폭주', beamCount: 4, projectileCount: 6, spireCount: 1, ringCount: 4 },
  },
  boss_astra_dragon: {
    normal: { title: '성좌 마력파', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '사원소 성좌 브레스', beamCount: 2, projectileCount: 5, spireCount: 1, ringCount: 3 },
    ultimate: { title: '아스트라 창공 대성좌포', beamCount: 4, projectileCount: 8, spireCount: 2, ringCount: 4 },
  },

  // --- Eclipse Order & Demon Vanguard Bosses (6) ---
  boss_cult_veronica: {
    normal: { title: '흑마술 바늘 마탄', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '칠흑 저주인형 가시실', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '일식 제3석 저주 인형극', beamCount: 2, projectileCount: 7, spireCount: 4, ringCount: 3 },
  },
  boss_cult_lucian: {
    normal: { title: '빙영 흑마탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '거짓 서고의 칠흑 환영진', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: {
      title: '금서 환영 개기일식',
      beamCount: 3,
      projectileCount: 7,
      spireCount: 4,
      ringCount: 4,
      hasEclipseCorona: true,
    },
  },
  boss_shadow_inquisitor: {
    normal: { title: '서리 그림자 세검', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '성식 그림자 등불', beamCount: 1, projectileCount: 5, spireCount: 1, ringCount: 2 },
    ultimate: { title: '칠흑 성식 단검 난무', beamCount: 3, projectileCount: 8, spireCount: 2, ringCount: 3 },
  },
  boss_cult_gideon: {
    normal: { title: '흑염 심판장', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '성식 감찰 봉인령', beamCount: 2, projectileCount: 3, spireCount: 2, ringCount: 2 },
    ultimate: { title: '이단 심판의 흑염창', beamCount: 3, projectileCount: 5, spireCount: 3, ringCount: 4 },
  },
  boss_abyss_vanguard_knight: {
    normal: { title: '영혼불 마창 베기', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '칠흑 마창 돌격', beamCount: 2, projectileCount: 4, spireCount: 1, ringCount: 2 },
    ultimate: { title: '성식 마장 파성격', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
  },
  boss_archbishop_malakai: {
    normal: { title: '성식 흑광 마탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '일식회 대주교의 흑뢰 심판', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '마왕혈 개기일식 대붕괴',
      beamCount: 4,
      projectileCount: 8,
      spireCount: 3,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },

  // --- Hidden EX & Ch.5 Abyss Constellation Raid Bosses (7) ---
  boss_night_crow: {
    normal: { title: '칠흑 깃털 뇌격', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '사신의 낫 베기', beamCount: 2, projectileCount: 5, spireCount: 0, ringCount: 2 },
    ultimate: { title: '밤의 사신 월식 참격', beamCount: 3, projectileCount: 8, spireCount: 1, ringCount: 4 },
  },
  boss_mirror_archmage: {
    normal: { title: '수경 프리즘 마탄', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '환영 수경 반전', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '수경 프리즘 대폭발', beamCount: 4, projectileCount: 7, spireCount: 3, ringCount: 4 },
  },
  boss_marionette_queen: {
    normal: { title: '장미 태엽 론도', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '황금 태엽실 구속 왈츠', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '종막의 그랑 피날레', beamCount: 3, projectileCount: 8, spireCount: 3, ringCount: 4 },
  },
  boss_abyssal_glacier_wyrm: {
    normal: { title: '만년빙하 성광 숨결', beamCount: 1, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '영구동토의 성좌 빙람', beamCount: 2, projectileCount: 4, spireCount: 4, ringCount: 3 },
    ultimate: {
      title: '만년빙하 절대영도 대폭발',
      beamCount: 4,
      projectileCount: 7,
      spireCount: 6,
      ringCount: 4,
      hasEclipseCorona: true,
    },
  },
  boss_chronos_archivist: {
    normal: { title: '금서 빙결 룬탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '역행의 모래시계', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '영원 서고 시공간 붕괴',
      beamCount: 4,
      projectileCount: 8,
      spireCount: 3,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_void_eclipse_leviathan: {
    normal: { title: '성좌 흑염 발톱', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '개기일식 코로나 숨결', beamCount: 3, projectileCount: 5, spireCount: 1, ringCount: 3 },
    ultimate: {
      title: '개기일식 초신성 브레스',
      beamCount: 5,
      projectileCount: 8,
      spireCount: 2,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_lumia_founder_echo: {
    normal: { title: '은하 혼천의 마탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '창세 성좌의 심판광', beamCount: 3, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '창세 12궁 성좌 대폭발',
      beamCount: 5,
      projectileCount: 8,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },

  // --- Ch.6 Demon Citadel Finale Bosses (2) ---
  boss_demon_archduke_balor: {
    normal: { title: '용린 화염 참격', beamCount: 1, projectileCount: 2, spireCount: 0, ringCount: 1 },
    signature: { title: '홍련 지옥화 미늘창', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '지옥염 마갑 초신성 참격',
      beamCount: 4,
      projectileCount: 8,
      spireCount: 3,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_demon_king_malleus: {
    normal: { title: '성식 흑광참', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '칠흑 성식 왕권 검기', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '천년 칠흑 성식 종언의 심판검',
      beamCount: 6,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },

  // --- v10.0 New Expedition & Demon Inner Sanctum Bosses (6) ---
  boss_windmill_scarecrow_baron: {
    normal: { title: '호박 등불 덩굴 탄환', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '풍차 날개 가을 회오리', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    ultimate: { title: '호박남작 대풍차 화염진', beamCount: 2, projectileCount: 6, spireCount: 4, ringCount: 3 },
  },
  boss_aqueduct_hydradrake: {
    normal: { title: '쌍두 수압 얼음 송곳', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '지하수로 교차 수룡포', beamCount: 2, projectileCount: 5, spireCount: 3, ringCount: 2 },
    ultimate: { title: '아쿠아리스 쌍성 빙하 급류', beamCount: 3, projectileCount: 7, spireCount: 5, ringCount: 4 },
  },
  boss_marsh_plague_alchemist: {
    normal: { title: '독무 시약 플라스크', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '붉은 늪지 맹독 증발진', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '벨제라 연금 역병 대폭발', beamCount: 3, projectileCount: 8, spireCount: 5, ringCount: 4 },
  },
  boss_dungeon_warden_cerberus: {
    normal: { title: '간수장 화염 사슬격', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '삼두 지옥견 송곳니 돌진', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 3 },
    ultimate: { title: '펜리르 옥문 업화 쇄도', beamCount: 4, projectileCount: 8, spireCount: 3, ringCount: 4 },
  },
  boss_hangar_magitek_colossus: {
    normal: { title: '공성 거신 황동 뇌탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '마도 격납고 궤도 뇌광포', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '타이탄 천공 과부하 대포격',
      beamCount: 5,
      projectileCount: 8,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_sanctum_eclipse_twin_knights: {
    normal: { title: '일월 쌍성 교차참', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '월식 빙검·일식 뇌창 연무', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '쌍성 수호장 천지양단 일월식',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },

  // --- v11.0 Rose Labyrinth Queen & Ch.7 Sky-Continent Aetheria Bosses (6) ---
  boss_rose_labyrinth_queen_alice: {
    normal: { title: '트럼프 장미 탄환', beamCount: 0, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '시계여왕의 홍차 폭풍진', beamCount: 1, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '장미 티타임 폭주', beamCount: 3, projectileCount: 7, spireCount: 3, ringCount: 4 },
  },
  boss_aetheria_wind_harbor_archon: {
    normal: { title: '풍압 나침반 뇌탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '구름 부두 순풍 뇌격', beamCount: 3, projectileCount: 6, spireCount: 1, ringCount: 3 },
    ultimate: { title: '천공 폭풍 뇌전포', beamCount: 5, projectileCount: 8, spireCount: 2, ringCount: 5 },
  },
  boss_aetheria_starfall_leviathan: {
    normal: { title: '별물 파동탄', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '은하 역류 물기둥', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '은하 역류 해일', beamCount: 4, projectileCount: 8, spireCount: 5, ringCount: 5 },
  },
  boss_aetheria_equinox_arbiter: {
    normal: { title: '천칭 금빛 판정탄', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '주야평분의 황금 천칭', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: {
      title: '천지 균형 성좌 심판',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_aetheria_skywhale_monarch: {
    normal: { title: '성운 산호 울림파', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 2 },
    signature: { title: '오로라 구름 바다의 자장가', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
    ultimate: {
      title: '성운 대성가 초월 파동',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_aetheria_seraph_prime_luminas: {
    normal: { title: '천상 서광 성창', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '육익 세라프 성좌 찬가', beamCount: 4, projectileCount: 7, spireCount: 2, ringCount: 4 },
    ultimate: {
      title: '창세 천상 에테리아 심판광',
      beamCount: 6,
      projectileCount: 10,
      spireCount: 5,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },

  // --- v12.0 New Academy, Treasury & Star Sea Finale Bosses (8) ---
  boss_orchard_golden_treant: {
    normal: { title: '꿀사과 가지 타격', beamCount: 0, projectileCount: 2, spireCount: 1, ringCount: 1 },
    signature: { title: '황금 꿀사과 방벽', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    ultimate: { title: '풍년 과수원 사과꽃 태풍', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
  },
  boss_stained_glass_seraph_statue: {
    normal: { title: '오색 유리 깃털탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '성가대 프리즘 뇌명', beamCount: 2, projectileCount: 5, spireCount: 2, ringCount: 2 },
    ultimate: { title: '색유리 프리즘 성광포', beamCount: 4, projectileCount: 7, spireCount: 3, ringCount: 4 },
  },
  boss_orrery_grand_mechanist: {
    normal: { title: '황동 위성 궤도탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '태엽 천구 공전 방벽', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '대천구 행성 직렬 포격', beamCount: 4, projectileCount: 8, spireCount: 4, ringCount: 4 },
  },
  boss_treasury_avarice_archdemon: {
    normal: { title: '홍련 금화 탄환', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '황금 보물고 화염 폭우', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: {
      title: '황금 탐욕 초월 대붕괴',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_aurora_crystal_empress: {
    normal: { title: '극광 수정 파편', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '북극성 오로라 장막', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '극광 프리즘 영원설', beamCount: 5, projectileCount: 8, spireCount: 5, ringCount: 5 },
  },
  boss_starship_admiral_chrononaut: {
    normal: { title: '시공 나침반 뇌탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '침몰 성좌선 닻 뇌격', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: { title: '시공 성좌선 주포 일제사격', beamCount: 5, projectileCount: 9, spireCount: 3, ringCount: 5 },
  },
  boss_astral_forge_master_vulcan: {
    normal: { title: '별불꽃 모루 불티', beamCount: 1, projectileCount: 3, spireCount: 1, ringCount: 1 },
    signature: { title: '미스릴 단조 화염 파동', beamCount: 3, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: {
      title: '별불꽃 신단조 대성염',
      beamCount: 5,
      projectileCount: 9,
      spireCount: 4,
      ringCount: 5,
      hasEclipseCorona: true,
    },
  },
  boss_genesis_eternity_ouroboros: {
    normal: { title: '영원 성좌 환탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '창세 수평선 성좌 공명', beamCount: 4, projectileCount: 8, spireCount: 3, ringCount: 4 },
    ultimate: {
      title: '영원 환상 우로보로스 종언파',
      beamCount: 6,
      projectileCount: 10,
      spireCount: 5,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },

  // --- v13.0 Ch.8 Astral Star-Sea Finale Bosses (6) ---
  boss_starsea_beacon_keeper_pharos: {
    normal: { title: '등대 성광 섬광탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 1 },
    signature: { title: '은하 등대 회전 광휘', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 3 },
    ultimate: { title: '천랑성 대등대 뇌광폭주', beamCount: 5, projectileCount: 9, spireCount: 3, ringCount: 5 },
  },
  boss_starsea_coral_siren_lorelei: {
    normal: { title: '산호 파동 진주탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '별바다 세이렌 선율 결계', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '영원 산호궁 빙하 아리아', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_starsea_chrono_sphinx_aion: {
    normal: { title: '무중력 석판 각인탄', beamCount: 0, projectileCount: 3, spireCount: 2, ringCount: 1 },
    signature: { title: '시공 스핑크스 황금 수수께끼', beamCount: 2, projectileCount: 6, spireCount: 4, ringCount: 3 },
    ultimate: { title: '영겁 무중력 시계탑 붕괴', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_starsea_nebula_twins_castor: {
    normal: { title: '쌍성 성운 화염탄', beamCount: 1, projectileCount: 4, spireCount: 0, ringCount: 2 },
    signature: { title: '카스토르 쌍둥이 성염 교차', beamCount: 3, projectileCount: 7, spireCount: 2, ringCount: 4 },
    ultimate: {
      title: '쌍성 성운 일식 초신성',
      beamCount: 5,
      projectileCount: 10,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_starsea_ark_leviathan_tiamat: {
    normal: { title: '방주 태초 냉기파', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '티아마트 성좌 방주 해일', beamCount: 4, projectileCount: 7, spireCount: 4, ringCount: 4 },
    ultimate: {
      title: '태초룡 성좌 대홍수 종언',
      beamCount: 6,
      projectileCount: 10,
      spireCount: 5,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_starsea_dawn_creator_lumiere: {
    normal: { title: '여명 창세 광휘탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '루미에르 사원소 새벽 심판', beamCount: 4, projectileCount: 8, spireCount: 3, ringCount: 5 },
    ultimate: {
      title: '영원한 새벽 창세신 천지개벽',
      beamCount: 7,
      projectileCount: 12,
      spireCount: 5,
      ringCount: 7,
      hasEclipseCorona: true,
    },
  },

  // --- v14.0 Ch.9 Tir Na Nog Fairy Sovereign Finale Bosses (6) ---
  boss_tirnanog_ferryman_manannan: {
    normal: { title: '은빛 안개 노 젓기', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '마난난 요정나루 빙무 해류', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '영원항로 망각의 빙하 물안개', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_tirnanog_mushroom_king_oberon: {
    normal: { title: '발광 버섯 포자탄', beamCount: 0, projectileCount: 3, spireCount: 1, ringCount: 2 },
    signature: { title: '오베론 환각 포자 왕관진', beamCount: 2, projectileCount: 6, spireCount: 3, ringCount: 3 },
    ultimate: { title: '신비숲 황금버섯 대포자 폭발', beamCount: 4, projectileCount: 9, spireCount: 5, ringCount: 5 },
  },
  boss_tirnanog_teaparty_duchess_mab: {
    normal: { title: '홍차 장미 찻잔탄', beamCount: 1, projectileCount: 3, spireCount: 0, ringCount: 2 },
    signature: { title: '매브 공작부인의 장미 양산 불꽃', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
    ultimate: { title: '영원 다과회 홍련 장미 화염무', beamCount: 5, projectileCount: 9, spireCount: 4, ringCount: 5 },
  },
  boss_tirnanog_autumn_chronicler_ogma: {
    normal: { title: '가을 룬 목판 뇌탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '오그마 단풍 룬문자 뇌격진', beamCount: 3, projectileCount: 7, spireCount: 3, ringCount: 4 },
    ultimate: {
      title: '황혼 연대기 천고 룬 뇌광폭',
      beamCount: 5,
      projectileCount: 10,
      spireCount: 4,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_tirnanog_root_guardian_cernunnos: {
    normal: { title: '고대 뿌리 가시뿔격', beamCount: 1, projectileCount: 4, spireCount: 2, ringCount: 2 },
    signature: { title: '케르눈노스 사슴뿔 세계수 뿌리진', beamCount: 3, projectileCount: 7, spireCount: 4, ringCount: 4 },
    ultimate: {
      title: '세계수 심장부 대자연 뿔 심판',
      beamCount: 5,
      projectileCount: 10,
      spireCount: 6,
      ringCount: 6,
      hasEclipseCorona: true,
    },
  },
  boss_tirnanog_seasons_queen_titania: {
    normal: { title: '사계절 꽃잎 성광탄', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
    signature: { title: '티타니아 춘하추동 요정왕관 심판', beamCount: 4, projectileCount: 8, spireCount: 4, ringCount: 5 },
    ultimate: {
      title: '티르나노그 영원 사계절 대관식',
      beamCount: 7,
      projectileCount: 12,
      spireCount: 6,
      ringCount: 7,
      hasEclipseCorona: true,
    },
  },
};

const FALLBACK_SPEC: BossSpecTableEntry = {
  normal: { title: '고대 보스 마력탄', beamCount: 0, projectileCount: 2, spireCount: 0, ringCount: 1 },
  signature: { title: '심연 수호자 비기', beamCount: 1, projectileCount: 4, spireCount: 1, ringCount: 2 },
  ultimate: { title: '종언의 성좌 대방출', beamCount: 3, projectileCount: 6, spireCount: 2, ringCount: 4 },
};

export function getBossSignatureVisualSpec(
  bossMonsterId: string,
  rank: BossSkillRank
): BossSignatureVisualSpec {
  const entry = Object.prototype.hasOwnProperty.call(BOSS_SPECS, bossMonsterId)
    ? BOSS_SPECS[bossMonsterId]
    : FALLBACK_SPEC;
  const row = entry[rank];
  return {
    bossMonsterId,
    rank,
    title: row.title,
    beamCount: row.beamCount,
    projectileCount: row.projectileCount,
    spireCount: row.spireCount,
    ringCount: row.ringCount,
    hasEclipseCorona: Boolean(row.hasEclipseCorona),
  };
}
