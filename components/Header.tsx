import Link from "next/link";
import { ContactLink, Wordmark } from "@/components/Shop";
import { site } from "@/lib/site";

export function Header() {
  return (
    <header className="wrap flex h-(--nav) items-center gap-1 sm:gap-3">
      <Wordmark />
      {/* 휴대폰에서는 마지막 메뉴의 여백이 화면 여백 쪽으로 나가 글자가 오른쪽 선에 맞는다 */}
      <nav aria-label="주 메뉴" className="-mr-2 flex items-center sm:mr-0">
        {site.nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            lang="en"
            // 모바일에서는 문의와 관계가 먼 메뉴를 숨긴다(푸터에 있다)
            className={`min-h-11 items-center px-2 text-[15px] underline-offset-[6px] hover:underline sm:px-4 sm:text-base ${item.mobile ? "flex" : "hidden sm:flex"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <ContactLink className="btn btn-accent hidden! min-h-11! px-5! md:inline-flex!">무료 견적 받기</ContactLink>
    </header>
  );
}
