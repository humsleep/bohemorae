import { getSample, samples } from "@/lib/samples";
import { oklchToHex } from "@/lib/oklch";
import { themes } from "@/lib/themes";

// 샘플마다 휴대폰 홈 화면에 앱처럼 설치되게 한다. 범위(scope)를 그 샘플 주소로 묶어 다른 샘플과 섞이지 않게
// 목록에 없는 주소는 그리지 않고 404
export const dynamicParams = false;
export const generateStaticParams = () => samples.map((s) => ({ slug: s.slug }));

export async function GET(_: Request, ctx: RouteContext<"/demo/[slug]/manifest.webmanifest">) {
  const sample = getSample((await ctx.params).slug);
  if (!sample) return new Response(null, { status: 404 });
  const vars = themes[sample.theme].vars;
  const base = `/demo/${sample.slug}`;
  return Response.json(
    {
      id: base,
      name: sample.name,
      short_name: sample.name,
      start_url: base,
      scope: base,
      display: "standalone",
      background_color: oklchToHex(vars["--color-paper"]),
      theme_color: oklchToHex(vars["--color-paper"]),
      icons: [192, 512].map((n) => ({ src: `${base}/app-icon/${n}`, sizes: `${n}x${n}`, type: "image/png", purpose: "any" })),
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
