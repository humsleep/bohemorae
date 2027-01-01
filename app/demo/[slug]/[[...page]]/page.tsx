import type { Metadata } from "next";
import { sampleFontVars } from "@/app/fonts-samples";
import { DemoBar } from "@/components/DemoBar";
import { notFound } from "next/navigation";
import { SampleSite } from "@/components/SampleSite";
import { getSample, samplePrice, samples } from "@/lib/samples";

// 목록에 없는 주소는 그리지 않고 404
export const dynamicParams = false;
// 한 페이지 샘플은 /demo/hair 하나, 여러 페이지 샘플은 /demo/academy/classes처럼 하위 주소가 더 있다
export const generateStaticParams = () =>
  samples.flatMap((s) => (s.pages ?? [{ slug: "" }]).map((p) => ({ slug: s.slug, page: p.slug ? [p.slug] : [] })));

export async function generateMetadata(props: PageProps<"/demo/[slug]/[[...page]]">): Promise<Metadata> {
  const { slug, page } = await props.params;
  const sample = getSample(slug);
  if (!sample) return { robots: { index: false, follow: false } };
  return {
    title: `${page ? `${sample.pages?.find((p) => p.slug === page[0])?.label} | ` : ""}${sample.name} (샘플)`,
    // 가상의 가게가 검색 결과에 실제 가게처럼 뜨지 않게 막는다
    robots: { index: false, follow: false },
    // 홈 화면에 추가하면 주소창 없이 앱처럼 열린다
    manifest: `/demo/${sample.slug}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: sample.name, statusBarStyle: "default" },
    icons: { apple: `/demo/${sample.slug}/app-icon/180` },
  };
}

export default async function Demo(props: PageProps<"/demo/[slug]/[[...page]]">) {
  const { slug, page } = await props.params;
  const sample = getSample(slug);
  if (!sample) notFound();
  return (
    <>
      {/* 아래쪽에 띄워 둔다. 위에 두면 샘플 사이트의 고정 메뉴를 가린다 */}
      <DemoBar slug={sample.slug} text={`가상의 ${sample.type} 샘플${sample.pages ? ` ${sample.pages.length}페이지` : ""} · 이 디자인 그대로 ${samplePrice(sample)}`} />
      <div className={`pb-20 ${sampleFontVars}`}>
        <SampleSite sample={sample} page={page?.[0]} />
      </div>
    </>
  );
}
