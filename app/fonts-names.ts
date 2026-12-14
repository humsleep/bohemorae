import { Gasoek_One, Gugi, Jua, Orbit, Song_Myung } from "next/font/google";

// 업종별 큰 이름에 쓰는 글꼴(lib/worlds.ts)
const gasoek = Gasoek_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-gasoek" });
const song = Song_Myung({ display: "swap", weight: "400", variable: "--font-song" });
const gugi = Gugi({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-gugi" });
const orbit = Orbit({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-orbit" });
const jua = Jua({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-jua" });

export const nameFontVars = [gasoek, song, gugi, orbit, jua].map((f) => f.variable).join(" ");
