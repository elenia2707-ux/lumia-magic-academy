import React from 'react';
import { ELEMENTS } from '../data/elements';
import { MONSTER_MAP } from '../data/monsters';
import { STORY_MAP } from '../data/stories';
import { TEACHERS } from '../data/teachers';

interface ExamTipModalProps {
  examEpisodeId: string;
  onClose: () => void;
  onAutoSetupAndRetry: () => void;
  onOpenDeck: () => void;
}

const BOSS_TIPS: Record<string, { headline: string; tips: string[] }> = {
  boss_scarecrow_golem: {
    headline: '입학 실기 첫 관문! 상성만 맞추면 거뜬해요.',
    tips: [
      '🔥 불꽃 속성 보스이므로 ⚡ 번개 마법(스파크 볼트·체인 라이트닝)을 덱에 넣으면 피해가 +35% 올라가요.',
      '카일라·제논 교실 수업을 Lv.1~2만 올려도 기본 스탯이 크게 강화됩니다.',
    ],
  },
  boss_scarecrow_overcharged: {
    headline: '제논 선생님이 번개 과부하 코어를 달아놓았어요!',
    tips: [
      '⚡ 번개 속성 보스의 약점은 🌿 대지 마법이에요. 대지 지팡이(떡갈나무)와 메테오 바위·가시 덩굴을 챙겨보세요.',
      '🌿 자연 치유를 슬롯 조건 [HP≤60%]로 두면 후반 버티기가 훨씬 쉬워집니다.',
    ],
  },
  boss_owl_guardian: {
    headline: '1학년 진급시험 최종 관문이에요! 정비 후 도전해요.',
    tips: [
      '⚡ 번개 수호상에게는 🌿 대지 마법 + ❄️ 빙결 방벽(보호막) 조합이 가장 안정적이에요.',
      '장비 탭에서 보유 장비를 +1~+3 마력 세공하고, 마법 승급(Lv.2~3)으로 화력을 끌어올려 보세요!',
    ],
  },
  boss_frost_colossus: {
    headline: '얼음 호수 결계 거수는 주기적으로 빙결 장벽을 쳐요!',
    tips: [
      '❄️ 얼음 속성 보스의 약점은 🔥 불꽃 마법(화염 폭풍·피닉스 버스트)이에요.',
      '🔥 화상을 걸고 ❄️ 얼음 마법으로 [열충격] 연쇄를 터뜨리거나, 2학년 펫 2마리 원소 공명을 활용해 보세요!',
    ],
  },
  boss_masked_raven: {
    headline: '레이븐의 2페이즈 과부하 차징을 끊는 게 핵심이에요!',
    tips: [
      'HP 50% 이하에서 ⚡ 과부하 방출 2턴 차징에 돌입합니다. 이때 ❄️ 빙결 마법(거대 빙하 송곳니·프로스트 노바)이 적중하면 차징이 즉시 캔슬되고 방어력이 무너져요!',
      '⚡ 번개 속성이므로 주력 딜은 🌿 대지 비기(가시나무 대폭발)로 넣고, ❄️ 빙결 1칸 + 🌿 치유(HP≤60%) 1칸을 배치해 보세요.',
    ],
  },
  boss_clockwork_warden: {
    headline: '황금 태엽 수호기사는 3턴마다 두꺼운 태엽 장벽을 세워요!',
    tips: [
      '🌿 대지 속성 보스의 약점은 ❄️ 얼음 마법(앱솔루트 제로·거대 빙하 송곳니)이에요. 3학년 빙결 지팡이와 ❄️ 얼음 덱으로 장벽을 깨뜨려 보세요.',
      '🔴 빨간 해골(공격 약화)을 자주 걸므로, ❄️ 빙결/둔화 후 🌿 대지 마법으로 [쇄빙] 연쇄를 섞으면 방어력까지 깎을 수 있어요!',
    ],
  },
  boss_astra_dragon: {
    headline: '최종 졸업시험! 아스트라의 4원소 전환과 성좌 브레스에 대비해요!',
    tips: [
      'HP 75%·50%·25%마다 🔥불꽃 → ❄️얼음 → 🌿대지 → ⚡번개로 속성이 순환하며 별빛 브레스를 차징해요. ❄️ 빙결 마법(앱솔루트 제로·거대 빙하 송곳니)으로 차징을 캔슬해 보세요!',
      '4속성이 골고루 등장하니 Tier-3 궁극 마법을 2~3개 해독하고, 3학년 펫 2마리(원소 순환 공명)와 +3 이상 세공된 3학년 장비로 도전하면 합격률이 크게 올라가요.',
    ],
  },
  boss_night_crow: {
    headline: '시계탑 그림자의 히든 보스! 사신의 낫 베기와 2페이즈 가속을 조심해요!',
    tips: [
      '⚡ 번개 속성 보스이므로 약점인 🌿 대지 마법(세계수의 진노·가시나무 대폭발·메테오 바위)으로 화력을 집중해 보세요.',
      '3턴마다 검은 해골·빨간 해골을 동시에 거는 [사신의 낫 베기]가 날아오니, 🌿 자연 치유나 ❄️ 빙결 방벽을 [HP≤60%] 슬롯에 배치하면 안정적으로 버틸 수 있어요.',
    ],
  },
  boss_crystal_slime_king: {
    headline: '수정 동굴의 왕관 슬라임! 불꽃 마법으로 수정 방벽을 녹여요!',
    tips: [
      '❄️ 얼음 속성 중간보스이므로 🔥 불꽃 마법(파이어볼·피닉스 버스트)이 약점이에요.',
      '3턴마다 [수정 광선 방벽]으로 둔화를 거니, 카일라·제논 교실 수업을 조금 올리고 도전하면 가볍게 클리어할 수 있어요.',
    ],
  },
  boss_comet_drake_elder: {
    headline: '별빛 천문대의 성좌 혜성 비룡! 번개 마법으로 맞서세요!',
    tips: [
      '🔥 불꽃 속성 중간보스이므로 ⚡ 번개 마법(천둥신의 심판·연쇄 쌍둥이 낙뢰·체인 라이트닝)이 약점이에요.',
      '3턴마다 화상을 거는 [성좌 혜성 브레스]에 대비해 🌿 자연 치유를 [HP≤60%] 슬롯에 배치해 보세요.',
    ],
  },
  boss_chrono_hound_alpha: {
    headline: '태엽 회랑의 시간 사냥개! 가속 돌진을 대지 마법으로 받아쳐요!',
    tips: [
      '⚡ 번개 속성 중간보스이므로 🌿 대지 마법(세계수의 진노·가시나무 대폭발)으로 약점을 찌르세요.',
      '3턴마다 [시침 가속 돌진]으로 감전을 걸고 빨라지니, ❄️ 프로스트 노바나 빙결 방벽으로 속도를 늦추면 유리해집니다.',
    ],
  },
  boss_coral_archturtle: {
    headline: '여름 합숙 1학기 기말 보스! 단단한 산호 등껍질을 불꽃으로 녹여요!',
    tips: [
      '❄️ 얼음 속성 보스이므로 🔥 불꽃 마법(파이어볼·피닉스 버스트)과 불꽃 파트너 펫(파이폭스)이 약점을 정확히 찔러요.',
      '3턴마다 [산호 해류 방벽]을 두르니 카일라 교실 수업을 Lv.4~6까지 올리고 장비를 +1~+2 세공하면 거뜬히 합격해요!',
    ],
  },
  boss_grimoire_archon: {
    headline: '금서고의 마도서 군주! 룬 폭뢰와 실명을 대지 마법으로 제압해요!',
    tips: [
      '⚡ 번개 속성 보스이므로 약점인 🌿 대지 마법(가시나무 대폭발·메테오 바위·가시 덩굴)을 주력으로 세팅하세요.',
      '3턴마다 [금서 룬 폭뢰]로 검은 해골과 감전을 거니, 🌿 자연 치유를 [HP≤60%] 조건으로 두면 안정적으로 돌파할 수 있어요.',
    ],
  },
  boss_mandragora_queen: {
    headline: '버려진 온실의 만드라고라 여왕! 얼음 마법으로 가시 포자진을 얼려버려요!',
    tips: [
      '🌿 대지 속성 보스의 약점은 ❄️ 얼음 마법(거대 빙하 송곳니·프로스트 노바·블리자드)이에요.',
      '3턴마다 [달빛 가시 포자진]으로 중독과 공격 약화를 걸어오니, 2학년 펫 2마리 동행 원소 공명과 ❄️ 빙결 방벽을 활용해 보세요!',
    ],
  },
  boss_solar_chimera_sage: {
    headline: '3학년 1학기 기말 실기! 태양로 성수의 포효를 번개 속도로 압도해요!',
    tips: [
      '🔥 불꽃 속성 보스이므로 ⚡ 번개 마법(천둥신의 심판·연쇄 쌍둥이 낙뢰·체인 라이트닝)이 +35% 약점 피해를 입혀요.',
      '3턴마다 [백양의 성염 포효]로 화상과 파란 해골(방어 약화)을 거니, ❄️ 빙결 방벽이나 🌿 자연 치유를 한 칸 챙기면 든든해요!',
    ],
  },
  boss_chronos_archivist: {
    headline: '초월 결계는 일반 빙결이 통하지 않아요! 수동 Tier-5 오리진으로 파쇄하세요!',
    tips: [
      '❄️ 얼음 속성 보스이므로 🔥 불꽃 Tier-4 초월 각성기(크림슨 슈퍼노바)·메테오 스트라이크와 제5슬롯 [오리진 : 프로미넌스 창세염] 조합이 약점을 찔러요.',
      'HP 55% 이하에서 전개하는 [🌟성좌 초월 결계]는 빙결 면역이지만, 오리진 게이지 100%를 아껴 두었다가 수동 발동하면 장벽이 즉각 파쇄되고 +10% 추가 폭발 피해와 2턴 성좌 결박이 들어갑니다!',
    ],
  },
  boss_void_eclipse_leviathan: {
    headline: '개기일식 성좌룡 레비아탄! 번개 각성기와 수동 오리진 카운터가 핵심이에요!',
    tips: [
      '🔥 불꽃 속성 보스이므로 ⚡ 번개 마법(아스트랄 뇌신 강림·천둥신의 심판)과 제5슬롯 [오리진 : 크로노스 신뢰창]이 +35% 약점 피해를 입혀요.',
      'HP 60%·28%에서 두 차례 [🌟개기일식 초월 결계]를 전개하니, 성좌 각성 신수(오리진 충전 가속)와 장비 3줄 별빛 각인을 맞추면 결계마다 오리진 카운터를 꽂을 수 있어요!',
    ],
  },
  boss_lumia_founder_echo: {
    headline: '천 년 전 창립 대마도사의 최종 시련! 대지 덱·성좌 각성 펫·별빛 각인을 총동원해요!',
    tips: [
      '⚡ 번개 속성 보스이므로 🌿 대지 Tier-4 초월 각성기(아발론 세계수 성역)·세계수의 진노와 제5슬롯 [오리진 : 에덴 창세 성수](즉시 체력 50% 회복+정화)가 최고의 공략 열쇠예요!',
      'HP 65%·30%의 [🌟창세 12궁 초월 결계]를 수동 Tier-5 오리진으로 파쇄하고, 4-1~4-3 심연 신화 장비 +10 세공 및 SS 등급 별빛 각인으로 화력을 극대화해 보세요!',
    ],
  },
  boss_mirror_archmage: {
    headline: '아스텔은 3턴마다 거울 장벽을 치고 얼음↔번개 원소를 반전해요!',
    tips: [
      '기본 ❄️ 얼음 속성과 반전 후 ⚡ 번개 속성 모두를 찌를 수 있도록 🔥 불꽃 마법 + 🌿 대지 마법을 함께 편성하면 언제나 약점을 공략할 수 있어요.',
      'HP 50% 이하의 [🪞수경 프리즘 대폭발] 차징은 ❄️ 빙결 마법이나 수동 [🌟 Tier-5 오리진]으로 즉시 캔슬할 수 있어요!',
    ],
  },
  boss_marionette_queen: {
    headline: '태엽 여왕 코펠리아! 얼음 마법과 빙결/오리진 캔슬로 피날레를 멈춰요!',
    tips: [
      '🌿 대지 속성 보스이므로 ❄️ 얼음 마법(앱솔루트 제로·이터널 블리자드 코어·거대 빙하 송곳니)이 +35% 약점 피해를 입혀요.',
      'HP 52% 이하에서 차징하는 [🎭종막의 그랑 피날레]를 ❄️ 빙결 또는 수동 [🌟 Tier-5 오리진]으로 끊고, 보상 성유물 정수로 12성유물을 복원해 보세요!',
    ],
  },
  boss_abyssal_glacier_wyrm: {
    headline: '성좌백룡 베르글라! 불꽃 각성기와 수동 Tier-5 오리진으로 절대영도 결계를 깨요!',
    tips: [
      '❄️ 얼음 속성 심연 EX 레이드 보스이므로 🔥 불꽃 Tier-4 초월 각성기(크림슨 슈퍼노바)와 제5슬롯 [오리진 : 프로미넌스 창세염]이 핵심이에요.',
      'HP 58%·26%의 [🌟절대영도 초월 결계]는 일반 빙결 면역 & 일반 피해 82% 경감이 적용되니, 게이지를 모았다가 수동 [Tier-5 오리진]으로 한 방에 파쇄하세요!',
    ],
  },
  boss_vellum_gargoyle: {
    headline: '금서고 양피지 봉인 가고일! 얼음 마법으로 단단한 고문서 석상을 얼려버려요!',
    tips: [
      '🌿 대지 속성 보스이므로 ❄️ 얼음 마법(아이스 샤드·프로스트 노바·블리자드)과 세레나 교실 수업이 +35% 약점을 찔러요.',
      '3턴마다 [금서 봉인 사슬진]으로 둔화를 걸고 HP 50%에서 방벽을 치니, 🌿 자연 치유를 [HP≤60%]에 두면 1학년도 거뜬히 격파할 수 있어요!',
    ],
  },
  boss_shadow_inquisitor: {
    headline: '마왕군 심문관 녹스! 불꽃 비기로 몰아붙이고 2페이즈 단검 차징은 빙결로 끊어요!',
    tips: [
      '❄️ 얼음 속성 밀사이므로 🔥 불꽃 비기(화염 폭풍·피닉스 버스트)와 2학년 불꽃 지팡이가 가장 강력해요.',
      'HP 50% 이하에서 [🌑칠흑 성식 단검술]을 2턴 차징할 때 ❄️ 빙결 마법(거대 빙하 송곳니·프로스트 노바)을 맞추면 차징이 즉시 캔슬됩니다!',
    ],
  },
  boss_abyss_vanguard_knight: {
    headline: '칠흑 마장기병 두라한! 대지 궁극기로 약점을 찌르고 파성격 차징을 빙결로 막아요!',
    tips: [
      '⚡ 번개 속성 중갑 선봉장이므로 🌿 대지 마법(세계수의 진노·아발론 세계수 성역·가시나무 대폭발)이 +35% 약점 피해를 줘요.',
      'HP 50% 이하의 [⚔️성식 마장 파성격] 2턴 차징을 ❄️ 빙결 마법으로 캔슬하면 두꺼운 마갑 방어력이 한 번에 무너집니다!',
    ],
  },
  boss_demon_archduke_balor: {
    headline: '마왕성 총사령관 발로르! 번개 Tier-4 각성기와 수동 Tier-5 오리진으로 성문을 뚫어요!',
    tips: [
      '🔥 불꽃 속성 대공이므로 ⚡ 번개 Tier-4 각성기(아스트랄 뇌신 강림)와 제5슬롯 [오리진 : 크로노스 신뢰창]이 +35% 직격 약점이에요.',
      'HP 60%·28% 두 차례 [🌟홍련 마갑 초월 결계]를 전개하니, 오리진 게이지 100%를 모아 두었다가 수동 [Tier-5 오리진]으로 카운터 파쇄하세요!',
    ],
  },
  boss_demon_king_malleus: {
    headline: '최종보스 칠흑 성식의 마왕 말레우스! 왕관 원소 전환과 2회 초월 결계를 오리진으로 파쇄해요!',
    tips: [
      '기본 ⚡ 번개 → HP 66% 🔥 홍련 일식 → HP 33% ⚡ 종언 성식으로 속성을 바꾸므로, 🌿 대지 + ⚡ 번개 Tier-4 각성기를 함께 편성하면 모든 페이즈에서 압도할 수 있어요!',
      'HP 66%·33%에 펼쳐지는 [🌟천년 성식 초월 결계]를 수동 [Tier-5 오리진]으로 파쇄하고, 12성유물과 황금 성좌 마력로의 힘을 총동원해 천 년의 밤을 끝내세요!',
    ],
  },
  boss_cult_veronica: {
    headline: '칠흑 일식회 제3석 베로니카! 저주인형 가시실은 얼음 마법으로 얼려 끊어요!',
    tips: [
      '🌿 대지 속성 흑마녀이므로 ❄️ 얼음 마법(아이스 샤드·프로스트 노바·블리자드)과 세레나 교실 수업이 +35% 약점 피해를 입혀요.',
      '클라라 보건선생님께 약초를 선물해 호감도를 올리면 위기 순간 [💖응급 비약] 회복량이 늘고 중독·공격 약화도 자동으로 정화해 줘요!',
    ],
  },
  boss_cult_lucian: {
    headline: '위장 도서부원 루시안! 불꽃 비기로 몰아붙이고 금서 환영 일식 차징은 빙결로 끊어요!',
    tips: [
      '❄️ 얼음 속성 환영 흑마술사이므로 🔥 불꽃 비기(화염 폭풍·피닉스 버스트)와 레온과의 합동 스터디 보너스가 직격 약점이에요.',
      'HP 50% 이하에서 차징하는 [📖금서 환영 일식]은 ❄️ 빙결 마법(거대 빙하 송곳니·프로스트 노바)을 맞추면 즉시 캔슬됩니다!',
    ],
  },
  boss_cult_gideon: {
    headline: '가짜 장학관 기드온! 번개 궁극기로 심판 방벽을 뚫고 흑염창 차징을 빙결로 막아요!',
    tips: [
      '🔥 불꽃 속성 심판관이므로 ⚡ 번개 마법(천둥신의 심판·연쇄 쌍둥이 낙뢰)과 제논·피나 시너지가 +35% 약점 피해를 줘요.',
      'HP 50% 이하의 [⚖️이단 심판의 흑염창] 2턴 차징을 ❄️ 빙결로 끊으면 방어력이 무너져 손쉽게 제압할 수 있어요!',
    ],
  },
  boss_archbishop_malakai: {
    headline: '일식회 총책 대주교 말라카이! 3학년 결전은 빙결 캔슬, 마왕성 재결전은 수동 오리진으로 파쇄해요!',
    tips: [
      '기본 ⚡ 번개 속성이므로 🌿 대지 궁극기·Tier-4 각성기(세계수의 진노·아발론 세계수 성역)가 핵심 주력 딜이에요.',
      '3학년 시계탑 결전에서는 ❄️ 빙결로 성식진 차징을 끊을 수 있고, Ch.6 마왕성 내성 재결전에서는 빙결 면역 초월 결계와 🔥불꽃 원소 전환을 쓰니 수동 [🌟 Tier-5 오리진]으로 정면 파쇄하세요!',
    ],
  },
  boss_windmill_scarecrow_baron: {
    headline: '바람개비 밀밭의 호박남작! 얼음 마법으로 가을 덩굴 풍차를 멈춰요!',
    tips: [
      '🌿 대지 속성 보스이므로 ❄️ 얼음 마법(아이스 샤드·프로스트 노바·스노우 스톰)과 세레나 선생님 수업이 +35% 약점 피해를 입혀요.',
      '덩굴 회오리와 호박 등불 연타를 버티려면 브람 선생님의 🌿 자연 치유를 [HP≤60%] 슬롯에 두면 아주 안정적이에요.',
    ],
  },
  boss_aqueduct_hydradrake: {
    headline: '수정 지하수로의 쌍두 수룡! 불꽃 마법으로 차가운 수룡포를 녹여요!',
    tips: [
      '❄️ 얼음 속성 보스이므로 🔥 불꽃 마법(화염 폭풍·피닉스 버스트·파이어 애로우)과 카일라 선생님 수업이 +35% 직격 약점이에요.',
      '쌍두 교차 수압 공격과 둔화에 대비해 2학년 펫 2마리 동행 공명과 ❄️ 빙결 방벽(보호막)을 함께 챙겨 보세요!',
    ],
  },
  boss_marsh_plague_alchemist: {
    headline: '붉은 안개 늪지의 연금술사 벨제라! 얼음 각성기로 독무 가마솥을 얼려요!',
    tips: [
      '🌿 대지 속성 보스이므로 ❄️ 얼음 Tier-4 초월 각성기(이터널 블리자드 코어·앱솔루트 제로)와 제5슬롯 [오리진 : 영겁의 빙하궁]이 +35% 약점 피해를 줘요.',
      '맹독 플라스크와 독무 증발진에 대비해 클라라 보건선생님 호감도(응급 비약 자동 정화)와 🌿 자연 치유를 함께 준비하면 든든해요.',
    ],
  },
  boss_dungeon_warden_cerberus: {
    headline: '지하감옥 총간수장 지옥견 펜리르! 번개 각성기로 삼두 업화를 제압해요!',
    tips: [
      '🔥 불꽃 속성 보스이므로 ⚡ 번개 Tier-4 초월 각성기(아스트랄 뇌신강림·천둥신의 심판)와 제5슬롯 [오리진 : 크로노스 천벌의 창]이 핵심 약점이에요.',
      '삼두 송곳니 돌진의 화력을 낮추려면 🔥 파이어 애로우(공격 약화)나 ❄️ 빙결 방벽을 섞어 턴 버티기를 챙겨 보세요.',
    ],
  },
  boss_hangar_magitek_colossus: {
    headline: '최종 공성병기 마도거신 타이탄! 초월 결계는 수동 Tier-5 오리진으로 파쇄하세요!',
    tips: [
      '⚡ 번개 속성 거신이므로 🌿 대지 Tier-4 초월 각성기(세계수 아발론의 성역·가이아의 분노)와 제5슬롯 [오리진 : 에덴의 창세수]가 직격 약점이에요.',
      'HP 55% 이하에서 전개하는 궤도 뇌광포 [🌟초월 결계]는 일반 빙결 면역이므로, 오리진 게이지 100%를 아꼈다가 수동 [Tier-5 오리진]으로 단번에 파쇄하세요!',
    ],
  },
  boss_sanctum_eclipse_twin_knights: {
    headline: '일식·월식 쌍둥이 마장성! 얼음↔번개 속성 전환과 초월 결계에 대비해요!',
    tips: [
      '전투 중 ❄️ 얼음 ↔ ⚡ 번개 속성을 교대로 전환하므로, 🔥 불꽃(크림슨 슈퍼노바) + 🌿 대지(세계수 아발론의 성역)를 함께 편성하면 언제나 약점을 찌를 수 있어요.',
      '일월식 [🌟초월 결계]는 일반 빙결이 통하지 않으니, 제논·미리암 선생님과 성좌 각성 신수의 오리진 충전 보너스를 챙겨 수동 [Tier-5 오리진]으로 정면 파쇄하세요!',
    ],
  },
  boss_rose_labyrinth_queen_alice: {
    headline: '해시계 장미 미궁의 시계여왕 하트리아! 번개 마법과 빙결 캔슬이 핵심이에요!',
    tips: [
      '🔥 불꽃 속성 보스이므로 ⚡ 번개 마법(체인 라이트닝·스파크 볼트·연쇄 쌍둥이 낙뢰)이 +35% 약점 피해를 입혀요.',
      'HP 50% 이하에서 차징하는 [🌹장미 티타임 폭주]는 ❄️ 빙결 마법(거대 빙하 송곳니·프로스트 노바)으로 즉시 캔슬할 수 있어요!',
    ],
  },
  boss_aetheria_wind_harbor_archon: {
    headline: '구름 부두의 창공 제독 제피로스! 대지 각성기와 빙결 캔슬로 항로를 열어요!',
    tips: [
      '⚡ 번개 속성 제독이므로 🌿 대지 Tier-4 초월 각성기(아발론 세계수 성역)·세계수의 진노와 제5슬롯 [오리진 : 에덴 창세 성수]가 +35% 약점이에요.',
      'HP 50% 이하에서 차징하는 [🌪️천공 폭풍 뇌전포]는 ❄️ 빙결 마법 또는 수동 [Tier-5 오리진]으로 즉시 끊어 낼 수 있어요!',
    ],
  },
  boss_aetheria_starfall_leviathan: {
    headline: '은하 역류 폭포의 천상수룡 셀레스티아! 불꽃 각성기로 은빛 해일을 녹여요!',
    tips: [
      '❄️ 얼음 속성 천상수룡이므로 🔥 불꽃 Tier-4 초월 각성기(크림슨 슈퍼노바)·메테오 스트라이크와 제5슬롯 [오리진 : 프로미넌스 창세염]이 핵심 주력 딜이에요.',
      'HP 50% 이하의 [🌊은하 역류 해일] 2턴 차징을 ❄️ 빙결 마법으로 캔슬하면 단단한 수호 방벽과 방어력이 한 번에 무너져요!',
    ],
  },
  boss_aetheria_equinox_arbiter: {
    headline: '황금 천칭 심판관 아스트레아! 초월 결계는 수동 Tier-5 오리진으로 파쇄하세요!',
    tips: [
      '🌿 대지 속성 심판관이므로 ❄️ 얼음 Tier-4 초월 각성기(이터널 블리자드 코어·앱솔루트 제로)와 얼음 오리진 스킬이 +35% 직격 약점이에요.',
      'HP 60%·28% 두 차례 전개하는 [🌟황금 천칭 초월 결계]는 빙결 면역이므로, 오리진 게이지를 아껴 두었다가 수동 [Tier-5 오리진]으로 정면 파쇄하세요!',
    ],
  },
  boss_aetheria_skywhale_monarch: {
    headline: '태고 하늘고래 오케아노스! 불꽃 각성기와 수동 오리진 카운터로 성운 해역을 넘어요!',
    tips: [
      '❄️ 얼음 속성 군주이므로 🔥 불꽃 Tier-4 초월 각성기(크림슨 슈퍼노바)와 천공 에테리아 신화 세트 및 세라폭스 오라가 강력한 시너지를 냅니다.',
      'HP 60%·28%에서 펼치는 [🌟성운 대성가 초월 결계]는 일반 빙결이 통하지 않으니 수동 [Tier-5 오리진]으로 단번에 파쇄하세요!',
    ],
  },
  boss_aetheria_seraph_prime_luminas: {
    headline: '최종 시련 천상 수호신장 루미나스! 4원소 순환과 2회 초월 결계를 오리진으로 파쇄해요!',
    tips: [
      'HP 75%·50%·25%마다 🔥불꽃 → ❄️얼음 → 🌿대지 → ⚡번개로 속성이 순환하니, 빙결 마법과 주력 Tier-4 각성기를 고루 편성하고 원소 순환 공명 환수를 동행하세요!',
      'HP 75%(❄️얼음 전환)와 HP 25%(⚡번개 전환)에 전개되는 두 차례 [🌟창세 천상 초월 결계]는 오직 수동 [Tier-5 오리진]으로만 파쇄할 수 있어요!',
    ],
  },
};

export const ExamTipModal: React.FC<ExamTipModalProps> = ({
  examEpisodeId,
  onClose,
  onAutoSetupAndRetry,
  onOpenDeck,
}) => {
  const story = STORY_MAP[examEpisodeId];
  const boss = story?.examBossId ? MONSTER_MAP[story.examBossId] : null;
  const lina = TEACHERS.homeroom;
  const bossElem = boss ? ELEMENTS[boss.element] : ELEMENTS.fire;
  const weakElem = ELEMENTS[bossElem.weakTo];
  const guide = (boss && BOSS_TIPS[boss.id]) || {
    headline: '속성 상성과 수업·장비를 조금만 다듬으면 바로 합격할 수 있어요!',
    tips: [
      `보스의 약점인 ${weakElem.emoji} ${weakElem.label} 마법 중심으로 덱을 꾸려보세요.`,
      '장비 마력 세공(+1~+5)과 마법 승급을 활용하면 전투력이 빠르게 올라갑니다.',
    ],
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 12 }}>
          <img
            src={lina.sprite}
            alt={lina.name}
            style={{
              width: 66,
              height: 102,
              objectFit: 'contain',
              filter: 'drop-shadow(0 4px 5px rgba(0,0,0,0.28))',
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#764f8a', marginBottom: 2 }}>
              ⭐ 리나 담임선생님의 시험 공략 노트
            </div>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: 16 }}>
              {story?.title ?? '실기 시험'} 재도전 팁
            </h2>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: 12,
                color: 'var(--ink-secondary)',
                lineHeight: 1.45,
              }}
            >
              "{guide.headline}"
            </p>
          </div>
        </div>

        {boss && (
          <div className="item-row" style={{ marginBottom: 10 }}>
            <img
              src={boss.sprite}
              alt={boss.name}
              style={{ width: 48, height: 48, objectFit: 'contain' }}
            />
            <div className="item-info">
              <div className="item-name-line">
                <span>{boss.name}</span>
                <span
                  className="elem-pill"
                  style={{
                    background: weakElem.softBg,
                    color: weakElem.color,
                    borderColor: weakElem.borderColor,
                  }}
                >
                  약점 {weakElem.emoji} {weakElem.label}
                </span>
              </div>
              <div className="item-desc">
                속성: {bossElem.emoji} {bossElem.label} · 체력 {boss.baseHp.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        <div className="item-list" style={{ marginBottom: 14 }}>
          {guide.tips.map((tip, i) => (
            <div key={i} className="item-row" style={{ padding: '8px 10px' }}>
              <span className="grade-pill">TIP {i + 1}</span>
              <div className="item-desc" style={{ margin: 0, fontSize: 11.5 }}>
                {tip}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%', padding: '10px', fontSize: 13 }}
            onClick={onAutoSetupAndRetry}
          >
            ✨ 약점 자동 세팅 후 바로 재도전
          </button>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ flex: 1, fontSize: 12 }}
              onClick={onOpenDeck}
            >
              마법/펫 정비하기
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ flex: 1, fontSize: 12 }}
              onClick={onClose}
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
