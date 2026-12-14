import {
  Bagel_Fat_One, Black_Han_Sans, Gasoek_One, Gowun_Batang, Gugi, Hahmlet, IBM_Plex_Sans_KR, Jua, Nanum_Myeongjo, Orbit, Song_Myung,
} from "next/font/google";

// 제목용 웹글꼴. 본문은 원티드 산스(layout.tsx). 한글은 글자 범위별로 쪼개져 있어 쓰인 묶음만 내려받는다.
// 샘플 테마는 --font-display로(lib/themes.ts), 브랜드 사이트는 업종별 큰 이름에(lib/worlds.ts) 골라 쓴다.
// next/font는 옵션을 글자 그대로 적어야 해서 줄마다 반복한다
const hahmlet = Hahmlet({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-hahmlet" });
const gowun = Gowun_Batang({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "700"], variable: "--font-gowun" });
const myeongjo = Nanum_Myeongjo({ subsets: ["latin"], display: "swap", preload: false, weight: ["700", "800"], variable: "--font-myeongjo" });
const blackhan = Black_Han_Sans({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-blackhan" });
const plex = IBM_Plex_Sans_KR({ subsets: ["latin"], display: "swap", preload: false, weight: ["500", "700"], variable: "--font-plex" });
const bagel = Bagel_Fat_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-bagel" });
const gasoek = Gasoek_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-gasoek" });
const song = Song_Myung({ display: "swap", weight: "400", variable: "--font-song" });
const gugi = Gugi({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-gugi" });
const orbit = Orbit({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-orbit" });
const jua = Jua({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-jua" });

export const fontVars = [hahmlet, gowun, myeongjo, blackhan, plex, bagel, gasoek, song, gugi, orbit, jua].map((f) => f.variable).join(" ");
