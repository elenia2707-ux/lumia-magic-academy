import type { StoryEpisodeData } from '../types/game';

export const STORIES: StoryEpisodeData[] = [
  {
    id: 'ep_0_1',
    code: 'Ch.0-1',
    grade: 0,
    title: '별빛 언덕 위의 첫 발걸음',
    subtitle: '입학식과 선생님들과의 만남',
    background: './assets/backgrounds/bg_courtyard.webp',
    triggerType: 'auto',
    lines: [
      {
        speakerId: 'narrator',
        speakerName: '내레이션',
        text: '벚꽃 잎이 흩날리는 아침, 은은한 시계탑 종소리와 함께 마법학교 루미아의 문이 열렸습니다.',
      },
      {
        speakerId: 'headmaster',
        speakerName: '알베르트 교장',
        text: '허허, 어서 오거라! 여기까지 올라오느라 숨이 좀 찼지? 마법학교 루미아에 온 걸 진심으로 환영한다.',
      },
      {
        speakerId: 'headmaster',
        speakerName: '알베르트 교장',
        text: '우리 학교는 불꽃·얼음·대지·번개, 네 원소의 조화 위에 세워진 배움터지. 먼저 네 반을 맡아 줄 담임선생님과 인사하거라!',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '어서 와! 네가 우리 반 마지막 신입생이구나? 나는 1학년부터 졸업까지 너희 반을 맡을 담임 리나야.',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '매일 출석이랑 수업 일정, 모험 다녀온 오프라인 정산까지 내가 다 챙겨줄 테니까 걱정 마! 자, 속성 선생님들께도 인사하자.',
      },
      {
        speakerId: 'fire',
        speakerName: '카일라 선생님',
        text: '오, 네가 그 신입이냐? 눈빛은 꽤 야무지네! 난 불꽃 마법 담당 카일라. 약한 소리 하면 운동장 열 바퀴니까 각오해!',
      },
      {
        speakerId: 'ice',
        speakerName: '세레나 선생님',
        text: '카일라 선생님, 첫날부터 겁주시면 어떡해요. ……반가워요, 얼음 마법을 가르치는 세레나입니다. 조급해하지 말고 따라오세요.',
      },
      {
        speakerId: 'earth',
        speakerName: '브람 선생님',
        text: '하하, 다들 여전하시네요. 난 대지 마법이랑 약초학을 가르치는 브람이야. 힘들 땐 언제든 내 교실에 들러 허브차 한 잔 하고 가.',
      },
      {
        speakerId: 'lightning',
        speakerName: '제논 선생님',
        text: '잠깐, 잠깐! 이 신입생, 마력 파장이 꽤 재밌는데?! 난 번개 마법 담당 제논! 짜릿한 실험이 좋으면 무조건 내 수업부터 들어!',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '후후, 제논 선생님! 머리에 그을음부터 털고 오세요. 자 신입생, 교실로 가서 적성 테스트랑 첫 파트너 펫을 만나보자!',
      },
    ],
  },
  {
    id: 'ep_0_2',
    code: 'Ch.0-2',
    grade: 0,
    title: '적성 테스트와 첫 번째 파트너',
    subtitle: '처음 함께할 속성과 펫 선택',
    background: './assets/backgrounds/bg_classroom.webp',
    triggerType: 'auto',
    requiresStoryId: 'ep_0_1',
    chooseStarter: true,
    lines: [
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '여기가 앞으로 네가 수업을 들을 1학년 교실이야. 햇살이 참 따뜻하지?',
      },
      {
        speakerId: 'headmaster',
        speakerName: '알베르트 교장',
        text: '이제 루미아의 전통대로, 네 마음과 가장 먼저 공명하는 속성 하나와 파트너 펫을 골라보거라.',
      },
      {
        speakerId: 'headmaster',
        speakerName: '알베르트 교장',
        text: '다른 세 속성도 수업만 들으면 모두 배울 수 있고, 다른 펫들도 곧 친구가 될 수 있으니 마음이 끌리는 빛을 잡으려무나!',
      },
    ],
  },
  {
    id: 'ep_0_3',
    code: 'Ch.0-3',
    grade: 0,
    title: '입학 실기 테스트',
    subtitle: '허수아비 골렘을 쓰러뜨려라!',
    background: './assets/backgrounds/bg_hill_trail.webp',
    triggerType: 'manual',
    requiresStoryId: 'ep_0_2',
    requiresZoneKills: { zoneId: 'hill_trail', count: 5 },
    examBossId: 'boss_scarecrow_golem',
    examRewardGold: 150,
    examRewardExp: 140,
    unlocksZoneId: 'crystal_cave',
    lines: [
      {
        speakerId: 'fire',
        speakerName: '카일라 선생님',
        text: '좋아, 몸 좀 풀렸으면 입학 실기 테스트다! 저기 있는 건 교장 선생님이 만든 훈련용 허수아비 골렘이야.',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '힌트를 주자면 저 허수아비 골렘은 🔥불꽃 속성이야! ⚡번개 마법을 세팅하면 35% 더 강한 피해가 들어가니까 참고해!',
      },
      {
        speakerId: 'fire',
        speakerName: '카일라 선생님',
        text: '쫄지 말고 파트너 펫이랑 호흡 맞춰서 멋지게 쓰러뜨려 봐!',
      },
    ],
    clearLines: [
      {
        speakerId: 'fire',
        speakerName: '카일라 선생님',
        text: '오?! 생각보다 마력 제어가 엄청 깔끔한데? 합격이야, 합격!',
      },
      {
        speakerId: 'headmaster',
        speakerName: '알베르트 교장',
        text: '훌륭하구나. 이제 오늘부터 정식 1학년 견습 마법사다! 다음 탐험지인 [수정 동굴] 출입도 허가하마.',
      },
      {
        speakerId: 'narrator',
        speakerName: '내레이션',
        text: '멀리 시계탑 꼭대기의 별빛 문양이 아주 잠깐, 불길하게 깜빡였지만 아직 아무도 눈치채지 못했습니다.',
      },
    ],
  },
  {
    id: 'ep_1_1',
    code: 'Ch.1-1',
    grade: 1,
    title: '사라진 기초 마법서',
    subtitle: '뒷산 오솔길의 검은 별가루',
    background: './assets/backgrounds/bg_hill_trail.webp',
    triggerType: 'manual',
    requiresStoryId: 'ep_0_3',
    requiresZoneKills: { zoneId: 'hill_trail', count: 15 },
    lines: [
      {
        speakerId: 'librarian',
        speakerName: '미리암 사서',
        text: '쉿, 신입생… 마침 잘 오셨어요. 오늘 아침 서가에서 기초 원소 입문서 세 권이 감쪽같이 사라졌어요.',
      },
      {
        speakerId: 'earth',
        speakerName: '브람 선생님',
        text: '뒷산 낙엽 도깨비들이 또 장난을 친 모양이네. 요 며칠 뒷산 몬스터 구름이 유난히 짙어졌거든.',
      },
      {
        speakerId: 'librarian',
        speakerName: '미리암 사서',
        text: '다행히 책은 방금 찾았지만…… 책갈피 사이에 낯선 검은 별가루가 묻어 있었어요. 조금 더 조사해 볼게요.',
      },
    ],
  },
  {
    id: 'ep_1_2',
    code: 'Ch.1-2',
    grade: 1,
    title: '수정 동굴의 이상한 울림',
    subtitle: '깨진 별빛 결계석 조각',
    background: './assets/backgrounds/bg_crystal_cave.webp',
    triggerType: 'manual',
    requiresStoryId: 'ep_1_1',
    requiresZoneKills: { zoneId: 'crystal_cave', count: 15 },
    lines: [
      {
        speakerId: 'ice',
        speakerName: '세레나 선생님',
        text: '잘 왔어요. 어젯밤부터 수정 동굴 안에서 이상한 공명음이 들리고, 얌전하던 수정 슬라임들이 날뛰고 있어요.',
      },
      {
        speakerId: 'ice',
        speakerName: '세레나 선생님',
        text: '……이걸 보세요. 동굴 바위 틈에 깨진 별빛 수정 조각이 박혀 있었어요.',
      },
      {
        speakerId: 'lightning',
        speakerName: '제논 선생님',
        text: '잠깐! 세레나, 그거 나 좀 보여줘! ……이 파장, 학교 시계탑 결계석이랑 완전히 똑같잖아?!',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '결계석 조각이 왜 동굴 바닥에 떨어져 있죠……? 일단 교장 선생님께 보고드리고, 학생은 곧 다가올 중간고사부터 준비하자!',
      },
    ],
  },
  {
    id: 'ep_1_3',
    code: 'Ch.1-3',
    grade: 1,
    title: '1학년 중간고사 — 불타는 연습장!',
    subtitle: '제논의 과부하 허수아비 골렘',
    background: './assets/backgrounds/bg_crystal_cave.webp',
    triggerType: 'manual',
    requiresStoryId: 'ep_1_2',
    requiresHeroLv: 6,
    examBossId: 'boss_scarecrow_overcharged',
    examRewardGold: 360,
    examRewardExp: 340,
    unlocksZoneId: 'misty_forest',
    lines: [
      {
        speakerId: 'fire',
        speakerName: '카일라 선생님',
        text: '어이 신입! 심각한 얼굴 풀고, 드디어 1학년 중간고사다!',
      },
      {
        speakerId: 'lightning',
        speakerName: '제논 선생님',
        text: '헤헤, 내가 이번 중간고사용 허수아비 골렘에 번개 과부하 코어를 슬쩍 달아놨거든? 꽤 화끈할 걸?',
      },
      {
        speakerId: 'fire',
        speakerName: '카일라 선생님',
        text: '뭐?! 야 제논! 신입생 잡을 일 있어?! ……걱정 마, 넌 이미 4속성을 다룰 줄 아니까 상성 세팅만 잘 맞추면 충분히 이겨!',
      },
    ],
    clearLines: [
      {
        speakerId: 'lightning',
        speakerName: '제논 선생님',
        text: '우와, 진짜 이겼네?! 내 과부하 코어를 깨부순 1학년은 5년 만인데?!',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '정말 장하다! 중간고사 통과 기념으로 [안개 숲] 탐험 허가증이 나왔어. 1학년 마지막 진급시험까지 조금만 더 힘내자!',
      },
    ],
  },
  {
    id: 'ep_1_4',
    code: 'Ch.1-4',
    grade: 1,
    title: '안개 숲의 길 잃은 등불',
    subtitle: '안개 너머 복면의 그림자',
    background: './assets/backgrounds/bg_misty_forest.webp',
    triggerType: 'manual',
    requiresStoryId: 'ep_1_3',
    requiresZoneKills: { zoneId: 'misty_forest', count: 15 },
    lines: [
      {
        speakerId: 'earth',
        speakerName: '브람 선생님',
        text: '큰일이야. 안개 숲 가장자리의 고대 등불이 꺼지면서 짙은 안개가 학교 쪽으로 스며들고 있어.',
      },
      {
        speakerId: 'librarian',
        speakerName: '미리암 사서',
        text: '시계탑 결계가 약해진 탓이에요…… 어머, 저기 안개 너머에 누군가 서 있어요!',
      },
      {
        speakerId: 'mystery',
        speakerName: '??? (복면의 마도사)',
        text: '……루미아의 1학년치고는 꽤 끈질기군. 하지만 썩은 결계는 오래 버티지 못할 거다.',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '방금 저 사람은 누구지……? 어른들이 뒤를 쫓을 테니, 너는 이제 마지막 관문인 1학년 진급시험에 집중해 줘!',
      },
    ],
  },
  {
    id: 'ep_1_5',
    code: 'Ch.1-5',
    grade: 1,
    title: '1학년 진급시험 — 고대 올빼미 수호상',
    subtitle: '2학년으로 향하는 마지막 시련!',
    background: './assets/backgrounds/bg_misty_forest.webp',
    triggerType: 'manual',
    requiresStoryId: 'ep_1_4',
    requiresHeroLv: 10,
    examBossId: 'boss_owl_guardian',
    examRewardGold: 900,
    examRewardExp: 850,
    lines: [
      {
        speakerId: 'headmaster',
        speakerName: '알베르트 교장',
        text: '드디어 1학년 진급시험이로구나. 저기 잠든 고대 올빼미 수호상은 ⚡번개 속성의 마력을 품고 있지.',
      },
      {
        speakerId: 'earth',
        speakerName: '브람 선생님',
        text: '번개 속성엔 🌿대지 마법이 +35% 유리해! 자연 치유와 대지 마법, 그리고 펫 조합을 단단히 세팅하고 도전해 봐!',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '1년 동안 쌓아 온 실력을 전부 보여줘. 우리 반 최고의 마법사, 파이팅!',
      },
    ],
    clearLines: [
      {
        speakerId: 'headmaster',
        speakerName: '알베르트 교장',
        text: '훌륭하다!! 고대 올빼미 수호상을 넘어섰구나. 이제 너는 당당한 마법학교 루미아 2학년 진급 예정자다!',
      },
      {
        speakerId: 'homeroom',
        speakerName: '리나 담임선생님',
        text: '축하해!! 입학식 날 작은 나무 지팡이 쥐고 서 있던 게 엊그제 같은데 정말 멋지게 자랐네.',
      },
      {
        speakerId: 'librarian',
        speakerName: '미리암 사서',
        text: '다음 업데이트인 [2학년: 흔들리는 결계와 복면의 그림자]에서 도서관 지하 주문서와 펫 2마리 동행이 기다리고 있을 거예요. 그때까지 도감과 선생님 호감도를 100% 채워보세요!',
      },
    ],
  },
];

export const STORY_MAP: Record<string, StoryEpisodeData> = Object.fromEntries(
  STORIES.map((s) => [s.id, s])
);
