import type { MetadataRoute } from "next";
import { apps } from "@/lib/apps";
import { site } from "@/lib/site";
import { worlds } from "@/lib/worlds";

// 데모(/demo)는 noindex라 넣지 않는다.
const paths = [
  "",
  "/samples",
  "/pricing",
  "/apps",
  "/about",
  "/contact",
  "/terms",
  "/privacy",
  ...Object.keys(worlds).map((slug) => `/samples/${slug}`),
  ...apps.map((a) => `/apps/${a.slug}`),
  ...apps.flatMap((a) => (a.docs?.pages ?? []).filter((p) => p !== "faq").map((p) => `/apps/${a.slug}/${p}`)),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({ url: site.url + p }));
}
