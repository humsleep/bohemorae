"use client";

import { useEffect } from "react";

// 포인터에 반응하는 요소. 주홍 문의 버튼은 따로 표시하지 않아도 모두 끌린다
const reacts = "[data-px], .btn-accent";

// 포인터 위치(0~1, 요소 기준)를 그 요소의 --px·--py로만 넘긴다. 꾸밈은 site.css가 한다.
// 마우스가 있는 기기에서만 듣고, "동작 줄이기"면 듣지 않는다(값이 가운데 0.5에 멈춘다)
export function Pointer() {
  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let at: PointerEvent;
    const paint = () => {
      raf = 0;
      const hits: [HTMLElement, DOMRect][] = [];
      // 겹친 것(구역 안의 버튼)도 모두. 다 잰 뒤에 쓴다
      for (
        let el = at.target instanceof Element ? at.target.closest<HTMLElement>(reacts) : null;
        el;
        el = el.parentElement?.closest<HTMLElement>(reacts) ?? null
      )
        hits.push([el, el.getBoundingClientRect()]);
      for (const [el, r] of hits) {
        el.style.setProperty("--px", ((at.clientX - r.left) / r.width).toFixed(3));
        el.style.setProperty("--py", ((at.clientY - r.top) / r.height).toFixed(3));
      }
    };
    const move = (e: PointerEvent) => {
      at = e;
      raf ||= requestAnimationFrame(paint);
    };
    const sync = () => {
      removeEventListener("pointermove", move);
      if (fine.matches && !still.matches) addEventListener("pointermove", move, { passive: true });
    };
    sync();
    fine.addEventListener("change", sync);
    still.addEventListener("change", sync);
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      fine.removeEventListener("change", sync);
      still.removeEventListener("change", sync);
    };
  }, []);
  return null;
}
