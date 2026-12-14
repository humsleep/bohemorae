"use client";

import Link from "next/link";
import { useState } from "react";
import { SampleShot } from "@/components/SampleRail";

export type SampleCard = { slug: string; type: string; category: string; price: string; label: string };

export function SampleGrid({ cards, categories }: { cards: SampleCard[]; categories: readonly string[] }) {
  const [active, setActive] = useState("전체");
  const shown = active === "전체" ? cards : cards.filter((c) => c.category === active);
  return (
    <>
      <div role="group" aria-label="업종 거르기" className="flex flex-wrap gap-2">
        {["전체", ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={active === c} onClick={() => setActive(c)} className={`btn min-h-11! px-5! ${active === c ? "" : "btn-line"}`}>
            {c}
          </button>
        ))}
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-x-[clamp(12px,1.8vw,28px)] gap-y-12 md:grid-cols-3 xl:grid-cols-5">
        {shown.map((s, i) => (
          <li key={s.slug}>
            <SampleShot slug={s.slug} type={s.type} first={i < 2} sizes="(max-width: 767px) 46vw, (max-width: 1279px) 31vw, 18vw" />
            <p className="mt-1 text-[15px] text-balance sm:text-base">{s.price}</p>
            <Link href={`/samples/${s.slug}`} className="link inline-block py-2">
              {s.label} 홈페이지 안내
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
