import assert from "node:assert/strict";
import { test } from "node:test";
import { isBooked, openStatus, seoul } from "./hours.ts";

const weekday = ["월", "09:30", "18:30"];
const lunch = ["13:00", "14:00"];

test("진료 상태: 시작 전, 진료 중, 점심, 마감, 휴진", () => {
  assert.equal(openStatus(weekday, "09:00", lunch).text, "오늘 09:30부터 진료합니다");
  assert.deepEqual(openStatus(weekday, "10:00", lunch), { open: true, text: "지금 진료 중 · 18:30까지" });
  assert.equal(openStatus(weekday, "13:30", lunch).open, false);
  assert.equal(openStatus(weekday, "18:30", lunch).text, "오늘 진료는 끝났습니다");
  assert.equal(openStatus(["일", "", ""], "10:00", lunch).text, "오늘은 휴진입니다");
});

test("점심시간 전에 끝나는 토요일은 13시 반에도 진료 중", () => {
  assert.equal(openStatus(["토", "09:30", "14:00"], "13:30", lunch).open, true);
});

test("한국 시각으로 바꾼다", () => {
  // 2026-12-20 15:00 UTC = 2026-12-21(월) 00:00 KST
  const s = seoul(Date.UTC(2026, 11, 20, 15, 0) / 60_000);
  assert.deepEqual(s, { year: 2026, month: 11, date: 21, weekday: 0, hm: "00:00" });
});

test("예약 현황은 같은 날짜면 늘 같고, 금·토가 평일보다 많이 찬다", () => {
  assert.equal(isBooked(2027, 0, 8, 1, 4), isBooked(2027, 0, 8, 1, 4));
  let weekend = 0, weekdays = 0;
  for (let d = 1; d <= 28; d++) for (const u of [0, 1]) {
    weekend += isBooked(2027, 0, d, u, 4);
    weekdays += isBooked(2027, 0, d, u, 1);
  }
  assert.ok(weekend > weekdays);
});

test("한 달 안의 같은 요일이 모두 같지 않고, 두 객실의 금·토가 늘 같지도 않다", () => {
  // 2027년 1월의 월요일: 4, 11, 18, 25일
  const mondays = [4, 11, 18, 25].map((d) => isBooked(2027, 0, d, 0, 0));
  assert.ok(new Set(mondays).size > 1);
  const fridays = [1, 8, 15, 22, 29, 5, 12, 19, 26].map((d, i) => isBooked(2027, i < 5 ? 0 : 1, d, 0, 4) !== isBooked(2027, i < 5 ? 0 : 1, d, 1, 4));
  assert.ok(fridays.some(Boolean));
});
