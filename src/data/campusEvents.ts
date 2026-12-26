import { CLASSMATES } from './classmates';
import { PET_MAP } from './pets';
import { TEACHERS } from './teachers';
import type {
  CampusBuffId,
  ClassmateId,
  PlayerSaveState,
  TeacherId,
} from '../types/game';

export const CAMPUS_BUFF_DURATION_MS = 30 * 60 * 1000;

export interface CampusBuffDef {
  id: CampusBuffId;
  emoji: string;
  name: string;
  label: string;
  description: string;
  durationMs: number;
  accentColor: string;
  expMult?: number;
  goldMult?: number;
  dropMult?: number;
  lessonSpeedMult?: number;
  matkPct?: number;
  originChargePct?: number;
  critRatePct?: number;
  bossDmgPct?: number;
}

export interface CampusBuffModifiers {
  activeBuffIds: CampusBuffId[];
  expMult: number;
  goldMult: number;
  dropMult: number;
  lessonSpeedMult: number;
  matkPct: number;
  originChargePct: number;
  critRatePct: number;
  bossDmgPct: number;
}

export interface CampusEventChoice {
  label: string;
  outcomeText: string;
  buffId: CampusBuffId;
  gold: number;
  credits: number;
  scrolls?: number;
  petTreats?: number;
  randomCardDrops?: number;
  teacherAffinity?: { teacherId: TeacherId; amount: number };
  classmateId?: ClassmateId;
}

export interface CampusEventData {
  id: string;
  minGrade: 1 | 2 | 3 | 4;
  title: string;
  speakerName: string;
  speakerTitle: string;
  sprite: string;
  accentColor: string;
  locationTag: string;
  dialogue: string;
  teacherId?: TeacherId;
  classmateId?: ClassmateId;
  petId?: string;
  choices: [CampusEventChoice, CampusEventChoice] | [CampusEventChoice, CampusEventChoice, CampusEventChoice];
}

export const CAMPUS_BUFF_DEFS: Record<CampusBuffId, CampusBuffDef> = {
  buff_exp_surge: {
    id: 'buff_exp_surge',
    emoji: '🔥',
    name: '열혈 실기 특강',
    label: '🔥 열혈 실기 특강',
    description: '30분간 전투 EXP +25%',
    durationMs: CAMPUS_BUFF_DURATION_MS,
    accentColor: '#b83c28',
    expMult: 1.25,
  },
  buff_gold_merchant: {
    id: 'buff_gold_merchant',
    emoji: '🪙',
    name: '학원 상인회 후원',
    label: '🪙 학원 상인회 후원',
    description: '30분간 전투 골드 +30%',
    durationMs: CAMPUS_BUFF_DURATION_MS,
    accentColor: '#a87618',
    goldMult: 1.3,
  },
  buff_card_clover: {
    id: 'buff_card_clover',
    emoji: '🍀',
    name: '네잎클로버 채집운',
    label: '🍀 네잎클로버 채집운',
    description: '30분간 마물 카드·재료 드롭 1.8배',
    durationMs: CAMPUS_BUFF_DURATION_MS,
    accentColor: '#3f7d48',
    dropMult: 1.8,
  },
  buff_origin_overclock: {
    id: 'buff_origin_overclock',
    emoji: '⚡',
    name: '마도기공 과충전',
    label: '⚡ 마도기공 과충전',
    description: '30분간 마력 +12% · 오리진 충전 +30%',
    durationMs: CAMPUS_BUFF_DURATION_MS,
    accentColor: '#8d6516',
    matkPct: 12,
    originChargePct: 30,
  },
  buff_library_focus: {
    id: 'buff_library_focus',
    emoji: '📚',
    name: '심야 도서관 집중',
    label: '📚 심야 도서관 집중',
    description: '30분간 교실 수업 속도 +35%',
    durationMs: CAMPUS_BUFF_DURATION_MS,
    accentColor: '#6b4c7a',
    lessonSpeedMult: 1.35,
  },
  buff_tactics_insight: {
    id: 'buff_tactics_insight',
    emoji: '⚔️',
    name: '레이븐의 실전 비기',
    label: '⚔️ 레이븐의 실전 비기',
    description: '30분간 치명타 +8%p · 보스 피해 +15%',
    durationMs: CAMPUS_BUFF_DURATION_MS,
    accentColor: '#3b486b',
    critRatePct: 8,
    bossDmgPct: 15,
  },
};

export const CAMPUS_BUFF_LIST: CampusBuffDef[] = [
  CAMPUS_BUFF_DEFS.buff_exp_surge,
  CAMPUS_BUFF_DEFS.buff_gold_merchant,
  CAMPUS_BUFF_DEFS.buff_card_clover,
  CAMPUS_BUFF_DEFS.buff_origin_overclock,
  CAMPUS_BUFF_DEFS.buff_library_focus,
  CAMPUS_BUFF_DEFS.buff_tactics_insight,
];

function isCampusBuffId(key: string): key is CampusBuffId {
  return Object.prototype.hasOwnProperty.call(CAMPUS_BUFF_DEFS, key);
}

export const CAMPUS_EVENTS: CampusEventData[] = [
  // ===== 1학년 돌발 이벤트 12종 =====
  {
    id: 'ce_g1_01',
    minGrade: 1,
    title: '아침 출석부 별 도장 뽑기',
    speakerName: TEACHERS.homeroom.name,
    speakerTitle: '우리 반 담임',
    sprite: TEACHERS.homeroom.sprite,
    accentColor: TEACHERS.homeroom.accentColor,
    locationTag: '1학년 2반 교실',
    teacherId: 'homeroom',
    dialogue:
      '종 울리기 3분 전 세이프! 오늘 출석부 별 도장을 딱 세 가지 색으로 준비해 뒀어. 어떤 색 도장으로 하루를 힘차게 열어볼까?',
    choices: [
      {
        label: '붉은 별 도장으로 기합 넣기',
        outcomeText: '리나 선생님이 붉은 별을 꾹 찍어주며 실기 응원을 건넸습니다!',
        buffId: 'buff_exp_surge',
        gold: 380,
        credits: 12,
        teacherAffinity: { teacherId: 'homeroom', amount: 6 },
      },
      {
        label: '보라 별 도장으로 자습 집중하기',
        outcomeText: '칠판 필기가 평소보다 또렷하게 머릿속에 스며듭니다!',
        buffId: 'buff_library_focus',
        gold: 320,
        credits: 16,
        teacherAffinity: { teacherId: 'homeroom', amount: 6 },
      },
      {
        label: '금색 별 도장으로 매점 용돈 받기',
        outcomeText: '개근 보너스로 상인회 교환 쿠폰까지 덤으로 받았습니다!',
        buffId: 'buff_gold_merchant',
        gold: 620,
        credits: 10,
        petTreats: 1,
      },
    ],
  },
  {
    id: 'ce_g1_02',
    minGrade: 1,
    title: '불꽃 연습장 화로 군고구마 소동',
    speakerName: TEACHERS.fire.name,
    speakerTitle: '불꽃 마법 담당',
    sprite: TEACHERS.fire.sprite,
    accentColor: TEACHERS.fire.accentColor,
    locationTag: '제1 실기 연습장',
    teacherId: 'fire',
    dialogue:
      '어이! 화력 조절 연습하다가 화로에 넣은 군고구마가 노릇하게 익어 버렸어! 냄새 맡고 애들 몰려오기 전에 빨리 하나 골라 가라고!',
    choices: [
      {
        label: '뜨거운 걸로 호호 불며 한 입!',
        outcomeText: '몸속 마력이 화끈하게 데워지며 전투 감각이 번쩍 깨어났습니다!',
        buffId: 'buff_exp_surge',
        gold: 420,
        credits: 10,
        teacherAffinity: { teacherId: 'fire', amount: 7 },
      },
      {
        label: '연습장 장작 정리를 거든다',
        outcomeText: '카일라 선생님이 고맙다며 용돈과 마력 종이 뭉치를 쥐여줬습니다.',
        buffId: 'buff_gold_merchant',
        gold: 680,
        credits: 12,
        scrolls: 1,
        teacherAffinity: { teacherId: 'fire', amount: 5 },
      },
      {
        label: '반쪽을 떼어 파트너 펫과 나눈다',
        outcomeText: '고소한 냄새를 따라온 희귀 몬스터 흔적까지 술술 보입니다!',
        buffId: 'buff_card_clover',
        gold: 400,
        credits: 10,
        petTreats: 2,
      },
    ],
  },
  {
    id: 'ce_g1_03',
    minGrade: 1,
    title: '창가의 얼음결정 홍차 시간',
    speakerName: TEACHERS.ice.name,
    speakerTitle: '얼음 마법 담당',
    sprite: TEACHERS.ice.sprite,
    accentColor: TEACHERS.ice.accentColor,
    locationTag: '얼음 마법 교실',
    teacherId: 'ice',
    dialogue:
      '오후 햇살이 유리창에 부서져 참 맑네요. 잠시 쉬어가며 설탕꽃을 띄운 홍차 한 잔 드실래요? 머리가 시원해지면 복습도 훨씬 잘 된답니다.',
    choices: [
      {
        label: '차분히 홍차를 마시며 필기를 정리한다',
        outcomeText: '빙결 결정처럼 정돈된 사고로 수업 진도가 훌쩍 빨라졌습니다.',
        buffId: 'buff_library_focus',
        gold: 350,
        credits: 15,
        scrolls: 1,
        teacherAffinity: { teacherId: 'ice', amount: 7 },
      },
      {
        label: '얼음 조각으로 급소 조준 연습을 부탁한다',
        outcomeText: '차갑게 벼린 마력 결정을 통해 약점을 꿰뚫는 감각을 배웠습니다.',
        buffId: 'buff_tactics_insight',
        gold: 450,
        credits: 12,
        teacherAffinity: { teacherId: 'ice', amount: 5 },
      },
    ],
  },
  {
    id: 'ce_g1_04',
    minGrade: 1,
    title: '뒤뜰 온실 네잎클로버 화분',
    speakerName: TEACHERS.earth.name,
    speakerTitle: '대지 마법 & 약초학 담당',
    sprite: TEACHERS.earth.sprite,
    accentColor: TEACHERS.earth.accentColor,
    locationTag: '학원 뒤뜰 유리 온실',
    teacherId: 'earth',
    dialogue:
      '허허, 이리 와 보게나! 지난밤 비를 맞고 약초 화분 사이에 반짝이는 네잎클로버가 한 무더기나 돋아났구먼. 자네가 제일 먼저 골라 보게.',
    choices: [
      {
        label: '책갈피에 끼워 채집 주머니에 넣는다',
        outcomeText: '온실의 행운이 깃들어 전리품과 마물 카드가 눈에 잘 띕니다!',
        buffId: 'buff_card_clover',
        gold: 420,
        credits: 12,
        randomCardDrops: 1,
        teacherAffinity: { teacherId: 'earth', amount: 6 },
      },
      {
        label: '캐모마일 차로 우려 마시며 쉰다',
        outcomeText: '느긋하지만 깊은 집중력이 온몸을 감쌉니다.',
        buffId: 'buff_library_focus',
        gold: 360,
        credits: 16,
        petTreats: 1,
        teacherAffinity: { teacherId: 'earth', amount: 6 },
      },
      {
        label: '약초 바구니를 상인회에 납품한다',
        outcomeText: '브람 선생님과 함께 짭짤한 온실 후원금을 나눴습니다!',
        buffId: 'buff_gold_merchant',
        gold: 740,
        credits: 10,
      },
    ],
  },
  {
    id: 'ce_g1_05',
    minGrade: 1,
    title: '복도 전등 스파크 대참사',
    speakerName: TEACHERS.lightning.name,
    speakerTitle: '번개 마법 & 마도공학 담당',
    sprite: TEACHERS.lightning.sprite,
    accentColor: TEACHERS.lightning.accentColor,
    locationTag: '본관 2층 중앙 복도',
    teacherId: 'lightning',
    dialogue:
      '으악, 큰일 났다! 신형 코일 시험하다가 복도 전등이 펑 터졌어! 리나 쌤 오기 전에 5초 안에 수습해야 하는데, 나 좀 도와줄래?!',
    choices: [
      {
        label: '스파크 잔류를 지팡이로 빨아들인다',
        outcomeText: '번개 에너지가 지팡이에 고스란히 충전돼 마력이 넘칩니다!',
        buffId: 'buff_origin_overclock',
        gold: 460,
        credits: 12,
        teacherAffinity: { teacherId: 'lightning', amount: 7 },
      },
      {
        label: '고글 닦고 파손된 전선을 교체한다',
        outcomeText: '제논 선생님이 비밀 연구비에서 두둑한 수고비를 떼어 줬습니다!',
        buffId: 'buff_gold_merchant',
        gold: 760,
        credits: 10,
        teacherAffinity: { teacherId: 'lightning', amount: 5 },
      },
      {
        label: '순간 가속 리듬을 그대로 메모한다',
        outcomeText: '0.3초 술식 박자를 익혀 실기 성장 속도가 부쩍 올랐습니다!',
        buffId: 'buff_exp_surge',
        gold: 400,
        credits: 14,
      },
    ],
  },
  {
    id: 'ce_g1_06',
    minGrade: 1,
    title: '혼자 책장 넘기는 마도서',
    speakerName: TEACHERS.librarian.name,
    speakerTitle: '고대 도서관 수석 사서',
    sprite: TEACHERS.librarian.sprite,
    accentColor: TEACHERS.librarian.accentColor,
    locationTag: '중앙 도서관 창가',
    teacherId: 'librarian',
    dialogue:
      '쉿… 저기 맨 위 서가의 오래된 도감이 아까부터 혼자 파르르 책장을 넘기고 있어요. 당신을 반기는 인사인가 봐요. 어떤 쪽을 펼쳐 볼까요?',
    choices: [
      {
        label: '원소 이론이 빼곡한 주석 페이지를 읽는다',
        outcomeText: '책 속의 다정한 문장들이 수업 이해도를 단숨에 끌어올렸습니다.',
        buffId: 'buff_library_focus',
        gold: 380,
        credits: 18,
        scrolls: 1,
        teacherAffinity: { teacherId: 'librarian', amount: 7 },
      },
      {
        label: '책갈피에 끼운 낡은 마물 삽화를 살핀다',
        outcomeText: '그림과 똑닮은 마물 카드 한 장이 사르르 떨어졌습니다!',
        buffId: 'buff_card_clover',
        gold: 440,
        credits: 12,
        randomCardDrops: 1,
        teacherAffinity: { teacherId: 'librarian', amount: 6 },
      },
    ],
  },
  {
    id: 'ce_g1_07',
    minGrade: 1,
    title: '햇살 양호실의 오후 박하차',
    speakerName: TEACHERS.infirmary.name,
    speakerTitle: '양호실 보건교사',
    sprite: TEACHERS.infirmary.sprite,
    accentColor: TEACHERS.infirmary.accentColor,
    locationTag: '별관 1층 양호실',
    teacherId: 'infirmary',
    dialogue:
      '어머, 눈 밑이 살짝 피곤해 보이네~? 딱 10분만 커튼 치고 따뜻한 박하차 한 잔 마시다 가. 이 누나가 약병 정리하면서 말동무해 줄게~',
    choices: [
      {
        label: '박하차를 마시며 눈을 살짝 붙인다',
        outcomeText: '개운한 기운이 돌아 다음 실기 연습이 거뜬하게 느껴집니다!',
        buffId: 'buff_exp_surge',
        gold: 400,
        credits: 13,
        petTreats: 1,
        teacherAffinity: { teacherId: 'infirmary', amount: 7 },
      },
      {
        label: '비약 라벨 붙이기를 함께 돕는다',
        outcomeText: '클라라 선생님이 구급 상자 후원금과 비스킷을 챙겨 주었습니다!',
        buffId: 'buff_gold_merchant',
        gold: 640,
        credits: 12,
        petTreats: 2,
        teacherAffinity: { teacherId: 'infirmary', amount: 6 },
      },
    ],
  },
  {
    id: 'ce_g1_08',
    minGrade: 1,
    title: '레온의 방과 후 자율 대련 신청',
    speakerName: CLASSMATES.leon.name,
    speakerTitle: '불꽃 학파 라이벌',
    sprite: CLASSMATES.leon.sprite,
    accentColor: CLASSMATES.leon.accentColor,
    locationTag: '해 질 녘 운동장',
    classmateId: 'leon',
    dialogue:
      '야! 바로 기숙사 들어갈 거 아니지? 오늘 실기 점수 1점 차로 아쉽게 졌다고! 해 지기 전에 운동장 세 바퀴랑 화염구 맞추기 한 판 하자!',
    choices: [
      {
        label: '정정당당하게 화염구 과녁 대결!',
        outcomeText: '서로의 불꽃에 자극받아 실기 경험치가 쭉쭉 올랐습니다!',
        buffId: 'buff_exp_surge',
        gold: 460,
        credits: 12,
        classmateId: 'leon',
        teacherAffinity: { teacherId: 'fire', amount: 4 },
      },
      {
        label: '진 사람이 매점 빵 쏘기로 내기한다',
        outcomeText: '아슬아슬하게 승리해 레온에게 단팥빵 값과 상금을 받아 냈습니다!',
        buffId: 'buff_gold_merchant',
        gold: 700,
        credits: 10,
        classmateId: 'leon',
      },
      {
        label: '지팡이 스텝과 급소 견제를 맞춰 본다',
        outcomeText: '라이벌과 합을 맞춘 덕분에 보스의 빈틈이 한결 선명해집니다.',
        buffId: 'buff_tactics_insight',
        gold: 430,
        credits: 12,
        classmateId: 'leon',
      },
    ],
  },
  {
    id: 'ce_g1_09',
    minGrade: 1,
    title: '유나의 반장 특제 요약 노트',
    speakerName: CLASSMATES.yuna.name,
    speakerTitle: '우리 반 학급 반장',
    sprite: CLASSMATES.yuna.sprite,
    accentColor: CLASSMATES.yuna.accentColor,
    locationTag: '도서관 맞은편 자습실',
    classmateId: 'yuna',
    dialogue:
      '잠깐, 거기 너! 다음 주 쪽지시험 범위 또 놓친 거 아니지? 착각하지 마, 우리 반 평균 깎일까 봐 파란 형광펜으로 정리한 노트를 잠깐 빌려주는 것뿐이야.',
    choices: [
      {
        label: '형광펜 요점을 꼼꼼히 받아 적는다',
        outcomeText: '유나 표 요약 노트 덕분에 수업 흡수율이 무려 35% 올라갔습니다!',
        buffId: 'buff_library_focus',
        gold: 360,
        credits: 17,
        classmateId: 'yuna',
      },
      {
        label: '약점 속성 도표까지 통째로 분석한다',
        outcomeText: '차분한 논리로 적의 급소를 찌르는 감각이 날카로워졌습니다.',
        buffId: 'buff_tactics_insight',
        gold: 460,
        credits: 14,
        scrolls: 1,
        classmateId: 'yuna',
      },
    ],
  },
  {
    id: 'ce_g1_10',
    minGrade: 1,
    title: '토비의 따끈한 감자 수프 나누기',
    speakerName: CLASSMATES.toby.name,
    speakerTitle: '대지 학파 단짝',
    sprite: CLASSMATES.toby.sprite,
    accentColor: CLASSMATES.toby.accentColor,
    locationTag: '기숙사 식당 뒷문',
    classmateId: 'toby',
    dialogue:
      '헤헤, 마침 잘 왔다! 브람 선생님 온실 허브랑 크림을 듬뿍 넣어서 감자 수프를 한 솥 끓였거든. 네 몫이랑 파트너 펫 간식까지 챙겨 뒀어!',
    choices: [
      {
        label: '식빵을 찍어 든든하게 두 그릇!',
        outcomeText: '뱃속이 따뜻하게 차오르며 전리품 채집 발걸음이 가벼워집니다!',
        buffId: 'buff_card_clover',
        gold: 420,
        credits: 11,
        petTreats: 2,
        classmateId: 'toby',
      },
      {
        label: '수프 당번 설거지를 함께 거든다',
        outcomeText: '사감님이 기특하다며 기숙사 장학 용돈을 건네주었습니다.',
        buffId: 'buff_gold_merchant',
        gold: 690,
        credits: 12,
        classmateId: 'toby',
      },
      {
        label: '허브차 보온병을 받아 자습하러 간다',
        outcomeText: '온기 가득한 향기 덕분에 교실 수업 집중도가 쑥 올라갑니다!',
        buffId: 'buff_library_focus',
        gold: 370,
        credits: 15,
        classmateId: 'toby',
      },
    ],
  },
  {
    id: 'ce_g1_11',
    minGrade: 1,
    title: '피나의 마력 나침반 1호 실험',
    speakerName: CLASSMATES.fina.name,
    speakerTitle: '번개 학파 발명 소녀',
    sprite: CLASSMATES.fina.sprite,
    accentColor: CLASSMATES.fina.accentColor,
    locationTag: '마도공학 동아리방',
    classmateId: 'fina',
    dialogue:
      '짜잔~! 어제 밤새 땜질한 [마력 증폭 나침반 1호]야! 바늘이 빙글빙글 도는데…… 어라, 지금 네 지팡이랑 공명하기 시작했어! 스위치 눌러볼래?',
    choices: [
      {
        label: '출력 다이얼을 한 칸만 올려 본다',
        outcomeText: '찌릿한 공명 파동이 지팡이를 타고 오리진 충전을 가속했습니다!',
        buffId: 'buff_origin_overclock',
        gold: 480,
        credits: 13,
        classmateId: 'fina',
      },
      {
        label: '바늘이 가리킨 구석 상자를 열어 본다',
        outcomeText: '먼지 쌓인 서랍 속에서 잃어버렸던 상인회 코인을 찾아냈습니다!',
        buffId: 'buff_gold_merchant',
        gold: 780,
        credits: 10,
        classmateId: 'fina',
      },
      {
        label: '숨은 전리품 반응만 쏙 탐지한다',
        outcomeText: '나침반이 반짝이며 필드 위 숨겨진 마물 카드를 가리켰습니다!',
        buffId: 'buff_card_clover',
        gold: 420,
        credits: 12,
        randomCardDrops: 1,
        classmateId: 'fina',
      },
    ],
  },
  {
    id: 'ce_g1_12',
    minGrade: 1,
    title: '안뜰 분수대의 불꼬리 여우',
    speakerName: PET_MAP.pet_fire_01.name,
    speakerTitle: PET_MAP.pet_fire_01.species,
    sprite: PET_MAP.pet_fire_01.sprite,
    accentColor: '#c94f2b',
    locationTag: '학원 중앙 분수대',
    petId: 'pet_fire_01',
    dialogue:
      '킁킁! 캭! (작은 불꼬리 여우가 분수대 턱에서 빙글빙글 돌며 바지 끝자락을 잡아당깁니다. 덤불 속에 무언가 반짝이는 걸 발견한 모양이에요!)',
    choices: [
      {
        label: '여우를 따라 덤불 속을 함께 살핀다',
        outcomeText: '행운의 클로버와 함께 반짝이는 마물 카드가 덤불에서 튀어나왔습니다!',
        buffId: 'buff_card_clover',
        gold: 440,
        credits: 10,
        petTreats: 2,
        randomCardDrops: 1,
      },
      {
        label: '머리를 쓰다듬으며 술래잡기해 준다',
        outcomeText: '꼬리를 흔드는 여우와 뛰어논 덕분에 민첩한 실기 감각이 깨어납니다.',
        buffId: 'buff_exp_surge',
        gold: 400,
        credits: 12,
        petTreats: 2,
      },
    ],
  },

  // ===== 2학년 돌발 이벤트 10종 =====
  {
    id: 'ce_g2_01',
    minGrade: 2,
    title: '마도공방 황동 태엽 정리',
    speakerName: TEACHERS.workshop.name,
    speakerTitle: '마도공방 수석 세공장인',
    sprite: TEACHERS.workshop.sprite,
    accentColor: TEACHERS.workshop.accentColor,
    locationTag: '서쪽 마도공방',
    teacherId: 'workshop',
    dialogue:
      '하하하! 잘 왔다, 2학년! 제논이랑 피나 녀석이 어젯밤 태엽 상자를 몽땅 엎어 놓고 갔거든. 30분만 같이 분류하면 내가 근사한 답례를 해 주마!',
    choices: [
      {
        label: '크기별로 꼼꼼히 분류해 준다',
        outcomeText: '가렌 주임이 두둑한 공방 수고비와 세공 팁을 아낌없이 쥐여줬습니다!',
        buffId: 'buff_gold_merchant',
        gold: 1650,
        credits: 16,
        teacherAffinity: { teacherId: 'workshop', amount: 8 },
      },
      {
        label: '고출력 마나 코일 조율을 구경한다',
        outcomeText: '룬 전도율을 직접 체감해 마력과 오리진 충전 속도가 치솟았습니다!',
        buffId: 'buff_origin_overclock',
        gold: 1120,
        credits: 20,
        scrolls: 1,
        teacherAffinity: { teacherId: 'workshop', amount: 6 },
      },
      {
        label: '자투리 룬 강철 조각을 챙긴다',
        outcomeText: '장비의 매듭을 다듬어 보스 급소를 노리는 힘이 한층 강해졌습니다.',
        buffId: 'buff_tactics_insight',
        gold: 1240,
        credits: 18,
        teacherAffinity: { teacherId: 'workshop', amount: 6 },
      },
    ],
  },
  {
    id: 'ce_g2_02',
    minGrade: 2,
    title: '환수사육장 쌍둥이 공명 훈련',
    speakerName: TEACHERS.bestiary.name,
    speakerTitle: '환수사육장 사감',
    sprite: TEACHERS.bestiary.sprite,
    accentColor: TEACHERS.bestiary.accentColor,
    locationTag: '동쪽 환수사육장',
    teacherId: 'bestiary',
    dialogue:
      '어서 오세요! 오늘은 아기 스노우버니와 볼트캣이 기분이 아주 좋아서 공명 파동이 맑게 울려요. 두 아이와 함께 따뜻한 오후 훈련을 해 보실래요?',
    choices: [
      {
        label: '건초 정리를 도우며 간식을 나눈다',
        outcomeText: '환수들의 밝은 기운이 모여 카드와 재료 드롭 운이 크게 올랐습니다!',
        buffId: 'buff_card_clover',
        gold: 1150,
        credits: 18,
        petTreats: 3,
        randomCardDrops: 1,
        teacherAffinity: { teacherId: 'bestiary', amount: 8 },
      },
      {
        label: '쌍둥이 호흡에 맞춰 마력을 순환시킨다',
        outcomeText: '두 박자의 공명이 울리며 마력과 오리진 충전 속도가 솟구쳤습니다!',
        buffId: 'buff_origin_overclock',
        gold: 1200,
        credits: 20,
        petTreats: 2,
        teacherAffinity: { teacherId: 'bestiary', amount: 7 },
      },
      {
        label: '사육장 산책로 순찰을 맡는다',
        outcomeText: '부지런한 동행 덕분에 경험치 획득 리듬이 경쾌하게 올라갔습니다!',
        buffId: 'buff_exp_surge',
        gold: 1100,
        credits: 18,
        petTreats: 2,
      },
    ],
  },
  {
    id: 'ce_g2_03',
    minGrade: 2,
    title: '전술 훈련장 새벽 기습 점검',
    speakerName: TEACHERS.tactics.name,
    speakerTitle: '실전 전술 교관',
    sprite: TEACHERS.tactics.sprite,
    accentColor: TEACHERS.tactics.accentColor,
    locationTag: '지하 전술 훈련장',
    teacherId: 'tactics',
    dialogue:
      '……늦었군. 0.4초. 실전에서는 지팡이를 쥔 손끝의 망설임 하나가 승패를 가른다. 오늘도 허투루 넘길 생각은 없겠지?',
    choices: [
      {
        label: '숨을 죽이고 급소 파훼 교본을 따른다',
        outcomeText: '레이븐 교관의 날카로운 눈썰미가 전수되어 치명타와 보스 화력이 급상승했습니다!',
        buffId: 'buff_tactics_insight',
        gold: 1250,
        credits: 22,
        teacherAffinity: { teacherId: 'tactics', amount: 9 },
      },
      {
        label: '연속 회피 100회를 악착같이 버틴다',
        outcomeText: '묵묵히 끝까지 버틴 당신에게 고개를 끄덕이며 실기 비기를 전수했습니다.',
        buffId: 'buff_exp_surge',
        gold: 1180,
        credits: 20,
        scrolls: 1,
        teacherAffinity: { teacherId: 'tactics', amount: 7 },
      },
      {
        label: '훈련장 블랙커피를 한 잔 올려 둔다',
        outcomeText: '교관은 투덜거리면서도 오리진 공명 타이밍 팁을 조용히 건넸습니다.',
        buffId: 'buff_origin_overclock',
        gold: 1080,
        credits: 20,
        teacherAffinity: { teacherId: 'tactics', amount: 6 },
      },
    ],
  },
  {
    id: 'ce_g2_04',
    minGrade: 2,
    title: '시계탑 광장의 맑은 종소리',
    speakerName: TEACHERS.headmaster.name,
    speakerTitle: '마법학교 루미아 교장',
    sprite: TEACHERS.headmaster.sprite,
    accentColor: TEACHERS.headmaster.accentColor,
    locationTag: '시계탑 중앙 광장',
    teacherId: 'headmaster',
    dialogue:
      '허허, 바람이 참 선선하구나. 오늘 시계탑 종소리가 유난히 맑게 울리기에 잠시 내려와 보았단다. 네가 지금 가장 갈고닦고 싶은 공부는 무엇이냐?',
    choices: [
      {
        label: '네 원소의 조화로운 수업 진도입니다',
        outcomeText: '교장 선생님의 인자한 미소와 함께 수업 효율이 크게 트였습니다.',
        buffId: 'buff_library_focus',
        gold: 1100,
        credits: 26,
        scrolls: 1,
        teacherAffinity: { teacherId: 'headmaster', amount: 8 },
      },
      {
        label: '거대한 시험 보스를 꺾을 담력입니다',
        outcomeText: '시계탑 종소리처럼 흔들리지 않는 기백이 지팡이 끝에 맺혔습니다!',
        buffId: 'buff_tactics_insight',
        gold: 1320,
        credits: 22,
        teacherAffinity: { teacherId: 'headmaster', amount: 7 },
      },
    ],
  },
  {
    id: 'ce_g2_05',
    minGrade: 2,
    title: '수정 펭귄의 반짝이 조약돌',
    speakerName: PET_MAP.pet_ice_02.name,
    speakerTitle: PET_MAP.pet_ice_02.species,
    sprite: PET_MAP.pet_ice_02.sprite,
    accentColor: '#2d79a8',
    locationTag: '꽁꽁 얼음 연못가',
    petId: 'pet_ice_02',
    dialogue:
      '펭! 펭! (수정 펭귄이 배로 미끄러져 오더니 햇살에 영롱하게 빛나는 파란 조약돌과 접힌 종이 카드를 발치에 쓱 밀어 놓습니다!)',
    choices: [
      {
        label: '반짝이 조약돌과 카드를 소중히 받는다',
        outcomeText: '수정 펭귄의 맑은 행운 덕분에 드롭 운이 눈부시게 올라갔습니다!',
        buffId: 'buff_card_clover',
        gold: 1200,
        credits: 16,
        petTreats: 2,
        randomCardDrops: 1,
      },
      {
        label: '물고기 비스킷을 건네고 스케이트를 탄다',
        outcomeText: '매끄러운 빙판 위를 달리며 교실보다 빠른 실전 감각을 익혔습니다!',
        buffId: 'buff_exp_surge',
        gold: 1120,
        credits: 18,
        petTreats: 2,
      },
    ],
  },
  {
    id: 'ce_g2_06',
    minGrade: 2,
    title: '불꽃과 얼음의 합동 시범 수업',
    speakerName: TEACHERS.fire.name,
    speakerTitle: '불꽃 마법 담당',
    sprite: TEACHERS.fire.sprite,
    accentColor: TEACHERS.fire.accentColor,
    locationTag: '대강당 실기 무대',
    teacherId: 'fire',
    dialogue:
      '오, 딱 좋았어! 세레나 쌤이랑 합동 시범을 짜는데 조교가 하나 필요했거든. 화끈한 불꽃 쪽이랑 우아한 얼음 쪽, 어디에 서 볼래?',
    choices: [
      {
        label: '카일라 쌤 옆에서 불꽃 연쇄를 터뜨린다',
        outcomeText: '관중석의 환호 속에 실기 경험치가 폭발적으로 차올랐습니다!',
        buffId: 'buff_exp_surge',
        gold: 1280,
        credits: 18,
        teacherAffinity: { teacherId: 'fire', amount: 8 },
      },
      {
        label: '두 원소의 온도차 공명을 조절한다',
        outcomeText: '융해 반응의 숨결을 느껴 마력과 오리진 충전 속도가 급등했습니다!',
        buffId: 'buff_origin_overclock',
        gold: 1220,
        credits: 22,
        teacherAffinity: { teacherId: 'ice', amount: 6 },
      },
      {
        label: '무대 관람권 장학 후원을 정산한다',
        outcomeText: '시범 수업이 대박이 나 상인회 특별 후원금을 두둑히 받았습니다!',
        buffId: 'buff_gold_merchant',
        gold: 1850,
        credits: 16,
      },
    ],
  },
  {
    id: 'ce_g2_07',
    minGrade: 2,
    title: '심야 마력 측정기 불법 개조',
    speakerName: TEACHERS.lightning.name,
    speakerTitle: '번개 마법 & 마도공학 담당',
    sprite: TEACHERS.lightning.sprite,
    accentColor: TEACHERS.lightning.accentColor,
    locationTag: '제논 교수 연구실',
    teacherId: 'lightning',
    dialogue:
      '쉿! 교장 선생님께는 절대 비밀이야! 측정기 리미터를 살짝 풀면 마력 회전율이 두 배쯤 튀어오를 것 같은데, 같이 데이터 좀 뽑아 볼래?',
    choices: [
      {
        label: '번개 스위치를 딸깍 올린다!',
        outcomeText: '파란 섬광과 함께 마도기공 과충전 상태가 완벽하게 안정됐습니다!',
        buffId: 'buff_origin_overclock',
        gold: 1300,
        credits: 20,
        scrolls: 1,
        teacherAffinity: { teacherId: 'lightning', amount: 8 },
      },
      {
        label: '측정 기록지를 도서관 서식에 정리한다',
        outcomeText: '정교한 파형 분석 덕분에 수업 진도가 순식간에 술술 넘어갑니다!',
        buffId: 'buff_library_focus',
        gold: 1080,
        credits: 25,
        teacherAffinity: { teacherId: 'lightning', amount: 6 },
      },
      {
        label: '남은 황동 부품을 공방에 되판다',
        outcomeText: '생각보다 비싸게 팔려 주머니가 묵직해졌습니다!',
        buffId: 'buff_gold_merchant',
        gold: 1920,
        credits: 14,
      },
    ],
  },
  {
    id: 'ce_g2_08',
    minGrade: 2,
    title: '외곽 담벼락 야간 순찰 교대',
    speakerName: CLASSMATES.leon.name,
    speakerTitle: '불꽃 학파 라이벌',
    sprite: CLASSMATES.leon.sprite,
    accentColor: CLASSMATES.leon.accentColor,
    locationTag: '학교 북쪽 외곽 담장',
    classmateId: 'leon',
    dialogue:
      '어이, 수고한다! 요새 이상한 녀석들이 자꾸 얼씬거려서 나도 한 바퀴 더 돌던 참이야. 네가 뒷문 쪽 좀 봐 주면 나도 숨 돌리기 딱 좋을 텐데!',
    choices: [
      {
        label: '보폭을 맞춰 야간 모의 경계를 선다',
        outcomeText: '긴장감 속 순찰을 완벽히 마쳐 실전 급소 감각이 바짝 날카로워졌습니다.',
        buffId: 'buff_tactics_insight',
        gold: 1280,
        credits: 20,
        classmateId: 'leon',
      },
      {
        label: '떨어진 상인회 분실 지갑을 찾아 준다',
        outcomeText: '감사 인사 대신 든든한 순찰 수당과 따뜻한 호빵이 돌아왔습니다!',
        buffId: 'buff_gold_merchant',
        gold: 1820,
        credits: 18,
        petTreats: 1,
        classmateId: 'leon',
      },
    ],
  },
  {
    id: 'ce_g2_09',
    minGrade: 2,
    title: '빙결 차징 캔슬 타이밍 표',
    speakerName: CLASSMATES.yuna.name,
    speakerTitle: '우리 반 학급 반장',
    sprite: CLASSMATES.yuna.sprite,
    accentColor: CLASSMATES.yuna.accentColor,
    locationTag: '중앙 도서관 2층 열람석',
    classmateId: 'yuna',
    dialogue:
      '이 표 좀 봐. 세레나 선생님께 여쭤본 빙결 타이밍과 보스 호흡 주기를 초 단위로 정리해 뒀어. ……고마우면 나중에 복습 시간엔 졸지 마.',
    choices: [
      {
        label: '핵심 패턴을 통째로 외워 둔다',
        outcomeText: '유나의 완벽한 분석표로 보스전의 빈틈을 꿰뚫어 보게 되었습니다!',
        buffId: 'buff_tactics_insight',
        gold: 1220,
        credits: 22,
        classmateId: 'yuna',
      },
      {
        label: '이론 해설을 들으며 자습 속도를 높인다',
        outcomeText: '머릿속이 얼음물처럼 맑아지며 수업 진도가 날개 달린 듯 진행됩니다.',
        buffId: 'buff_library_focus',
        gold: 1080,
        credits: 26,
        scrolls: 1,
        classmateId: 'yuna',
      },
      {
        label: '서고에서 누락된 마물 도감을 보완한다',
        outcomeText: '보상처럼 반짝이는 마물 카드 한 장이 도표 사이에 끼어 있었습니다!',
        buffId: 'buff_card_clover',
        gold: 1180,
        credits: 18,
        randomCardDrops: 1,
        classmateId: 'yuna',
      },
    ],
  },
  {
    id: 'ce_g2_10',
    minGrade: 2,
    title: '구름 올빼미가 물어온 봉투',
    speakerName: PET_MAP.pet_lightning_02.name,
    speakerTitle: PET_MAP.pet_lightning_02.species,
    sprite: PET_MAP.pet_lightning_02.sprite,
    accentColor: '#9c781d',
    locationTag: '시계탑 창틀 위',
    petId: 'pet_lightning_02',
    dialogue:
      '부엉—! (구름 올빼미가 작은 스파크 깃털을 흔들며 학원 상인회 인장이 찍힌 낡은 봉투 하나를 책상 위에 툭 내려놓고 날개를 퍼덕입니다.)',
    choices: [
      {
        label: '봉투 속 교환권을 즉시 정산한다',
        outcomeText: '우편 배달 기념으로 학원 상인회의 후원이 30분간 쏟아집니다!',
        buffId: 'buff_gold_merchant',
        gold: 1980,
        credits: 16,
        petTreats: 2,
      },
      {
        label: '날개에 묻은 번개 별가루를 모은다',
        outcomeText: '짜릿한 정전기가 지팡이에 감돌아 마력과 오리진이 힘차게 차오릅니다!',
        buffId: 'buff_origin_overclock',
        gold: 1200,
        credits: 18,
        petTreats: 2,
      },
    ],
  },

  // ===== 3학년 돌발 이벤트 10종 =====
  {
    id: 'ce_g3_01',
    minGrade: 3,
    title: '졸업 앨범 사진 촬영 전 소동',
    speakerName: TEACHERS.homeroom.name,
    speakerTitle: '우리 반 담임',
    sprite: TEACHERS.homeroom.sprite,
    accentColor: TEACHERS.homeroom.accentColor,
    locationTag: '3학년 교실 앞 복도',
    teacherId: 'homeroom',
    dialogue:
      '잠깐, 교복 리본 삐뚤어졌잖아! 벌써 졸업 앨범 찍는 날이라니 시간 진짜 빠르다… 이리 와 봐, 선생님이 멋지게 손봐 줄게!',
    choices: [
      {
        label: '반장·동기들과 교탁 앞에서 찰칵!',
        outcomeText: '환하게 웃는 사진과 함께 학원 생활의 마지막 스퍼트가 불타오릅니다!',
        buffId: 'buff_exp_surge',
        gold: 2700,
        credits: 28,
        teacherAffinity: { teacherId: 'homeroom', amount: 10 },
      },
      {
        label: '졸업생 기념 우표와 쿠폰을 챙긴다',
        outcomeText: '리나 선생님이 3년 개근 선물이라며 두둑한 후원금을 건넸습니다.',
        buffId: 'buff_gold_merchant',
        gold: 4200,
        credits: 24,
        petTreats: 2,
        teacherAffinity: { teacherId: 'homeroom', amount: 8 },
      },
      {
        label: '촬영 대기 중 시험 범위를 총정리한다',
        outcomeText: '차분한 마무리가 이어지며 수업 효율이 35% 높아졌습니다!',
        buffId: 'buff_library_focus',
        gold: 2450,
        credits: 34,
        scrolls: 1,
      },
    ],
  },
  {
    id: 'ce_g3_02',
    minGrade: 3,
    title: '연구실 7번째 화재 진압 공로상',
    speakerName: TEACHERS.ice.name,
    speakerTitle: '얼음 마법 담당',
    sprite: TEACHERS.ice.sprite,
    accentColor: TEACHERS.ice.accentColor,
    locationTag: '본관 3층 복도',
    teacherId: 'ice',
    dialogue:
      '후후… 제논 선생님이 올해도 일곱 번째 스파크 사고를 내셨어요. 다행히 당신이 재빨리 서리 주문으로 도와준 덕분에 무사했네요. 작은 보답이에요.',
    choices: [
      {
        label: '빙결 응축 비법을 한 수 청한다',
        outcomeText: '맑고 단단한 마력 흐름이 깃들어 마력과 오리진 충전이 크게 빨라졌습니다!',
        buffId: 'buff_origin_overclock',
        gold: 2800,
        credits: 30,
        scrolls: 2,
        teacherAffinity: { teacherId: 'ice', amount: 10 },
      },
      {
        label: '투명한 얼음 꽃다발을 도서관에 둔다',
        outcomeText: '얼음 꽃향기 아래 집중력이 깊어지며 수업 진도가 쑥쑥 올라갑니다.',
        buffId: 'buff_library_focus',
        gold: 2550,
        credits: 36,
        teacherAffinity: { teacherId: 'ice', amount: 8 },
      },
    ],
  },
  {
    id: 'ce_g3_03',
    minGrade: 3,
    title: '별빛 라벤더 묘목 심기',
    speakerName: TEACHERS.earth.name,
    speakerTitle: '대지 마법 & 약초학 담당',
    sprite: TEACHERS.earth.sprite,
    accentColor: TEACHERS.earth.accentColor,
    locationTag: '온실 안쪽 화단',
    teacherId: 'earth',
    dialogue:
      '허허, 졸업을 앞두고 자네 이름으로 별빛 라벤더 묘목을 심어 두려 하네. 몇 년 뒤에 돌아와도 향긋하게 반겨줄 수 있도록 함께 흙을 다져 주겠나?',
    choices: [
      {
        label: '정성스레 흙을 다지고 물을 준다',
        outcomeText: '뿌리가 깊은 나무처럼 대지의 행운이 깃들어 드롭률이 1.8배 뛰었습니다!',
        buffId: 'buff_card_clover',
        gold: 2650,
        credits: 28,
        petTreats: 3,
        randomCardDrops: 1,
        teacherAffinity: { teacherId: 'earth', amount: 10 },
      },
      {
        label: '햇빛 잘 드는 잎사귀를 정돈한다',
        outcomeText: '고요한 숲 냄새에 쌓였던 피로가 녹아 실기 성장 속도가 치솟았습니다!',
        buffId: 'buff_exp_surge',
        gold: 2750,
        credits: 26,
        teacherAffinity: { teacherId: 'earth', amount: 8 },
      },
      {
        label: '수확한 라벤더 향낭을 시장에 맡긴다',
        outcomeText: '루미아 명물 향낭이 불티나게 팔려 짭짤한 후원금이 쌓였습니다!',
        buffId: 'buff_gold_merchant',
        gold: 4450,
        credits: 24,
      },
    ],
  },
  {
    id: 'ce_g3_04',
    minGrade: 3,
    title: '금서고 제3서가 심야 정리',
    speakerName: TEACHERS.librarian.name,
    speakerTitle: '고대 도서관 수석 사서',
    sprite: TEACHERS.librarian.sprite,
    accentColor: TEACHERS.librarian.accentColor,
    locationTag: '도서관 지하 금서고',
    teacherId: 'librarian',
    dialogue:
      '달빛이 서가에 스며드는 시간이에요. 고대 주문서들의 먼지를 함께 털어 주셔서 정말 고마워요. 오늘은 특별히 한 권을 오래 펼쳐 보셔도 좋아요.',
    choices: [
      {
        label: '고대 학파의 집중 필사본을 정독한다',
        outcomeText: '오랜 지혜가 스며들어 교실 수업이 35% 더 빠르게 완성됩니다!',
        buffId: 'buff_library_focus',
        gold: 2500,
        credits: 38,
        scrolls: 2,
        teacherAffinity: { teacherId: 'librarian', amount: 10 },
      },
      {
        label: '봉인된 삽화첩에서 마물 문양을 베낀다',
        outcomeText: '도감 속 그림이 반짝이며 마물 카드 한 장으로 모습을 드러냈습니다!',
        buffId: 'buff_card_clover',
        gold: 2700,
        credits: 28,
        randomCardDrops: 1,
        teacherAffinity: { teacherId: 'librarian', amount: 8 },
      },
      {
        label: '서고 등불의 마력석을 함께 교체한다',
        outcomeText: '은은한 성좌 빛이 지팡이에 배어 마력과 오리진이 과충전됩니다!',
        buffId: 'buff_origin_overclock',
        gold: 2850,
        credits: 30,
      },
    ],
  },
  {
    id: 'ce_g3_05',
    minGrade: 3,
    title: '특제 박하 응급 비약 조수',
    speakerName: TEACHERS.infirmary.name,
    speakerTitle: '양호실 보건교사',
    sprite: TEACHERS.infirmary.sprite,
    accentColor: TEACHERS.infirmary.accentColor,
    locationTag: '양호실 연금 조제대',
    teacherId: 'infirmary',
    dialogue:
      '어머, 졸업시험 준비하느라 정신없지? 로브 안주머니에 넣어 줄 특제 박하 비약을 배합 중인데, 불 조절 딱 3분만 도와줄래~?',
    choices: [
      {
        label: '에메랄드 빛깔로 깔끔하게 달여 낸다',
        outcomeText: '생기 넘치는 향기에 전투 경험치와 컨디션이 함께 최고조에 달했습니다!',
        buffId: 'buff_exp_surge',
        gold: 2800,
        credits: 30,
        petTreats: 3,
        teacherAffinity: { teacherId: 'infirmary', amount: 10 },
      },
      {
        label: '예비 비약 세트를 상인회에 넘긴다',
        outcomeText: '보건실 인기 상품이 되어 후원 골드가 넉넉히 들어왔습니다!',
        buffId: 'buff_gold_merchant',
        gold: 4300,
        credits: 26,
        petTreats: 2,
        teacherAffinity: { teacherId: 'infirmary', amount: 8 },
      },
    ],
  },
  {
    id: 'ce_g3_06',
    minGrade: 3,
    title: '룬 강철 모루 담금질 구경',
    speakerName: TEACHERS.workshop.name,
    speakerTitle: '마도공방 수석 세공장인',
    sprite: TEACHERS.workshop.sprite,
    accentColor: TEACHERS.workshop.accentColor,
    locationTag: '마도공방 화로 앞',
    teacherId: 'workshop',
    dialogue:
      '쾅! 쾅! 어때, 토비 녀석 방패에 룬 테두리를 덧댄 소리가 경쾌하지? 이 기세로 네 지팡이 끝 마력석도 살짝 손봐 줄까, 아니면 단골 할인 쿠폰을 줄까?',
    choices: [
      {
        label: '지팡이 마력 전도율을 극대화한다',
        outcomeText: '세공된 마력석 덕분에 마력과 오리진 충전 속도가 훌쩍 뛰어올랐습니다!',
        buffId: 'buff_origin_overclock',
        gold: 2900,
        credits: 28,
        scrolls: 2,
        teacherAffinity: { teacherId: 'workshop', amount: 10 },
      },
      {
        label: '보스 갑주 파쇄용 룬 각도를 배운다',
        outcomeText: '강철의 약점을 파고드는 치명타 감각을 완벽히 익혔습니다!',
        buffId: 'buff_tactics_insight',
        gold: 2850,
        credits: 30,
        teacherAffinity: { teacherId: 'workshop', amount: 8 },
      },
      {
        label: '단골 VIP 후원 증서를 챙긴다',
        outcomeText: '공방 단골 혜택으로 전투 골드 획득량이 시원하게 상승했습니다!',
        buffId: 'buff_gold_merchant',
        gold: 4600,
        credits: 24,
      },
    ],
  },
  {
    id: 'ce_g3_07',
    minGrade: 3,
    title: '상급 환수들의 달빛 산책',
    speakerName: TEACHERS.bestiary.name,
    speakerTitle: '환수사육장 사감',
    sprite: TEACHERS.bestiary.sprite,
    accentColor: TEACHERS.bestiary.accentColor,
    locationTag: '달빛 환수 목장',
    teacherId: 'bestiary',
    dialogue:
      '솔라드레이크와 아스트라그리핀이 오늘 밤따라 하늘을 맴돌며 장난을 치네요. 별빛이 고운 날이니 파트너들과 함께 잠시 걷다 가실래요?',
    choices: [
      {
        label: '별빛이 내려앉은 풀밭을 함께 거닌다',
        outcomeText: '환수들의 축복이 깃들어 희귀 카드·재료 드롭 운이 크게 올랐습니다!',
        buffId: 'buff_card_clover',
        gold: 2650,
        credits: 28,
        petTreats: 4,
        randomCardDrops: 1,
        teacherAffinity: { teacherId: 'bestiary', amount: 10 },
      },
      {
        label: '비행 궤도에 맞춰 마법 시전 속도를 겨룬다',
        outcomeText: '시원한 밤바람을 가르며 경험치 성장 속도가 25% 빨라졌습니다!',
        buffId: 'buff_exp_surge',
        gold: 2750,
        credits: 26,
        petTreats: 2,
        teacherAffinity: { teacherId: 'bestiary', amount: 8 },
      },
    ],
  },
  {
    id: 'ce_g3_08',
    minGrade: 3,
    title: '교무실 설탕 세 스푼 커피',
    speakerName: TEACHERS.tactics.name,
    speakerTitle: '실전 전술 교관',
    sprite: TEACHERS.tactics.sprite,
    accentColor: TEACHERS.tactics.accentColor,
    locationTag: '교무실 창가 책상',
    teacherId: 'tactics',
    dialogue:
      '……제논 녀석이 또 내 책상 위에 설탕 세 스푼 넣은 커피를 놓고 갔더군. 쓴 걸 좋아한다고 몇 번을 말했는데… 넌 마시겠나?',
    choices: [
      {
        label: '달콤한 커피를 받아 들고 전술 문답을 나눈다',
        outcomeText: '교관의 드문 미소와 함께 실전 급소 비기를 아낌없이 전수받았습니다!',
        buffId: 'buff_tactics_insight',
        gold: 2950,
        credits: 32,
        teacherAffinity: { teacherId: 'tactics', amount: 10 },
      },
      {
        label: '쓴 원두커피로 새로 내려다 드린다',
        outcomeText: '흡족해한 레이븐 교관이 특별 오리진 방출 리듬을 교정해 주었습니다.',
        buffId: 'buff_origin_overclock',
        gold: 2750,
        credits: 30,
        scrolls: 2,
        teacherAffinity: { teacherId: 'tactics', amount: 10 },
      },
      {
        label: '두 분의 우정 어린 심부름비를 챙긴다',
        outcomeText: '제논 교수와 교관님 양쪽에서 몰래 챙겨 준 용돈이 쌓였습니다!',
        buffId: 'buff_gold_merchant',
        gold: 4400,
        credits: 26,
      },
    ],
  },
  {
    id: 'ce_g3_09',
    minGrade: 3,
    title: '기숙사 식당 주말 특식 카레',
    speakerName: CLASSMATES.toby.name,
    speakerTitle: '대지 학파 단짝',
    sprite: CLASSMATES.toby.sprite,
    accentColor: CLASSMATES.toby.accentColor,
    locationTag: '기숙사 대식당',
    classmateId: 'toby',
    dialogue:
      '벌써 졸업이라니 아직도 실감이 안 나… 그래서 오늘은 우리 넷이랑 전교생이 같이 먹는 주말 특식 카레를 준비했어! 한 접시 듬뿍 떠 줄까?',
    choices: [
      {
        label: '치즈 토핑 얹어 리필까지 야무지게!',
        outcomeText: '추억이 가득 담긴 카레 덕분에 전투 경험치 의욕이 불타오릅니다!',
        buffId: 'buff_exp_surge',
        gold: 2700,
        credits: 28,
        petTreats: 3,
        classmateId: 'toby',
      },
      {
        label: '남은 식자재를 상인회 바자회에 낸다',
        outcomeText: '토비 표 특제 카레가 대인기를 끌어 기금이 두둑히 모였습니다!',
        buffId: 'buff_gold_merchant',
        gold: 4550,
        credits: 26,
        classmateId: 'toby',
      },
      {
        label: '식사 후 조용히 졸업시험 요약을 나눈다',
        outcomeText: '배부르고 포근한 기분 속에 수업 효율이 훌쩍 올라갔습니다!',
        buffId: 'buff_library_focus',
        gold: 2500,
        credits: 35,
        classmateId: 'toby',
      },
    ],
  },
  {
    id: 'ce_g3_10',
    minGrade: 3,
    title: '비취 숲사슴의 달빛 약초밭',
    speakerName: PET_MAP.pet_earth_03.name,
    speakerTitle: PET_MAP.pet_earth_03.species,
    sprite: PET_MAP.pet_earth_03.sprite,
    accentColor: '#3f8a58',
    locationTag: '안개 숲 경계 언덕',
    petId: 'pet_earth_03',
    dialogue:
      '……(비취 숲사슴이 영롱한 뿔을 낮춰 고요한 별빛을 비춥니다. 발치의 이끼 사이로 희귀한 약초와 낡은 마물 카드가 모습을 드러냅니다.)',
    choices: [
      {
        label: '사슴의 축복 속에서 전리품을 수확한다',
        outcomeText: '맑은 숲의 기운을 머금어 카드·재료 드롭률이 크게 상승했습니다!',
        buffId: 'buff_card_clover',
        gold: 2800,
        credits: 26,
        petTreats: 3,
        randomCardDrops: 1,
      },
      {
        label: '이슬 맺힌 잎을 따서 교실로 돌아간다',
        outcomeText: '맑아진 호흡 덕분에 교실 수업 진도가 35% 빠르게 채워집니다!',
        buffId: 'buff_library_focus',
        gold: 2500,
        credits: 34,
        scrolls: 1,
      },
    ],
  },

  // ===== 4학년(졸업생) 돌발 이벤트 8종 =====
  {
    id: 'ce_g4_01',
    minGrade: 4,
    title: '명예 졸업생의 도서관 다과회',
    speakerName: TEACHERS.headmaster.name,
    speakerTitle: '마법학교 루미아 교장',
    sprite: TEACHERS.headmaster.sprite,
    accentColor: TEACHERS.headmaster.accentColor,
    locationTag: '교장실 발코니',
    teacherId: 'headmaster',
    dialogue:
      '허허, 루미아의 자랑스러운 수석 졸업생이 돌아왔구나! 신입생 시절의 풋풋하던 눈빛이 아직도 선한데, 오늘은 어떤 축복을 안겨 줄까?',
    choices: [
      {
        label: '창립자 별빛 통솔 강의를 청한다',
        outcomeText: '역대 교장의 비전 덕분에 치명타와 보스 피해가 묵직하게 올랐습니다!',
        buffId: 'buff_tactics_insight',
        gold: 6800,
        credits: 44,
        scrolls: 2,
        teacherAffinity: { teacherId: 'headmaster', amount: 12 },
      },
      {
        label: '졸업생 명예 장학 기금을 수령한다',
        outcomeText: '학원 상인회와 교장실에서 풍성한 원정 후원금을 지급했습니다!',
        buffId: 'buff_gold_merchant',
        gold: 10500,
        credits: 38,
        teacherAffinity: { teacherId: 'headmaster', amount: 10 },
      },
      {
        label: '별빛 서가의 고서 연구를 이어 간다',
        outcomeText: '고대 문헌의 흐름을 타 수업과 자율 연구 속도가 크게 빨라집니다!',
        buffId: 'buff_library_focus',
        gold: 6200,
        credits: 52,
        scrolls: 2,
      },
    ],
  },
  {
    id: 'ce_g4_02',
    minGrade: 4,
    title: '교관과 졸업생의 진검 스파링',
    speakerName: TEACHERS.tactics.name,
    speakerTitle: '실전 전술 교관',
    sprite: TEACHERS.tactics.sprite,
    accentColor: TEACHERS.tactics.accentColor,
    locationTag: '시계탑 최상층 연무장',
    teacherId: 'tactics',
    dialogue:
      '……눈빛이 한층 깊어졌군. 이젠 가르칠 게 거의 없지만, 등 뒤를 맡기는 동료로서 몸이 굳지 않게 딱 한 합만 맞춰 보자. 준비됐나?',
    choices: [
      {
        label: '정면 돌파로 급소 참격을 주고받는다',
        outcomeText: '전율이 흐르는 일합 끝에 실전 치명타·보스 피해 비기가 각성했습니다!',
        buffId: 'buff_tactics_insight',
        gold: 7400,
        credits: 46,
        teacherAffinity: { teacherId: 'tactics', amount: 12 },
      },
      {
        label: '오리진 공명 파동으로 검을 받아 낸다',
        outcomeText: '고농축 성좌 마력이 지팡이에 휘감겨 오리진 충전이 폭발적으로 빨라집니다!',
        buffId: 'buff_origin_overclock',
        gold: 6900,
        credits: 44,
        scrolls: 2,
        teacherAffinity: { teacherId: 'tactics', amount: 10 },
      },
      {
        label: '신입생들 앞에서 시범 경기를 연다',
        outcomeText: '후배들의 함성에 힘입어 경험치 획득 속도가 25% 뛰어올랐습니다!',
        buffId: 'buff_exp_surge',
        gold: 7200,
        credits: 42,
      },
    ],
  },
  {
    id: 'ce_g4_03',
    minGrade: 4,
    title: '홍련 용인 갑주 개시 축하 대련',
    speakerName: CLASSMATES.leon.name,
    speakerTitle: CLASSMATES.leon.gradTitle,
    sprite: CLASSMATES.leon.gradSprite,
    accentColor: CLASSMATES.leon.accentColor,
    locationTag: '학원 북문 광장',
    classmateId: 'leon',
    dialogue:
      '어때, 가렌 주임님이 새로 맞춰 주신 이 화룡 미스릴 갑주! 교복 벗고 스무 살이 돼서 다시 뭉치니까 진짜 가슴이 뛴다! 가볍게 한 판 붙어 보자고, 파트너!',
    choices: [
      {
        label: '전력으로 불꽃 공명 대련을 벌인다',
        outcomeText: '두 졸업생의 열기가 교정 하늘을 물들이며 경험치가 쭉쭉 쌓입니다!',
        buffId: 'buff_exp_surge',
        gold: 7600,
        credits: 42,
        classmateId: 'leon',
      },
      {
        label: '용린 마력을 지팡이에 잠시 흘려 받는다',
        outcomeText: '강렬한 홍련 마력 덕분에 마력과 오리진 충전이 함께 치솟았습니다!',
        buffId: 'buff_origin_overclock',
        gold: 7100,
        credits: 44,
        scrolls: 2,
        classmateId: 'leon',
      },
    ],
  },
  {
    id: 'ce_g4_04',
    minGrade: 4,
    title: '벚꽃길 개선 후 총참모의 차회',
    speakerName: CLASSMATES.yuna.name,
    speakerTitle: CLASSMATES.yuna.gradTitle,
    sprite: CLASSMATES.yuna.gradSprite,
    accentColor: CLASSMATES.yuna.accentColor,
    locationTag: '벚꽃길 야외 테라스',
    classmateId: 'yuna',
    dialogue:
      '흩날리는 벚꽃 아래서 다시 마주 앉으니 1학년 때가 어제 같네. 다음 원정 논문 초안을 써 왔는데…… 내 계산 밖의 변수인 너한테 제일 먼저 보여 주고 싶었어.',
    choices: [
      {
        label: '전략 도표를 함께 검토하며 다듬는다',
        outcomeText: '총참모의 정밀한 예측으로 치명타와 보스 공략 화력이 한층 날카로워졌습니다!',
        buffId: 'buff_tactics_insight',
        gold: 6800,
        credits: 48,
        classmateId: 'yuna',
      },
      {
        label: '이론 주석을 읽으며 연구 효율을 올린다',
        outcomeText: '유나와의 완벽한 호흡 속에 교실 자율 연구 속도가 35% 빨라졌습니다!',
        buffId: 'buff_library_focus',
        gold: 6200,
        credits: 55,
        scrolls: 2,
        classmateId: 'yuna',
      },
      {
        label: '학회 기금으로 상인회 후원을 유치한다',
        outcomeText: '루미아 최연소 공동 논문이 극찬을 받아 두둑한 골드가 들어왔습니다!',
        buffId: 'buff_gold_merchant',
        gold: 10800,
        credits: 40,
        classmateId: 'yuna',
      },
    ],
  },
  {
    id: 'ce_g4_05',
    minGrade: 4,
    title: '토벌 기념 황금 카레 연회',
    speakerName: CLASSMATES.toby.name,
    speakerTitle: CLASSMATES.toby.gradTitle,
    sprite: CLASSMATES.toby.gradSprite,
    accentColor: CLASSMATES.toby.accentColor,
    locationTag: '루미아 광장 야외 천막',
    classmateId: 'toby',
    dialogue:
      '평화가 찾아온 광장에서 다 같이 둘러앉으니까 꿈만 같아! 오늘 특식은 황금빛 향신료를 아낌없이 넣은 기념 카레야. 네 파트너 환수 몫도 산더미처럼 챙겨 뒀어!',
    choices: [
      {
        label: '동기들·환수들과 함께 푸짐하게 즐긴다',
        outcomeText: '온기 넘치는 연회의 행운으로 마물 카드·재료 드롭률이 1.8배 상승했습니다!',
        buffId: 'buff_card_clover',
        gold: 6800,
        credits: 40,
        petTreats: 4,
        randomCardDrops: 2,
        classmateId: 'toby',
      },
      {
        label: '연회 바자회 수익을 원정대에 나눈다',
        outcomeText: '후원 골드가 쏟아지며 주머니가 눈부시게 채워졌습니다!',
        buffId: 'buff_gold_merchant',
        gold: 10400,
        credits: 38,
        petTreats: 3,
        classmateId: 'toby',
      },
    ],
  },
  {
    id: 'ce_g4_06',
    minGrade: 4,
    title: '시계탑 기념 분수대 점등식',
    speakerName: CLASSMATES.fina.name,
    speakerTitle: CLASSMATES.fina.gradTitle,
    sprite: CLASSMATES.fina.gradSprite,
    accentColor: CLASSMATES.fina.accentColor,
    locationTag: '시계탑 앞 기념 분수대',
    classmateId: 'fina',
    dialogue:
      '짜잔~ 수석 기공사 정식 작품 개시! 흑요석 태엽으로 만든 기념 분수대야! 이 영광스러운 첫 점등 스위치는 당연히 우리 수석 대표님이 눌러 줘야지, 에헤헤!',
    choices: [
      {
        label: '황금 점등 스위치를 시원하게 누른다!',
        outcomeText: '분수대 빛줄기가 공명하며 마력과 오리진 충전 속도가 최고조로 치솟았습니다!',
        buffId: 'buff_origin_overclock',
        gold: 7400,
        credits: 45,
        scrolls: 2,
        classmateId: 'fina',
      },
      {
        label: '기념 입장 코인을 상인회에 정산한다',
        outcomeText: '구경 온 방문객들이 인산인해를 이뤄 후원 골드가 폭발했습니다!',
        buffId: 'buff_gold_merchant',
        gold: 11000,
        credits: 38,
        classmateId: 'fina',
      },
      {
        label: '분수대 물방울 속 성좌 패턴을 살핀다',
        outcomeText: '숨겨진 마물 카드의 흔적까지 또렷하게 비쳐 옵니다!',
        buffId: 'buff_card_clover',
        gold: 6600,
        credits: 42,
        randomCardDrops: 2,
        classmateId: 'fina',
      },
    ],
  },
  {
    id: 'ce_g4_07',
    minGrade: 4,
    title: '성좌 태양신룡의 새벽 순례',
    speakerName: PET_MAP.pet_fire_04.name,
    speakerTitle: PET_MAP.pet_fire_04.species,
    sprite: PET_MAP.pet_fire_04.sprite,
    accentColor: '#c95e1a',
    locationTag: '별빛 천문대 옥상',
    petId: 'pet_fire_04',
    dialogue:
      '찬란한 새벽 성염이 천문대 위로 번졌습니다. 아스트랄 피닉스드래곤이 따뜻한 금빛 깃털을 내려놓으며 당신의 다음 원정을 축복합니다.',
    choices: [
      {
        label: '금빛 깃털을 지팡이 끝에 감아 올린다',
        outcomeText: '성좌의 불꽃이 심장을 울리며 마력 +12% · 오리진 충전 +30%가 깃들었습니다!',
        buffId: 'buff_origin_overclock',
        gold: 7800,
        credits: 42,
        petTreats: 4,
        scrolls: 2,
      },
      {
        label: '태양 아래에서 보스 토벌의 각오를 다진다',
        outcomeText: '신룡의 위엄이 스며들어 전투 경험치가 25% 빠르게 차오릅니다!',
        buffId: 'buff_exp_surge',
        gold: 7200,
        credits: 44,
        petTreats: 4,
      },
    ],
  },
  {
    id: 'ce_g4_08',
    minGrade: 4,
    title: '시공 태엽 그리핀의 하늘 우편',
    speakerName: PET_MAP.pet_lightning_04.name,
    speakerTitle: PET_MAP.pet_lightning_04.species,
    sprite: PET_MAP.pet_lightning_04.sprite,
    accentColor: '#7b5f19',
    locationTag: '무한 시계탑 난간',
    petId: 'pet_lightning_04',
    dialogue:
      '황금 날개가 시공의 바람을 가릅니다! 크로노스 아크그리핀이 시간의 틈새 너머에서 물어온 빛나는 선물 꾸러미를 발치에 내려놓았습니다.',
    choices: [
      {
        label: '꾸러미 속 고대 마물 카드 뭉치를 연다',
        outcomeText: '시공을 건너온 행운 덕분에 희귀 카드와 재료 드롭률이 1.8배 상승했습니다!',
        buffId: 'buff_card_clover',
        gold: 7200,
        credits: 40,
        petTreats: 4,
        randomCardDrops: 2,
      },
      {
        label: '황금 태엽의 박자에 전투 호흡을 맞춘다',
        outcomeText: '시간의 빈틈을 베어내는 눈을 떠 치명타와 보스 피해가 크게 늘었습니다!',
        buffId: 'buff_tactics_insight',
        gold: 7500,
        credits: 46,
        scrolls: 2,
      },
      {
        label: '상인회 특급 하늘 우편 보상을 받는다',
        outcomeText: '시계탑 특급 배달료로 막대한 후원 골드를 챙겼습니다!',
        buffId: 'buff_gold_merchant',
        gold: 10900,
        credits: 40,
        petTreats: 2,
      },
    ],
  },
];

export const CAMPUS_EVENT_MAP: Record<string, CampusEventData> = Object.fromEntries(
  CAMPUS_EVENTS.map((ev) => [ev.id, ev])
);

export function normalizeActiveCampusBuffs(raw: unknown): Record<string, number> {
  const clean: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!isCampusBuffId(key)) continue;
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) continue;
    clean[key] = value;
  }

  return clean;
}

export function pickRandomCampusEvent(
  save: Pick<PlayerSaveState, 'grade'>,
  lastEventId?: string,
  rng: () => number = Math.random
): CampusEventData {
  const eligible = CAMPUS_EVENTS.filter((e) => e.minGrade <= save.grade);
  const basePool =
    eligible.length > 0
      ? eligible
      : CAMPUS_EVENTS.filter((e) => e.minGrade === 1);
  const pool =
    lastEventId && basePool.length > 1
      ? basePool.filter((e) => e.id !== lastEventId)
      : basePool;
  const safePool = pool.length > 0 ? pool : basePool;

  const rawRoll = rng();
  const clamped = Number.isFinite(rawRoll) ? Math.min(0.999999, Math.max(0, rawRoll)) : 0;
  const index = Math.floor(clamped * safePool.length);
  return safePool[index] ?? safePool[0];
}

export function getActiveCampusBuffModifiers(
  activeCampusBuffs?: Record<string, number>,
  nowMs: number = Date.now()
): CampusBuffModifiers {
  const result: CampusBuffModifiers = {
    activeBuffIds: [],
    expMult: 1,
    goldMult: 1,
    dropMult: 1,
    lessonSpeedMult: 1,
    matkPct: 0,
    originChargePct: 0,
    critRatePct: 0,
    bossDmgPct: 0,
  };

  if (!activeCampusBuffs || typeof activeCampusBuffs !== 'object') {
    return result;
  }

  for (const buff of CAMPUS_BUFF_LIST) {
    const expiresAt = activeCampusBuffs[buff.id];
    if (typeof expiresAt !== 'number' || !Number.isFinite(expiresAt) || expiresAt <= nowMs) {
      continue;
    }
    result.activeBuffIds.push(buff.id);
    if (buff.expMult !== undefined) result.expMult *= buff.expMult;
    if (buff.goldMult !== undefined) result.goldMult *= buff.goldMult;
    if (buff.dropMult !== undefined) result.dropMult *= buff.dropMult;
    if (buff.lessonSpeedMult !== undefined) result.lessonSpeedMult *= buff.lessonSpeedMult;
    if (buff.matkPct !== undefined) result.matkPct += buff.matkPct;
    if (buff.originChargePct !== undefined) result.originChargePct += buff.originChargePct;
    if (buff.critRatePct !== undefined) result.critRatePct += buff.critRatePct;
    if (buff.bossDmgPct !== undefined) result.bossDmgPct += buff.bossDmgPct;
  }

  return result;
}
