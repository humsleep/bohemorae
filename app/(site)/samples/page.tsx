import type { Metadata } from "next";
import { SampleGrid } from "@/components/SampleGrid";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { Section } from "@/components/ui";
import { PageTop } from "@/components/World";
import { plans } from "@/lib/pricing";
import { categories, samplePrice, samples } from "@/lib/samples";
import { worlds } from "@/lib/worlds";

export const metadata: Metadata = {
  title: "샘플",
  alternates: { canonical: "/samples" },
  description: "업종별 홈페이지 샘플. 마음에 드는 디자인을 고르면 그대로 만들어 드립니다.",
};

export default function Samples() {
  return (
    <>
      <PageTop title="샘플">
        마음에 드는 디자인을 고르면 상호와 내용만 바꿔 그대로 만들어 드립니다. 샘플 속 상호, 전화번호, 인물, 경력, 숫자, 후기는 모두 가상입니다.
      </PageTop>
      <div className="wrap pb-[clamp(72px,9vw,140px)]">
        <SampleGrid
          categories={categories}
          cards={samples.map((s) => ({
            slug: s.slug,
            type: s.type,
            category: s.category,
            price: samplePrice(s),
            label: worlds[s.slug].label,
          }))}
        />
      </div>
      <div className="sheet">
        <Section
          wide
          title="같은 가게도 분위기는 고르는 대로"
          lead={`글꼴, 색, 첫 화면 구성을 통째로 바꿉니다. 아래에서 직접 눌러 보세요. 원하는 분위기가 없으면 맞춤 디자인(${plans[0].specs[4][1]}부터)으로 새로 만듭니다.`}
        >
          <ThemeSwitcher sample={samples[0]} />
        </Section>
      </div>
    </>
  );
}
