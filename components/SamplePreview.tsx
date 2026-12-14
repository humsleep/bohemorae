"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { SampleSite } from "@/components/SampleSite";
import type { Sample } from "@/lib/samples";

// 샘플 사이트를 상자 폭에 맞춰 줄여 보여 준다. 좁은 상자에서는 휴대폰 폭으로 그려야 글자가 읽힌다
export function SamplePreview({ sample }: { sample: Sample }) {
  const ref = useRef<HTMLDivElement>(null);
  const subscribe = useCallback((onChange: () => void) => {
    const ro = new ResizeObserver(onChange);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const box = useSyncExternalStore(subscribe, () => ref.current?.clientWidth ?? 1000, () => 1000);
  const width = box < 640 ? 390 : 1100;
  const zoom = box / width;
  return (
    <div
      ref={ref}
      inert
      aria-hidden
      className="mt-8 max-h-[80svh] overflow-hidden rounded-2xl border-2 border-ink text-base font-normal"
      style={{ height: 660 * zoom }}
    >
      <div style={{ width, zoom }}>
        <SampleSite sample={sample} preview />
      </div>
    </div>
  );
}
