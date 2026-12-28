"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type CSSProperties, Fragment, type MouseEvent, type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { Flight } from "@/components/MySite";
import { ContactLink, useShop } from "@/components/Shop";
import { fill, tint } from "@/components/World";
import type { Sample } from "@/lib/samples";
import { twoLines, worlds } from "@/lib/worlds";

export type Choice = Pick<Sample, "slug" | "type" | "photos"> & {
  ask: string; // 이름을 묻는 말
  group: string; // 01에서 묶이는 줄
  menu?: [string, string]; // 대표 메뉴를 묻는 말, 칸 이름
  town: boolean; // 주소가 나오는 샘플만 동네를 묻는다
  plan: { en: string; name: string; price: string; scope: string; quote: boolean }; // 그 샘플의 플랜
};

// 업종을 고른 사람만 받는다(샘플 글과 그리는 코드)
const MySite = dynamic(() => import("@/components/MySite"), {
  ssr: false,
  loading: () => <div className="my-frame" />,
});

// 어디까지 답했는지는 주소가 정한다(?make=cafe 상호, &step=3 결과): 뒤로 가기를 누르면 질문 하나씩 돌아간다.
// 상호·동네·메뉴는 주소에 싣지 않는다
function Make({ items, onChange }: { items: Choice[]; onChange: (slug: string, step: number) => void }) {
  const query = useSearchParams();
  // 주소는 누구나 고칠 수 있다: 목록에 있는 업종만 받는다
  const slug = items.find((i) => i.slug === query.get("make"))?.slug ?? "";
  const step = !slug ? 1 : query.get("step") === "3" ? 3 : 2;
  useEffect(() => onChange(slug, step), [slug, step, onChange]);
  return null;
}

// 01에서 업종을 세 줄로 묶는다(content/industries.ts의 group)
const groups = [
  ["shop", "매장"],
  ["pro", "전문·회사"],
  ["solo", "1인 사업"],
];

// 업종이 목록에 없을 때 고를 만한 화면
const near = [
  ["cafe", "꽃집, 빵집, 소품 가게"],
  ["hair", "세탁소, 수선집, 애견 미용"],
  ["tax", "부동산, 보험, 상담"],
  ["interior", "청소, 이사, 설비"],
];

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const show = (c: { seen: string[] }, slug: string) => ({ shown: slug, seen: c.seen.includes(slug) ? c.seen : [...c.seen, slug] });

// 홈 첫 화면: 한 화면에 질문 하나. 업종(01) → 상호(02) → 내 이름이 들어간 미리보기와 맞는 요금(03).
// price는 어느 질문에서도 보이는 가격, children은 그 아래 링크
export function Navigator({ items, price, children }: { items: Choice[]; price: ReactNode; children: ReactNode }) {
  const { name, setName, picked, setPicked, more, setMore } = useShop();
  // 다른 페이지에 다녀오면 고른 업종(picked)은 남아 있다: 주소와 맞을 때만 그 단계에서 시작한다
  const [step, setStep] = useState(() => {
    if (!picked) return 1;
    const q = new URLSearchParams(location.search);
    return q.get("make") !== picked ? 1 : q.get("step") === "3" ? 3 : 2;
  });
  const [trade, setTrade] = useState(more.trade);
  const [auto, setAuto] = useState(true); // 01의 카드가 업종을 차례로 보여 준다
  // 01의 카드가 지금 비추는 업종(shown)과 지금까지 비춘 업종(seen). 사진은 비춘 업종 것만 받는다
  const [{ shown, seen }, setCard] = useState({ shown: items[0].slug, seen: [items[0].slug] });
  const [lit, setLit] = useState(false); // 간판에 불이 들어오는 중
  const [from, setFrom] = useState<Flight>(); // 간판이 미리보기로 날아갈 출발 자리
  const root = useRef<HTMLElement>(null);
  const before = useRef<string>(null);
  const dwell = useRef(0);
  const lighting = useRef(0);

  const item = step > 1 ? items.find((i) => i.slug === picked) : undefined;
  const mine = more.for === picked ? more.trade : "";
  const sync = useCallback(
    (slug: string, step: number) => {
      // 불이 들어오는 사이에 뒤로 갔으면 03으로 끌고 가지 않는다
      clearTimeout(lighting.current);
      setLit(false);
      // 간판은 02에서 막 넘어올 때만 날아간다
      if (step !== 3) setFrom(undefined);
      setPicked(slug);
      setStep(step);
    },
    [setPicked],
  );

  // 같은 자리에서 화면이 통째로 바뀌므로 초점과 스크롤을 옮겨 준다
  useEffect(() => {
    // 다른 페이지에서 막 왔을 때는 주소보다 전에 고른 업종이 먼저 그려진다. 둘이 맞은 뒤부터 센다
    const made = new URLSearchParams(location.search).get("make");
    if (picked !== (items.find((i) => i.slug === made)?.slug ?? "")) return;
    const now = `${picked}:${step}`;
    const was = before.current;
    before.current = now;
    if (was === null || was === now) return;
    const focus = (s: string, o?: FocusOptions) => root.current?.querySelector<HTMLElement>(s)?.focus(o);
    if (!picked) return focus(`[data-pick="${was.split(":")[0]}"]`);
    scrollTo({ top: 0, behavior: "instant" });
    // 휴대폰에서는 자판이 화면을 가리지 않게 칸을 누를 때만 연다
    focus(step === 2 && matchMedia("(pointer: fine)").matches ? "#shop-name" : "h1", { preventScroll: true });
  }, [picked, step, items]);

  // 고르기 전에는 카드가 3.2초마다 다음 업종을 보여 준다. 낱말에 올리거나 멈춤을 누르면 선다
  useEffect(() => {
    if (!auto || picked) return;
    const id = setInterval(() => {
      const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      // 카드가 화면에 안 보일 때는 넘기지 않는다(사진도 더 받지 않는다). 휴대폰에서는 카드가 업종 아래에 있다
      const box = root.current?.querySelector(".ask-card")?.getBoundingClientRect();
      if (still() || saving || document.hidden || !box || box.bottom < 80 || box.top > innerHeight - 80) return;
      setCard((c) => show(c, items[(items.findIndex((i) => i.slug === c.shown) + 1) % items.length].slug));
    }, 3200);
    return () => clearInterval(id);
  }, [auto, picked, items]);

  const see = (slug: string) => {
    setAuto(false);
    setCard((c) => show(c, slug));
  };

  const go = (slug: string, to: number) => history.pushState(null, "", to === 3 ? `?make=${slug}&step=3` : `?make=${slug}`);

  // 자바스크립트가 없으면 업종 페이지로 가는 링크다. 새 탭으로 여는 것도 막지 않는다
  const pick = (slug: string, trade = "") => ({
    href: `/samples/${slug}`,
    prefetch: false,
    onClick: (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      clearTimeout(dwell.current);
      setMore({ trade: trade.trim(), for: slug, ...(more.for !== slug && { item: "", price: "" }) });
      // 답을 마치면 미리보기가 한 번에 뜨게 지금 받아 둔다
      void import("@/components/MySite");
      go(slug, 2);
    },
  });

  // 02 → 03: 간판에 불이 한 번 들어오고, 그 글자가 미리보기의 상호 자리로 날아간다
  const finish = () => {
    if (!item) return;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const line = root.current?.querySelector<HTMLElement>(".name .face");
    if (!name.trim() || !line || still()) {
      setFrom(undefined);
      return go(item.slug, 3);
    }
    setLit(true);
    lighting.current = window.setTimeout(() => {
      setLit(false);
      // 그 사이에 다른 페이지로 갔으면 주소를 건드리지 않는다
      if (!line.isConnected) return;
      // 03은 맨 위에서 열린다: 자리를 재기 전에 먼저 올라간다
      scrollTo({ top: 0, behavior: "instant" });
      const r = line.getBoundingClientRect();
      const css = getComputedStyle(line);
      const world = worlds[item.slug];
      setFrom({ text: name.trim(), left: r.left, top: r.top + scrollY, height: r.height, family: css.fontFamily, size: css.fontSize, f: world.f, g: world.g });
      go(item.slug, 3);
    }, 420);
  };

  const world = worlds[item?.slug ?? shown];
  const label = (i: Choice) => (i.slug === picked && mine) || worlds[i.slug].label;
  const index = (
    <p className="ask-step">
      <span lang="en" aria-hidden>
        <b>0{step}</b> / 03
      </span>
      <span className="sr-only">3단계 중 {step}단계</span>
      {item ? (
        <Link href="/" onClick={() => setTrade("")} className="link">
          {label(item)} 바꾸기
        </Link>
      ) : null}
      {item && step === 3 ? (
        <Link href={`/?make=${item.slug}`} className="link">
          이름 고치기
        </Link>
      ) : null}
    </p>
  );

  // 01·02의 오른쪽 카드: 그 업종의 색, 사진, 글꼴. 02에서는 적는 이름이 간판이 된다
  const sign = item ? name.trim() : "";
  const lines = twoLines(sign || world.name);
  const card = (
    <div className="ask-card">
      <div aria-hidden className="hero-card" style={tint(world)}>
        <p className="card-tag">{item && sign ? "내 간판" : `예시, ${world.label}`}</p>
        <div className="shape" style={{ clipPath: world.shape }}>
          {(seen.includes(item?.slug ?? shown) ? seen : [...seen, item?.slug ?? shown]).map((slug, i) => {
            const src = items.find((x) => x.slug === slug)?.photos?.hero;
            return src ? (
              <Image key={slug} src={src} alt="" fill sizes="(max-width: 760px) 64vw, 30vw" preload={i === 0} data-on={slug === (item?.slug ?? shown)} />
            ) : null;
          })}
        </div>
        <p className="name" style={fill(lines, world.em)} data-dim={Boolean(item && !sign)} data-lit={lit}>
          {lines.map((line, n) => (
            <span key={n} className="face">
              {/* 글자 수가 늘 때만 새 글자가 떨어진다(한글을 조합하는 동안에는 가만히 있다) */}
              {sign ? [...line].map((c, i) => <i key={i}>{c === " " ? "\u00a0" : c}</i>) : line}
            </span>
          ))}
        </p>
      </div>
      {item ? null : (
        <button type="button" onClick={() => setAuto(!auto)} className="card-pause" style={tint(world)}>
          {auto ? "멈춤" : "넘겨 보기"}
        </button>
      )}
    </div>
  );

  if (!item)
    return (
      <section ref={root} className="ask wrap" data-step="1" aria-label="업종 고르기">
        <Suspense>
          <Make items={items} onChange={sync} />
        </Suspense>
        <div className="ask-head">
          {index}
          <h1 className="ask-title ask-title-m">
            작은 가게 홈페이지,
            <br />
            {/* 좁은 화면에서는 이 두 덩어리 사이에서만 줄이 바뀐다 */}
            <span className="inline-block">저렴하게 만들고&nbsp;</span>
            <span className="inline-block">매달 고쳐 드립니다</span>
          </h1>
        </div>
        <div className="ask-body">
          <div className="ask-price">{price}</div>
          <h2 className="ask-q">어떤 일을 하세요?</h2>
          <div className="groups">
            {groups.map(([key, text]) => (
              <Fragment key={key}>
                <p id={`group-${key}`}>{text}</p>
                <ul className="words" aria-labelledby={`group-${key}`}>
                  {items
                    .filter((s) => s.group === key)
                    .map((s) => {
                      const w = worlds[s.slug];
                      return (
                        <li key={s.slug}>
                          <Link
                            {...pick(s.slug)}
                            data-pick={s.slug}
                            data-px
                            data-seen={shown === s.slug}
                            className="word"
                            style={{ "--wf": w.f, "--wg": w.g } as CSSProperties}
                            // 낱말을 훑을 때 카드가 번쩍이지 않게 잠깐 머문 뒤에 비춘다
                            onPointerEnter={(e) => {
                              if (e.pointerType !== "mouse") return;
                              clearTimeout(dwell.current);
                              dwell.current = window.setTimeout(() => see(s.slug), 100);
                            }}
                            onPointerLeave={() => clearTimeout(dwell.current)}
                            onFocus={(e) => e.currentTarget.matches(":focus-visible") && see(s.slug)}
                          >
                            {w.label}
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </Fragment>
            ))}
          </div>
          <details className="mt-3 max-w-2xl">
            <summary className="link inline-flex min-h-11 cursor-pointer items-center font-bold">내 업종이 없어요</summary>
            <label htmlFor="shop-trade" className="mt-2 block font-bold">
              어떤 일인지 적고, 가까운 화면을 골라 주세요
            </label>
            <div className="field">
              <input id="shop-trade" value={trade} onChange={(e) => setTrade(e.target.value)} maxLength={15} autoComplete="off" placeholder="예: 꽃집" />
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {near.map(([slug, text]) => (
                <li key={slug}>
                  <Link {...pick(slug, trade)} className="btn btn-line min-h-11! px-5!">
                    {text}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3">화면의 글과 사진은 보내 주신 자료로 바꿉니다.</p>
          </details>
          <div className="ask-foot">{children}</div>
        </div>
        {card}
      </section>
    );

  if (step === 2)
    return (
      <section ref={root} className="ask wrap" data-step="2" aria-label="상호 적기">
        <Suspense>
          <Make items={items} onChange={sync} />
        </Suspense>
        <div className="ask-head">
          {index}
          <h1 tabIndex={-1} className="ask-title outline-none!">
            <label htmlFor="shop-name">{mine ? "상호가 뭔가요?" : item.ask}</label>
          </h1>
        </div>
        <form
          className="ask-body"
          onSubmit={(e) => {
            e.preventDefault();
            finish();
          }}
        >
          <div className="field">
            <input
              id="shop-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              autoComplete="organization"
              enterKeyHint="next"
              placeholder="간판에 적힌 대로"
            />
            <button className="btn">{name.trim() ? "다음" : "건너뛰기"}</button>
          </div>
          <p className="mt-4 text-base">
            {name.trim() ? "" : "아직 이름이 없으면 건너뛰세요. "}적어 주신 내용은 문의를 보내기 전까지 전송되지 않습니다.
          </p>
          <div className="ask-foot">
            <div className="ask-price">{price}</div>
            {children}
          </div>
        </form>
        {card}
      </section>
    );

  const input = (key: "town" | "item" | "price", text: string, placeholder: string, max: number) => (
    <label className="block min-w-0 font-bold">
      {text}
      <input value={more[key]} onChange={(e) => setMore({ [key]: e.target.value })} maxLength={max} autoComplete="off" placeholder={placeholder} className="extra" />
    </label>
  );

  return (
    <section ref={root} className="ask wrap" data-step="3" aria-label="내 홈페이지 미리보기">
      <Suspense>
        <Make items={items} onChange={sync} />
      </Suspense>
      <div className="ask-head">
        {index}
        <h1 tabIndex={-1} className="ask-title ask-title-s outline-none!">
          {name.trim() ? `${name.trim()}, 이렇게 보입니다` : "이렇게 보입니다"}
        </h1>
      </div>
      <div className="ask-site">
        <MySite slug={item.slug} photos={item.photos} type={mine || item.type} from={from} />
      </div>
      {/* 가격 한 줄과 문의 버튼. 휴대폰에서는 미리보기를 보는 동안 화면 아래에 붙어 있다 */}
      <div className="ask-go">
        <p className="ask-plan">
          <span>
            <span lang="en">{item.plan.en}</span> {item.plan.name}
          </span>
          <b>{item.plan.price}</b>
          <small>
            {item.plan.quote ? "기능을 듣고 금액을 알려 드립니다" : "부가세 별도"}
            <span>, {item.plan.scope}</span>
          </small>
        </p>
        <div className="ask-go-row">
          <ContactLink className="btn btn-accent">이대로 문의하기</ContactLink>
          <a
            href="#plan"
            className="link"
            onClick={(e) => {
              const plan = document.getElementById("plan");
              if (!plan) return;
              e.preventDefault();
              plan.scrollIntoView({ behavior: still() ? "instant" : "smooth" });
              plan.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
            }}
          >
            다른 플랜 보기
          </a>
        </div>
      </div>
      <div className="ask-body">
        {item.town || item.menu ? (
          <fieldset className="mt-7">
            <legend className="mb-3">더 적으면 화면에 바로 들어갑니다. 비워 두셔도 됩니다.</legend>
            <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-end gap-x-3 gap-y-4">
              {item.town ? <div className="col-span-2">{input("town", "동네", "예: 수원시 인계동", 20)}</div> : null}
              {item.menu ? (
                <div className={more.item || more.price ? "" : "col-span-2"}>
                  {input("item", mine ? "대표 상품이나 서비스는요?" : item.menu[0], mine ? "상품" : item.menu[1], 15)}
                </div>
              ) : null}
              {/* 가격은 메뉴를 적은 뒤에만 묻는다 */}
              {item.menu && (more.item || more.price) ? input("price", "가격", "예: 4,000", 12) : null}
            </div>
          </fieldset>
        ) : null}
        <p className="mt-4 text-base">적어 주신 내용은 문의를 보내기 전까지 전송되지 않습니다.</p>
      </div>
    </section>
  );
}
