import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { apps } from "./apps.ts";
import { site } from "./site.ts";

const pub = (p) => new URL(`../public${p}`, import.meta.url);

test("앱 이미지가 모두 있고, 폴더에 안 쓰는 스크린샷이 없다", () => {
  for (const a of apps) {
    for (const p of [a.icon, ...a.shots]) assert.ok(existsSync(pub(p)), p);
    const files = readdirSync(pub(`/apps/${a.slug}/`)).filter((f) => /^\d+\.jpg$/.test(f));
    assert.equal(files.length, a.shots.length, a.slug);
  }
});

test("slug는 겹치지 않고, 날짜·링크·상세 내용이 채워져 있다", () => {
  assert.equal(new Set(apps.map((a) => a.slug)).size, apps.length);
  for (const a of apps) {
    for (const d of [a.released, a.updated]) assert.match(d, /^\d{4}-\d{2}-\d{2}$/, a.slug);
    assert.ok(a.released <= a.updated, a.slug);
    for (const u of [a.url, ...a.links.map((l) => l[1]), ...a.more.map((l) => l[1])]) assert.match(u, /^https:\/\//, a.slug);
    assert.ok(a.mail.startsWith(`mailto:${site.email}?subject=`), a.slug);
    assert.ok(a.docs || a.links.length, `${a.slug}: 안내·정책이 하나도 없다`);
    assert.equal(a.features.length, 3, a.slug);
    assert.ok(a.lead && a.how && a.stack.length, a.slug);
  }
});
