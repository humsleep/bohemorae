"use client";

import Image from "next/image";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { useShop } from "@/components/Shop";
import { fill } from "@/components/World";
import { twoLines, worlds } from "@/lib/worlds";

// 제목의 19만원(라이트)과 맞도록 라이트 플랜 샘플만 돌린다
const slugs = ["cafe", "hair", "restaurant", "nail", "pilates", "pension", "dental", "tax"];

export function Hero({ children }: { children: ReactNode }) {
  const { name, setName, picked, setPicked } = useShop();
  const [slug, setSlug] = useState(slugs[0]);
  const [auto, setAuto] = useState(true);
  // 페이지가 다 뜬 뒤에 나머지 사진을 받고 움직이기 시작한다(첫 화면이 늦어지지 않게)
  const [ready, setReady] = useState(false);
  const wanted = useRef(slugs[0]);
  const world = worlds[slug];
  const lines = twoLines(name.trim() || world.name);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const start = () => (timer = setTimeout(() => setReady(true), 600));
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("load", start);
    };
  }, []);

  // 업종 색을 머리말·꼬리말까지 칠한다. 홈을 떠나면 지운다
  useEffect(() => {
    const { style } = document.documentElement;
    style.setProperty("--f", world.f);
    style.setProperty("--g", world.g);
    style.setProperty("--face", world.font);
    return () => ["--f", "--g", "--face"].forEach((k) => style.removeProperty(k));
  }, [world]);

  // 새 글꼴을 받은 다음 바꿔야 글자가 두 번 튀지 않는다. 0.8초 넘게 걸리면 먼저 바꾼다
  const show = (next: string) => {
    wanted.current = next;
    const face = getComputedStyle(document.documentElement).getPropertyValue(worlds[next].font.slice(4, -1));
    Promise.race([
      document.fonts.load(`40px ${face}`, name.trim() || worlds[next].name).catch(() => {}),
      new Promise((done) => setTimeout(done, 800)),
    ]).then(() => {
      if (wanted.current === next) setSlug(next);
    });
  };
  const next = useRef(() => {});
  useEffect(() => {
    next.current = () => show(slugs[(slugs.indexOf(slug) + 1) % slugs.length]);
  });

  // 글꼴을 기다리던 전환도 함께 취소한다
  const stop = () => {
    wanted.current = slug;
    setAuto(false);
  };

  useEffect(() => {
    if (!auto || !ready) return;
    const id = setInterval(() => {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!still && !document.hidden && scrollY < innerHeight * 0.6) next.current();
    }, 3000);
    return () => clearInterval(id);
  }, [auto, ready]);

  return (
    <section className="hero wrap" aria-label="첫 화면">
      {children}
      <div className="shape" style={{ clipPath: world.shape }} aria-hidden>
        {(ready ? slugs : slugs.slice(0, 1)).map((s) => (
          <Image
            key={s}
            src={`/samples/${s}/hero.jpg`}
            alt=""
            fill
            sizes="(max-width: 760px) 84vw, 44vw"
            preload={s === slugs[0]}
            loading={s === slugs[0] ? undefined : "eager"}
            data-on={s === slug}
          />
        ))}
      </div>
      {/* 입력칸에 이미 있는 이름을 크게 그린 장식이라 읽어 주지 않는다 */}
      <div className="name face" style={fill(lines, world.em)} data-live={ready} aria-hidden>
        {lines.map((line, n) => (
          <p key={n}>
            {[...line].map((c, i) => (
              <i key={`${slug}-${i}-${c}`} style={{ "--i": name ? 0 : i, width: c === " " ? "0.28em" : undefined } as CSSProperties}>
                {c === " " ? " " : c}
              </i>
            ))}
          </p>
        ))}
      </div>
      <form action="/contact" className="hero-form">
        <div>
          <label htmlFor="try-name">가게 이름을 넣어 보세요</label>
          <div className="field">
            <input
              id="try-name"
              name="business"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={stop}
              maxLength={20}
              autoComplete="organization"
              placeholder="예: 행복분식"
            />
            {picked ? <input type="hidden" name="sample" value={picked} /> : null}
            <button type="submit" className="btn">
              무료 견적 받기
            </button>
          </div>
        </div>
        <div>
          <button type="button" className="stop" onClick={() => {
              if (auto) return stop();
              setPicked("");
              setAuto(true);
            }}>
            {auto ? "자동으로 바뀌는 것 멈추기" : "자동으로 바꿔 보기"}
          </button>
          <div className="pick" role="group" aria-label="업종 고르기">
            {slugs.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === picked}
                data-now={s === slug}
                onClick={() => {
                  stop();
                  setPicked(s);
                  show(s);
                }}
              >
                <span style={{ clipPath: worlds[s].shape }} />
                {worlds[s].label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
