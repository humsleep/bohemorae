import { Bagel_Fat_One, Black_Han_Sans } from "next/font/google";

// 제목용 웹글꼴. 본문은 원티드 산스(layout.tsx). 한글은 글자 범위별로 쪼개져 있어 쓰인 묶음만 내려받는다.
// 그 묶음 목록(CSS)만 글꼴마다 15~30KB라 다 넣으면 첫 화면이 1초 늦어진다.
// 여기에는 홈 첫 화면과 가격에 쓰는 둘만 두고, 나머지는 components/MoreFonts.tsx가 화면이 뜬 뒤에 받는다.
// next/font는 옵션을 글자 그대로 적어야 해서 줄마다 반복한다
const bagel = Bagel_Fat_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-bagel" });
const blackhan = Black_Han_Sans({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-blackhan" });

export const fontVars = [bagel, blackhan].map((f) => f.variable).join(" ");
