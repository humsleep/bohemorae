"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode, useContext, useState } from "react";
import { site } from "@/lib/site";
import { worlds } from "@/lib/worlds";

// 홈 내비게이터에서 답한 것. 어느 "무료 견적 받기"를 눌러도 문의 폼까지 따라간다.
// 문의를 보내기 전에는 서버로 가지 않게 브라우저에만 둔다(주소에도 싣지 않는다). 새로고침하면 지워진다
// trade: 목록에 없는 업종을 직접 적은 것. for: 마지막으로 고른 샘플. trade·item·price는 이 샘플에만 쓴다
type More = { trade: string; for: string; town: string; item: string; price: string };
type Shop = {
  name: string;
  setName: (v: string) => void;
  picked: string;
  setPicked: (v: string) => void;
  more: More;
  setMore: (v: Partial<More>) => void;
};
const ShopContext = createContext<Shop | null>(null);
export const useShop = () => useContext(ShopContext)!;

export function ShopProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState("");
  const [more, setAll] = useState<More>({ trade: "", for: "", town: "", item: "", price: "" });
  const setMore = (v: Partial<More>) => setAll((m) => ({ ...m, ...v }));
  return <ShopContext value={{ name, setName, picked, setPicked, more, setMore }}>{children}</ShopContext>;
}

export function ContactLink({ className, plan, children }: { className: string; plan?: string; children: ReactNode }) {
  const { picked } = useShop();
  const path = usePathname();
  // 업종 페이지에서는 그 업종이 먼저다
  const sample = path.match(/^\/samples\/(\w+)$/)?.[1] ?? picked;
  const query = new URLSearchParams();
  // 앱 페이지에서 누르면 앱 개발 문의다. 홈페이지 업종·플랜은 붙이지 않는다
  if (path.startsWith("/apps")) query.set("kind", "앱");
  else {
    if (sample) query.set("sample", sample);
    if (plan) query.set("plan", plan);
  }
  return (
    <Link href={query.size ? `/contact?${query}` : "/contact"} className={className}>
      {children}
    </Link>
  );
}

// 로고: 포인터 위치에 따라 굵기가 바뀐다. 넓은 화면에서는 올리면 Studio가, 상호를 적은 뒤에는 그 이름이 옆에 선다
export function Wordmark() {
  const mine = useShop().name.trim();
  return (
    <Link href="/" lang="en" data-px className="mark mr-auto">
      {site.name}
      <span aria-hidden lang={mine ? "ko" : undefined} data-on={Boolean(mine)} className="mark-more">
        {mine ? `× ${mine}` : "Studio"}
      </span>
    </Link>
  );
}

// 홈 맨 아래: 위에서 넣은 이름을 다시 불러 준다. 업종을 골랐으면 포인터 둘레만 그 업종 색으로 비친다
export function EndTitle() {
  const { name, picked } = useShop();
  const world = Object.hasOwn(worlds, picked) ? worlds[picked] : null;
  const text = (
    <>
      {name.trim() || "사장님"},
      <br />
      홈페이지 만들까요?
    </>
  );
  return (
    <h2 data-px className="big lens">
      {text}
      {world ? (
        <span aria-hidden className="lens-in" style={{ "--f": world.f, "--g": world.g } as React.CSSProperties}>
          {text}
        </span>
      ) : null}
    </h2>
  );
}
