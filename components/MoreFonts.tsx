"use client";

import { useEffect } from "react";

// 첫 화면에 없어도 되는 글꼴 목록은 화면이 뜬 뒤에 받는다(app/fonts.ts). 받기 전에는 본문 글꼴로 보인다
export function MoreFonts() {
  useEffect(() => {
    Promise.all([import("@/app/fonts-names"), import("@/app/fonts-samples")]).then(
      ([a, b]) => document.documentElement.classList.add(...`${a.nameFontVars} ${b.sampleFontVars}`.split(" ")),
      () => {}, // 못 받아도 본문 글꼴로 읽힌다
    );
  }, []);
  return null;
}
