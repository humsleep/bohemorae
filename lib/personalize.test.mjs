import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { josa, personalize, wonText } from "./personalize.ts";

const dir = new URL("../content/samples/", import.meta.url);
const samples = await Promise.all(
  readdirSync(dir).filter((f) => f.endsWith(".ts")).map(async (f) => (await import(new URL(f, dir))).default),
);
const get = (slug) => samples.find((s) => s.slug === slug);
const none = { name: "", town: "", item: "", price: "" };
const names = ["행복분식", "카페 모아", "서울", "Cafe 24", "A&B $& $1", "가나다라마바사아자차카타파하가나다라마바"];

test("조사는 받침, ㄹ, 숫자, 영문에 맞춘다", () => {
  assert.equal(josa("행복분식", "는"), "은");
  assert.equal(josa("모아", "은"), "는");
  assert.equal(josa("서울", "으로"), "로");
  assert.equal(josa("서울", "는"), "은");
  assert.equal(josa("스튜디오 24", "은"), "는");
  assert.equal(josa("카페 3", "가"), "이");
  assert.equal(josa("Salon", "는"), "은");
  assert.equal(josa("Shop", "는"), "은(는)");
  assert.equal(josa("모아(본점)", "가"), "이");
  assert.equal(josa("Style", "는"), "은(는)");
  assert.equal(josa("행복食堂", "으로"), "(으)로");
  assert.equal(josa("Studio", "는"), "는");
});

test("어떤 상호를 넣어도 원래 상호와 지어낸 후기가 남지 않고 원본은 그대로다", () => {
  for (const s of samples) {
    const before = JSON.stringify(s);
    for (const name of names) {
      const mine = personalize(s, { ...none, name });
      assert.equal(mine.name, name);
      assert.ok(!JSON.stringify(mine).includes(s.name), `${s.slug}: ${name}`);
      const real = s.sections.find((x) => x.kind === "reviews")?.items[0][0];
      if (real) assert.ok(!JSON.stringify(mine).includes(real), `${s.slug} 후기`);
    }
    assert.equal(JSON.stringify(s), before, s.slug);
    assert.deepEqual(personalize(s, none), s);
  }
});

test("문장 속 상호 뒤의 조사가 맞는다", () => {
  assert.match(JSON.stringify(personalize(get("cafe"), { ...none, name: "행복분식" })), /행복분식은 주문을/);
  assert.match(JSON.stringify(personalize(get("restaurant"), { ...none, name: "모아" })), /모아는 주문이/);
});

test("동네를 넣으면 가상 도로명이 남지 않는다", () => {
  for (const s of samples) {
    const info = personalize(s, { ...none, town: "수원시 인계동" }).sections.find((x) => x.kind === "info");
    if (info) assert.equal(info.address, "수원시 인계동 (자세한 주소가 들어갈 자리)");
  }
});

test("대표 메뉴는 사진 칸과 가격표에 함께 들어가고 이름이 겹치지 않는다", () => {
  for (const slug of ["cafe", "restaurant", "nail"])
    for (const item of ["떡볶이", "카페라테", "계란말이", "케어"]) {
      const s = personalize(get(slug), { ...none, item, price: "4000" });
      const dishes = s.sections.find((x) => x.kind === "dishes").items;
      const groups = s.sections.find((x) => x.kind === "prices").groups;
      assert.equal(dishes[0].name, item);
      assert.equal(dishes[0].price, "4,000원");
      assert.ok(groups.some((g) => g.items.some(([n, p]) => n === item && p === "4,000원")), `${slug} ${item}`);
      for (const list of [dishes.map((d) => d.name), ...groups.map((g) => g.items.map(([n]) => n))])
        assert.equal(new Set(list).size, list.length, `${slug} ${item}`);
    }
});

test("가격만 적으면 원래 메뉴의 가격만 바뀐다", () => {
  const s = personalize(get("cafe"), { ...none, price: "4000" });
  const [a, b] = [s, get("cafe")].map((x) => x.sections.find((y) => y.kind === "dishes").items[0]);
  assert.deepEqual(a, { ...b, price: "4,000원" });
});

test("가격은 숫자만 적어도 원을 붙인다", () => {
  assert.equal(wonText("4,000"), "4,000원");
  assert.equal(wonText("55,000원부터"), "55,000원부터");
  assert.equal(wonText(" "), "");
});
