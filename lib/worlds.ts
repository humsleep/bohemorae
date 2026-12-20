import type { ThemeName } from "./themes";

// 업종마다 배경색(f)·글자색(g)·제목 글꼴(font)·사진 모양(shape) 하나씩. 화면 전체가 이 값으로 바뀐다.
// 업종 색(f·g)은 그 샘플 테마(theme)의 색 두 개를 hex로 옮긴 것이라 메인에서 고른 색과 열리는 샘플 색이 같다.
// 테마 색과 같은지, 글자 대비 4.5:1, 빠진 업종은 worlds.test.mjs가 검사한다. 글꼴은 app/fonts.ts
export type World = {
  label: string; // 업종 페이지의 큰 글자
  name: string; // 첫 화면에 보여 줄 예시 가게 이름(가상)
  f: string;
  g: string;
  font: string;
  em: number; // 그 글꼴의 한글 한 글자 폭(em). 이름을 화면 폭에 맞출 때 쓴다
  shape: string; // clip-path polygon. 점 수가 같아야 모양이 이어서 바뀐다
  theme: ThemeName; // 그 업종 샘플의 테마. f·g를 여기서 가져온다
};

type Radius = (t: number) => number;
type Point = [number, number];

const N = 144;
const poly = (radius: Radius) =>
  `polygon(${Array.from({ length: N }, (_, i) => {
    const t = (i / N) * 2 * Math.PI;
    const r = radius(t);
    return `${(50 + r * Math.sin(t)).toFixed(1)}% ${(50 - r * Math.cos(t)).toFixed(1)}%`;
  }).join(",")})`;

// 다각형의 가운데에서 각 방향으로 선을 그어 만나는 점까지의 거리
const ray = (points: Point[]): Radius => (t) => {
  const dx = Math.sin(t);
  const dy = -Math.cos(t);
  let far = 0;
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    const [ax, ay, ex, ey] = [a[0] - 50, a[1] - 50, b[0] - a[0], b[1] - a[1]];
    const d = dx * ey - dy * ex;
    if (Math.abs(d) < 1e-9) return;
    const r = (ax * ey - ay * ex) / d;
    const u = (ax * dy - ay * dx) / d;
    if (r > 0 && u >= -1e-6 && u <= 1.000001) far = Math.max(far, r);
  });
  return far;
};

const arc = (cx: number, cy: number, rx: number, ry: number, from: number): Point[] =>
  Array.from({ length: 21 }, (_, i) => {
    const a = from + (i / 20) * Math.PI;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
const regular = (n: number, turn = 0): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) / n) * 2 * Math.PI;
    return [50 + 48 * Math.sin(a), 50 - 48 * Math.cos(a)];
  });
const burst: Point[] = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI) / 12;
  const r = i % 2 ? 36 : 49;
  return [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
});

const bagel = { font: "var(--font-bagel)", em: 0.872 };
const blackhan = { font: "var(--font-blackhan)", em: 0.84 };
const gasoek = { font: "var(--font-gasoek)", em: 0.882 };
const hahmlet = { font: "var(--font-hahmlet)", em: 0.93 };
const song = { font: "var(--font-song)", em: 0.88 };
const gugi = { font: "var(--font-gugi)", em: 1 };
const orbit = { font: "var(--font-orbit)", em: 0.9 };
const jua = { font: "var(--font-jua)", em: 0.86 };

export const worlds: Record<string, World> = {
  cafe: { label: "카페", name: "달목 커피", theme: "warm", f: "#8c2f1f", g: "#eeebe3", ...bagel, shape: poly(() => 48) },
  hair: { label: "미용실", name: "헤어 온결", theme: "mono", f: "#1c110a", g: "#f1ece6", ...blackhan, shape: poly(ray([...arc(50, 40, 38, 38, Math.PI), [88, 98], [12, 98]])) },
  restaurant: { label: "식당", name: "다온채", theme: "hearty", f: "#f9f3e8", g: "#144bb7", ...gasoek, shape: poly((t) => 43 + 5 * Math.cos(10 * t)) },
  nail: { label: "네일숍", name: "네일 소담", theme: "blush", f: "#af4529", g: "#f9f4ee", ...song, shape: poly(ray([...arc(50, 31, 30, 30, Math.PI), ...arc(50, 69, 30, 30, 0)])) },
  pilates: { label: "필라테스", name: "숨결", theme: "soft", f: "#f8f4f1", g: "#bb3d31", ...bagel, shape: poly((t) => 40 + 8 * Math.cos(2 * t)) },
  pension: { label: "펜션", name: "숲마루", theme: "forest", f: "#0f0a06", g: "#e89f92", ...hahmlet, shape: poly(ray([[50, 3], [96, 42], [96, 96], [4, 96], [4, 42]])) },
  dental: { label: "치과", name: "바른물결", theme: "clinic", f: "#faf7ef", g: "#005f3a", ...gugi, shape: poly((t) => 48 / (Math.abs(Math.sin(t)) ** 5 + Math.abs(Math.cos(t)) ** 5) ** 0.2) },
  tax: { label: "세무사", name: "이음채", theme: "trust", f: "#2055e1", g: "#edf0f4", ...hahmlet, shape: poly(ray(regular(6))) },
  academy: { label: "학원", name: "틔움 수학", theme: "bright", f: "#032615", g: "#cae430", ...jua, shape: poly(ray(burst)) },
  interior: { label: "인테리어", name: "다듬", theme: "stone", f: "#aa4600", g: "#f1f7f8", ...orbit, shape: poly(ray([[4, 4], [96, 4], [96, 96], [4, 96]])) },
  creator: { label: "인플루언서", name: "오늘도 해나", theme: "pop", f: "#00a2b9", g: "#120f0c", ...gasoek, shape: poly((t) => 40 + 8 * Math.cos(5 * t)) },
  coach: { label: "강연자", name: "강서윤", theme: "stage", f: "#0a0704", g: "#f53e36", ...song, shape: poly(ray([...arc(50, 60, 48, 56, Math.PI), [98, 96], [2, 96]])) },
  sidejob: { label: "온라인 강의", name: "퇴근후", theme: "volt", f: "#f9f3db", g: "#a90000", ...blackhan, shape: poly(ray(regular(4))) },
  freelancer: { label: "프리랜서", name: "윤하람", theme: "ink", f: "#1f6a19", g: "#f7f1df", ...orbit, shape: poly((t) => 42 + 6 * Math.cos(4 * t)) },
  company: { label: "회사", name: "모레아 정밀", theme: "navy", f: "#0d3970", g: "#eef6fd", ...gugi, shape: poly(ray(regular(8, 0.5))) },
};

// 업종이 없는 페이지의 색
export const pages = {
  samples: { ...blackhan, f: "#1b33d6", g: "#dff55a" },
  pricing: { ...blackhan, f: "#ffd21f", g: "#1d3b2f" },
  apps: { ...bagel, f: "#ff9a3d", g: "#2b1200" },
  about: { ...song, f: "#0b4d33", g: "#ffb8d2" },
  contact: { ...jua, f: "#c7d3d9", g: "#0d2d45" },
  legal: { ...blackhan, f: "#ffffff", g: "#151515" },
};

export type Skin = Pick<World, "f" | "g" | "font" | "em">;

// 글자 줄이 몇 em인지. 글자 크기 = 상자 폭 / 이 값이면 한 줄에 꼭 맞는다.
// 한글 폭은 글꼴마다 가장 넓은 글자를 기준으로 하고, 영문·숫자·그림 글자는 넉넉히 잡아 넘치지 않게 한다
export const widthInEm = (text: string, em: number) =>
  [...text].reduce((sum, c) => sum + (c === " " ? 0.28 : /[mw]|\p{Extended_Pictographic}/u.test(c) ? 1.1 : /[a-z0-9.,'&-]/.test(c) ? 0.8 : /[A-Z]/.test(c) ? 1 : em), 0) || 1;

// 10자가 넘는 이름은 한 줄로 쓰면 작아져서 두 줄로 나눈다. 띄어쓰기가 있으면 가운데에 가장 가까운 곳에서 나눈다
export function twoLines(text: string): string[] {
  const c = [...text];
  if (c.length <= 10) return [text];
  const half = c.length / 2;
  const spaces = c.flatMap((x, i) => (x === " " ? [i] : []));
  const at = spaces.length ? spaces.reduce((a, b) => (Math.abs(b - half) < Math.abs(a - half) ? b : a)) : Math.ceil(half);
  return [c.slice(0, at).join("").trim(), c.slice(at).join("").trim()];
}
