"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ContactLink } from "@/components/Shop";
import { site } from "@/lib/site";

const onScroll = (change: () => void) => {
  addEventListener("scroll", change, { passive: true });
  return () => removeEventListener("scroll", change);
};

// 모바일 하단 문의 단추. 첫 화면의 입력칸을 가리지 않게 조금 내려온 뒤 나온다. 문의 페이지에서는 폼과 겹쳐서 숨긴다.
// 홈에서는 내비게이터(.ask)를 지난 뒤에 나온다: 그 안에 문의 버튼이 따로 있다
export function MobileCta() {
  const past = useSyncExternalStore(
    onScroll,
    () => scrollY > (document.querySelector<HTMLElement>(".ask")?.offsetHeight ?? innerHeight * 0.7),
    () => false,
  );
  const hidden = usePathname() === "/contact" || !past;
  if (hidden) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      {site.kakaoChannelUrl ? (
        <a href={site.kakaoChannelUrl} className="btn flex-1 bg-[#fee500]! text-[#191919]! focus-visible:-outline-offset-6! focus-visible:outline-ink!">
          카톡 문의
        </a>
      ) : null}
      <ContactLink className="btn btn-accent flex-[1.4] focus-visible:-outline-offset-6! focus-visible:outline-paper!">무료 견적 받기</ContactLink>
    </div>
  );
}
