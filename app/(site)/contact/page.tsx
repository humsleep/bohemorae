import type { Metadata } from "next";
import { plans } from "@/lib/pricing";
import Link from "next/link";
import Image from "next/image";
import { PageTop, tint } from "@/components/World";
import { getSample, samples } from "@/lib/samples";
import { toKind } from "@/lib/inquiry";
import { site } from "@/lib/site";
import { worlds } from "@/lib/worlds";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "문의",
  description: "홈페이지 견적, 앱 개발, 기타 문의를 남겨 주세요. 영업일 2일 안에 답변드립니다.",
  alternates: { canonical: "/contact" },
};

export default async function Contact(props: PageProps<"/contact">) {
  const { sample, plan, kind } = await props.searchParams;
  // 샘플 페이지의 "이 디자인으로 시작"에서 넘어오면 그 샘플이 선택된 채로 열린다
  const picked = typeof sample === "string" ? getSample(sample) : undefined;
  // 요금 카드에서 고른 플랜이 먼저고, 없으면 샘플에 딸린 플랜이 골라진 채로 열린다
  const chosen = plans.find((p) => p.name === plan) ?? (picked && plans[picked.plan]);
  const plan0 = chosen?.name;
  return (
    <>
      <PageTop title="문의">
        상호나 업종, 이름, 연락처만 남겨 주셔도 됩니다. 영업일 2일 안에 남겨 주신 연락처로 답변드리고, 전화 영업은 하지 않습니다.
      </PageTop>
      <div className="sheet">
        <div className="wrap max-w-3xl!">
          {picked && (
            <div className="mb-8 flex items-center gap-4 rounded-3xl bg-(--f) p-4 text-(--g)" style={tint(worlds[picked.slug])}>
              {picked.photos?.hero && (
                <div className="relative aspect-square w-24 shrink-0 sm:w-32" style={{ clipPath: worlds[picked.slug].shape }}>
                  <Image src={picked.photos.hero} alt="" fill sizes="128px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{picked.type} 디자인으로 시작합니다</h2>
                <p className="mt-1">{chosen?.quote ? `${plan0}는 필요한 기능을 듣고 견적을 드립니다.` : `${plan0} 기준 구축 ${chosen?.build} + 월 ${chosen?.monthly}, 부가세 별도입니다.`} 상호와 내용은 내 가게 것으로 바꿉니다.</p>
                <Link href={`/demo/${picked.slug}`} className="link inline-block py-2 font-bold focus-visible:outline-(--g)!">
                  샘플 다시 보기
                </Link>
              </div>
            </div>
          )}
          {site.kakaoChannelUrl && (
            <a href={site.kakaoChannelUrl} className="btn mb-10 w-full bg-[#fee500]! text-[#191919]!">
              카카오톡으로 편하게 물어보기
            </a>
          )}
          <ContactForm
            // 문의 페이지 안에서 다른 문의 버튼을 누르면 주소만 바뀐다. 고른 유형·샘플이 남지 않게 폼을 새로 연다
            key={JSON.stringify([picked?.slug, plan0, kind])}
            samples={samples.map((s) => ({ slug: s.slug, label: `${s.type} (${s.name})`, type: worlds[s.slug].label }))}
            plans={plans.map((p) => p.name)}
            picked={picked?.slug}
            plan={plan0}
            kind={toKind(kind)}
          />
        </div>
      </div>
    </>
  );
}
