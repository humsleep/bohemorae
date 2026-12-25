"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode, useContext, useState } from "react";

// 사장님이 넣어 본 가게 이름과 직접 고른 업종. 어느 "무료 견적 받기"를 눌러도 문의 폼까지 따라간다
type Shop = { name: string; setName: (v: string) => void; picked: string; setPicked: (v: string) => void };
const ShopContext = createContext<Shop | null>(null);
export const useShop = () => useContext(ShopContext)!;

export function ShopProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState("");
  return <ShopContext value={{ name, setName, picked, setPicked }}>{children}</ShopContext>;
}

export function ContactLink({ className, plan, children }: { className: string; plan?: string; children: ReactNode }) {
  const { name, picked } = useShop();
  const path = usePathname();
  // 업종 페이지에서는 그 업종이 먼저다. 요금 카드에서는 업종에 딸린 플랜이 고른 플랜을 덮지 않게 업종을 뺀다
  const sample = path.match(/^\/samples\/(\w+)$/)?.[1] ?? (plan ? "" : picked);
  const query = new URLSearchParams();
  // 앱 페이지에서 누르면 앱 개발 문의다. 홈페이지 업종·플랜은 붙이지 않는다
  if (path.startsWith("/apps")) query.set("kind", "앱");
  else {
    if (name.trim()) query.set("business", name.trim());
    if (sample) query.set("sample", sample);
    if (plan) query.set("plan", plan);
  }
  return (
    <Link href={query.size ? `/contact?${query}` : "/contact"} className={className}>
      {children}
    </Link>
  );
}

// 홈 맨 아래: 위에서 넣은 이름을 다시 불러 준다
export function EndTitle() {
  return <>{useShop().name.trim() || "사장님"},</>;
}
