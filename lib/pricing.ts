// 요금의 단일 출처. 금액 단위는 만원, 부가세 별도.
const won = (n: number) => `${n}만원`;
// 사장님들은 부가세 포함가로 비교한다: 19 → "209,000원"
export const withVat = (n: number) => `${Math.round(n * 11000).toLocaleString("ko-KR")}원`;

const base = [
  {
    name: "라이트",
    en: "Light",
    target: "개인, 1인 매장",
    build: 19,
    custom: "29만원",
    monthly: 2.5,
    scope: "1페이지(8섹션 이내)",
    edits: "월 1회, 3건",
    due: "영업일 3일",
    cms: "없음",
    draft: "영업일 3일",
  },
  {
    name: "스탠다드",
    en: "Standard",
    target: "매장, 소규모 회사",
    build: 49,
    custom: "69만원",
    monthly: 3.9,
    scope: "5페이지 이내",
    edits: "월 2회, 회당 5건",
    due: "영업일 2일",
    cms: "없음",
    draft: "영업일 5일",
  },
  {
    name: "프로",
    en: "Pro",
    target: "회사, 콘텐츠가 많은 곳",
    build: 99,
    custom: "140만원부터",
    monthly: 7.9,
    scope: "10페이지 이내, 게시판·관리자는 맞춤 개발",
    edits: "월 4회, 회당 5건",
    due: "영업일 1일",
    cms: "맞춤 개발",
    draft: "영업일 10일",
    quote: true, // 게시판·관리자·회원 기능은 건마다 새로 만든다: 금액을 미리 적지 않는다
  },
];

const ASK = "상담 후 견적";

export const plans = base.map((p: (typeof base)[number] & { quote?: boolean }) => {
  const quote = !!p.quote;
  const yearly = p.monthly * 10; // 연 결제는 10개월치
  const byMonth = Math.round((p.build + p.monthly * 36) * 10) / 10; // 소수 오차(383.40000000000003)를 없앤다
  return {
    name: p.name, // 문의 값과 문장에는 한글 이름을 쓴다
    en: p.en, // 카드 제목에만 함께 쓴다
    scope: p.scope,
    target: p.target,
    quote,
    build: quote ? ASK : won(p.build),
    monthly: quote ? ASK : won(p.monthly),
    // 한 줄 가격. 견적 플랜은 "구축 상담 후 견적, 월 상담 후 견적"이 되지 않게 여기서 만든다
    price: quote ? ASK : `구축 ${won(p.build)}, 월 ${won(p.monthly)}`,
    vat: `부가세 포함 구축 ${withVat(p.build)} · 월 ${withVat(p.monthly)}`,
    // 앞의 3개는 홈 요약 카드에도 쓴다
    specs: [
      ["구성", p.scope],
      ["수정 요청", p.edits],
      ["처리 기한", p.due],
      ["구축비(샘플 그대로)", quote ? ASK : won(p.build)],
      ["구축비(맞춤 디자인)", quote ? ASK : p.custom],
      ["월 요금", quote ? ASK : won(p.monthly)],
      ["연 요금(10개월치)", quote ? ASK : won(yearly)],
      ["콘텐츠 직접 관리", p.cms],
      ["초안 제공", p.draft],
    ] as [string, string][],
    threeYear: {
      calc: `${won(p.build)} + ${won(yearly)} × 3 (연 결제). 월 결제면 ${won(byMonth)}`,
      total: won(p.build + yearly * 3),
      edits: p.edits.split(",")[0] + " 대행" + (p.cms === "없음" ? "" : " + 직접 관리"),
    },
  };
});

export const included =
  "호스팅, 보안 인증서(SSL), 도메인 연결 유지, 장애 대응, 네이버·구글 검색 등록, 모바일 대응";

// 플랜 카드 아래에 크게 보여 주는 보장. editScope의 "무상" 행과 같은 내용
export const guarantee = "구독하는 동안 제작상 오류·화면 깨짐·접속 장애는 횟수 제한 없이 무상으로 고칩니다";

export const editScope: [string, string][] = [
  ["월 수정에 포함", "문구·이미지·가격표·영업시간·연락처 교체, 공지나 메뉴 항목 추가"],
  ["횟수와 무관하게 무상", "제작상 오류, 화면 깨짐, 접속 장애"],
  ["분기 1회 포함(스탠다드 이상)", "기존 페이지 안에 섹션 1개 추가"],
  ["별도 견적", "새 페이지, 디자인 전면 변경, 예약·결제·외부 연동, 문구 작성, 사진 촬영"],
  ["이월", "쓰지 않은 횟수는 다음 달로 넘어가지 않습니다"],
];

export const extras: [string, string][] = [
  ["수정 초과분", "건당 1만원"],
  ["섹션 추가", "개당 3만원"],
  ["페이지 추가", "페이지당 10만원"],
  ["회원 기능·게시판·관리자 화면", "맞춤 개발, 상담 후 견적"],
  ["타 호스팅 이전 대행(해지 시, 선택)", "5만원"],
];

export const terms: [string, string][] = [
  ["최소 이용 기간", "3개월. 이후에는 언제든 해지할 수 있습니다"],
  ["연 결제 중도 해지", "사용한 달을 월 요금으로 계산하고 남은 금액을 환불합니다. 10개월 이상 쓴 뒤에는 환불할 금액이 없습니다"],
  ["구축비 결제", "착수 시 50%, 오픈 시 50%"],
  ["구축비 환불", "초안 전달 전에는 전액 돌려드립니다. 초안 전달 후에는 이미 내신 착수금(구축비의 50%)을 돌려드리지 않습니다"],
  ["도메인", "고객 명의로 가비아에서 구매합니다. 비용은 고객 부담입니다"],
  ["해지 시", "소스와 콘텐츠 파일을 무료로 전달합니다. 도메인은 그대로 고객 소유입니다"],
  ["결제 수단", "계좌이체, 세금계산서 발행"],
];

// 경쟁사 이름은 쓰지 않고 유형으로만 표기 (기획서 5장)
export const comparison = [
  { name: "빌더로 직접 제작", calc: "월 1.6만원 × 36", total: "약 58만원", edits: "본인이 직접" },
  // 금액이 정해진 플랜만 견준다. 우리보다 싼 구독형도 빼지 않는다
  ...plans.filter((p) => !p.quote).map((p) => ({ name: `Bohemorae ${p.name}`, ...p.threeYear, ours: true })),
  { name: "초기비 0원 구독형 (월 5만원 기준)", calc: "5만원 × 36", total: "180만원", edits: "업체별 상이" },
  { name: "초기비 0원 구독형 (월 9.9만원 기준)", calc: "9.9만원 × 36", total: "약 356만원", edits: "업체별 상이" },
] as { name: string; calc: string; total: string; edits: string; ours?: boolean }[];

export const faqs: [string, string][] = [
  ["도메인은 누구 것인가요?", "고객님 것입니다. 고객 명의로 가비아에서 구매하고, 해지해도 그대로 고객 소유입니다. 도메인 비용은 고객 부담입니다."],
  ["해지하면 홈페이지는 어떻게 되나요?", "소스와 콘텐츠 파일을 무료로 넘겨드립니다. 다른 호스팅으로 옮기는 작업을 맡기시면 5만원에 대행합니다."],
  ["수정 1건은 어디까지인가요?", "문구 한 덩어리, 이미지 한 장, 링크나 연락처 한 곳이 1건입니다."],
  ["사진과 문구는 누가 준비하나요?", "고객님이 준비해 주세요. 문구 작성이나 사진 촬영이 필요하면 별도 견적으로 진행합니다."],
  ["샘플과 다르게 만들 수 있나요?", "네. 맞춤 디자인 구축비(라이트 29만원, 스탠다드 69만원, 프로는 상담 후 견적)로 진행합니다."],
  ["네이버 검색에 나오나요?", "네이버와 구글에 검색 등록을 해드립니다. 다만 검색 순위는 약속하지 않습니다."],
  ["세금계산서 발행되나요?", "네, 발행됩니다."],
  ["나중에 플랜을 바꿀 수 있나요?", "네, 바꿀 수 있습니다. 구성이 달라지는 만큼의 구축비 차액은 견적으로 안내드립니다."],
];

// 진행 절차: 누가 하는지(who), 무엇을, 얼마나 걸리는지. 요금 페이지에 나온다
export const steps = [
  { who: "고객님", title: "샘플 고르기", body: "마음에 드는 디자인을 고릅니다. 못 골라도 괜찮습니다", time: "5분" },
  { who: "고객님", title: "자료 보내기", body: "상호, 가격표, 영업시간, 사진 5~10장을 카톡이나 메일로", time: "편할 때" },
  { who: "Bohemorae", title: "초안 받아 보기", body: "만든 화면을 링크로 보내 드립니다. 고칠 곳만 말씀해 주세요", time: `영업일 ${base.map((p) => p.draft.replace(/\D/g, "")).join("·")}일 (${base.map((p) => p.name).join("·")})` },
  { who: "Bohemorae", title: "오픈", body: "도메인에 연결하고 네이버·구글에 등록합니다. 이후 월 관리 시작", time: "확인 후 바로" },
];
