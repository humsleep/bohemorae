import type { Sample } from "@/lib/samples";

const sample: Sample = {
  slug: "hair",
  type: "미용실",
  category: "매장",
  plan: 0,
  theme: "mono",
  name: "헤어 온결",
  tagline: "예약제 1인 미용실",
  intro:
    "시술 가격표와 예약 전화를 앞세운 미용실용 1페이지 디자인입니다. 회벽색 바탕과 가는 명조 제목으로 차분한 인상을 줍니다.",
  phone: "031-000-0000",
  cta: "가격 보기",
  // 가상 가게라 각 서비스 첫 화면으로만 연결한다
  booking: [
    { kind: "booking", label: "네이버 예약", handle: "시간 고르기", href: "https://booking.naver.com/" },
    { kind: "instagram", label: "인스타그램", handle: "시술 사진 보기", href: "https://www.instagram.com/" },
  ],
  sections: [
    {
      kind: "about",
      title: "한 번에 한 분만",
      body: "헤어 온결은 원장 한 명이 한 번에 한 분만 시술하는 예약제 미용실입니다. 상담부터 마무리까지 같은 사람이 맡습니다.",
    },
    {
      kind: "people",
      title: "시술하는 사람",
      items: [
        { name: "원장", role: "상담부터 마무리까지", lines: ["미용 경력 12년", "커트와 손질이 쉬운 펌을 주로 합니다", "모발이 상한 정도를 보고 시술을 권합니다"] },
      ],
    },
    {
      kind: "prices",
      title: "시술 가격",
      groups: [
        {
          name: "커트",
          items: [
            ["여성 커트", "25,000원"],
            ["남성 커트", "18,000원"],
          ],
        },
        {
          name: "펌·염색",
          items: [
            ["일반 펌", "80,000원부터"],
            ["열 펌", "120,000원부터"],
            ["전체 염색", "70,000원부터"],
          ],
        },
      ],
    },
    {
      kind: "reviews",
      title: "후기",
      items: [
        ["원하는 길이를 정확히 맞춰 주셔서 3년째 다닙니다.", "30대 고객"],
        ["기다리는 시간이 없어서 좋아요.", "40대 고객"],
      ],
    },
    {
      kind: "info",
      title: "영업시간과 오시는 길",
      hours: [
        ["화 ~ 토", "10:00 ~ 19:00"],
        ["일", "10:00 ~ 17:00"],
        ["휴무", "매주 월요일"],
      ],
      address: "경기도 용인시 수지구 샘플로 34, 2층",
    },
    {
      kind: "contact",
      title: "예약",
      body: "예약은 네이버 예약이나 전화로 받습니다. 당일 예약은 오전에 연락 주시면 가능한 시간을 알려드립니다.",
      cta: "예약 전화",
      figure: "shears",
    },
  ],
};

export default sample;
