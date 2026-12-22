import type { ReactNode } from "react";
import { type Skin, widthInEm } from "@/lib/worlds";

// 업종 색과 글꼴을 이 요소 안에서만 쓴다(미리보기 카드). 페이지 틀은 브랜드 색 그대로
export const tint = (skin: Skin) => ({ "--f": skin.f, "--g": skin.g, "--face": skin.font }) as React.CSSProperties;

// 안쪽 페이지의 머리: 브랜드 글꼴로 제목을 크게 쓴다
export function PageTop({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <div className="top wrap">
        <h1 className="face">{title}</h1>
        {children ? <div className="top-lead">{children}</div> : null}
      </div>
    </>
  );
}

// 화면 폭을 한 줄로 가득 채우는 이름(app/site.css .name). 두 줄이면 긴 줄에 맞춘다. 크기는 CSS가 계산한다
export const fill = (lines: string[], em: number) =>
  ({ "--w": Math.max(...lines.map((l) => widthInEm(l, em))).toFixed(2), "--lines": lines.length }) as React.CSSProperties;
