"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { domainOptions } from "@/lib/inquiry";
import { site } from "@/lib/site";
import { submitInquiry } from "./actions";

// text-base: 16px 미만 입력칸은 iOS가 포커스할 때 화면을 확대한다
const input =
  "mt-2 block min-h-13 w-full rounded-xl border-2 border-[#767676] bg-paper px-4 py-3 text-[17px] font-medium hover:border-ink focus:border-ink";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block font-bold">
      {label}
      {children}
    </label>
  );
}

export function ContactForm({
  samples,
  plans,
  picked,
  plan,
  business,
  kind: kind0,
}: {
  samples: { slug: string; label: string }[];
  plans: string[];
  picked?: string; // 샘플의 "이 디자인으로 시작"에서 왔을 때 그 샘플
  plan?: string; // 미리 골라 둘 플랜
  business?: string; // 홈 첫 화면에서 넣어 본 가게 이름
  kind?: "문의"; // 앱 개발 페이지에서 오면 기타 문의가 골라진 채로 연다
}) {
  const [state, action, pending] = useActionState(submitInquiry, { ok: false, message: "" });
  // 자바스크립트가 켜지기 전에 보내면 페이지가 새로 그려진다. 그때 서버가 돌려준 입력값으로 다시 채운다
  const f = state.fields ?? {};
  const [kind, setKind] = useState((f.kind ?? kind0) === "문의" ? "문의" : "견적");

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
        <fieldset className="flex gap-2">
          <legend className="mb-2 font-bold">문의 유형</legend>
          {[
            ["견적", "견적 문의"],
            ["문의", "기타 문의"],
          ].map(([value, label]) => (
            <label
              key={value}
              className={`inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-ink px-6 font-bold has-focus-visible:outline-3 has-focus-visible:outline-ink has-focus-visible:outline-offset-3 ${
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
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="상호·업종 *">
            <input name="business" required maxLength={40} defaultValue={f.business ?? business} placeholder="예: 달목 커피, 카페" className={input} />
          </Field>
          {picked ? (
            <input type="hidden" name="sample" value={picked} />
          ) : (
            <Field label="원하는 샘플">
              <select name="sample" defaultValue={f.sample ?? ""} className={input}>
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
      )}

      <div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="이름 *">
            <input name="name" defaultValue={f.name} required maxLength={40} autoComplete="name" className={input} />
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
            />
          </Field>
          <Field label="이메일">
            <input name="email" defaultValue={f.email} type="email" maxLength={100} autoComplete="email" className={input} />
          </Field>
        </div>
        <p className="mt-2 text-muted">연락처와 이메일 중 하나만 적어도 됩니다.</p>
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

      <Field label={kind === "견적" ? "남기실 말 (선택)" : "문의 내용 *"}>
        <textarea name="message" defaultValue={f.message} rows={4} maxLength={2000} required={kind === "문의"} className={input} />
      </Field>

      {/* 스팸 방지용 숨김 필드. 사람은 채우지 않는다 */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" name="agree" required className="mt-0.5 size-6 shrink-0 accent-ink" />
        <span>
          문의 답변을 위한 개인정보(이름, 연락처, 이메일) 수집·이용에 동의합니다.{" "}
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
        </span>
      </label>

      {state.message && (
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
