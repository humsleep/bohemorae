import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MoreFonts } from "@/components/MoreFonts";
import { ShopProvider } from "@/components/Shop";
import { PageTop } from "@/components/World";
import { pages } from "@/lib/worlds";
import "./site.css";

export default function NotFound() {
  return (
    <ShopProvider>
      <div className="site">
        <Header />
        <main className="flex-1">
          <PageTop skin={pages.legal} title="없는 페이지">
            주소가 바뀌었거나 없는 페이지입니다.
          </PageTop>
          <div className="wrap flex flex-wrap gap-3 pb-20">
            <Link href="/" className="btn">
              홈으로
            </Link>
            <Link href="/samples" className="btn btn-line">
              샘플 보기
            </Link>
          </div>
        </main>
        <Footer />
        <MoreFonts />
      </div>
    </ShopProvider>
  );
}
