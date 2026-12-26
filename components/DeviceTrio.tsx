"use client";

import Link from "next/link";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { useShop } from "@/components/Shop";
import { site } from "@/lib/site";

// 샘플 페이지를 그 폭(width)의 실제 창(iframe)으로 열고 상자 폭에 맞게 줄인다.
// 창 폭이 진짜 390px이라 휴대폰용 화면 배치가 그대로 나온다
function Screen({ slug, width, height, fill }: { slug: string; width: number; height: number; fill?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const subscribe = useCallback((onChange: () => void) => {
    const ro = new ResizeObserver(onChange);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const box = useSyncExternalStore(subscribe, () => ref.current?.clientWidth ?? 0, () => 0);
  const zoom = box / width;
  return (
    <div ref={ref} className={`overflow-hidden bg-paper ${fill ? "min-h-0 flex-1" : ""}`} style={fill ? undefined : { height: height * zoom }}>
      {box > 0 && (
        <iframe
          src={`/demo/${slug}`}
          aria-hidden
          tabIndex={-1}
          loading="lazy"
          inert
          width={width}
          height={height}
          style={{ zoom }}
          className="pointer-events-none block border-0"
          // 같은 사이트라 안을 만질 수 있다: 샘플 아래 띠만 숨긴다. html 속성은 React가 다시 맞추므로 style을 덧붙인다
          onLoad={(e) => {
            const doc = e.currentTarget.contentDocument;
            if (!doc) return;
            const style = doc.createElement("style");
            // 개발 모드 배지(nextjs-portal)도 같이 숨긴다
            style.textContent = "[data-demobar],nextjs-portal{display:none!important}[data-demobar]~*{padding-bottom:0!important}";
            doc.head.append(style);
          }}
        />
      )}
    </div>
  );
}

const host = new URL(site.url).host;

// 두 휴대폰은 바깥 틀이 같고, 다른 것은 화면 안의 주소창 한 줄뿐이다
function Phone({ children, caption, note }: { children: React.ReactNode; caption: React.ReactNode; note: string }) {
  return (
    <figure className="min-w-0">
      <div className="rounded-[2rem] bg-ink p-1.5 shadow-lg">
        <div className="flex aspect-[390/800] flex-col overflow-hidden rounded-[1.6rem] bg-paper">
          <div aria-hidden className="flex justify-between bg-ink px-5 pt-1.5 pb-1 text-[10px] font-bold text-paper tabular-nums">
            <span>9:41</span>
            <span>5G</span>
          </div>
          {children}
          <p aria-hidden className="flex justify-center bg-paper pt-2 pb-1.5">
            <span className="h-1 w-1/3 rounded-full bg-ink/70" />
          </p>
        </div>
      </div>
      <figcaption className="mt-4">
        <span className="flex items-center gap-2 font-bold">{caption}</span>
        <span className="block text-base font-medium">{note}</span>
      </figcaption>
    </figure>
  );
}

// 홈 화면: 같은 홈페이지가 컴퓨터, 휴대폰 브라우저, 홈 화면 앱 세 가지로 열리는 모습을 나란히 보여 준다
type SamplePick = { slug: string; type: string; name: string };

export function DeviceTrio({ samples }: { samples: SamplePick[] }) {
  const { picked } = useShop();
  const [chosen, setSlug] = useState("");
  // 여기서 고르기 전에는 위 내비게이터에서 고른 업종을 보여 준다
  const slug = chosen || picked || samples[0].slug;
  const sample = samples.find((s) => s.slug === slug) ?? samples[0];
  return (
    <>
      <div role="group" aria-label="기기 화면으로 볼 샘플" className="mt-[clamp(28px,3.6vw,56px)] flex flex-wrap gap-2">
        {samples.map((s) => (
          <button
            key={s.slug}
            type="button"
            aria-pressed={s.slug === slug}
            onClick={() => setSlug(s.slug)}
            className={`btn min-h-11! px-5! ${s.slug === slug ? "" : "btn-line"}`}
          >
            {s.type}
          </button>
        ))}
      </div>

      {/* 넓은 화면에서는 포인터를 따라 세 기기가 함께 조금 기운다 */}
      <div data-px className="tilt mt-8 grid grid-cols-2 items-start gap-x-[clamp(16px,2.4vw,40px)] gap-y-10 lg:grid-cols-[minmax(0,3.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <figure className="col-span-2 min-w-0 lg:col-span-1">
          <div className="rounded-t-2xl bg-ink p-2 pb-3 shadow-lg">
            <div className="overflow-hidden rounded-md">
              <Screen key={`pc-${slug}`} slug={slug} width={1280} height={760} />
            </div>
          </div>
          <div aria-hidden className="-mx-[2%] h-3 rounded-b-2xl bg-ink" />
          <figcaption className="mt-4">
            <span className="block font-bold">컴퓨터</span>
            <span className="block text-base font-medium">넓은 화면에 맞춘 배치</span>
          </figcaption>
        </figure>

        <Phone caption="휴대폰 브라우저" note="주소창이 보이는 보통 화면">
          <p aria-hidden className="bg-ink px-2 pb-2">
            <span className="block truncate rounded-full bg-paper/15 px-3 py-1 text-center text-[10px] text-paper">
              {host}
            </span>
          </p>
          <Screen key={`web-${slug}`} slug={slug} width={390} height={844} fill />
        </Phone>

        <Phone
          note="아이콘으로 열고, 주소창 없이 전체 화면"
          caption={
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- 샘플마다 서버가 그리는 작은 아이콘 */}
              <img src={`/demo/${slug}/app-icon/180`} alt="" width={28} height={28} className="rounded-lg" />
              홈 화면 앱
            </>
          }
        >
          <Screen key={`app-${slug}`} slug={slug} width={390} height={844} fill />
        </Phone>
      </div>

      <p className="mt-10 max-w-2xl text-lg">
        아이폰은 사파리 공유 버튼에서, 안드로이드는 크롬 메뉴에서 홈 화면에 추가를 누르면 주소창 없이 앱처럼 열립니다.{" "}
        <Link href={`/demo/${slug}`} className="link inline-block py-3 font-bold whitespace-nowrap">
          {sample.name} 샘플 열기
        </Link>
      </p>
    </>
  );
}
