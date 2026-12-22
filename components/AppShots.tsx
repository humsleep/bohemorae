"use client";

import Image from "next/image";
import { useRef } from "react";
import { RailArrows } from "@/components/SampleRail";

// 앱 상세의 App Store 화면 줄. 홈의 샘플 줄(.rail)과 같은 모양, 같은 넘김 버튼
export function AppShots({ name, shots }: { name: string; shots: string[] }) {
  const ref = useRef<HTMLUListElement>(null);
  return (
    <section aria-label={`${name} 앱 화면`}>
      <div className="wrap flex items-end justify-between gap-6">
        <h2 className="mid">앱 화면</h2>
        <RailArrows rail={ref} noun="화면" />
      </div>
      {/* tabIndex: 키보드로도 줄을 넘긴다 */}
      <ul ref={ref} tabIndex={0} aria-label={`${name} 앱 화면 ${shots.length}장`} className="rail">
        {shots.map((src, i) => (
          <li key={src}>
            <span className="relative block aspect-[598/1300] overflow-hidden rounded-xl bg-surface md:rounded-3xl">
              <Image src={src} alt={`${name} 앱 화면 ${i + 1}`} fill sizes="(max-width: 760px) 62vw, 22vw" className="object-cover" />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
