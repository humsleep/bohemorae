import type { Sample } from "@/lib/samples";

// 홈 내비게이터에서 답한 것. 빈 칸은 샘플의 예시 값을 그대로 쓴다
export type Answers = { name: string; town: string; item: string; price: string };

// [받침 있을 때, 없을 때]
const pairs = [["은", "는"], ["이", "가"], ["을", "를"], ["과", "와"], ["으로", "로"]];

// 마지막 글자의 소리. 영문 b·c·e·g·k·p·t와 한자·가나는 읽는 법이 단어마다 달라 모름("?")으로 두고 "은(는)"으로 쓴다
function ending(word: string): "받침" | "ㄹ" | "없음" | "?" {
  const w = word.toLowerCase().replace(/[^\p{L}\p{N}]+$/u, "");
  const c = w.slice(-1);
  if (/[가-힣]/.test(c)) {
    const jong = (c.charCodeAt(0) - 0xac00) % 28;
    return jong === 0 ? "없음" : jong === 8 ? "ㄹ" : "받침";
  }
  if (/[0-9]/.test(c)) return /[178]/.test(c) ? "ㄹ" : /[036]/.test(c) ? "받침" : "없음";
  if (/[mn]$|ng$/.test(w)) return "받침";
  return c === "l" ? "ㄹ" : /[adfhijoqrsu-z]/.test(c) ? "없음" : "?";
}

// josa("행복분식", "는") → "은"
export function josa(word: string, particle: string) {
  const pair = pairs.find((p) => p.includes(particle));
  if (!pair) return particle;
  const [on, off] = pair;
  const end = ending(word);
  if (end === "?") return on === "으로" ? "(으)로" : `${on}(${off})`;
  return end === "받침" || (end === "ㄹ" && on !== "으로") ? on : off;
}

// "4000" → "4,000원". 숫자가 아니면 적은 그대로
export const wonText = (v: string) => {
  const n = v.replace(/,/g, "").trim();
  return /^\d{1,9}$/.test(n) ? `${Number(n).toLocaleString("ko-KR")}원` : v.trim();
};

// 샘플에 내 답을 끼워 넣는다. 원본은 바꾸지 않는다
export function personalize(sample: Sample, answers: Answers): Sample {
  const mine = answers.name.trim();
  const town = answers.town.trim();
  const item = answers.item.trim();
  const price = wonText(answers.price);
  const old = sample.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`${old}(?:(은|는|이|가|을|를|과|와|으로|로)(?![가-힣]))?`, "g");
  const s: Sample = JSON.parse(JSON.stringify(sample), (_, v) =>
    mine && typeof v === "string" ? v.replace(re, (_all, p?: string) => mine + (p ? josa(mine, p) : "")) : v,
  );
  for (const sec of s.sections) {
    // 실제 상호 밑에 지어낸 후기를 두지 않는다
    if (sec.kind === "reviews" && mine)
      sec.items = [
        ["손님 후기가 들어갈 자리입니다.", "실제로 받은 후기만 넣습니다"],
        ["후기가 아직 없으면 이 칸은 빼도 됩니다.", "나중에 넣을 수 있습니다"],
      ];
    // 실제 동네에 가상 도로명이 붙으면 진짜 주소처럼 보인다
    if (sec.kind === "info" && town) sec.address = `${town} (자세한 주소가 들어갈 자리)`;
  }
  const dishes = s.sections.find((x) => x.kind === "dishes");
  if (dishes && (item || price)) {
    const [first, ...rest] = dishes.items;
    const was = first.name;
    // 사진과 딱지는 원래 메뉴 이야기라 뺀다. 사진이 없으면 이름을 크게 쓴 색 칸이 나온다
    dishes.items = [
      item ? { name: item, price: price || "가격", desc: "설명과 사진이 들어갈 자리입니다." } : { ...first, price },
      ...rest.filter((d) => d.name !== item),
    ];
    const menu = s.sections.find((x) => x.kind === "prices");
    const group = menu?.groups.find((g) => g.items.some(([n]) => n === was));
    if (group) group.items = group.items.filter(([n]) => n === was || n !== item).map((row) => (row[0] === was ? [item || was, price || "가격"] : row));
  }
  return s;
}
