import type { Sample } from "@/lib/samples";

const sample: Sample = {
  "slug": "nail",
  "type": "네일·뷰티",
  "category": "매장",
  "plan": 0,
  "theme": "blush",
  "name": "네일 소담",
  "tagline": "예약제 1인 네일숍",
  "intro": "시술 가격표와 예약 안내를 앞세운 네일·뷰티 매장용 1페이지 디자인입니다. 따뜻한 색과 가운데 정렬로 부드러운 인상을 줍니다.",
  "phone": "031-000-0000",
  "cta": "가격 보기",
  // 가상 가게라 각 서비스 첫 화면으로만 연결한다
  booking: [
    { kind: "booking", label: "네이버 예약", handle: "시간 고르기", href: "https://booking.naver.com/" },
    { kind: "instagram", label: "인스타그램", handle: "이달의 디자인 보기", href: "https://www.instagram.com/" },
  ],
  "sections": [
    {
      "kind": "about",
      "title": "예약한 시간은 한 분만",
      "body": "네일 소담은 원장 혼자 운영하는 예약제 네일숍입니다. 예약한 시간에는 한 분만 받아서 기다리는 시간이 없습니다."
    },
    {
      "kind": "dishes",
      "title": "자주 받는 시술",
      "items": [
        { "name": "젤 원컬러", "price": "40,000원", "desc": "손톱 모양을 다듬고 한 가지 색으로 바릅니다. 3주쯤 갑니다.", "tag": "처음 오시면", "photo": 0 },
        { "name": "젤 아트", "price": "55,000원부터", "desc": "색 견본을 보며 함께 고릅니다. 사진을 가져오셔도 됩니다.", "photo": 1 },
        { "name": "케어", "price": "20,000원", "desc": "큐티클 정리와 보습만 받으실 수 있습니다.", "photo": 2 }
      ]
    },
    {
      "kind": "prices",
      "title": "시술 가격",
      "groups": [
        {
          "name": "손",
          "items": [
            [
              "젤 원컬러",
              "40,000원"
            ],
            [
              "젤 아트",
              "55,000원부터"
            ],
            [
              "케어",
              "20,000원"
            ]
          ]
        },
        {
          "name": "발",
          "items": [
            [
              "젤 원컬러",
              "50,000원"
            ],
            [
              "각질 케어",
              "30,000원"
            ]
          ]
        },
        {
          "name": "제거",
          "items": [
            [
              "자샵 제거",
              "무료"
            ],
            [
              "타샵 제거",
              "10,000원"
            ]
          ]
        }
      ]
    },
    {
      "kind": "reviews",
      "title": "후기",
      "items": [
        [
          "3주가 지나도 들뜨지 않아요.",
          "20대 고객"
        ],
        [
          "원하는 색을 같이 골라 주셔서 좋았어요.",
          "30대 고객"
        ]
      ]
    },
    {
      "kind": "info",
      "title": "영업시간과 오시는 길",
      "hours": [
        [
          "화 ~ 토",
          "11:00 ~ 20:00"
        ],
        [
          "일",
          "11:00 ~ 17:00"
        ],
        [
          "휴무",
          "매주 월요일"
        ]
      ],
      "address": "경기도 고양시 일산동구 샘플로 12, 2층"
    },
    {
      "kind": "contact",
      "title": "예약",
      "body": "예약은 네이버 예약이나 전화로 받습니다. 예약 변경은 하루 전까지 알려주세요.",
      "cta": "예약 전화",
      "figure": "polish"
    }
  ]
};

export default sample;
