import Link from "next/link";
import { site } from "@/lib/site";
import { worlds } from "@/lib/worlds";

// 업종 링크 앞의 점: 그 업종의 두 색 가운데 더 선명한 쪽
const chroma = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return Math.max(...c) - Math.min(...c);
};

const menu = [...site.nav.map((n) => [n.label, n.href]), ["Contact", "/contact"]];
const legal = [["이용약관·환불 규정", "/terms"], ["개인정보처리방침", "/privacy"]];
const item = "inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline";

export function Footer() {
  const b = site.business;
  return (
    <footer className="wrap pt-14 text-[15px]">
      <div className="grid gap-10 border-t-2 border-current pt-10 md:grid-cols-[1.3fr_0.7fr_2fr_1fr]">
        <div>
          <p className="max-w-xs text-lg font-bold">{site.description}</p>
          <a href={`mailto:${site.email}`} className="link mt-4 inline-block py-2">
            {site.email}
          </a>
        </div>
        <nav aria-label="메뉴">
          <p lang="en" className="font-extrabold">Menu</p>
          <ul className="mt-2 grid grid-cols-3 md:block">
            {menu.map(([label, href]) => (
              <li key={href}>
                <Link href={href} lang="en" className={item}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="업종별 홈페이지">
          <p lang="en" className="font-extrabold">Industries</p>
          <ul className="mt-2 grid grid-cols-3">
            {Object.entries(worlds).map(([slug, w]) => (
              <li key={slug}>
                <Link
                  href={`/samples/${slug}`}
                  className={`dot ${item}`}
                  style={{ "--dot": chroma(w.f) >= chroma(w.g) ? w.f : w.g } as React.CSSProperties}
                >
                  {w.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="약관">
          <p lang="en" className="font-extrabold">Legal</p>
          <ul className="mt-2 grid grid-cols-3 md:block">
            {legal.map(([label, href]) => (
              <li key={href} className="col-span-3">
                <Link href={href} className={item}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p lang="en" aria-hidden className="sign mt-12">
        {site.name} Studio
      </p>
      {/* 모바일 하단 문의 단추(MobileCta)에 가리지 않게 여백 */}
      <p className="pt-6 pb-28 text-sm md:pb-10">
        상호 {b.company}, 대표 {b.owner}, 사업자등록번호 {b.regNo}, 통신판매업 {b.mailOrderNo}
        <br />
        {b.address}
        <br />© {site.name} Studio
      </p>
    </footer>
  );
}
