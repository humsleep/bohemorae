import type { Metadata } from "next";
import Link from "next/link";
import { Faq, Guarantee, KV, PlanCards, Section, Steps } from "@/components/ui";
import { PageTop } from "@/components/World";
import { comparison, editScope, extras, faqs, included, terms } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "요금",
  alternates: { canonical: "/pricing" },
  description: "구축비, 월 요금, 수정 범위, 약정·해지 조건을 한 페이지에 전부 공개합니다.",
};

export default function Pricing() {
  return (
    <>
      <PageTop title="요금">
        가격, 약정, 해지 조건을 이 페이지에 전부 적었습니다. 큰 금액은 부가세 별도이고, 카드마다 포함가를 함께 적었습니다.
      </PageTop>
      <div className="wrap pb-[clamp(48px,6vw,96px)]">
        <PlanCards />
      </div>

      <div className="sheet pt-[clamp(28px,3.5vw,58px)]!">
        <Section title="모든 플랜에 들어 있는 것">
          <p className="text-[clamp(18px,1.6vw,23px)] leading-relaxed">{included}</p>
          <div className="mt-5">
            <Guarantee />
          </div>
          <p className="mt-5 text-muted">
            회원 관리, 게시판, 직접 글을 올리는 관리자 화면이 필요하면 프로입니다. 건마다 새로 만드는 맞춤 개발이라 상담 후
            견적을 드립니다. 그 외에는 라이트나 스탠다드로 충분합니다.
          </p>
        </Section>

        <Section title="진행 절차" lead="고객님이 하실 일은 두 가지뿐입니다. 구축비는 시작할 때 절반, 오픈할 때 절반을 냅니다.">
          <Steps />
        </Section>

        <Section title="수정 범위" lead="1건은 문구 한 덩어리, 이미지 한 장, 링크나 연락처 한 곳입니다.">
          <KV rows={editScope} />
        </Section>

        <Section title="추가 작업 단가">
          <KV rows={extras} />
        </Section>

        <Section title="앱 개발" lead="앱은 기능과 화면에 따라 달라 상담 후 견적을 드립니다.">
          <KV rows={[["앱 개발", "상담 후 견적"]]} />
          <Link href="/apps" className="link mt-4 inline-block py-2 font-bold">
            직접 만든 앱 보기
          </Link>
        </Section>

        <Section title="약정과 해지">
          <KV rows={terms} />
        </Section>

        <Section
          title="3년 총액 비교"
          lead="다른 방식과 3년 동안 드는 돈을 나란히 놓았습니다. Bohemorae 금액은 샘플 그대로 만들고 연 결제할 때의 값이며, 부가세 별도이고 도메인 비용은 뺐습니다. 타사 금액은 유형마다 한 업체가 2026년 12월에 공개한 요금을 예로 들어 월 결제로 계산한 값이라 평균이나 최저가가 아닙니다. 요금은 바뀔 수 있고, 연 결제로 할인하는 곳도 있습니다. 부가세 포함 여부와 페이지 수는 업체마다 다릅니다."
        >
          <table className="w-full border-y-2 border-ink text-left">
            <thead className="text-sm text-muted">
              <tr className="border-b border-line">
                <th className="py-3 pr-3 font-medium">방식</th>
                <th className="py-3 pr-3 font-medium">3년 총액</th>
                <th className="py-3 font-medium">수정</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {comparison.map((c) => (
                <tr key={c.name} className={c.ours ? "bg-(--f)" : undefined}>
                  <th scope="row" className="py-4 pr-3 font-bold first:pl-2">
                    {c.name}
                    <span className="block text-sm font-medium text-muted">{c.calc}</span>
                  </th>
                  <td className="py-4 pr-3 font-bold whitespace-nowrap">{c.total}</td>
                  <td className="py-4 pr-2 text-muted">{c.edits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section title="자주 묻는 질문">
          <Faq items={faqs} />
        </Section>
      </div>

      <section className="wrap py-[clamp(72px,9vw,150px)]">
        <h2 className="big">조건이 괜찮다면</h2>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/contact" className="btn btn-accent">
            무료 견적 받기
          </Link>
          <Link href="/samples" className="btn btn-line">
            샘플 보기
          </Link>
        </div>
      </section>
    </>
  );
}
