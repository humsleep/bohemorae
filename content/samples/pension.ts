import type { Sample } from "@/lib/samples";

const sample: Sample = {
  slug: "pension",
  type: "펜션·숙소",
  category: "매장",
  plan: 0,
  theme: "forest",
  name: "숲마루 스테이",
  tagline: "하루 두 팀만 받는 독채 숙소",
  intro:
    "스크롤을 내리면 배경 사진이 장면마다 바뀌는 한 페이지 숙소 사이트입니다. 객실마다 사진·인원·시설·요금을 한눈에 보여주고, 앞으로 4주 예약 현황을 달력으로 보여줍니다.",
  phone: "010-0000-0000",
  cta: "객실 보기",
  // 가상 가게라 각 서비스 첫 화면으로만 연결한다
  booking: [
    { kind: "booking", label: "네이버 예약", handle: "날짜 고르기", href: "https://booking.naver.com/" },
    { kind: "instagram", label: "인스타그램", handle: "숙소 사진 보기", href: "https://www.instagram.com/" },
  ],
  sections: [
    {
      kind: "about",
      title: "하루 두 팀만 받습니다",
      body: "숲마루 스테이는 독채 두 동으로 이루어진 숙소입니다. 동 사이가 떨어져 있어 서로 마주치지 않고, 동마다 마당과 바비큐 자리가 따로 있습니다.",
    },
    {
      kind: "rooms",
      title: "객실",
      items: [
        {
          name: "숲 동",
          people: "기준 2명 · 최대 4명",
          desc: "숲이 통창 가득 보이는 침실 하나짜리 독채입니다.",
          tags: ["침실 1", "통창", "전용 마당", "바비큐 자리"],
          prices: [
            ["주중 1박", "150,000원"],
            ["금·토 1박", "200,000원"],
          ],
          photo: 0,
        },
        {
          name: "마루 동",
          people: "기준 4명 · 최대 6명",
          desc: "다락과 넓은 거실이 있어 가족 여행에 맞습니다.",
          tags: ["침실 2", "다락", "넓은 거실", "바비큐 자리"],
          prices: [
            ["주중 1박", "220,000원"],
            ["금·토 1박", "290,000원"],
          ],
          photo: 2,
        },
      ],
    },
    {
      kind: "calendar",
      title: "예약 현황",
      units: ["숲 동", "마루 동"],
      note: "샘플이라 가상의 예약 현황입니다. 정확한 예약 가능 여부는 전화로 확인해 주세요.",
    },
    {
      kind: "prices",
      title: "추가 요금",
      groups: [
        {
          name: "추가",
          items: [
            ["인원 추가 1명", "20,000원"],
            ["바비큐 숯과 그릴", "30,000원"],
          ],
        },
      ],
    },
    {
      kind: "reviews",
      title: "후기",
      items: [
        ["다른 팀과 마주칠 일이 없어서 조용히 쉬다 왔어요.", "가족 여행"],
        ["아이들이 마당에서 한참 놀았어요.", "4인 가족"],
      ],
    },
    {
      kind: "info",
      title: "이용 안내와 오시는 길",
      hours: [
        ["입실", "15:00"],
        ["퇴실", "11:00"],
        ["반려동물", "동반할 수 없습니다"],
      ],
      address: "강원도 홍천군 샘플면 숲길 88",
    },
    {
      kind: "contact",
      figure: "cabins",
      title: "예약 문의",
      body: "네이버 예약에서 날짜를 고르거나, 전화로 날짜와 인원을 알려주세요.",
      cta: "예약 전화",
    },
  ],
};

export default sample;
