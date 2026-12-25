import type { Sample } from "@/lib/samples";

// 가상의 부업 강의. 이름·숫자·후기는 모두 지어낸 값이고, 수익을 약속하는 문구는 쓰지 않는다.
const sample: Sample = {
  slug: "sidejob",
  type: "부업·수익화 강의",
  category: "교육",
  plan: 1,
  theme: "volt",
  name: "퇴근후 연구소",
  tagline: "직장 다니며 시작하는 온라인 판매, 6주 실습 과정",
  intro:
    "기수 모집, 커리큘럼, 수강료, 후기, 신청 문의를 한 번에 보여 주는 부업·수익화 강의용 사이트입니다. 크림색 바탕에 둥글고 굵은 제목, 붉은 버튼과 흐르는 숫자 띠로 모집 기간의 열기를 살립니다.",
  phone: "010-0000-0000",
  cta: "커리큘럼 보기",
  links: [
    { kind: "youtube", label: "유튜브", handle: "퇴근후 연구소", href: "https://www.youtube.com/" },
    { kind: "instagram", label: "인스타그램", handle: "@after6.lab", href: "https://www.instagram.com/" },
    { kind: "kakao", label: "카카오톡", handle: "수강 문의", href: "https://open.kakao.com/" },
    { kind: "email", label: "이메일", handle: "lab@example.com", href: "mailto:lab@example.com" },
  ],
  stats: [
    ["15기", "모집 중"],
    ["2,300명", "누적 수강생"],
    ["4.8 / 5", "수강 만족도"],
    ["6주", "한 기수 과정"],
  ],
  sections: [
    {
      kind: "about",
      title: "하루 한 시간, 손으로 해 보는 과정",
      body: "퇴근 후 한 시간씩, 6주 동안 상품 고르기부터 첫 판매까지 직접 해 봅니다. 매주 과제를 내고 라이브로 피드백합니다. 수익은 사람마다 다르며, 과정은 방법을 알려 드릴 뿐 수익을 보장하지 않습니다.",
    },
    {
      kind: "steps",
      title: "6주 커리큘럼",
      items: [
        { name: "무엇을 팔까", desc: "작게 시작할 상품을 고르고 원가와 마진을 계산합니다.", time: "1~2주" },
        { name: "가게 열기", desc: "판매 채널을 열고 상세페이지를 직접 만듭니다.", time: "3주" },
        { name: "첫 손님", desc: "사진, 제목, 리뷰를 다듬고 광고 없이 알리는 법을 해 봅니다.", time: "4~5주" },
        { name: "계속하기", desc: "주문, 배송, 문의를 처리하는 하루 한 시간 시간표를 짭니다.", time: "6주" },
      ],
    },
    {
      kind: "prices",
      title: "15기 수강 안내",
      groups: [
        {
          name: "얼리버드 (12월 5일까지)",
          items: [
            ["6주 과정", "29만원"],
            ["주 1회 라이브 피드백", "포함"],
            ["수료 후 커뮤니티", "3개월"],
          ],
        },
        {
          name: "정가",
          items: [
            ["6주 과정", "39만원"],
            ["주 1회 라이브 피드백", "포함"],
            ["환불", "1주차 수업 전 전액"],
          ],
        },
      ],
    },
    {
      kind: "reviews",
      title: "먼저 들은 사람들",
      items: [
        ["혼자였으면 상세페이지에서 멈췄을 거예요. 매주 과제가 있어서 끝까지 했습니다.", "13기 수강생, 회사원"],
        ["첫 주문이 들어온 날을 잊지 못합니다. 크진 않아도 시작했다는 게 중요했어요.", "12기 수강생, 육아휴직 중"],
        ["과장 없이 현실적으로 알려 줘서 좋았습니다.", "14기 수강생, 프리랜서"],
      ],
    },
    {
      kind: "contact",
      title: "15기 신청·문의",
      body: "모집은 정원 40명이 차면 마감합니다. 궁금한 점은 카카오톡으로 편하게 물어보세요.",
      cta: "신청하기",
      figure: "lamp",
    },
  ],
};

export default sample;
