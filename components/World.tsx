import type { ReactNode } from "react";
import { type Skin, widthInEm } from "@/lib/worlds";

// 이 페이지의 색과 큰 글꼴을 정한다. 머리말·꼬리말까지 함께 물들도록 :root에 건다
export function Paint({ skin }: { skin: Skin }) {
  return <style>{`:root{--f:${skin.f};--g:${skin.g};--face:${skin.font}}`}</style>;
}

// 안쪽 페이지의 머리: 색을 칠하고 제목을 크게 쓴다
export function PageTop({ skin, title, children }: { skin: Skin; title: string; children?: ReactNode }) {
  return (
    <>
      <Paint skin={skin} />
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
