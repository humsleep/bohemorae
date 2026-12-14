import Link from "next/link";
import type { ReactNode } from "react";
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

const Price = ({ build }: { build: string }) => (
  <p className="plan-price">
    <b>구축비</b>
    {build.replace("만원", "")}
    <span>만원</span>
  </p>
);

// 홈: 화면만 한 요금 카드가 차례로 쌓인다
export function PlanStack() {
  return (
    <ul className="stack">
      {plans.map((p, i) => (
        <li key={p.name} className={`plan plan-${i}`}>
          <div className="wrap">
            <h2 className="mid">{p.name}</h2>
            <p className="text-lg sm:text-right">{p.target}</p>
            <Price build={p.build} />
            <ul>
              <li>월 {p.monthly}</li>
              <li>{p.specs[0][1]}</li>
              <li>수정 {p.specs[1][1]}</li>
              <li className="mt-2 text-base font-medium tracking-normal">부가세 별도</li>
              <li className="mt-4 tracking-normal">
                <Link href={`/contact?plan=${encodeURIComponent(p.name)}`} className="btn">
                  {p.name} 견적 받기
                </Link>
              </li>
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}

// 요금 카드 한 장. 요금 페이지와 업종 페이지에 쓴다
export function PlanCard({ index, action }: { index: number; action?: ReactNode }) {
  const p = plans[index];
  return (
    <article className={`plan plan-${index} flex flex-col rounded-3xl p-6 [--size:clamp(6rem,11vw,10.5rem)] sm:p-8`}>
      <h3 className="text-2xl font-extrabold tracking-tight">{p.name}</h3>
      <p>{p.target}</p>
      <div className="mt-10">
        <Price build={p.build} />
      </div>
      <p className="mt-5 text-2xl font-extrabold tracking-tight">월 {p.monthly}</p>
      <p className="mt-1 text-sm">{p.vat.replace(" · ", ", ")}</p>
      <dl className="mt-7 divide-y divide-current/30 border-t-2 border-current">
        {p.specs.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt>{k}</dt>
            <dd className="text-right font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto pt-8">
        {action ?? (
          <Link href={`/contact?plan=${encodeURIComponent(p.name)}`} className="btn w-full">
            {p.name} 견적 받기
          </Link>
        )}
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
          <summary>{q}</summary>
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
