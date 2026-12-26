"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useFit } from "@/components/SamplePreview";
import { SampleSite } from "@/components/SampleSite";
import { useShop } from "@/components/Shop";
import { josa, personalize } from "@/lib/personalize";
import { sampleList } from "@/lib/sampleList";
import type { Sample } from "@/lib/samples";

// 02에서 적은 간판 글자가 떠난 자리와 모양. 위치는 문서 기준이다
export type Flight = { text: string; left: number; top: number; height: number; family: string; size: string; f: string; g: string };

// 간판을 거는 것처럼 한 번 흔든다
const hang = (el: Element) =>
  el.animate([{ transform: "translateY(-12px) rotate(-1.5deg)" }, { transform: "rotate(0.5deg)", offset: 0.6 }, { transform: "none" }], {
    duration: 420,
    easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  });

// 고른 업종의 샘플에 답을 넣어 그린다. 타자가 멈추면 방금 바뀐 자리를 보여 준다
export default function MySite({ slug, photos, type, from }: Pick<Sample, "slug" | "photos" | "type"> & { from?: Flight }) {
  const { name, more } = useShop();
  const { town, item, price } = more;
  const { ref, width, zoom } = useFit();
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const sample = sampleList.find((s) => s.slug === slug)!;

  const [n, t, i, p] = useDeferredValue([name, town, item, price].join("\n")).split("\n");
  const site = useMemo(
    () => <SampleSite sample={personalize({ ...sample, photos, type }, { name: n, town: t, item: i, price: p })} preview="full" />,
    [sample, photos, type, n, t, i, p],
  );

  // 무엇이 바뀌었는지는 바뀐 값의 효과만 다시 도는 것으로 안다
  useShow("name", name.trim(), ref);
  useShow("town", town.trim(), ref);
  useShow("item", `${item}${price}`.trim(), ref);
  useEffect(() => {
    if (!name.trim()) return;
    const id = setTimeout(() => setSaid(`미리보기의 상호를 ${name.trim()}${josa(name.trim(), "로")} 바꿨습니다.`), 900);
    return () => clearTimeout(id);
  }, [name]);

  // 02의 간판이 미리보기의 상호 자리로 날아와 앉는다
  useEffect(() => {
    const box = ref.current;
    const page = box?.firstElementChild;
    const el = page?.querySelector('[data-mark="name"]');
    if (!from || !box || !page || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [b, p, e] = [box, page, el].map((x) => x.getBoundingClientRect());
    // 줄여 그린(zoom) 안쪽 좌표는 브라우저마다 달라 비율로 잰다
    const k = b.width / p.width;
    const top = from.top - scrollY;
    const ghost = document.createElement("div");
    ghost.textContent = from.text;
    ghost.style.cssText = `position:fixed;z-index:30;left:${from.left}px;top:${top}px;padding:0 0.12em;border-radius:0.12em;line-height:1.06;white-space:nowrap;pointer-events:none;transform-origin:0 0`;
    Object.assign(ghost.style, { fontFamily: from.family, fontSize: from.size, background: from.f, color: from.g });
    document.body.append(ghost);
    const to = `translate(${b.left + (e.left - p.left) * k - from.left}px, ${b.top + (e.top - p.top) * k - top}px) scale(${(e.height * k) / from.height})`;
    const fly = ghost.animate([{ transform: "none" }, { transform: to, opacity: 1, offset: 0.85 }, { transform: to, opacity: 0 }], {
      duration: 700,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
    fly.finished.then(() => hang(el), () => {}).finally(() => ghost.remove());
    return () => fly.cancel();
  }, [from, ref]);

  return (
    <>
      <div ref={ref} className="my-frame" data-open={open}>
        <div inert style={{ width, zoom }}>
          {site}
        </div>
      </div>
      <p role="status" className="sr-only">
        {said}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-base">적어 주신 것 말고는 모두 예시입니다. 실제로는 보내 주신 자료로 채웁니다.</p>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="link min-h-11 shrink-0 cursor-pointer font-bold">
          {open ? "접기" : "끝까지 펼쳐 보기"}
        </button>
      </div>
    </>
  );
}

// 답을 고치고 0.7초 쉬면 그 자리(data-mark)로 미리보기 안을 옮기고, 간판을 거는 것처럼 한 번 흔든다
function useShow(mark: string, value: string, frame: React.RefObject<HTMLDivElement | null>) {
  const [first] = useState(value);
  useEffect(() => {
    if (value === first) return;
    const id = setTimeout(() => {
      const box = frame.current;
      const page = box?.firstElementChild;
      const el = page?.querySelector(`[data-mark="${mark}"]`);
      if (!box || !page || !el) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // 줄여 그린(zoom) 안쪽 좌표는 브라우저마다 달라 비율로 잰다
      const at = (el.getBoundingClientRect().top - page.getBoundingClientRect().top) / page.getBoundingClientRect().height;
      const top = mark === "name" ? 0 : at * box.scrollHeight - box.clientHeight * 0.3;
      box.scrollTo({ top, behavior: still ? "instant" : "smooth" });
      if (!still) hang(el);
    }, 700);
    return () => clearTimeout(id);
  }, [value, first, mark, frame]);
}
