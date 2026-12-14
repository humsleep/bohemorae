"use client";

import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useRef } from "react";

// 샘플의 실제 휴대폰 화면(public/samples/<slug>/screen.webp, 390px 폭으로 찍은 것). 누르면 샘플 사이트가 바로 열린다
export function SampleShot({ slug, type, sizes, first }: { slug: string; type: string; sizes: string; first?: boolean }) {
  return (
    <Link href={`/demo/${slug}`} className="shot">
      <span className="shot-screen">
        <Image src={`/samples/${slug}/screen.webp`} alt="" width={585} height={2850} sizes={sizes} preload={first} />
      </span>
      {type} <span className="sr-only">샘플 열기</span>
    </Link>
  );
}

const arrows = [
  [-1, "이전 샘플", "M15 5l-7 7 7 7"],
  [1, "다음 샘플", "M9 5l7 7-7 7"],
] as const;

export function SampleRail({ items, children }: { items: { slug: string; type: string }[]; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  return (
    <>
      <div className="wrap flex items-end justify-between gap-6">
        {children}
        <div className="hidden gap-2 md:flex">
          {arrows.map(([dir, label, d]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              className="round"
              onClick={() => ref.current?.scrollBy({ left: dir * innerWidth * 0.6, behavior: "smooth" })}
            >
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                <path d={d} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <ul ref={ref} className="rail">
        {items.map((s) => (
          <li key={s.slug}>
            <SampleShot {...s} sizes="(max-width: 760px) 62vw, 22vw" />
          </li>
        ))}
      </ul>
    </>
  );
}
