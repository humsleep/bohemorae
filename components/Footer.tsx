import Link from "next/link";
import { site } from "@/lib/site";
import { worlds } from "@/lib/worlds";

const columns = [
  { title: "서비스", links: [["샘플", "/samples"], ["요금", "/pricing"], ["앱", "/apps"], ["소개", "/about"], ["문의", "/contact"]] },
  { title: "업종별 홈페이지", links: Object.entries(worlds).map(([slug, w]) => [w.label, `/samples/${slug}`]), wide: true },
  { title: "약관", links: [["이용약관·환불 규정", "/terms"], ["개인정보처리방침", "/privacy"]] },
];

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
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="font-extrabold">{c.title}</p>
            <ul className={`mt-2 ${c.wide ? "grid grid-cols-3" : "grid grid-cols-3 md:block"}`}>
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {/* 모바일 하단 문의 단추(MobileCta)에 가리지 않게 여백 */}
      <p className="pt-12 pb-28 text-sm md:pb-10">
        상호 {b.company}, 대표 {b.owner}, 사업자등록번호 {b.regNo}, 통신판매업 {b.mailOrderNo}
        <br />
        {b.address}
        <br />© {site.name}
      </p>
    </footer>
  );
}
