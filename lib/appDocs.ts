import { readFileSync } from "node:fs";
import { join } from "node:path";

// content/apps/<slug>/<page>.html: humsleep/apps 저장소에서 복사한 원문(scripts/sync-app-docs.mjs). 빌드 때만 읽는다
export const readDoc = (slug: string, page: string) =>
  readFileSync(join(process.cwd(), "content/apps", slug, `${page}.html`), "utf8");
