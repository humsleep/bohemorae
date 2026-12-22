// 앱 안내(자주 묻는 질문·문의)와 개인정보처리방침·이용약관·삭제 안내 원문을 humsleep/apps 저장소에서 그대로 복사한다.
// 법적 문서라 손으로 옮기지 않는다. 본문은 그대로 두고 제목 단계와 링크 주소만 이 사이트에 맞춘다.
//   node scripts/sync-app-docs.mjs [apps 저장소 경로]   (기본: ../apps)
// shortcut: App Store의 지원·방침 주소를 이 사이트로 옮기기 전까지는 apps 저장소가 원본이다.
//   주소를 옮긴 뒤에는 content/apps/*.html을 직접 고치고 이 스크립트와 lib/appDocs.test.mjs의 비교를 지운다.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { apps } from "../lib/apps.ts";

const GH = "https://humsleep.github.io/apps/";
// 이 사이트 slug → apps 저장소 폴더와 옮길 문서(lib/apps.ts의 docs)
const sources = Object.fromEntries(apps.filter((a) => a.docs).map((a) => [a.slug, { dir: a.docs.dir, docs: a.docs.pages }]));

const between = (s, a, b) => {
  const i = s.indexOf(a);
  const j = s.indexOf(b, i + a.length);
  if (i < 0 || j < 0) throw new Error(`찾지 못함: ${a} … ${b}`);
  return s.slice(i + a.length, j);
};

// 원문 HTML 조각을 이 사이트용으로: 스크립트·이미지 제거, 남은 h1(두 번째 언어판 제목)만 h2로(페이지 제목이 h1), 링크 주소 바꿈
function adapt(html, slug, dir, page) {
  const base = `${GH}${dir}/${page ? `${page}/` : ""}`;
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<img[^>]*>\s*/gi, "")
    .replace(/<(\/?)h1\b/gi, "<$1h2")
    .replace(/href="([^"]*)"/g, (_, href) => {
      if (/^(mailto:|#)/.test(href)) return `href="${href}"`;
      const u = new URL(href, base);
      if (!u.href.startsWith(`${GH}${dir}/`)) return `href="${u.href}"`;
      const rest = u.pathname.slice(`/apps/${dir}/`.length).replace(/\/$/, "");
      // 이 사이트에 옮긴 문서만 안으로, 나머지(웹 퍼즐 등)는 원래 주소 그대로
      if (rest && !sources[slug].docs.includes(rest)) return `href="${u.href}"`;
      return `href="/apps/${slug}${rest ? `/${rest}` : ""}${u.hash}"`;
    })
    .trim();
}

export function build(appsDir) {
  const out = {};
  for (const [slug, { dir, docs }] of Object.entries(sources)) {
    for (const doc of docs) {
      const page = doc === "faq" ? "" : doc;
      const src = readFileSync(`${appsDir}/${dir}/${page ? `${page}/` : ""}index.html`, "utf8");
      let body;
      if (doc === "faq") {
        // 한국어 질문과 답만: 윅할로우는 한국어 구역, 나머지는 "자주 묻는 질문"과 "문의" 제목 사이. 문의 버튼은 상세 페이지가 단다
        body = dir === "duskwick"
          ? between(src, '<section lang="ko" id="ko">', "</section>").replace(/^\s*<h2>[^<]*<\/h2>/, "")
          : between(src, "<h2>자주 묻는 질문</h2>", "<h2>문의</h2>");
      } else {
        // 본문 첫 h1은 페이지 제목으로 쓰므로 뺀다
        body = between(src, "<main>", "</main>").replace(/^\s*<h1>[^<]*<\/h1>/, "");
      }
      out[`${slug}/${doc}.html`] = `${adapt(body, slug, dir, page)}\n`;
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const appsDir = process.argv[2] ?? new URL("../../apps", import.meta.url).pathname;
  const root = new URL("../content/apps/", import.meta.url);
  for (const [path, html] of Object.entries(build(appsDir))) {
    mkdirSync(new URL(path.split("/")[0], root), { recursive: true });
    writeFileSync(new URL(path, root), html);
    console.log(`content/apps/${path}`);
  }
}
