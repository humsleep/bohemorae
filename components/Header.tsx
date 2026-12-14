import Link from "next/link";
import { ContactLink } from "@/components/Shop";
import { site } from "@/lib/site";

export function Header() {
  return (
    <header className="wrap flex h-(--nav) items-center gap-1 sm:gap-3">
      <Link href="/" className="mr-auto flex min-h-11 items-center text-[22px] font-extrabold tracking-[-0.04em]">
        {site.nameKo}
      </Link>
      <nav aria-label="주 메뉴" className="flex items-center">
        {site.nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            // 모바일에서는 문의와 관계가 먼 메뉴를 숨긴다(푸터에 있다)
            className={`min-h-11 items-center px-2 underline-offset-[6px] hover:underline sm:px-4 ${item.mobile ? "flex" : "hidden sm:flex"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <ContactLink className="btn btn-line hidden! min-h-11! px-5! md:inline-flex!">무료 견적 받기</ContactLink>
    </header>
  );
}
