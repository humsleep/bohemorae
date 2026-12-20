import type { CSSProperties } from "react";

// 테마 = 색·글꼴(vars) + 화면 구성(look). 업종마다 하나씩 있고, 콘텐츠 파일은 그대로 두고 테마만 바꿔도 다른 사이트가 된다.
// 제목 글꼴은 app/fonts.ts에서 불러온 웹글꼴.
export type Look = {
  header: "simple" | "nav" | "center";
  hero: "cover" | "scene" | "huge" | "split" | "board" | "editorial" | "soft" | "poster" | "stage";
  about: "plain" | "big" | "side";
  prices: "list" | "menu" | "rows" | "photo" | "table" | "plans";
  cards: "grid" | "numbered" | "list" | "photo";
  reviews: "grid" | "quote" | "strip";
  info: "table" | "panel";
  gallery: "row" | "mosaic" | "strip" | "none";
  parallax?: true; // 사진이 스크롤 속도와 다르게 흐른다 (app/globals.css)
  marquee?: true; // 숫자 띠 대신 옆으로 흐르는 띠
  skin?: "pop" | "stage"; // 화면 전체 질감을 바꾸는 화려한 테마 (app/globals.css .skin-*)
};

const defs = {
  // Hallmark Newsprint: 바랜 신문지 바탕, 따뜻한 검정 글자, 굵은 명조 제목, 각진 선, 벽돌색 신호 하나
  warm: {
    label: "따뜻한",
    look: { header: "center", hero: "cover", about: "big", prices: "menu", cards: "grid", reviews: "quote", info: "panel", gallery: "mosaic", parallax: true } as Look,
    vars: {
      "--color-brand": "oklch(44% 0.13 32)",
      "--color-brand-ink": "oklch(95% 0.012 90)",
      "--color-accent": "oklch(44% 0.13 32)",
      "--color-focus": "oklch(48% 0.17 32)",
      "--color-ink": "oklch(17% 0.012 60)",
      "--color-muted": "oklch(46% 0.014 60)",
      "--color-line": "oklch(78% 0.016 78)",
      "--color-surface": "oklch(90.5% 0.015 88)",
      "--color-paper": "oklch(94% 0.011 92)",
      "--radius-md": "0",
      "--radius-xl": "0",
      "--display-weight": "700",
      "--tracking-display": "-0.01em",
      "--font-display": "var(--font-myeongjo), serif",
    },
  },
  // Hallmark Atelier: 회반죽색 종이, 짙은 고동색 글자, 가는 명조 제목, 가는 선, 차분한 청회색 신호 하나
  mono: {
    label: "모노",
    look: { header: "simple", hero: "huge", about: "side", prices: "rows", cards: "numbered", reviews: "grid", info: "table", gallery: "strip", parallax: true } as Look,
    vars: {
      "--color-brand": "oklch(19% 0.024 52)",
      "--color-brand-ink": "oklch(96% 0.008 76)",
      "--color-accent": "oklch(41% 0.075 248)",
      "--color-focus": "oklch(50% 0.095 248)",
      "--color-ink": "oklch(19% 0.024 52)",
      "--color-muted": "oklch(47% 0.014 60)",
      "--color-line": "oklch(81% 0.011 70)",
      "--color-surface": "oklch(91.8% 0.013 74)",
      "--color-paper": "oklch(94.5% 0.01 76)",
      "--radius-md": "3px",
      "--radius-xl": "0",
      "--display-weight": "300",
      "--tracking-display": "-0.02em",
      "--font-display": "var(--font-hahmlet), serif",
    },
  },
  // Hallmark Specimen: 귀리색 종이, 대비 큰 명조, 각진 1px 선, 남색 신호 하나. 그림자·둥근 모서리 없음
  hearty: {
    label: "활자",
    look: { header: "simple", hero: "split", about: "plain", prices: "photo", cards: "photo", reviews: "strip", info: "table", gallery: "row" } as Look,
    vars: {
      "--color-brand": "oklch(17% 0.012 60)",
      "--color-brand-ink": "oklch(96.5% 0.016 82)",
      "--color-accent": "oklch(45% 0.18 262)",
      "--color-focus": "oklch(50% 0.18 262)",
      "--color-ink": "oklch(17% 0.012 60)",
      "--color-muted": "oklch(49% 0.014 65)",
      "--color-line": "oklch(80% 0.018 75)",
      "--color-surface": "oklch(93.5% 0.02 80)",
      "--color-paper": "oklch(96.5% 0.016 82)",
      "--radius-md": "0px",
      "--radius-lg": "0px",
      "--radius-xl": "0px",
      "--display-weight": "400",
      "--tracking-display": "-0.02em",
      "--font-display": 'var(--font-hahmlet), serif',
    },
  },
  // Hallmark Hedgerow: 짙은 칠판 초록 바탕, 크림색 글자, 굵은 명조 제목, 알약 단추, 연두 신호 하나
  bright: {
    label: "밝은",
    look: { header: "nav", hero: "board", about: "side", prices: "plans", cards: "grid", reviews: "grid", info: "table", gallery: "row" } as Look,
    vars: {
      colorScheme: "dark",
      "--color-brand": "oklch(87% 0.19 118)",
      "--color-brand-ink": "oklch(22% 0.05 158)",
      "--color-accent": "oklch(87% 0.19 118)",
      "--color-focus": "oklch(92% 0.13 118)",
      "--color-ink": "oklch(93% 0.022 88)",
      "--color-muted": "oklch(76% 0.04 150)",
      "--color-line": "oklch(35% 0.05 158)",
      "--color-surface": "oklch(29.5% 0.05 158)",
      "--color-paper": "oklch(24% 0.052 158)",
      "--radius-md": "999px",
      "--radius-xl": "0",
      "--display-weight": "800",
      "--tracking-display": "-0.02em",
      "--font-display": "var(--font-myeongjo), serif",
    },
  },
  // Hallmark Blueprint: 청사진 파랑 바탕, 흰 선 글자, 각진 이중선, 굵은 고딕 제목. 신호도 흰색 하나
  navy: {
    label: "단정한",
    look: { header: "nav", hero: "split", about: "side", prices: "table", cards: "numbered", reviews: "grid", info: "panel", gallery: "row" } as Look,
    vars: {
      colorScheme: "dark",
      "--color-brand": "oklch(97% 0.012 240)",
      "--color-brand-ink": "oklch(33% 0.105 256)",
      "--color-accent": "oklch(97% 0.012 240)",
      "--color-focus": "oklch(97% 0.012 240)",
      "--color-ink": "oklch(97% 0.012 240)",
      "--color-muted": "oklch(84% 0.04 244)",
      "--color-line": "oklch(55% 0.08 250)",
      "--color-surface": "oklch(31% 0.1 257)",
      "--color-paper": "oklch(35% 0.105 256)",
      "--radius-md": "0",
      "--radius-xl": "0",
      "--display-weight": "400",
      "--tracking-display": "0",
      "--font-display": "var(--font-blackhan), sans-serif",
    },
  },
  // Hallmark Garden: 따뜻한 귀리색 종이, 짙은 초록 글자, 명조 제목, 알약 단추, 이끼 초록 신호
  ink: {
    label: "차분한",
    look: { header: "simple", hero: "editorial", about: "plain", prices: "table", cards: "list", reviews: "quote", info: "table", gallery: "row" } as Look,
    vars: {
      "--color-brand": "oklch(46% 0.135 142)",
      "--color-brand-ink": "oklch(97% 0.015 95)",
      "--color-accent": "oklch(46% 0.135 142)",
      "--color-focus": "oklch(46% 0.135 142)",
      "--color-ink": "oklch(23% 0.05 152)",
      "--color-muted": "oklch(44% 0.034 142)",
      "--color-line": "oklch(83% 0.024 112)",
      "--color-surface": "oklch(92.6% 0.03 90)",
      "--color-paper": "oklch(95.8% 0.024 90)",
      "--radius-md": "999px",
      "--radius-xl": "4px",
      "--display-weight": "600",
      "--tracking-display": "-0.02em",
      "--font-display": "var(--font-hahmlet), serif",
    },
  },
  // Hallmark Coral: 따뜻한 회색 종이, 먹색 단추, 둥근 8px 카드, 산호색은 강조 글자와 초점에만
  soft: {
    label: "부드러운",
    look: { header: "center", hero: "soft", about: "big", prices: "plans", cards: "list", reviews: "strip", info: "table", gallery: "mosaic", parallax: true } as Look,
    vars: {
      "--color-brand": "oklch(21% 0.012 38)",
      "--color-brand-ink": "oklch(97% 0.006 55)",
      "--color-accent": "oklch(54% 0.165 29)",
      "--color-focus": "oklch(54% 0.17 30)",
      "--color-ink": "oklch(21% 0.012 38)",
      "--color-muted": "oklch(47% 0.013 45)",
      "--color-line": "oklch(87% 0.009 55)",
      "--color-surface": "oklch(94.5% 0.007 55)",
      "--color-paper": "oklch(97% 0.006 55)",
      "--radius-md": "8px",
      "--radius-xl": "8px",
      "--display-weight": "500",
      "--tracking-display": "-0.02em",
      "--font-display": "var(--font-plex), sans-serif",
    },
  },
  // Hallmark Studio: 차가운 흰 교정지, 남색빛 검정 글자, 명조 제목, 3px 모서리, 공사 표시선 같은 주황 하나
  stone: {
    label: "담백한",
    look: { header: "nav", hero: "cover", about: "side", prices: "table", cards: "numbered", reviews: "quote", info: "panel", gallery: "mosaic", parallax: true } as Look,
    vars: {
      "--color-brand": "oklch(16% 0.032 250)",
      "--color-brand-ink": "oklch(97.2% 0.006 215)",
      "--color-accent": "oklch(52% 0.15 48)",
      "--color-focus": "oklch(52% 0.15 48)",
      "--color-ink": "oklch(16% 0.032 250)",
      "--color-muted": "oklch(49% 0.018 240)",
      "--color-line": "oklch(84% 0.01 225)",
      "--color-surface": "oklch(94% 0.009 215)",
      "--color-paper": "oklch(97.2% 0.006 215)",
      "--radius-md": "3px",
      "--radius-xl": "3px",
      "--display-weight": "500",
      "--tracking-display": "-0.02em",
      "--font-display": "var(--font-hahmlet), serif",
    },
  },
  // Hallmark Bloom: 따뜻한 흰 종이, 고동색 글자, 둥근 카드와 알약 단추, 테라코타 신호 하나
  blush: {
    label: "화사한",
    look: { header: "center", hero: "soft", about: "plain", prices: "menu", cards: "grid", reviews: "quote", info: "table", gallery: "row" } as Look,
    vars: {
      "--color-brand": "oklch(53% 0.145 36)",
      "--color-brand-ink": "oklch(98.5% 0.008 72)",
      "--color-accent": "oklch(50% 0.145 36)",
      "--color-focus": "oklch(53% 0.145 36)",
      "--color-ink": "oklch(21% 0.024 40)",
      "--color-muted": "oklch(49% 0.02 56)",
      "--color-line": "oklch(88% 0.014 64)",
      "--color-surface": "oklch(94.6% 0.013 70)",
      "--color-paper": "oklch(97% 0.01 72)",
      "--radius-md": "999px",
      "--radius-xl": "18px",
      "--display-weight": "600",
      "--tracking-display": "-0.02em",
      "--font-display": "var(--font-sans)",
    },
  },
  // Hallmark Wayfind: 차가운 회색 종이, 남색빛 검정 글자, 각진 2px 선, 코발트는 지금 할 일에만
  trust: {
    label: "믿음직한",
    look: { header: "nav", hero: "editorial", about: "side", prices: "table", cards: "list", reviews: "grid", info: "panel", gallery: "row" } as Look,
    vars: {
      "--color-brand": "oklch(51% 0.22 264)",
      "--color-brand-ink": "oklch(99.5% 0.003 250)",
      "--color-accent": "oklch(51% 0.22 264)",
      "--color-focus": "oklch(51% 0.22 264)",
      "--color-ink": "oklch(16% 0.014 262)",
      "--color-muted": "oklch(47% 0.016 260)",
      "--color-line": "oklch(80% 0.011 250)",
      "--color-surface": "oklch(91% 0.009 250)",
      "--color-paper": "oklch(95.5% 0.006 250)",
      "--radius-md": "999px",
      "--radius-xl": "0",
      "--display-weight": "700",
      "--tracking-display": "-0.02em",
      "--font-display": "var(--font-plex), sans-serif",
    },
  },
  // Hallmark Dose: 아침 종이색, 초록빛 검정 글자, 약국 초록 하나가 모든 신호. 10px 조작부, 14px 면
  clinic: {
    label: "깨끗한",
    look: { header: "nav", hero: "split", about: "plain", prices: "table", cards: "grid", reviews: "grid", info: "panel", gallery: "row" } as Look,
    vars: {
      "--color-brand": "oklch(50% 0.13 160)",
      "--color-brand-ink": "oklch(99% 0.006 160)",
      "--color-accent": "oklch(42% 0.11 162)",
      "--color-focus": "oklch(45% 0.14 160)",
      "--color-ink": "oklch(21% 0.025 170)",
      "--color-muted": "oklch(49% 0.024 165)",
      "--color-line": "oklch(86.5% 0.022 140)",
      "--color-surface": "oklch(96.5% 0.02 160)",
      "--color-paper": "oklch(97.6% 0.011 88)",
      "--radius-md": "10px",
      "--radius-xl": "14px",
      "--display-weight": "700",
      "--tracking-display": "-0.03em",
      "--font-display": "var(--font-sans)",
    },
  },
  forest: {
    label: "숲속",
    // scene: 한 페이지 스크롤형. 배경 사진이 장면마다 바뀐다 (components/SceneScroll.tsx)
    look: { header: "center", hero: "scene", about: "big", prices: "table", cards: "photo", reviews: "quote", info: "panel", gallery: "none" } as Look,
    // Hallmark Spore: 커피색 밤 바탕, 양피지색 글자, 부드러운 명조 한 굵기, 알약 단추, 굴 버섯빛 분홍 하나
    vars: {
      colorScheme: "dark", // 어두운 바탕이라 스크롤바·기본 컨트롤도 어둡게
      "--color-brand": "oklch(77% 0.09 30)",
      "--color-brand-ink": "oklch(15% 0.012 60)",
      "--color-accent": "oklch(77% 0.09 30)",
      "--color-focus": "oklch(86% 0.06 30)",
      "--color-ink": "oklch(93% 0.022 85)",
      "--color-muted": "oklch(72% 0.02 70)",
      "--color-line": "oklch(31% 0.016 60)",
      "--color-surface": "oklch(19% 0.014 58)",
      "--color-paper": "oklch(15% 0.012 60)",
      "--radius-md": "999px",
      "--radius-xl": "14px",
      "--display-weight": "400",
      "--tracking-display": "-0.012em",
      "--font-display": 'var(--font-gowun), serif',
    },
  },
  // Hallmark Overprint: 회색 신문 용지, 검정 글자, 굵은 고딕, 각진 면, 청록과 주황 두 번 찍기
  pop: {
    label: "팝",
    // 화려함 1: 원색 면, 굵은 검정 테두리, 기울인 사진, 딱딱한 그림자. 인플루언서·크리에이터용
    look: { header: "simple", hero: "poster", about: "big", prices: "plans", cards: "grid", reviews: "strip", info: "panel", gallery: "strip", marquee: true, skin: "pop" } as Look,
    vars: {
      "--color-brand": "oklch(65% 0.12 212)",
      "--color-brand-ink": "oklch(17% 0.008 60)",
      "--color-accent": "oklch(52% 0.16 45)",
      "--color-focus": "oklch(44% 0.1 220)",
      "--color-ink": "oklch(17% 0.008 60)",
      "--color-muted": "oklch(40% 0.012 70)",
      "--color-line": "oklch(78% 0.02 85)",
      "--color-surface": "oklch(87.5% 0.018 90)",
      "--color-paper": "oklch(91.5% 0.014 92)",
      "--radius-md": "0",
      "--radius-xl": "0",
      "--display-weight": "700",
      "--tracking-display": "-0.03em",
      "--font-display": "var(--font-plex), sans-serif",
    },
  },
  // Hallmark Manifesto: 따뜻한 검정 무대, 미색 글자, 굵고 빽빽한 고딕 제목, 각진 모서리, 붉은 신호 하나
  stage: {
    label: "무대",
    // 화려함 2: 검은 무대, 형광 연두 한 줄기, 아치형 사진, 큰 명조. 강연자·코치·전문가용
    look: { header: "nav", hero: "stage", about: "side", prices: "rows", cards: "numbered", reviews: "quote", info: "table", gallery: "mosaic", marquee: true, skin: "stage", parallax: true } as Look,
    vars: {
      colorScheme: "dark",
      "--color-brand": "oklch(56% 0.228 28)",
      "--color-brand-ink": "oklch(98.5% 0.004 90)",
      "--color-accent": "oklch(64% 0.22 28)",
      "--color-focus": "oklch(64% 0.22 28)",
      "--color-ink": "oklch(95% 0.014 85)",
      "--color-muted": "oklch(70% 0.016 65)",
      "--color-line": "oklch(31% 0.014 60)",
      "--color-surface": "oklch(17% 0.011 60)",
      "--color-paper": "oklch(13% 0.01 60)",
      "--radius-md": "0",
      "--radius-xl": "0",
      "--display-weight": "800",
      "--tracking-display": "-0.04em",
      "--font-display": "var(--font-sans)",
    },
  },
  // Hallmark Halftone: 버터 크림 종이, 갈색빛 검정 글자, 둥글고 굵은 제목, 굵은 선, 주홍 한 색
  volt: {
    label: "볼트",
    // 화려함 3: 미색 바탕에 전기 파랑, 화면을 넘칠 듯한 제목, 번호 커리큘럼. 부업·수익화 강의용
    look: { header: "nav", hero: "huge", about: "side", prices: "plans", cards: "numbered", reviews: "grid", info: "panel", gallery: "row", marquee: true, skin: "pop" } as Look,
    vars: {
      "--color-brand": "oklch(46% 0.19 31)",
      "--color-brand-ink": "oklch(97% 0.022 94)",
      "--color-accent": "oklch(46% 0.19 31)",
      "--color-focus": "oklch(46% 0.19 31)",
      "--color-ink": "oklch(23% 0.04 38)",
      "--color-muted": "oklch(42% 0.048 44)",
      "--color-line": "oklch(82% 0.042 82)",
      "--color-surface": "oklch(92.6% 0.046 92)",
      "--color-paper": "oklch(96.2% 0.032 94)",
      "--radius-md": "999px",
      "--radius-xl": "0",
      "--display-weight": "400",
      "--tracking-display": "0",
      "--font-display": "var(--font-bagel), sans-serif",
    },
  },
};

export type ThemeName = keyof typeof defs;

export const themes: Record<ThemeName, { label: string; look: Look; vars: Record<string, string> }> = defs;

// 테마가 따로 정하지 않는 값은 샘플용 기본값으로 되돌린다
export const themeStyle = (name: ThemeName) =>
  ({ "--color-brand-ink": "#ffffff", colorScheme: themes[name].look.skin === "stage" ? "dark" : "light", ...themes[name].vars }) as CSSProperties;
