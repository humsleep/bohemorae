export const site = {
  name: "Bohemorae", // 화면에 보이는 이름. 정식 이름은 Bohemorae Studio
  nameKo: "보헤모레", // 사업자등록증의 상호. 탭 제목·검색 설명·사업자 정보에만 쓴다
  url: "https://bohemorae.com",
  description:
    "가게·회사 홈페이지, 구축 19만원부터. 월 2.5만원에 대신 고쳐드립니다(부가세 별도).",
  email: "bohemorae@gmail.com",
  kakaoChannelUrl: "https://open.kakao.com/o/s3SWY5Xi", // 카카오톡 오픈채팅. 비우면 카톡 버튼이 사라진다
  nav: [
    { href: "/samples", label: "Samples", mobile: true },
    { href: "/pricing", label: "Pricing", mobile: true },
    { href: "/apps", label: "Apps", mobile: true },
    { href: "/about", label: "About", mobile: false }, // 360px에 넷이 안 들어간다. 푸터에 있다
  ],
  business: {
    company: "보헤모레",
    owner: "안혁",
    regNo: "713-30-01892",
    address: "경기도 용인시 수지구 수지로342번길 30, 5층 A147호",
    // TODO: 통신판매업 신고 후 번호로 교체(유료 판매 전 신고 필요)
    mailOrderNo: "신고 준비 중",
  },
};
