"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";

const talk = ["아메리카노 4,500원으로 올려 주세요", "이제 화요일은 쉬려고요", "대표 사진도 바꿔 주세요", "세 가지 다 고쳤습니다. 확인해 주세요"];
const last = talk.length;

// 스크롤한 만큼 말풍선이 오고, 옆의 예시 가게가 그대로 바뀐다.
// 자바스크립트가 없거나 "동작 줄이기"면 다 고친 모습(마지막 단계)으로 멈춰 있다
export function TalkScene({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(last);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const read = () => {
      // 다른 페이지로 넘어가는 사이에 온 스크롤
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const p = -r.top / (r.height - innerHeight);
      setStep(p < 0.08 ? 0 : p < 0.32 ? 1 : p < 0.55 ? 2 : p < 0.78 ? 3 : last);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  return (
    <>
      <section ref={ref} className="talk">
        <div data-px className="talk-pin wrap">
          <div>
            <p lang="en" className="label">
              Monthly care
            </p>
            <h2 className="big">카톡 한 통이면 고쳐 놓습니다</h2>
            <ol className="say">
              {talk.map((t, i) => (
                <li key={t} data-on={i < Math.max(step, 1)}>
                  {t}
                </li>
              ))}
            </ol>
            <div className="talk-fact mt-6 max-w-[34em]">{children}</div>
          </div>
          <div className="shop" data-step={step} role="img" aria-label="예시 가게 화면. 부탁한 대로 가격, 휴무, 사진이 바뀝니다">
            <div className="shop-photo">
              <Image src="/samples/cafe/hero.jpg" alt="" fill sizes="460px" />
              <Image src="/samples/cafe/1.jpg" alt="" fill sizes="460px" />
              <p>달목 커피</p>
            </div>
            <dl>
              <div>
                <dt>아메리카노</dt>
                <dd data-new={step > 0}>
                  <del>4,000원</del>
                  <ins>4,500원</ins>
                </dd>
              </div>
              <div>
                <dt>카페라테</dt>
                <dd>4,800원</dd>
              </div>
              <div>
                <dt>핸드드립</dt>
                <dd>6,000원</dd>
              </div>
              <div>
                <dt>화요일</dt>
                <dd data-new={step > 1}>
                  <del>9시부터 21시</del>
                  <ins>쉽니다</ins>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      {/* 휴대폰에서는 위 장면에 자리가 없어 바로 아래에 적는다 */}
      <div className="talk-below wrap">{children}</div>
    </>
  );
}
