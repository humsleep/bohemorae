"use client";

import { useSyncExternalStore } from "react";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { type Day, isBooked, openStatus, seoul } from "@/lib/hours";

// 방문한 날짜·시각에 따라 바뀌는 샘플 조각. 서버에서는 시각을 모르니 날짜 표시 없이 그리고, 브라우저에서 채운다.
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};
const useMinute = () =>
  useSyncExternalStore(subscribe, () => Math.floor(Date.now() / 60_000), () => null);

// 요일별 진료시간표. 오늘 줄을 강조하고 지금 진료 중인지 알려 준다
export function Timetable({ days, lunch, note }: { days: Day[]; lunch?: [string, string]; note?: string }) {
  const minute = useMinute();
  const now = minute === null ? null : seoul(minute);
  const status = now && days[now.weekday] ? openStatus(days[now.weekday], now.hm, lunch) : null;
  const pmFrom = lunch?.[0] ?? "12:00"; // 점심시간이 시작된 뒤까지 열면 오후 진료(토요일 09:30~14:00도 오후로)
  // 진료는 채운 점, 진료 안 함은 빈 원. 색만으로 구분하지 않게 모양을 다르게 둔다
  const mark = (on: boolean) =>
    on ? (
      <StatusDot variant="accent" label="진료" />
    ) : (
      <>
        <span aria-hidden className="inline-block size-2 rounded-full border border-muted align-middle" />
        <span className="sr-only">진료 안 함</span>
      </>
    );
  return (
    <div className="mt-8">
      <p aria-live="polite" className="min-h-8">
        {status && (
          <span className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold ${status.open ? "bg-brand text-brand-ink" : "bg-surface text-ink"}`}>
            <StatusDot variant={status.open ? "success" : "neutral"} label="" isPulsing={status.open} aria-hidden />
            {status.text}
          </span>
        )}
      </p>
      <div className="mt-4 border-t-2 border-ink">
        <Table density="compact" dividers="rows">
          <TableHeader>
            <TableRow isHeaderRow>
              <TableHeaderCell scope="col">요일</TableHeaderCell>
              <TableHeaderCell scope="col">오전</TableHeaderCell>
              <TableHeaderCell scope="col">오후</TableHeaderCell>
              <TableHeaderCell scope="col">야간</TableHeaderCell>
              <TableHeaderCell scope="col">진료 시간</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {days.map((d, i) => {
              const [name, open, close] = d;
              const today = now?.weekday === i;
              return (
                <TableRow key={name} aria-current={today ? "date" : undefined} className={today ? "bg-surface font-semibold" : undefined}>
                  <TableCell scope="row" className="whitespace-nowrap">
                    {name}
                    {today && <span className="ml-2 text-xs text-accent">오늘</span>}
                  </TableCell>
                  <TableCell>{mark(!!open && open < "12:00")}</TableCell>
                  <TableCell>{mark(!!open && close > pmFrom)}</TableCell>
                  <TableCell>{mark(!!open && close > "19:00")}</TableCell>
                  <TableCell>
                    <span className="whitespace-nowrap">{open ? `${open} ~ ${close}` : "휴진"}</span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {(lunch || note) && (
        <p className="mt-4 text-sm text-muted">
          {lunch && `점심시간 ${lunch[0]} ~ ${lunch[1]}`}
          {lunch && note && " · "}
          {note}
        </p>
      )}
    </div>
  );
}

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];

// 주간 수업표. 오늘 요일 열을 칠하고, 빈 칸은 화면 읽기 프로그램에 "수업 없음"으로 읽힌다
export function ClassTable({ days, rows, note }: { days: string[]; rows: string[][]; note?: string }) {
  const minute = useMinute();
  const today = minute === null ? null : WEEK[(seoul(minute).weekday + 1) % 7]; // seoul().weekday는 월요일이 0
  const on = (d: string) => (d === today ? "bg-surface" : undefined);
  return (
    <div className="mt-8">
      <div className="border-t-2 border-ink">
        <Table density="compact" dividers="rows">
          <TableHeader>
            <TableRow isHeaderRow>
              <TableHeaderCell scope="col" className="px-1 py-2">
                시간
              </TableHeaderCell>
              {days.map((d) => (
                <TableHeaderCell key={d} scope="col" aria-current={d === today ? "date" : undefined} className={`px-1 py-2 text-center ${on(d) ?? ""}`}>
                  {d}
                  {d === today && <span className="sr-only">(오늘)</span>}
                </TableHeaderCell>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([time, ...cells]) => (
              <TableRow key={time}>
                <TableCell scope="row" className="px-1 py-3 whitespace-nowrap tabular-nums">
                  {time}
                </TableCell>
                {cells.map((c, i) => (
                  <TableCell key={days[i]} className={`px-1 py-3 text-center text-sm ${on(days[i]) ?? ""}`}>
                    {c || <span className="sr-only">수업 없음</span>}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {note && <p className="mt-4 text-sm text-muted">{note}</p>}
    </div>
  );
}

// 이번 주 일요일부터 5주 달력에 객실마다 예약 가능(○)·마감(×)을 표시한다. 월말에도 앞으로 4주는 늘 보인다
export function BookingCalendar({ units, note }: { units: string[]; note: string }) {
  const minute = useMinute();
  const now = minute === null ? null : seoul(minute);
  const short = units.map((u) => u.split(" ")[0]);
  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-display text-xl font-bold">{now ? `${now.month + 1}월 ${now.date}일부터 4주` : " "}</p>
        <p className="text-sm text-muted">○ 예약 가능 · × 마감</p>
      </div>
      <Weeks now={now} units={units} short={short} />
      <p className="mt-4 text-sm text-muted">{note}</p>
    </div>
  );
}

const DAY = 86_400_000;

// 7칸 달력은 표(요일 머리줄 + 주마다 한 줄)로 그린다. Astryx 칸 여백은 휴대폰 폭에 넘쳐서 Tailwind로 줄인다
const CELL = "min-h-16 px-0.5 py-2 text-center align-top";
const weekHead = (
  <TableHeader>
    <TableRow isHeaderRow>
      {WEEK.map((w) => (
        <TableHeaderCell key={w} scope="col" className="px-0.5 py-2 text-center text-sm font-normal text-muted">
          {w}
        </TableHeaderCell>
      ))}
    </TableRow>
  </TableHeader>
);
const weeksOf = <T,>(list: T[]) => Array.from({ length: list.length / 7 }, (_, w) => list.slice(w * 7, w * 7 + 7));

// 서버에서는 날짜를 모르니 같은 높이의 빈 칸만 그려 둔다(날짜가 채워질 때 화면이 밀리지 않게)
function Weeks({ now, units, short }: { now: ReturnType<typeof seoul> | null; units: string[]; short: string[] }) {
  if (!now)
    return (
      <div aria-hidden className="mt-4 border-t-2 border-ink">
        <Table dividers="rows">
          {weekHead}
          <TableBody>
            {weeksOf(Array.from({ length: 35 }, (_, i) => i)).map((week) => (
              <TableRow key={week[0]}>
                {week.map((i) => (
                  <TableCell key={i} className={CELL}>
                    {" "}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  const today = Date.UTC(now.year, now.month, now.date);
  const sunday = today - ((now.weekday + 1) % 7) * DAY;
  const days = Array.from({ length: 35 }, (_, k) => new Date(sunday + k * DAY));
  return (
    <div className="mt-4 border-t-2 border-ink">
      <Table dividers="rows">
        {weekHead}
        <TableBody>
          {weeksOf(days).map((week) => (
            <TableRow key={week[0].getTime()}>
              {week.map((dt) => {
                const t = dt.getTime();
                const [m, d, sun] = [dt.getUTCMonth(), dt.getUTCDate(), dt.getUTCDay() === 0];
                const past = t < today;
                const isToday = t === today;
                const booked = units.map((_, u) => isBooked(dt.getUTCFullYear(), m, d, u, (dt.getUTCDay() + 6) % 7));
                const label = `${m + 1}월 ${d}일 ${WEEK[dt.getUTCDay()]}요일${isToday ? "(오늘)" : ""} ` + (past ? "지난 날짜" : units.map((u, k) => `${u} ${booked[k] ? "마감" : "예약 가능"}`).join(", "));
                return (
                  <TableCell key={t} aria-current={isToday ? "date" : undefined} className={`${CELL} ${isToday ? "bg-surface" : ""} ${past ? "text-muted opacity-50" : ""}`}>
                    <span className="sr-only">{label}</span>
                    <span aria-hidden className={`text-sm ${isToday ? "font-bold text-accent" : sun ? "text-accent" : ""}`}>
                      {d === 1 ? `${m + 1}/${d}` : d}
                    </span>
                    {!past && (
                      <span aria-hidden className="mt-1 flex flex-col text-[11px] leading-tight whitespace-nowrap sm:text-xs">
                        {short.map((s, k) => (
                          <span key={k} className={booked[k] ? "text-muted" : "font-semibold text-brand"}>
                            {s}
                            {/* 320px에서 일곱 칸이 들어가게 좁은 화면은 띄어쓰기 없이 */}
                            <span className="sm:ml-1">{booked[k] ? "×" : "○"}</span>
                          </span>
                        ))}
                      </span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
