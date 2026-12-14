import { Gowun_Batang, Hahmlet, IBM_Plex_Sans_KR, Nanum_Myeongjo } from "next/font/google";

// 샘플 사이트의 제목 글꼴(lib/themes.ts)
const hahmlet = Hahmlet({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-hahmlet" });
const gowun = Gowun_Batang({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "700"], variable: "--font-gowun" });
const myeongjo = Nanum_Myeongjo({ subsets: ["latin"], display: "swap", preload: false, weight: ["700", "800"], variable: "--font-myeongjo" });
const plex = IBM_Plex_Sans_KR({ subsets: ["latin"], display: "swap", preload: false, weight: ["500", "700"], variable: "--font-plex" });

export const sampleFontVars = [hahmlet, gowun, myeongjo, plex].map((f) => f.variable).join(" ");
