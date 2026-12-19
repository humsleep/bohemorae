// 샘플 사이트의 진료시간·예약 현황 계산(components/LiveBlocks.tsx). 화면과 떼어 두어 테스트한다.

// 한국 시각. weekday: 월요일 0 ~ 일요일 6
export function seoul(minute: number) {
  const d = new Date(minute * 60_000 + 9 * 3_600_000);
  const hm = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), date: d.getUTCDate(), weekday: (d.getUTCDay() + 6) % 7, hm };
}

export type Day = [string, string, string]; // [요일, 시작, 끝], 쉬는 날은 시작·끝이 빈 글자

// "HH:MM"끼리는 글자 비교로 시각 비교가 된다. 점심시간 전에 끝나는 날(토요일 등)은 점심시간을 따지지 않는다
export function openStatus(day: Day, hm: string, lunch?: [string, string]) {
  const [, open, close] = day;
  if (!open) return { open: false, text: "오늘은 휴진입니다" };
  if (hm < open) return { open: false, text: `오늘 ${open}부터 진료합니다` };
  if (lunch && close > lunch[1] && hm >= lunch[0] && hm < lunch[1]) return { open: false, text: `점심시간이에요 · ${lunch[1]}부터 진료` };
  if (hm < close) return { open: true, text: `지금 진료 중 · ${close}까지` };
  return { open: false, text: "오늘 진료는 끝났습니다" };
}

// 가상의 예약 현황: 날짜와 객실로 정해지는 값이라 새로 고쳐도 같다. weekday는 월요일 0, 금·토는 대부분 마감
// 7로 나누면 같은 요일끼리 같은 값이 나오니, 곱셈 해시로 날짜와 객실을 섞는다
export const isBooked = (y: number, m: number, d: number, unit: number, weekday: number) => {
  const h = (Math.imul(y * 372 + m * 31 + d + unit * 97, 2654435761) >>> 0) % 10;
  return weekday === 4 || weekday === 5 ? h < 8 : h < 3;
};

