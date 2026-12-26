"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { SampleSite } from "@/components/SampleSite";
import type { Sample } from "@/lib/samples";

// 샘플 사이트를 상자 폭에 맞춰 줄여 보여 준다. 샘플의 배치는 상자가 아니라 창 폭(640px)을 보고 바뀌므로 그에 맞는 폭으로 그린다
export function useFit() {
  const ref = useRef<HTMLDivElement>(null);
  const subscribe = useCallback((onChange: () => void) => {
    const ro = new ResizeObserver(onChange);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const box = useSyncExternalStore(subscribe, () => ref.current?.clientWidth ?? 1000, () => 1000);
  const phone = useSyncExternalStore(subscribe, () => innerWidth < 640, () => false);
  const width = phone ? 390 : 1100;
  return { ref, width, zoom: box / width };
}

export function SamplePreview({ sample }: { sample: Sample }) {
  const { ref, width, zoom } = useFit();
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
