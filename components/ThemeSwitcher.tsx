"use client";

import { useState } from "react";
import { SamplePreview } from "@/components/SamplePreview";
import type { Sample } from "@/lib/samples";
import { type ThemeName, themes } from "@/lib/themes";

// 같은 가게 내용에 분위기(테마)만 바꿔 입혀 보는 체험
export function ThemeSwitcher({ sample }: { sample: Sample }) {
  const [theme, setTheme] = useState<ThemeName>(sample.theme);
  return (
    <div>
      <div role="group" aria-label="분위기 고르기" className="flex flex-wrap gap-2">
        {(Object.keys(themes) as ThemeName[]).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={theme === t}
            onClick={() => setTheme(t)}
            className={`btn btn-dark min-h-11! px-5! ${theme === t ? "" : "bg-transparent! text-ink! btn-line"}`}
          >
            {themes[t].label}
          </button>
        ))}
      </div>
      <SamplePreview sample={{ ...sample, theme }} />
    </div>
  );
}
