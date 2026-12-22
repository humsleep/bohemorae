// 출시 앱. 아이콘·스크린샷은 App Store 등록 이미지를 public/apps/<slug>/ 에 받아 둔 것(icon.jpg, 1.jpg부터 shots장).
// 상세 페이지 내용은 App Store 설명과 각 앱 저장소의 README에서 옮겼다. 지어낸 숫자나 이유는 넣지 않는다.
// shortcut: 버전·날짜는 2026-12-22에 App Store에서 옮겨 적은 값, 앱을 업데이트하면 여기도 고친다
const store = (id: number) => `https://apps.apple.com/kr/app/id${id}`;
// docs: humsleep/apps 저장소에서 복사해 온 안내·정책 문서(scripts/sync-app-docs.mjs, content/apps/<slug>/<page>.html).
//   dir은 그 저장소의 폴더 이름. faq는 상세 페이지에 넣고 나머지는 /apps/<slug>/<page>로 연다
// links: 문서를 옮기지 않은 정책·삭제 링크. more: App Store 말고 앱을 받거나 해 볼 곳
type Doc = "faq" | "privacy" | "terms" | "delete";
export const docTitles: Record<Exclude<Doc, "faq">, string> = {
  privacy: "개인정보처리방침",
  terms: "이용약관",
  delete: "데이터 삭제 요청",
};
// 문의는 사이트 대표 메일(lib/site.ts의 email)로 모은다. node 테스트가 이 파일을 바로 읽어 import 대신 적고, 테스트가 같은지 본다
const mail = (subject: string) => `mailto:bohemorae@gmail.com?subject=${encodeURIComponent(subject)}`;

export const apps = [
  {
    slug: "mossol",
    name: "모쏠 탈출기",
    desc: "100일 연애 시뮬레이션",
    category: "게임",
    status: "iOS 출시",
    note: "앱스토어 무료 게임 91위 (2026년 11월)",
    url: store(6815030883),
    docs: { dir: "mossol", pages: ["faq", "privacy", "delete"] as Doc[] },
    mail: mail("[모쏠 탈출기] 문의"),
    shotCount: 8,
    released: "2026-10-02",
    version: "1.4.9",
    updated: "2026-12-14",
    lead: "메신저로 썸을 타고 100일 안에 고백까지 가는 연애 시뮬레이션입니다. 답장 한 줄이 엔딩을 바꿉니다.",
    features: [
      ["엔딩 67개", "고백에 성공하는 해피 엔딩부터 숨겨진 엔딩까지, 결말 도감에서 아직 못 본 결말을 셉니다."],
      ["캐릭터 12명", "동아리 선배, 소개팅 상대, 초등학교 동창까지 사람마다 말투와 사연이 다릅니다."],
      ["미니게임 20종", "답장 타이밍, 옷장 코디, 밀당 줄다리기 결과에 따라 능력치와 호감도가 달라집니다."],
    ],
    how: "AI 채팅이 아니라 처음부터 짜인 이야기입니다. 고른 답마다 이어지는 장면과 결말을 하나하나 써 넣었습니다.",
    stack: ["Flutter", "Firebase", "AdMob", "인앱 결제"],
  },
  {
    slug: "wickhollow",
    name: "윅할로우",
    desc: "귀여운 등불 퍼즐",
    category: "퍼즐 게임",
    status: "iOS 출시 · 앱인토스 예정",
    note: "",
    url: store(6824525304),
    docs: { dir: "duskwick", pages: ["faq", "privacy", "terms"] as Doc[] }, // 저장소에서는 영문 이름(Duskwick)을 쓴다
    mail: mail("[Wickhollow] 문의"),
    more: [
      ["토스에서 바로 하기", "https://tossminiapp.com/s/9abopxhy"],
      ["웹에서 오늘의 퍼즐 풀기", "https://humsleep.github.io/apps/duskwick/play/"],
    ] as [string, string][],
    shotCount: 7,
    released: "2026-11-15",
    version: "1.3",
    updated: "2026-12-12",
    lead: "돌판 위에 등불을 놓아 모든 칸을 밝히는 차분한 로직 퍼즐입니다. 퍼즐을 풀 때마다 언덕 마을에 불이 켜집니다.",
    features: [
      ["정답은 딱 하나", "퍼즐마다 답이 하나뿐이라 찍지 않고 생각으로 풉니다."],
      ["오늘의 퍼즐", "매일 모두가 같은 퍼즐을 풀고, 끝나면 엽서가 남습니다."],
      ["누구나 편하게", "10개 언어를 지원하고 VoiceOver, 큰 글자, 숫자를 점으로 보기를 넣었습니다."],
    ],
    how: "퍼즐 규칙을 한 벌의 코드로 만들어 앱, 서버의 기록 검증, 퍼즐을 대신 풀어 보는 시뮬레이터가 같은 규칙을 씁니다.",
    stack: ["TypeScript", "Phaser", "Capacitor", "Cloudflare Workers"],
  },
  {
    slug: "teumteum",
    name: "우니티",
    desc: "초등 하교, 학원 픽업 캘린더",
    category: "생활",
    status: "iOS 출시",
    note: "",
    url: store(6830699253),
    docs: { dir: "teumteum", pages: ["faq", "privacy"] as Doc[] },
    mail: mail("[우니티] 문의"),
    // 탈퇴·삭제는 서버 기능이 있어 앱 쪽 사이트에 있다
    links: [["탈퇴·데이터 삭제 요청", "https://bohemorae.teumteum-app.workers.dev/delete/"]] as [string, string][],
    shotCount: 9,
    released: "2026-11-17",
    version: "1.2.7",
    updated: "2026-12-15",
    lead: "아이의 하루를 시간축에 그리고, 아무도 맡지 않은 시간을 빨갛게 보여 주는 가족 캘린더입니다.",
    features: [
      ["빈 시간이 보여요", "하교 시간과 학원만 넣으면 하교부터 귀가까지 담당 없는 시간을 찾습니다."],
      ["앱 없이 함께", "할머니에게 카드 링크를 보내면 로그인 없이 보고 \"맡을게요\"를 누릅니다."],
      ["가정통신문 한 장으로", "사진을 찍으면 날짜 여러 개가 한 번에 일정으로 들어갑니다."],
    ],
    how: "가족이 같은 일정을 함께 보도록 서버에 모으고, 가정통신문 사진은 휴대폰 안에서만 읽습니다. 알림과 위젯에는 아이 이름 대신 일정 종류만 보입니다.",
    stack: ["Flutter", "Supabase", "카카오·애플 로그인", "iOS 위젯"],
  },
  {
    slug: "ribatto",
    name: "Ribatto",
    desc: "테니스 영상 하이라이트",
    category: "스포츠",
    status: "iOS 출시",
    note: "",
    url: store(6809492241),
    docs: { dir: "ribatto", pages: ["faq", "privacy"] as Doc[] },
    mail: mail("[Ribatto] 문의"),
    shotCount: 7,
    released: "2026-10-27",
    version: "2.3.0",
    updated: "2026-12-21",
    lead: "찍어 둔 테니스 경기 영상에서 랠리만 남겨 클립과 릴스로 만들어 줍니다.",
    features: [
      ["랠리만 남겨요", "공 줍고 걸어가고 코트를 바꾸는 시간을 잘라냅니다."],
      ["탭 한 번에 릴스", "베스트 랠리를 앞에 세운 30초 세로 하이라이트를 만듭니다."],
      ["전부 아이폰 안에서", "계정도 서버도 없어서 영상이 휴대폰 밖으로 나가지 않습니다."],
    ],
    how: "영상이 아니라 공 치는 소리로 랠리를 찾습니다. 그래서 카메라 각도를 맞출 필요가 없고, 26분짜리 4K 경기에서 랠리를 찾는 데 1초 남짓 걸립니다.",
    stack: ["Swift", "SwiftUI", "온디바이스 소리 분석", "Apple Intelligence"],
  },
  {
    slug: "fcscope",
    name: "FC Scope",
    desc: "FC온라인 전적검색, 스쿼드 진단",
    category: "게임 도구",
    status: "iOS 출시",
    note: "게임사와 무관한 비공식 앱입니다.",
    url: store(6812981907),
    mail: mail("[FC Scope] 문의"),
    // 웹 서비스가 따로 있어 안내·방침도 그쪽에 있다
    links: [
      ["웹사이트", "https://www.fcscope.xyz/"],
      ["개인정보처리방침", "https://www.fcscope.xyz/privacy"],
    ] as [string, string][],
    shotCount: 9,
    released: "2026-10-01",
    version: "1.2.2",
    updated: "2026-11-21",
    lead: "FC온라인 구단주명만 넣으면 로그인 없이 전적과 경기를 데이터로 분석해 줍니다.",
    features: [
      ["매치 리포트", "내 슛과 상대 슛을 한 운동장에 그린 슛맵과 선수 평점을 보여 줍니다."],
      ["친구 리그", "즐겨찾기한 친구와 최근 7일 승률 순위를 겨룹니다."],
      ["위젯", "홈 화면과 잠금 화면에서 내 폼을 바로 봅니다."],
    ],
    how: "넥슨 오픈API 키는 서버에만 두고, 웹사이트와 iOS 앱이 같은 서버를 씁니다.",
    stack: ["SwiftUI", "WidgetKit", "Next.js", "Supabase"],
  },
].map(({ shotCount, ...a }) => ({
  docs: undefined as { dir: string; pages: Doc[] } | undefined,
  links: [] as [string, string][],
  more: [] as [string, string][],
  ...a,
  icon: `/apps/${a.slug}/icon.jpg`,
  shots: Array.from({ length: shotCount }, (_, i) => `/apps/${a.slug}/${i + 1}.jpg`),
}));

export type App = (typeof apps)[number];
export const getApp = (slug: string) => apps.find((a) => a.slug === slug);
