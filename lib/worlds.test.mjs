import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { industries } from "../content/industries.ts";
import { oklchToHex } from "./oklch.ts";
import { themes } from "./themes.ts";
import { pages, twoLines, widthInEm, worlds } from "./worlds.ts";

const slugs = readdirSync(new URL("../content/samples", import.meta.url))
  .filter((f) => f.endsWith(".ts"))
  .map((f) => f.slice(0, -3))
  .sort();

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

test("샘플마다 색과 업종 페이지 글이 있다", () => {
  assert.deepEqual(Object.keys(worlds).sort(), slugs);
  assert.deepEqual(Object.keys(industries).sort(), slugs);
});

test("글자 대비는 모두 4.5:1 이상", () => {
  for (const [key, w] of Object.entries({ ...worlds, ...pages }))
    assert.ok(contrast(w.f, w.g) >= 4.5, `${key}: ${contrast(w.f, w.g).toFixed(2)}`);
});

test("모양은 점 수가 같아 이어서 바뀐다", () => {
  for (const [key, w] of Object.entries(worlds)) {
    assert.equal(w.shape.split(",").length, 144, key);
    assert.ok(!w.shape.includes("NaN"), key);
  }
});

test("업종 페이지 글이 서로 겹치지 않는다", () => {
  const all = Object.values(industries).flatMap((x) => [x.lead, ...x.asks, ...x.faq.map(([q]) => q)]);
  assert.equal(new Set(all).size, all.length);
});

test("빈 이름이어도 글자 크기를 계산할 수 있다", () => {
  assert.equal(widthInEm("", 0.9), 1);
  assert.ok(Math.abs(widthInEm("행복 분식", 1) - 4.28) < 1e-9);
});

test("긴 이름은 두 줄로 나눈다", () => {
  assert.deepEqual(twoLines("행복분식"), ["행복분식"]);
  assert.deepEqual(twoLines("우리동네 행복한 분식집 본점"), ["우리동네 행복한", "분식집 본점"]);
  assert.deepEqual(twoLines("가나다라마바사아자차카"), ["가나다라마바", "사아자차카"]);
});

test("업종 색은 그 샘플 테마의 색이다", () => {
  for (const slug of slugs) {
    const src = readFileSync(new URL(`../content/samples/${slug}.ts`, import.meta.url), "utf8");
    const w = worlds[slug];
    assert.equal(w.theme, src.match(/"?theme"?:\s*"(\w+)"/)[1], slug);
    const colors = Object.entries(themes[w.theme].vars).filter(([k]) => k.startsWith("--color-")).map(([, v]) => oklchToHex(v));
    assert.ok(colors.includes(w.f) && colors.includes(w.g), `${slug}: ${w.f} ${w.g}`);
  }
});
