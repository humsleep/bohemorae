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
  warm: {
    label: "따뜻한",
    look: { header: "center", hero: "cover", about: "big", prices: "menu", cards: "grid", reviews: "quote", info: "panel", gallery: "mosaic", parallax: true } as Look,
    vars: {
      "--color-brand": "#3d2c20",
      "--color-accent": "#9a5f33",
      "--color-ink": "#2a211a",
      "--color-muted": "#7a6c5f",
      "--color-line": "#e6dccd",
      "--color-surface": "#f3ece1",
      "--color-paper": "#fbf8f3",
      "--font-display": 'var(--font-gowun), serif',
    },
  },
  mono: {
    label: "모노",
    look: { header: "simple", hero: "huge", about: "side", prices: "rows", cards: "numbered", reviews: "grid", info: "table", gallery: "strip", parallax: true } as Look,
    vars: {
      "--color-brand": "#111111",
      "--color-accent": "#111111",
      "--color-ink": "#111111",
      "--color-muted": "#666666",
      "--color-line": "#dddddd",
      "--color-surface": "#f4f4f4",
      "--color-paper": "#ffffff",
      "--radius-md": "0",
      "--radius-xl": "0",
      "--font-display": 'var(--font-blackhan), sans-serif',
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
  bright: {
    label: "밝은",
    look: { header: "nav", hero: "board", about: "side", prices: "plans", cards: "grid", reviews: "grid", info: "table", gallery: "row" } as Look,
    vars: {
      "--color-brand": "#1f5eff",
      "--color-accent": "#1f5eff",
      "--color-ink": "#0f172a",
      "--color-muted": "#566178",
      "--color-line": "#dbe4f3",
      "--color-surface": "#eef4ff",
      "--color-paper": "#ffffff",
      "--radius-md": "999px",
      "--radius-xl": "1.25rem",
      "--font-display": 'var(--font-sans)',
    },
  },
  navy: {
    label: "단정한",
    look: { header: "nav", hero: "split", about: "side", prices: "table", cards: "numbered", reviews: "grid", info: "panel", gallery: "row" } as Look,
    vars: {
      "--color-brand": "#0f2747",
      "--color-accent": "#3b6ea8",
      "--color-ink": "#0d1522",
      "--color-muted": "#5a6473",
      "--color-line": "#d9dee6",
      "--color-surface": "#f3f5f8",
      "--color-paper": "#ffffff",
      "--radius-md": "0.25rem",
      "--radius-xl": "0.25rem",
      "--font-display": 'var(--font-plex), sans-serif',
    },
  },
  ink: {
    label: "차분한",
    look: { header: "simple", hero: "editorial", about: "plain", prices: "table", cards: "list", reviews: "quote", info: "table", gallery: "row" } as Look,
    vars: {
      "--color-brand": "#24423f",
      "--color-accent": "#8a6a45",
      "--color-ink": "#1b2221",
      "--color-muted": "#616b6b",
      "--color-line": "#dfe3df",
      "--color-surface": "#eef1ec",
      "--color-paper": "#fafbf8",
      "--font-display": 'var(--font-hahmlet), serif',
    },
  },
  soft: {
    label: "부드러운",
    look: { header: "center", hero: "soft", about: "big", prices: "plans", cards: "list", reviews: "strip", info: "table", gallery: "mosaic", parallax: true } as Look,
    vars: {
      "--color-brand": "#4f6457",
      "--color-accent": "#b07a5a",
      "--color-ink": "#26302b",
      "--color-muted": "#6b756f",
      "--color-line": "#e3e1d8",
      "--color-surface": "#efede5",
      "--color-paper": "#f9f8f3",
      "--radius-md": "999px",
      "--radius-xl": "1.75rem",
      "--font-display": 'var(--font-sans)',
    },
  },
  stone: {
    label: "담백한",
    look: { header: "nav", hero: "cover", about: "side", prices: "table", cards: "numbered", reviews: "quote", info: "panel", gallery: "mosaic", parallax: true } as Look,
    vars: {
      "--color-brand": "#1c1c1a",
      "--color-accent": "#9c5a3c",
      "--color-ink": "#1c1c1a",
      "--color-muted": "#6f6d67",
      "--color-line": "#dcd9d1",
      "--color-surface": "#ebe9e3",
      "--color-paper": "#f5f4f0",
      "--radius-md": "0",
      "--radius-xl": "0",
      "--font-display": 'var(--font-hahmlet), serif',
    },
  },
  blush: {
    label: "화사한",
    look: { header: "center", hero: "soft", about: "plain", prices: "menu", cards: "grid", reviews: "quote", info: "table", gallery: "row" } as Look,
    vars: {
      "--color-brand": "#8c4a55",
      "--color-accent": "#b9796f",
      "--color-ink": "#33262a",
      "--color-muted": "#7d6c70",
      "--color-line": "#eedfdb",
      "--color-surface": "#f8ece8",
      "--color-paper": "#fdf9f7",
      "--radius-md": "999px",
      "--radius-xl": "1.25rem",
      "--font-display": 'var(--font-gowun), serif',
    },
  },
  trust: {
    label: "믿음직한",
    look: { header: "nav", hero: "editorial", about: "side", prices: "table", cards: "list", reviews: "grid", info: "panel", gallery: "row" } as Look,
    vars: {
      "--color-brand": "#173b33",
      "--color-accent": "#9a7b45",
      "--color-ink": "#14211e",
      "--color-muted": "#5d6966",
      "--color-line": "#dde2df",
      "--color-surface": "#f1f4f2",
      "--color-paper": "#ffffff",
      "--radius-md": "0.125rem",
      "--radius-xl": "0.125rem",
      "--font-display": 'var(--font-hahmlet), serif',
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
  pop: {
    label: "팝",
    // 화려함 1: 원색 면, 굵은 검정 테두리, 기울인 사진, 딱딱한 그림자. 인플루언서·크리에이터용
    look: { header: "simple", hero: "poster", about: "big", prices: "plans", cards: "grid", reviews: "strip", info: "panel", gallery: "strip", marquee: true, skin: "pop" } as Look,
    vars: {
      "--color-brand": "#ff4f1f",
      "--color-brand-ink": "#ffffff",
      "--color-accent": "#2f3cff",
      "--color-ink": "#121212",
      "--color-muted": "#3a3a3a",
      "--color-line": "#121212",
      "--color-surface": "#ffe14d",
      "--color-paper": "#fff6e9",
      "--font-display": 'var(--font-blackhan), sans-serif',
    },
  },
  stage: {
    label: "무대",
    // 화려함 2: 검은 무대, 형광 연두 한 줄기, 아치형 사진, 큰 명조. 강연자·코치·전문가용
    look: { header: "nav", hero: "stage", about: "side", prices: "rows", cards: "numbered", reviews: "quote", info: "table", gallery: "mosaic", marquee: true, skin: "stage", parallax: true } as Look,
    vars: {
      "--color-brand": "#c6f432",
      "--color-brand-ink": "#0d0d0f",
      "--color-accent": "#c6f432",
      "--color-ink": "#f4f1ea",
      "--color-muted": "#a3a09a",
      "--color-line": "#2c2c33",
      "--color-surface": "#16161a",
      "--color-paper": "#0d0d0f",
      "--font-display": 'var(--font-myeongjo), serif',
    },
  },
  volt: {
    label: "볼트",
    // 화려함 3: 미색 바탕에 전기 파랑, 화면을 넘칠 듯한 제목, 번호 커리큘럼. 부업·수익화 강의용
    look: { header: "nav", hero: "huge", about: "side", prices: "plans", cards: "numbered", reviews: "grid", info: "panel", gallery: "row", marquee: true, skin: "pop" } as Look,
    vars: {
      "--color-brand": "#3b2bff",
      "--color-brand-ink": "#ffffff",
      "--color-accent": "#3b2bff",
      "--color-ink": "#0b0b0b",
      "--color-muted": "#45443f",
      "--color-line": "#0b0b0b",
      "--color-surface": "#e9e7de",
      "--color-paper": "#f4f3ee",
      "--font-display": 'var(--font-blackhan), sans-serif',
    },
  },
};

export type ThemeName = keyof typeof defs;

export const themes: Record<ThemeName, { label: string; look: Look; vars: Record<string, string> }> = defs;

// 테마가 따로 정하지 않는 값은 샘플용 기본값으로 되돌린다
export const themeStyle = (name: ThemeName) =>
  ({ "--color-brand-ink": "#ffffff", colorScheme: themes[name].look.skin === "stage" ? "dark" : "light", ...themes[name].vars }) as CSSProperties;
