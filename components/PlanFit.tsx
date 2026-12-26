"use client";

import { useShop } from "@/components/Shop";
import { PlanCard } from "@/components/ui";
import { plans } from "@/lib/pricing";

// 홈 요금: 세 플랜을 한 화면에 나란히. 위에서 업종을 골랐으면 그 화면의 플랜에 한 줄을 붙인다
export function PlanTrio({ fits }: { fits: Record<string, number> }) {
  const { picked } = useShop();
  // 주소는 누구나 고칠 수 있다: 목록에 있는 업종만 본다
  const mine = Object.hasOwn(fits, picked) ? fits[picked] : -1;
  return (
    <div className="mt-[clamp(28px,3.6vw,56px)] grid gap-4 lg:grid-cols-3">
      {plans.map((p, i) => (
        <PlanCard key={p.name} index={i} brief note={i === mine ? "지금 보신 화면의 플랜" : undefined} />
      ))}
    </div>
  );
}
