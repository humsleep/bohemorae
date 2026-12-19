import { existsSync } from "node:fs";
import { join } from "node:path";
import { plans } from "@/lib/pricing";
import type { ThemeName } from "@/lib/themes";
import cafe from "@/content/samples/cafe";
import hair from "@/content/samples/hair";
import academy from "@/content/samples/academy";
import company from "@/content/samples/company";
import freelancer from "@/content/samples/freelancer";
import restaurant from "@/content/samples/restaurant";
import pilates from "@/content/samples/pilates";
import interior from "@/content/samples/interior";
import nail from "@/content/samples/nail";
import tax from "@/content/samples/tax";
import dental from "@/content/samples/dental";
import pension from "@/content/samples/pension";
import creator from "@/content/samples/creator";
import coach from "@/content/samples/coach";
import sidejob from "@/content/samples/sidejob";

export type SampleSection =
  | { kind: "about"; title: string; body: string }
  | { kind: "prices"; title: string; groups: { name: string; items: [string, string][] }[] }
  | { kind: "cards"; title: string; items: [string, string][] }
  | { kind: "reviews"; title: string; items: [string, string][] }
  | { kind: "info"; title: string; hours: [string, string][]; address: string }
  // figure: public/hairline/<이름>.js 선 그림을 문의 글 위에 둔다(components/HairlineFigure.tsx)
  | { kind: "contact"; title: string; body: string; cta: string; figure?: string }
  // 업종 전용 조각(components/SampleSite.tsx, 날짜를 쓰는 것은 components/LiveBlocks.tsx). 다른 업종에도 쓸 수 있다.
  // photo: 사진 목록(1.jpg부터 0, 1, 2) 중 몇 번째를 쓸지. 없으면 사진 없이 그린다
  | { kind: "dishes"; title: string; items: { name: string; price: string; desc: string; tag?: string; photo?: number }[] }
  | { kind: "rooms"; title: string; items: { name: string; people: string; desc: string; tags: string[]; prices: [string, string][]; photo?: number }[] }
  | { kind: "calendar"; title: string; units: string[]; note: string } // 앞으로 4주 예약 현황(가상)
  // 요일마다 [요일, 시작, 끝]. 쉬는 날은 시작·끝을 비운다. 순서는 월요일부터
  | { kind: "timetable"; title: string; days: [string, string, string][]; lunch?: [string, string]; note?: string }
  | { kind: "people"; title: string; items: { name: string; role: string; lines: string[] }[] }
  // 주간 수업표: days는 열 머리(월~일 중 고른 요일), rows는 [시간, 요일마다 수업 이름 또는 ""]
  | { kind: "classes"; title: string; days: string[]; rows: string[][]; note?: string }
  // 진행 절차: 순서대로 번호를 붙인다. time은 그 단계에 걸리는 기간(선택)
  | { kind: "steps"; title: string; items: { name: string; desc: string; time?: string }[] };

export const categories = ["매장", "교육", "회사", "전문직", "개인"] as const;
export type Category = (typeof categories)[number];

// 콘텐츠 파일 하나 = 사이트 하나. 고객 사이트도 같은 형식으로 만든다.
export type Sample = {
  slug: string;
  type: string; // 업종
  category: Category; // 목록 필터
  plan: 0 | 1 | 2; // 라이트, 스탠다드, 프로
  theme: ThemeName;
  name: string; // 가상의 상호
  tagline: string;
  intro: string; // 샘플 소개 페이지 설명
  phone: string;
  cta: string;
  stats?: [string, string][]; // 첫 화면 아래 숫자 띠
  // 개인 사이트의 연락 아이콘(components/SocialLinks.tsx). 있으면 머리말·첫 화면·문의 칸에 나온다
  links?: { kind: "email" | "instagram" | "youtube" | "kakao" | "blog"; label: string; handle: string; href: string }[];
  sections: SampleSection[];
  photos?: { hero?: string; gallery: string[] }; // 아래에서 파일이 있는 것만 자동으로 채운다
};

// 샘플 추가: content/samples에 파일을 만들고 아래 배열에 한 줄 추가
const list: Sample[] = [cafe, hair, restaurant, academy, coach, company, creator, freelancer,
  sidejob, pilates, interior, nail, tax, dental, pension,
];

// 사진은 public/samples/<slug>/ 에 hero.jpg, 1.jpg, 2.jpg, 3.jpg 로 넣는다. 있는 파일만 화면에 나온다.
// 프롬프트와 규격은 content/samples/PHOTOS.md
const photo = (slug: string, name: string) =>
  existsSync(join(process.cwd(), "public/samples", slug, name)) ? `/samples/${slug}/${name}` : undefined;

export const samples: Sample[] = list.map((s) => ({
  ...s,
  photos: {
    hero: photo(s.slug, "hero.jpg"),
    gallery: ["1.jpg", "2.jpg", "3.jpg"].map((n) => photo(s.slug, n)).filter((x) => x !== undefined),
  },
}));

export const getSample = (slug: string) => samples.find((s) => s.slug === slug);

export const samplePrice = (s: Sample) =>
  `구축 ${plans[s.plan].build} + 월 ${plans[s.plan].monthly}`;
