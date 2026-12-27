import type { Metadata } from "next";
import Link from "next/link";
import { KV, Section } from "@/components/ui";
import { PageTop } from "@/components/World";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "소개",
  alternates: { canonical: "/about" },
  description: "Bohemorae(보헤모레)는 앱과 웹을 직접 만드는 1인 개발 스튜디오입니다.",
};

export default function About() {
  const b = site.business;
  return (
    <>
      <PageTop title="소개">Bohemorae는 앱과 웹을 직접 만드는 1인 개발 스튜디오입니다.</PageTop>
      <section className="wrap pt-[clamp(16px,3vw,48px)] pb-[clamp(72px,9vw,150px)]">
        <h2 className="big">
          14년 동안 개발했고,
          <br />
          지금은 직접 만들고 직접 답합니다
        </h2>
        <p className="mt-8 max-w-[34em] text-[clamp(17px,1.6vw,24px)]">
          대기업에서 14년 동안 개발했습니다. 공공·해운·유통·제약 분야의 시스템을 만들었고, 지금은 앱스토어에 출시한 앱을 직접
          만들었고, 홈페이지도 직접 만들고 직접 응대합니다.
        </p>
        <Link href="/apps" className="btn mt-9">
          만든 앱 보기
        </Link>
      </section>
      <div className="sheet pt-[clamp(28px,3.5vw,58px)]!">
        <Section title="사업자 정보">
          <KV
            rows={[
              ["상호", b.company],
              ["대표자", b.owner],
              ["사업자등록번호", b.regNo],
              ["통신판매업 신고번호", b.mailOrderNo],
              ["사업장 주소", b.address],
              ["과세 유형", "일반과세자 (세금계산서 발행 가능)"],
              ["연락처", site.email],
            ]}
          />
        </Section>
      </div>
    </>
  );
}
