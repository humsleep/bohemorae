import type { Metadata } from "next";
import { site } from "@/lib/site";
// 본문·제목 글꼴: 원티드 산스(SIL OFL 1.1, 상업적 사용 가능). 글자 범위별로 쪼개져 쓰인 묶음만 내려받는다
import "wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css";
import "./globals.css";
import { ShopProvider } from "@/components/Shop";
import { fontVars } from "./fonts";
import { Providers } from "./providers";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // 이름을 모르는 사람이 검색하는 말을 앞에 두고, 한글 이름으로 찾는 사람도 들어오게 이름은 둘 다 적는다
  title: { default: `소상공인 홈페이지 제작, 월 관리형 | ${site.nameKo} ${site.name}`, template: `%s | ${site.name} ${site.nameKo}` },
  description: `${site.description} ${site.nameKo}(${site.name} Studio).`,
  openGraph: { siteName: `${site.name} ${site.nameKo}`, locale: "ko_KR", type: "website" },
  // 네이버 서치어드바이저·구글 서치콘솔의 소유 확인 값. 환경변수가 없으면 태그를 만들지 않는다
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.NAVER_SITE_VERIFICATION ? { "naver-site-verification": process.env.NAVER_SITE_VERIFICATION } : undefined,
  },
};

// 헤더·푸터는 (site)/layout.tsx에 있다. 데모(/demo)는 고객 사이트처럼 보여야 해서 여기엔 두지 않는다.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" data-theme="light" className={`h-full antialiased ${fontVars}`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          {/* 샘플 데모를 보고 돌아와도 답한 것이 남게 맨 바깥에 둔다 */}
          <ShopProvider>{children}</ShopProvider>
        </Providers>
      </body>
    </html>
  );
}
