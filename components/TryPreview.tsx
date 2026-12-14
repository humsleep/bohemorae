"use client";

import { SamplePreview } from "@/components/SamplePreview";
import { useShop } from "@/components/Shop";
import type { Sample } from "@/lib/samples";

// 실제 샘플 사이트에 내 가게 이름을 넣어 본다. 같은 폼으로 견적 문의까지 이어진다
export function TryPreview({ sample }: { sample: Sample }) {
  const { name, setName } = useShop();
  return (
    <form action="/contact">
      <input type="hidden" name="sample" value={sample.slug} />
      <label htmlFor="try-name" className="font-bold">
        가게 이름을 넣으면 아래 화면이 바뀝니다
      </label>
      <div className="field max-w-full">
        <input
          id="try-name"
          name="business"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          autoComplete="organization"
          placeholder={sample.name}
        />
        <button type="submit" className="btn">
          무료 견적 받기
        </button>
      </div>
      <SamplePreview sample={{ ...sample, name: name.trim() || sample.name }} />
    </form>
  );
}
