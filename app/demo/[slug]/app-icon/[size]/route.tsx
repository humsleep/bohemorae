import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { oklchToHex } from "@/lib/oklch";
import { getSample, samples } from "@/lib/samples";
import { themes } from "@/lib/themes";

const sizes = [180, 192, 512];

// 목록에 없는 주소는 그리지 않고 404
export const dynamicParams = false;
export const generateStaticParams = () => samples.flatMap((s) => sizes.map((n) => ({ slug: s.slug, size: String(n) })));

// 홈 화면 아이콘: 샘플의 브랜드색 바탕에 상호 첫 글자. 둥근 모서리는 기기가 깎으므로 꽉 채운다
export async function GET(_: Request, ctx: RouteContext<"/demo/[slug]/app-icon/[size]">) {
  const { slug, size } = await ctx.params;
  const sample = getSample(slug);
  const n = Number(size);
  if (!sample || !sizes.includes(n)) return new Response(null, { status: 404 });
  const vars = themes[sample.theme].vars;
  // 한글 글꼴을 직접 넘긴다. 안 넘기면 빌드 때 구글 글꼴을 받아 오고, 못 받으면 빈 글자 아이콘이 오류 없이 나간다
  const bold = await readFile(path.join(process.cwd(), "node_modules/wanted-sans/fonts/ttf/WantedSans-Bold.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: oklchToHex(vars["--color-brand"]),
          color: oklchToHex(vars["--color-brand-ink"] ?? "#ffffff"),
          fontSize: n * 0.5,
          fontFamily: "Wanted Sans",
          fontWeight: 700,
        }}
      >
        {[...sample.name][0]}
      </div>
    ),
    { width: n, height: n, fonts: [{ name: "Wanted Sans", data: bold, weight: 700, style: "normal" }] },
  );
}
