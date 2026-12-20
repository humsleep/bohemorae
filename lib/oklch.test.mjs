import assert from "node:assert/strict";
import { test } from "node:test";
import { oklchToHex } from "./oklch.ts";

test("oklch를 hex로: 흰색, 검정, 빨강, 알 수 없는 값은 그대로", () => {
  assert.equal(oklchToHex("oklch(100% 0 0)"), "#ffffff");
  assert.equal(oklchToHex("oklch(0% 0 0)"), "#000000");
  // sRGB 빨강 #ff0000 = oklch(62.8% 0.2577 29.23)
  assert.equal(oklchToHex("oklch(62.8% 0.2577 29.23)"), "#ff0000");
  assert.equal(oklchToHex("#123456"), "#123456");
});
