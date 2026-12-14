import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileCta } from "@/components/MobileCta";
import { MoreFonts } from "@/components/MoreFonts";
import { ShopProvider } from "@/components/Shop";
import "../site.css";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <ShopProvider>
      <div className="site">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileCta />
        <MoreFonts />
      </div>
    </ShopProvider>
  );
}
