import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileCta } from "@/components/MobileCta";
import { MoreFonts } from "@/components/MoreFonts";
import { Pointer } from "@/components/Pointer";
import "../site.css";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      {/* 키보드로 들어오면 메뉴를 건너 본문으로 바로 간다 */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:font-bold focus:text-paper"
      >
        본문으로 건너뛰기
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <MobileCta />
      <MoreFonts />
      <Pointer />
    </div>
  );
}
