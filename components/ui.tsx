import type { ReactNode } from "react";
import { ContactLink } from "@/components/Shop";
import { guarantee, plans, steps } from "@/lib/pricing";

// 흰 종이(.sheet) 안의 한 덩어리. 넓은 화면에서는 제목이 왼쪽, 내용이 오른쪽
export function Section({ title, lead, wide, children }: { title: string; lead?: string; wide?: boolean; children: ReactNode }) {
  return (
    <section className={`wrap py-[clamp(36px,4.5vw,72px)] ${wide ? "" : "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-16"}`}>
      <div>
        <h2 className="mid">{title}</h2>
        {lead ? <p className="mt-4 max-w-xl text-muted">{lead}</p> : null}
      </div>
      <div className={wide ? "mt-10" : ""}>{children}</div>
    </section>
  );
}

// 2열 표. 모바일에서는 항목명이 위, 내용이 아래로 쌓인다.
export function KV({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="divide-y divide-line border-y-2 border-ink">
      {rows.map(([k, v]) => (
        <div key={k} className="gap-6 py-4 sm:grid sm:grid-cols-[14rem_minmax(0,1fr)]">
          <dt className="font-bold">{k}</dt>
          <dd className="text-muted">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// 견적 플랜은 큰 숫자 대신 글자로 적는다
const Price = ({ build, quote }: { build: string; quote: boolean }) => (
  <p className="plan-price">
    <b>구축비</b>
    {quote ? (
      <span className="ml-0!">{build}</span>
    ) : (
      <>
        {build.replace("만원", "")}
        <span>만원</span>
      </>
    )}
  </p>
);

// 요금 카드 한 장. 요금 페이지와 업종 페이지에 쓴다. brief: 홈의 요약(앞의 세 줄만), note: 카드 위에 붙는 한 줄
export function PlanCard({ index, brief, note }: { index: number; brief?: boolean; note?: string }) {
  const p = plans[index];
  return (
    <article className={`plan plan-${index} flex flex-col rounded-3xl p-6 sm:p-8 ${brief ? "[--size:clamp(5rem,8vw,8rem)]" : "[--size:clamp(6rem,11vw,10.5rem)]"}`}>
      {note ? <p className="mb-3 font-bold">{note}</p> : null}
      <h3 className="text-2xl font-extrabold tracking-tight">
        <span lang="en">{p.en}</span> <span className="text-[0.6em] font-medium tracking-normal">{p.name}</span>
      </h3>
      <p>{p.target}</p>
      <div className={brief ? "mt-6" : "mt-10"}>
        <Price build={p.build} quote={p.quote} />
      </div>
      {p.quote ? (
        <p className="mt-5">필요한 기능과 분량을 듣고 구축비와 월 요금을 알려 드립니다.</p>
      ) : (
        <>
          <p className="mt-5 text-2xl font-extrabold tracking-tight">월 {p.monthly}</p>
          <p className="mt-1 text-sm">{p.vat.replace(" · ", ", ")}</p>
        </>
      )}
      <dl className="mt-7 divide-y divide-current/30 border-t-2 border-current">
        {(brief ? p.specs.slice(0, 3) : p.specs).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt>{k}</dt>
            <dd className="text-right font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto pt-8">
        <ContactLink plan={p.name} className="btn btn-accent w-full">
          {p.name} 견적 받기
        </ContactLink>
      </div>
    </article>
  );
}

export function PlanCards() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <h2 className="sr-only">플랜 세 가지</h2>
      {plans.map((p, i) => (
        <PlanCard key={p.name} index={i} />
      ))}
    </div>
  );
}

export const Guarantee = () => <p className="text-lg font-bold">{guarantee}</p>;

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="faq divide-y-2 divide-current border-y-2 border-current">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary data-px>{q}</summary>
          <p className="max-w-[44em] pb-6">{a}</p>
        </details>
      ))}
    </div>
  );
}

// 진행 절차 4단계. 누가 하는 일인지가 먼저 보이게 한다
export function Steps() {
  return (
    <ol className="divide-y divide-line border-y-2 border-ink">
      {steps.map((st, i) => (
        <li key={st.title} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 py-6 sm:grid-cols-[6rem_minmax(0,1fr)_auto]">
          <span aria-hidden className="face text-5xl leading-none [--face:var(--font-blackhan)] sm:text-6xl">
            {i + 1}
          </span>
          <div>
            <h3 className="text-xl font-extrabold tracking-tight">{st.title}</h3>
            <p className="mt-1 text-muted">{st.body}</p>
          </div>
          <p className="col-start-2 mt-2 text-sm font-bold sm:col-start-3 sm:mt-1 sm:text-right">
            {st.who}
            <span className="block font-medium text-muted">{st.time}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}
