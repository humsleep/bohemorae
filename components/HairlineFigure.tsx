"use client";

import { useEffect, useRef, useState } from "react";

// Hairline 선 그림(public/hairline). kernel.js는 스킬의 것을 그대로 복사한 엔진이고, 그림 파일은 hairline({...})을 한 번 부른다.
// 그림 파일끼리 이름이 겹치지 않게 module로 불러오고, 한 번에 하나씩 받는다(window.hairline을 잠깐 빌려 쓰므로).
type Read = { textContent: string | null };
type Figure = {
  name: string;
  means: string;
  range: [number, number, number];
  mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: Read }, value: number) => { set: (v: number) => void; destroy: () => void };
};
type Kernel = { inject: (root: Document) => void; mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement };
type HairlineWindow = Window & { HL?: Kernel; hairline?: (f: Figure) => void };

const script = (src: string, module = false) =>
  new Promise<void>((ok, no) => {
    const s = document.createElement("script");
    if (module) s.type = "module";
    s.src = src;
    s.onload = () => ok();
    s.onerror = () => no(new Error(`hairline: ${src}`));
    document.head.append(s);
  });

let queue: Promise<unknown> = Promise.resolve();
const figures = new Map<string, Promise<Figure>>();
const load = (name: string) => {
  if (!figures.has(name)) {
    const w = window as HairlineWindow;
    const next = queue.then(async () => {
      if (!w.HL) await script("/hairline/kernel.js");
      return new Promise<Figure>((ok, no) => {
        w.hairline = ok;
        // 그림 파일이 실행 중 오류로 hairline()을 못 부르면 load만 오고 멈추니, load 뒤에도 등록이 없으면 실패로 끝낸다
        script(`/hairline/${name}.js`, true).then(() => no(new Error(`hairline: ${name} did not register`)), no);
      });
    });
    queue = next.catch(() => {});
    figures.set(name, next);
  }
  return figures.get(name)!;
};

// 포인터에 반응하는 업종 그림. 화면 읽기 프로그램에는 그림 설명(means)만 읽힌다
export function HairlineFigure({ name, className = "" }: { name: string; className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [means, setMeans] = useState("");
  const [read, setRead] = useState("");
  useEffect(() => {
    let gone = false;
    let handle: ReturnType<Figure["mount"]> | undefined;
    let svg: SVGSVGElement | undefined;
    load(name)
      .then((fig) => {
        const el = stage.current;
        const HL = (window as HairlineWindow).HL;
        if (gone || !el || !HL) return;
        HL.inject(document);
        setMeans(fig.means);
        svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el);
        let text = "";
        const r: Read = {
          get textContent() {
            return text;
          },
          set textContent(v) {
            text = v == null ? "" : String(v);
            setRead(text === "rest" ? "" : text); // 가만히 있을 때(rest)는 글을 비운다
          },
        };
        handle = fig.mount({ stage: el, svg, read: r }, fig.range[1]);
      })
      // shortcut: 그림 파일을 못 받으면 빈 칸으로 둔다. 꾸밈 그림이라 다른 내용에는 영향이 없다
      .catch(() => {});
    return () => {
      gone = true;
      handle?.destroy();
      svg?.remove();
    };
  }, [name]);
  return (
    <figure className={`mx-auto w-full max-w-sm ${className}`}>
      {/* 그림 엔진의 CSS가 늦게 붙어도 자리가 밀리지 않게 비율을 먼저 잡는다 */}
      <div ref={stage} data-hairline={name} role={means ? "img" : undefined} aria-label={means || undefined} className="aspect-[5/4]" />
      <figcaption aria-hidden className="mt-1 min-h-5 text-center text-sm text-muted">
        {read}
      </figcaption>
    </figure>
  );
}
