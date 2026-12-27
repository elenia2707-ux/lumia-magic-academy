import { ELEMENTS } from './elements';
import type { ClassmateId, ElementType, PlayerSaveState } from '../types/game';

export interface ClassmateStrikerSkill {
  name: string;
  cooldownHeroTurns: number;
  basePower: number;
  perLevelPower: number;
  hits: number;
  summary: string;
}

export interface ClassmateData {
  id: ClassmateId;
  name: string;
  title: string;
  gradTitle: string;
  element: ElementType;
  sprite: string;
  gradSprite: string;
  actionSprite: string;
  artbook: string;
  gradArtbook: string;
  actionArtbook: string;
  accentColor: string;
  personalityTag: string;
  gradPersonalityTag: string;
  studyBonusSummary: string;
  strikerSkill: ClassmateStrikerSkill;
  lore: string;
  gradLore: string;
  gradeLines: Record<1 | 2 | 3 | 4, string[]>;
}

export const MAX_CLASSMATE_BOND_LEVEL = 5;

export const ALL_CLASSMATE_IDS: ClassmateId[] = ['leon', 'yuna', 'toby', 'fina'];

export const CLASSMATES: Record<ClassmateId, ClassmateData> = {
  leon: {
    id: 'leon',
    name: '레온',
    title: '불꽃 학파 실기 수석 라이벌 · 직진파 열혈 동기',
    gradTitle: '마왕토벌대 좌익 선봉장 · 홍련 용인(龍鱗) 전투마도사',
    element: 'fire',
    sprite: './assets/characters/classmate_leon.webp',
    gradSprite: './assets/characters/classmate_leon_grad.webp',
    actionSprite: './assets/characters/striker_action_leon.webp',
    artbook: './assets/artbook/classmate_leon.webp',
    gradArtbook: './assets/artbook/classmate_leon_grad.webp',
    actionArtbook: './assets/artbook/striker_action_leon.webp',
    accentColor: '#c4452b',
    personalityTag: '🔥 열혈 라이벌',
    gradPersonalityTag: '🔥 20세 홍련 선봉장',
    studyBonusSummary: '레벨당 🔥불꽃 피해 +4% · 마력 +6 · 치명타 피해 +3%p',
    strikerSkill: {
      name: '홍련 용염 파성창',
      cooldownHeroTurns: 3,
      basePower: 1.45,
      perLevelPower: 0.22,
      hits: 1,
      summary: '3턴마다 화염 고배율 타격 + 🔥화상 & 🔵방어 약화 부여',
    },
    lore: '입학 실기 테스트 날부터 주인공을 라이벌로 점찍은 불꽃 학파 소년. 말투는 툴툴거려도 위기 순간에는 누구보다 먼저 지팡이를 뽑아 들고 등 뒤를 맡기는 의리파 단짝이다.',
    gradLore: '루미아 졸업 후 마왕토벌대 좌익 선봉장으로 성장한 스무 살의 레온. 교복 대신 용 비늘 문양 미스릴 흉갑과 진홍빛 전투 롱코트, 타오르는 화룡 대지팡이를 어깨에 메고 흑요석 평원 최전선을 돌파한다.',
    gradeLines: {
      1: [
        '어이! 오늘 카일라 쌤 연습장에서 화염구 기록 깬 거 너냐?! 다음 실기 땐 절대 안 진다!',
        '보건실 클라라 쌤한테 또 붙잡혔어… 살짝 그을린 것뿐인데 박하차 다 마실 때까지 안 보내주신다니까.',
        '에드거 행정서기 형이 그러는데 이번 학기 실기 시험 꽤 빡세다더라. 나랑 야간 자율 대련 한 판 어때?',
      ],
      2: [
        '베로니카 상인 사건 이후로 학교 외곽 순찰을 늘렸어. 우리 반에 이상한 놈들이 얼씬도 못 하게 해야지!',
        '루시안 그 녀석… 도서관에서 그렇게 조용하더니 일식회 첩자였을 줄이야. 다음엔 내가 먼저 불꽃으로 가면 벗겨버릴 거야!',
        '야, 복면 벗은 레이븐 교관님 검술 봤냐? 말투는 차가워도 실전 대처법 하나는 진짜 기가 막히더라!',
      ],
      3: [
        '기드온 장학관에 에드거 서기까지… 학교 안에 숨어 있던 일식회 놈들, 졸업하기 전에 우리가 뿌리째 뽑아버리자!',
        '3년 동안 네 등 뒤를 쫓아오길 잘했어. 이제 네 옆에 나란히 서서 싸워도 부끄럽지 않을 만큼 강해졌거든!',
        '졸업시험 아스트라 님 앞에서도 기죽지 마! 우리 반 대표 수석은 당연히 너니까!',
      ],
      4: [
        '어때, 가렌 주임님이 맞춰 주신 이 화룡 미스릴 갑주! 교복 벗고 마왕성 성문 앞에서 다시 뭉치니까 진짜 가슴이 뛴다! 좌익 마물들은 내 홍련포에 맡겨!',
        '대주교 말라카이 놈이 성식 관문 뒤에 숨어 있대. 3년 치 이자까지 쳐서 화끈하게 날려버리자고, 파트너!',
        '마왕 말레우스가 쓰러진 날 밤에 마신 토비 표 특제 수프 맛은 평생 못 잊을 거야! 언제든 스파링 필요하면 불러!',
      ],
    },
  },
  yuna: {
    id: 'yuna',
    name: '유나',
    title: '얼음 학파 이론 수석 · 우리 반 학급 반장',
    gradTitle: '마왕토벌대 총참모 · 빙하 성좌 수석 전략가',
    element: 'ice',
    sprite: './assets/characters/classmate_yuna.webp',
    gradSprite: './assets/characters/classmate_yuna_grad.webp',
    actionSprite: './assets/characters/striker_action_yuna.webp',
    artbook: './assets/artbook/classmate_yuna.webp',
    gradArtbook: './assets/artbook/classmate_yuna_grad.webp',
    actionArtbook: './assets/artbook/striker_action_yuna.webp',
    accentColor: '#2d6fa3',
    personalityTag: '❄️ 이론 수석 반장',
    gradPersonalityTag: '❄️ 20세 빙하 총참모',
    studyBonusSummary: '레벨당 ❄️얼음 피해 +4% · 최대 MP +16 · 치명타 확률 +0.8%p',
    strikerSkill: {
      name: '빙하 절대영도 진언',
      cooldownHeroTurns: 3,
      basePower: 1.15,
      perLevelPower: 0.18,
      hits: 1,
      summary: '3턴마다 냉기 타격 + 보호막 전개 + 일반 보스 차징 빙결 캔슬 지원',
    },
    lore: '입학 필기 수석을 차지한 얼음 학파의 우등생 반장. 처음엔 깐깐하고 새침해 보이지만, 미리암 사서와 함께 일식회의 암호문을 밤새 분석해 주인공에게 건네주는 속 깊은 전략가다.',
    gradLore: '졸업 후 미리암 사서와 함께 마왕성 공략 작전을 총괄하는 스무 살의 수석 전략가 유나. 학창 시절의 교복 스커트 대신 눈꽃 은장 견갑과 감청색 발키리 전투 제복을 갖추고 빙하 마도서와 수정 홀로 전장을 지휘한다.',
    gradeLines: {
      1: [
        '교칙 제4조, 복도에서 번개 스파크 금지야. ……물론 제논 교수님부터 안 지키시지만. 내 옆자리 비워뒀으니 노트나 펴.',
        '베로니카라는 순회 상인이 파는 부적… 마력 파장이 묘하게 거꾸로 감겨 있어. 너무 가까이 두지 않는 게 좋겠어.',
        '착각하지 마, 네가 시험에서 떨어지면 우리 반 평균 점수가 깎이니까 같이 정리 노트를 봐주는 것뿐이야.',
      ],
      2: [
        '도서부에서 매일 옆자리에 앉던 루시안이 칠흑 일식회였다니… 미리암 사서 선생님이 얼마나 놀라셨을지 마음이 아파.',
        '세레나 선생님께 배운 빙결 제어술로 보스의 과부하 차징을 끊는 타이밍을 표로 정리해 뒀어. 실전 전에 꼭 읽어 봐.',
        '레이븐 교관님이 정식 부임하신 뒤로 대(對)흑마법 방어 수업 수준이 확 올라갔어. 필기 놓친 부분 있으면 빌려줄게.',
      ],
      3: [
        '기드온 장학관의 마탑 감사 공문 직인을 대조해 봤는데, 왕립 마탑 인장이 아니라 일식회 위조 문양이었어! 당장 교관님께 알리자!',
        '에드거 서기까지 대주교 말라카이였다니… 1학년 때부터 우리 성적표와 시계탑 출입 기록을 다 보고 있었다는 뜻이잖아!',
        '졸업식 답사는 네가 하고, 나는 옆에서 결계 호위를 맡을게. ……3년 동안 우리 반의 중심을 잡아줘서 고마워.',
      ],
      4: [
        '흑요석 평원의 성식 기류를 미리암 사서 선생님과 함께 역산했어. 말라카이의 성문 결계는 대마도사 예장을 갖춘 네 Tier-5 오리진으로만 파쇄할 수 있어!',
        '레온이 무모하게 돌격하지 않게 내 빙하 발키리 제복의 성좌 결계로 우익 전선을 통제할게. 넌 곧장 마왕의 옥좌로 진격해!',
        '루미아로 개선하던 날 벚꽃길… 내 평생 가장 완벽한 계산 밖의 기적이었어. 다음 연구 논문도 같이 써 줄 거지?',
      ],
    },
  },
  toby: {
    id: 'toby',
    name: '토비',
    title: '대지 학파 수호·약선 요리 담당 · 든든한 단짝',
    gradTitle: '마왕토벌대 성전 수호대장 · 세계수 룬 방패마도사',
    element: 'earth',
    sprite: './assets/characters/classmate_toby.webp',
    gradSprite: './assets/characters/classmate_toby_grad.webp',
    actionSprite: './assets/characters/striker_action_toby.webp',
    artbook: './assets/artbook/classmate_toby.webp',
    gradArtbook: './assets/artbook/classmate_toby_grad.webp',
    actionArtbook: './assets/artbook/striker_action_toby.webp',
    accentColor: '#3f7d48',
    personalityTag: '🌿 온순파 방패·요리사',
    gradPersonalityTag: '🌿 20세 세계수 수호기사',
    studyBonusSummary: '레벨당 🌿대지 피해 +4% · 최대 HP +85 · 방어력 +6',
    strikerSkill: {
      name: '세계수 수호 방패진',
      cooldownHeroTurns: 3,
      basePower: 0.95,
      perLevelPower: 0.16,
      hits: 1,
      summary: '3턴마다 대지 타격 + HP 회복 · 디버프 1개 정화 · 수호 보호막',
    },
    lore: '브람 선생님의 온실과 실비 선생님의 환수사육장을 오가며 약초 수프와 방어 결계를 연구하는 마음 따뜻한 소년. 커다란 떡갈나무 방패와 국자로 동기들의 체력을 책임진다.',
    gradLore: '한층 늠름하고 듬직한 청년으로 성장한 스무 살의 토비. 학창 시절의 니트 조끼와 국자 대신 세계수 양각 미스릴 흉갑과 고대 룬 원형 방패, 생명의 에메랄드 지팡이를 들고 원정대 전원의 생명을 지킨다.',
    gradeLines: {
      1: [
        '헤헤, 연습하느라 배고프지? 브람 선생님 온실 허브랑 실비 선생님네 우유로 감자 수프 끓여 왔어. 네 파트너 펫 간식도 여기!',
        '난 레온처럼 화려한 공격 마법은 서툴지만… 네가 주문 외우는 동안 앞에서 버텨주는 방패 마법만큼은 자신 있어!',
        '클라라 보건선생님께 응급 약초 달이는 법을 배웠거든. 보스전 들어가기 전에 내 특제 허브차 한 모금 마시고 가!',
      ],
      2: [
        '베로니카 상인이 나눠줬던 말린 약초 주머니에서 검은 성식 가루가 나왔대… 내가 다 수거해서 정화 화로에 태워버렸어!',
        '실비 사육사 선생님 말씀이, 2학년부터는 파트너 환수 두 마리가 서로 속성을 맞춰 공명하면 훨씬 든든해진대!',
        '루시안이 남기고 간 도서부 찻잔을 볼 때마다 씁쓸하지만… 그럴수록 우리 넷이 더 단단하게 뭉쳐야지!',
      ],
      3: [
        '시계탑 외벽에 칠흑 마장기병들이 몰려왔을 때 다리가 조금 떨렸지만, 네가 뒤에서 빛을 모아주는 걸 보니까 하나도 안 무서웠어!',
        '가렌 공방주임님이 내 떡갈나무 방패에 성좌 룬 테두리를 덧대 주셨어! 대주교 말라카이의 흑뢰도 거뜬히 막아낼 거야!',
        '벌써 졸업이라니 믿기지 않아… 졸업하고 나서도 주말마다 기숙사 식당에서 우리 다 같이 모여 밥 먹기로 약속해!',
      ],
      4: [
        '이 세계수 흉갑이랑 룬 방패 멋지지? 마계 흑요석 평원 공기가 매캐할까 봐 후방 천막에 별빛 라벤더 스튜도 한 솥 끓여 놨어!',
        '후방 부상병 치유와 본진 방벽은 클라라 선생님과 내가 맡을게! 넌 뒤돌아보지 말고 마왕 말레우스의 천 년 성식을 끝내 줘!',
        '평화가 찾아온 학원 광장에서 다 같이 도시락을 까먹으니까 꿈만 같아. 오늘 특식은 마왕 토벌 기념 황금 카레야!',
      ],
    },
  },
  fina: {
    id: 'fina',
    name: '피나',
    title: '번개 학파 마도공학 동아리 · 제논·가렌의 애제자',
    gradTitle: '마왕토벌대 마도공학 수석 기공사 · 크로노스 뇌격사',
    element: 'lightning',
    sprite: './assets/characters/classmate_fina.webp',
    gradSprite: './assets/characters/classmate_fina_grad.webp',
    actionSprite: './assets/characters/striker_action_fina.webp',
    artbook: './assets/artbook/classmate_fina.webp',
    gradArtbook: './assets/artbook/classmate_fina_grad.webp',
    actionArtbook: './assets/artbook/striker_action_fina.webp',
    accentColor: '#b37e16',
    personalityTag: '⚡ 엉뚱 발명 소녀',
    gradPersonalityTag: '⚡ 20세 수석 마도기공사',
    studyBonusSummary: '레벨당 ⚡번개 피해 +4% · 행동 속도 +2 · 4원소 연쇄 +4%',
    strikerSkill: {
      name: '마도기공 오버클럭 뇌격',
      cooldownHeroTurns: 3,
      basePower: 0.72,
      perLevelPower: 0.12,
      hits: 2,
      summary: '3턴마다 번개 2연타(⚡감전) + 주인공 ATB +20 (졸업생 오리진 +5%)',
    },
    lore: '황동 고글을 이마에 얹고 태엽 계측기를 늘 들고 다니는 번개 학파 발명 소녀. 가끔 스파크 사고를 치지만, 일식회의 위장 결계를 간파하는 성식 파장 탐지기를 발명해 학원을 구한다.',
    gradLore: '제논 교수와 가렌 주임의 비전을 계승해 어엿한 수석 마도기공사로 성장한 스무 살의 피나. 에테르 견갑 기공사 롱코트와 고출력 마나 셀 공구 벨트, 황금 태엽 천구의 뇌격장을 들고 마왕성의 성식 결계를 해체한다.',
    gradeLines: {
      1: [
        '짜잔~! 제논 쌤이랑 가렌 아저씨 공방에서 남는 태엽으로 만든 [자동 마력 증폭 나침반 1호]야! 어라, 바늘이 왜 이렇게 빨리 돌지— 펑!',
        '으하하, 머리카락만 살짝 곱슬해졌을 뿐이야! 그나저나 이 나침반, 학교 안에 숨은 낯선 암흑 파장을 자꾸 가리키는데 고장인가?',
        '번개 마법은 리듬이야! 화상이나 빙결 걸린 몬스터한테 번개를 톡 꽂으면 과부하·초전도 연쇄가 팡팡 터진다구!',
      ],
      2: [
        '내 나침반이 고장 난 게 아니었어! 베로니카에 이어 루시안까지… 내가 밤새 개조한 [성식 파장 탐지 렌즈]로 숨은 첩자들을 다 찾아낼 거야!',
        '우와~ 레이븐 교관님이랑 제논 쌤이 7년 전에 같이 만드셨다는 황동 고글 설계도 봤어! 나도 저런 전설의 마도구를 만들고 싶어!',
        '가렌 주임님한테 별빛 각인 세공 비법을 배우고 왔거든! 호감도 올리면 세공 골드도 시원하게 깎아주신대, 완전 꿀팁이지?',
      ],
      3: [
        '삐비빅—! 대박 사건! 피나 표 탐지기가 행정실 에드거 서기님의 서류 가방에서 역대 최대치 성식 반응을 잡았어!! 조심해!!',
        '말라카이가 시계탑 중심 태엽에 심어둔 역류 코어를 가렌 주임님이랑 같이 해체했어! 이제 시계탑 종소리는 절대 멈추지 않아!',
        '우리 넷이 4원소 마력 코일을 하나로 잇는 [루미아 우정 공명기] 완성! 졸업시험도 마왕성도 이 코일이 네 지팡이를 응원할 거야!',
      ],
      4: [
        '짜잔~ 수석 마도기공사 정식 롱코트 개시! 마계 관문 앞에 제논 쌤·가렌 주임님과 합작한 [초공간 성좌 중계탑]도 설치 완료했어!',
        '대주교 말라카이가 아무리 마계 성문 결계를 겹겹이 쳐도, 내 크로노스 천구의 뇌격장 앞에서는 다 뚫리게 돼 있다구, 에헤헤!',
        '마왕성에서 주워 온 흑요석 태엽으로 학원 시계탑 옆에 기념 분수대를 만들었어! 스위치 누르는 영광은 당연히 우리 수석 대표님 차지!',
      ],
    },
  },
};

export function getClassmateSprite(id: ClassmateId, useGradRegalia: boolean): string {
  const cm = CLASSMATES[id];
  return useGradRegalia ? cm.gradSprite : cm.sprite;
}

export function getClassmateArtbook(id: ClassmateId, useGradRegalia: boolean): string {
  const cm = CLASSMATES[id];
  return useGradRegalia ? cm.gradArtbook : cm.artbook;
}

export function getClassmateActionSprite(id: ClassmateId): string {
  return CLASSMATES[id].actionSprite;
}

export function getClassmateActionArtbook(id: ClassmateId): string {
  return CLASSMATES[id].actionArtbook;
}

export function normalizeClassmateBondLevels(raw: unknown): Record<ClassmateId, number> {
  const clean: Record<ClassmateId, number> = {
    leon: 0,
    yuna: 0,
    toby: 0,
    fina: 0,
  };
  if (!raw || typeof raw !== 'object') return clean;
  for (const cid of ALL_CLASSMATE_IDS) {
    const val = (raw as Partial<Record<ClassmateId, unknown>>)[cid];
    if (typeof val === 'number' && Number.isFinite(val)) {
      clean[cid] = Math.max(0, Math.min(MAX_CLASSMATE_BOND_LEVEL, Math.floor(val)));
    }
  }
  return clean;
}

export interface ClassmateStudyCost {
  credits: number;
  gold: number;
  treats: number;
}

export function getClassmateStudyCost(currentLv: number): ClassmateStudyCost {
  const lv = Math.max(0, Math.floor(currentLv));
  return {
    credits: 20 + lv * 15,
    gold: 600 + lv * 950 + lv * lv * 350,
    treats: 1 + Math.floor(lv / 2),
  };
}

export function canStudyWithClassmate(
  save: Pick<PlayerSaveState, 'credits' | 'gold' | 'materials' | 'classmateBondLevels'>,
  classmateId: ClassmateId
): { ok: boolean; reason?: string } {
  const curLv = Math.max(0, save.classmateBondLevels?.[classmateId] ?? 0);
  if (curLv >= MAX_CLASSMATE_BOND_LEVEL) {
    return { ok: false, reason: '우정 스터디 마스터 완료 (Lv.5 MAX)' };
  }
  const cost = getClassmateStudyCost(curLv);
  if (save.credits < cost.credits) {
    return { ok: false, reason: `학점 ${cost.credits}점 필요` };
  }
  if (save.gold < cost.gold) {
    return { ok: false, reason: `골드 ${cost.gold.toLocaleString()}G 필요` };
  }
  if ((save.materials.item_pet_treat ?? 0) < cost.treats) {
    return { ok: false, reason: `간식 비스킷 ${cost.treats}개 필요` };
  }
  return { ok: true };
}

export interface ClassmateSynergyBonuses {
  totalLevels: number;
  minLevel: number;
  matkFlat: number;
  hpFlat: number;
  defFlat: number;
  mpFlat: number;
  spdFlat: number;
  elemPct: Record<ElementType, number>;
  critRatePct: number;
  critDmgPct: number;
  reactionPct: number;
  bossDmgPct: number;
  originDmgPct: number;
  resonanceLabel: string | null;
}

export function computeClassmateSynergyBonuses(
  levels?: Partial<Record<ClassmateId, number>>
): ClassmateSynergyBonuses {
  const leon = Math.max(0, Math.min(MAX_CLASSMATE_BOND_LEVEL, Math.floor(levels?.leon ?? 0)));
  const yuna = Math.max(0, Math.min(MAX_CLASSMATE_BOND_LEVEL, Math.floor(levels?.yuna ?? 0)));
  const toby = Math.max(0, Math.min(MAX_CLASSMATE_BOND_LEVEL, Math.floor(levels?.toby ?? 0)));
  const fina = Math.max(0, Math.min(MAX_CLASSMATE_BOND_LEVEL, Math.floor(levels?.fina ?? 0)));

  const totalLevels = leon + yuna + toby + fina;
  const minLevel = Math.min(leon, yuna, toby, fina);

  let matkFlat = leon * 6;
  let hpFlat = toby * 85;
  const defFlat = toby * 6;
  const mpFlat = yuna * 16;
  const spdFlat = fina * 2;
  const elemPct: Record<ElementType, number> = {
    fire: leon * 4,
    ice: yuna * 4,
    earth: toby * 4,
    lightning: fina * 4,
  };
  const critRatePct = Number((yuna * 0.8).toFixed(2));
  const critDmgPct = leon * 3;
  const reactionPct = fina * 4;
  let bossDmgPct = 0;
  let originDmgPct = 0;
  let resonanceLabel: string | null = null;

  if (minLevel >= 5) {
    elemPct.fire += 16;
    elemPct.ice += 16;
    elemPct.earth += 16;
    elemPct.lightning += 16;
    bossDmgPct += 12;
    originDmgPct += 10;
    matkFlat += 36;
    hpFlat += 360;
    resonanceLabel = '🌟 우리 반 4원소 완전체 결속 (전속성 +16% · 보스 +12% · 오리진 +10% · 마력 +36 · HP +360)';
  } else if (minLevel >= 3) {
    elemPct.fire += 8;
    elemPct.ice += 8;
    elemPct.earth += 8;
    elemPct.lightning += 8;
    bossDmgPct += 6;
    matkFlat += 18;
    hpFlat += 180;
    resonanceLabel = '✨ 우리 반 4원소 우정 공명 (전속성 +8% · 보스 +6% · 마력 +18 · HP +180)';
  }

  return {
    totalLevels,
    minLevel,
    matkFlat,
    hpFlat,
    defFlat,
    mpFlat,
    spdFlat,
    elemPct,
    critRatePct,
    critDmgPct,
    reactionPct,
    bossDmgPct,
    originDmgPct,
    resonanceLabel,
  };
}

export function formatClassmateActiveEffect(id: ClassmateId, lv: number): string {
  const n = Math.max(0, Math.min(MAX_CLASSMATE_BOND_LEVEL, Math.floor(lv)));
  if (n <= 0) return '합동 스터디 1회 이상 진행 시 우정 시너지 발동';
  const meta = ELEMENTS[CLASSMATES[id].element];
  switch (id) {
    case 'leon':
      return `${meta.emoji}불꽃 +${n * 4}% · 마력 +${n * 6} · 치명타 피해 +${n * 3}%p`;
    case 'yuna':
      return `${meta.emoji}얼음 +${n * 4}% · MP +${n * 16} · 치명타 확률 +${(n * 0.8).toFixed(1).replace(/\.0$/, '')}%p`;
    case 'toby':
      return `${meta.emoji}대지 +${n * 4}% · HP +${n * 85} · 방어 +${n * 6}`;
    case 'fina':
      return `${meta.emoji}번개 +${n * 4}% · 속도 +${n * 2} · 4원소 연쇄 +${n * 4}%`;
  }
}

export function computeClassmateStrikerMultiplier(id: ClassmateId, bondLv: number): number {
  const safeLv = Number.isFinite(bondLv) ? Math.floor(bondLv) : 0;
  if (safeLv < 1) return 0;
  const clampedLv = Math.min(MAX_CLASSMATE_BOND_LEVEL, safeLv);
  const { basePower, perLevelPower } = CLASSMATES[id].strikerSkill;
  return Number((basePower + (clampedLv - 1) * perLevelPower).toFixed(4));
}

export function isClassmateStrikerUnlocked(
  save: Pick<PlayerSaveState, 'classmateBondLevels'>,
  id: ClassmateId
): boolean {
  return (save.classmateBondLevels?.[id] ?? 0) >= 1;
}
