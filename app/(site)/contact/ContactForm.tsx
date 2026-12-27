"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useShop } from "@/components/Shop";
import { domainOptions, type Kind, toKind } from "@/lib/inquiry";
import { wonText } from "@/lib/personalize";
import { site } from "@/lib/site";
import { submitInquiry } from "./actions";

// text-base: 16px 미만 입력칸은 iOS가 포커스할 때 화면을 확대한다
const input =
  "mt-2 block min-h-13 w-full scroll-mt-28 rounded-xl border-2 border-[#767676] bg-paper px-4 py-3 text-[17px] font-medium placeholder:text-muted hover:border-ink focus:border-ink aria-invalid:border-red-700";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block font-bold">
      {label}
      {hint ? <span className="mt-1 block font-medium text-muted">{hint}</span> : null}
      {children}
    </label>
  );
}

const kindLabels: [Kind, string][] = [
  ["견적", "홈페이지 견적"],
  ["앱", "앱 개발"],
  ["문의", "기타 문의"],
];

export function ContactForm({
  samples,
  plans,
  picked,
  plan,
  kind: kind0,
}: {
  samples: { slug: string; label: string; type: string }[];
  plans: string[];
  picked?: string; // 샘플의 "이 디자인으로 시작"에서 왔을 때 그 샘플
  plan?: string; // 미리 골라 둘 플랜
  kind?: Kind; // 앱 개발 페이지에서 오면 앱 개발이 골라진 채로 연다
}) {
  const [state, action, pending] = useActionState(submitInquiry, { ok: false, message: "" });
  // 자바스크립트가 켜지기 전에 보내면 페이지가 새로 그려진다. 그때 서버가 돌려준 입력값으로 다시 채운다
  const f = state.fields ?? {};
  // 홈 내비게이터에서 답한 것은 다시 묻지 않는다. 상호를 안 정했어도 직접 고른 업종은 적어 둔다
  const shop = useShop();
  const slug = picked ?? shop.picked;
  const type = (slug && shop.more.for === slug && shop.more.trade) || samples.find((s) => s.slug === slug)?.type;
  const mine = shop.name.trim();
  const business = mine ? [mine, type].filter(Boolean).join(", ") : type && shop.picked === slug ? `${type} (상호 미정)` : undefined;
  const { town, item, price } = shop.more;
  const told = [
    town.trim() && `동네: ${town.trim()}`,
    slug === shop.more.for && (item || price).trim() && `대표 품목: ${[item.trim(), wonText(price)].filter(Boolean).join(" ")}`,
  ].filter(Boolean).join("\n");
  const [kind, setKind] = useState(picked || plan ? "견적" : toKind(f.kind ?? kind0));
  // 서버가 짚어 준 칸으로 옮긴다: 작은 휴대폰에서는 고칠 칸이 화면 밖에 있다
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const el = state.field ? form.current?.elements.namedItem(state.field) : null;
    if (el instanceof HTMLElement) el.focus();
  }, [state]);
  // 유형마다 다른 칸의 오류는 유형을 바꾸면 거둔다
  const wrong = ["business", "message"].includes(state.field ?? "") && f.kind !== kind ? undefined : state.field;
  const bad = (name: string) =>
    wrong === name ? { "aria-invalid": true, "aria-describedby": "contact-error" } : {};
  const error = (...names: string[]) =>
    wrong && names.includes(wrong) ? (
      <p id="contact-error" role="alert" className="mt-2 font-bold text-red-700">
        {state.message}
      </p>
    ) : null;

  if (state.ok)
    return (
      <div role="status" className="rounded-2xl border-2 border-ink p-6">
        <p className="text-xl font-bold">{state.message}</p>
        {site.kakaoChannelUrl && (
          <p className="mt-3 text-muted">
            급하시면{" "}
            <a href={site.kakaoChannelUrl} className="link font-bold text-ink">
              카카오톡
            </a>
            으로 접수번호를 알려 주세요.
          </p>
        )}
      </div>
    );

  return (
    <form
      ref={form}
      action={action}
      // action만 쓰면 오류로 돌아왔을 때 React가 입력한 내용을 지운다
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-6"
    >
      {picked || plan ? (
        <input type="hidden" name="kind" value="견적" />
      ) : (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 font-bold">문의 유형</legend>
          {kindLabels.map(([value, label]) => (
            <label
              key={value}
              className={`inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-ink px-5 font-bold has-focus-visible:outline-3 has-focus-visible:outline-ink has-focus-visible:outline-offset-3 ${
                kind === value ? "bg-ink text-paper" : ""
              }`}
            >
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </fieldset>
      )}

      {kind === "견적" && (
        <div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="상호·업종 *">
              <input name="business" required maxLength={40} defaultValue={f.business ?? business} placeholder="예: 달목 커피, 카페" className={input} {...bad("business")} />
            </Field>
            {picked ? (
              <input type="hidden" name="sample" value={picked} />
            ) : (
              <Field label="원하는 샘플">
                <select name="sample" defaultValue={f.sample ?? shop.picked} className={input}>
                  <option value="">아직 못 골랐어요</option>
                  {samples.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="희망 플랜">
              <select name="plan" defaultValue={f.plan ?? plan ?? ""} className={input}>
                <option value="">상담 후 결정</option>
                {plans.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </Field>
          </div>
          {error("business")}
        </div>
      )}

      <div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="이름 *">
            <input name="name" defaultValue={f.name} required maxLength={40} autoComplete="name" className={input} {...bad("name")} />
          </Field>
          <Field label="연락처">
            <input
              name="phone"
              defaultValue={f.phone}
              type="tel"
              inputMode="tel"
              maxLength={20}
              autoComplete="tel"
              placeholder="010-0000-0000"
              className={input}
              {...bad("phone")}
            />
          </Field>
          <Field label="이메일">
            <input name="email" defaultValue={f.email} type="email" maxLength={100} autoComplete="email" className={input} {...bad("email")} />
          </Field>
        </div>
        <p className="mt-2 text-muted">연락처와 이메일 중 하나만 적어도 됩니다.</p>
        {error("name", "phone", "email")}
      </div>

      {kind === "견적" && (
        <details open={Boolean(f.domain || f.openDate)} className="rounded-xl border-2 border-line px-4">
          <summary className="flex min-h-13 cursor-pointer items-center font-bold">
            더 알려주실 것 (선택)
          </summary>
          <div className="grid gap-5 pb-4 sm:grid-cols-2">
            <Field label="도메인 보유 여부">
              <select name="domain" defaultValue={f.domain ?? ""} className={input}>
                <option value="">선택</option>
                {domainOptions.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field label="희망 오픈일">
              <input name="openDate" defaultValue={f.openDate} type="date" className={input} />
            </Field>
          </div>
        </details>
      )}

      <div>
        <Field
          label={kind === "견적" ? "남기실 말 (선택)" : kind === "앱" ? "어떤 앱인가요? *" : "문의 내용 *"}
          hint={
            kind === "앱"
              ? "만들고 싶은 기능, 아이폰과 안드로이드 중 필요한 쪽, 생각하신 예산과 시기를 아는 만큼만 적어 주세요."
              : undefined
          }
        >
          <textarea name="message" defaultValue={f.message ?? (kind === "견적" ? told : undefined)} rows={kind === "앱" ? 6 : 4} maxLength={2000} required={kind !== "견적"} className={input} {...bad("message")} />
        </Field>
        {error("message")}
      </div>

      {/* 스팸 방지용 숨김 필드. 사람은 채우지 않는다 */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="agree" required className="mt-0.5 size-6 shrink-0 accent-ink" {...bad("agree")} />
          <span>
            <b>개인정보 수집·이용에 동의합니다 *</b>
          </span>
        </label>
        {error("agree")}
        <p className="mt-2 text-sm text-muted">
          문의 답변, 견적 안내, 계약 진행에 씁니다. 필수 항목은 문의 유형, 이름, 연락처 또는 이메일,{" "}
          {kind === "견적" ? "상호·업종이고, 선택 항목은 원하는 샘플, 희망 플랜, 도메인 보유 여부, 희망 오픈일, 남기실 말입니다" : "문의 내용입니다"}.{" "}
          <b className="text-ink">문의 처리 완료 후 1년 동안 보관합니다.</b> 동의하지 않으셔도 되지만, 그러면 문의를 접수할 수 없습니다.
          {kind === "견적" ? " 선택 항목은 비워도 접수됩니다." : ""}{" "}
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
        </p>
      </div>

      {state.message && !state.field && (
        <p role="alert" className="font-medium text-red-700">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn btn-accent min-h-15! w-full text-lg disabled:opacity-60"
      >
        {pending ? "보내는 중..." : kind === "견적" ? "견적 받아보기" : "문의 보내기"}
      </button>
    </form>
  );
}
