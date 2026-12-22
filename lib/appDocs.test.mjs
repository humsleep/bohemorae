import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { build } from "../scripts/sync-app-docs.mjs";
import { apps } from "./apps.ts";

const content = (path) => new URL(`../content/apps/${path}`, import.meta.url);
const appsRepo = new URL("../../apps/", import.meta.url).pathname;
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

test("앱마다 적어 둔 안내·정책 문서 파일이 있다", () => {
  for (const a of apps) for (const p of a.docs?.pages ?? []) assert.ok(existsSync(content(`${a.slug}/${p}.html`)), `${a.slug}/${p}`);
});

test("복사한 문서에 스크립트·외부 이미지가 없고, 이 사이트로 옮기지 않은 문서로 가는 상대 링크가 없다", () => {
  for (const a of apps)
    for (const p of a.docs?.pages ?? []) {
      const html = readFileSync(content(`${a.slug}/${p}.html`), "utf8");
      assert.doesNotMatch(html, /<script|<img|<h1/i, `${a.slug}/${p}`);
      for (const [, href] of html.matchAll(/href="([^"]*)"/g))
        assert.match(href, /^(https:\/\/|mailto:|#|\/apps\/)/, `${a.slug}/${p}: ${href}`);
    }
});

// apps 저장소가 옆에 있을 때만(로컬): 원본이 바뀌었는데 복사본을 안 고쳤으면 실패한다
test("복사본이 humsleep/apps 원본과 같다", { skip: !existsSync(appsRepo) && "apps 저장소 없음" }, () => {
  for (const [path, html] of Object.entries(build(appsRepo)))
    assert.equal(readFileSync(content(path), "utf8"), html, `${path}: node scripts/sync-app-docs.mjs 로 다시 복사하세요`);
});

test("정책 원문의 글자는 원본과 같다(링크·제목 단계만 바뀜)", { skip: !existsSync(appsRepo) && "apps 저장소 없음" }, () => {
  for (const a of apps)
    for (const p of (a.docs?.pages ?? []).filter((p) => p !== "faq")) {
      const src = readFileSync(`${appsRepo}${a.docs.dir}/${p}/index.html`, "utf8");
      const main = src.slice(src.indexOf("<main>") + 6, src.indexOf("</main>")).replace(/^\s*<h1>[^<]*<\/h1>/, "").replace(/<img[^>]*>/g, "");
      assert.equal(text(readFileSync(content(`${a.slug}/${p}.html`), "utf8")), text(main), `${a.slug}/${p}`);
    }
});
