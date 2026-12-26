// 문의 폼 입력 검증. 외부 입력은 전부 여기를 거친다. (node --test로 검사: lib/inquiry.test.mjs)

export const domainOptions = ["있음", "없음", "모름"];

export const kinds = ["견적", "앱", "문의"] as const;
export type Kind = (typeof kinds)[number];
export const toKind = (v: unknown): Kind => kinds.find((k) => k === v) ?? "견적";

export type Inquiry = {
  kind: Kind;
  name: string;
  email: string;
  phone: string;
  message: string;
  business: string;
  sample: string;
  plan: string;
  domain: string;
  openDate: string;
};

type Result =
  | { ok: true; data: Inquiry }
  | { ok: false; spam?: true; error: string; field?: string }; // field: 고칠 칸의 name

// 자릿수가 모자란 번호로는 답을 드릴 수 없다. 국내 번호(휴대폰, 02, 지역·070·050, 1588류)와 나라 번호가 붙은 해외 번호만 받는다
function validPhone(v: string) {
  // 02)123-4567, 010.1234.5678, 긴 줄표도 번호만 맞으면 받는다
  if (!/^[\d+()./\s\-‐-―]+$/.test(v)) return false;
  const digits = v.replace(/\D/g, "");
  if (v.startsWith("+") && !digits.startsWith("82")) return digits.length >= 8 && digits.length <= 15;
  const local = digits.replace(/^(00)?820?/, "0"); // 국내 번호는 82로 시작하지 않는다
  return /^(010\d{8}|01[16-9]\d{7,8}|02\d{7,8}|0[3-8]\d{8,10}|1[5-9]\d{6})$/.test(local);
}

// 한 줄 필드: 줄바꿈 제거(메일 제목에 들어가므로)
const line = (v: string | null, max: number) =>
  (v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);

const oneOf = (v: string, allowed: string[]) => (allowed.includes(v) ? v : "");

export function parseInquiry(
  get: (key: string) => string | null,
  allowed: { samples: string[]; plans: string[] },
): Result {
  // 숨김 필드가 채워져 있으면 봇
  if (get("website")) return { ok: false, spam: true, error: "" };

  const kind = toKind(get("kind"));
  const data: Inquiry = {
    kind,
    name: line(get("name"), 40),
    email: line(get("email"), 100),
    phone: line(get("phone"), 20),
    message: (get("message") ?? "").trim().slice(0, 2000),
    business: line(get("business"), 40),
    sample: oneOf(line(get("sample"), 40), allowed.samples),
    plan: oneOf(line(get("plan"), 20), allowed.plans),
    domain: oneOf(line(get("domain"), 10), domainOptions),
    openDate: line(get("openDate"), 20),
  };

  if (!data.name) return { ok: false, error: "이름을 적어 주세요.", field: "name" };
  // 소상공인은 전화가 편하다: 연락처와 이메일 중 하나만 있으면 된다
  if (!data.email && !data.phone) return { ok: false, error: "답변받을 연락처나 이메일 중 하나를 적어 주세요.", field: "phone" };
  // 쉼표·쌍점·세미콜론·꺾쇠·따옴표·괄호는 막는다: 자동 회신 수신자 칸에서 여러 주소나 표시 이름으로 해석될 수 있다
  if (data.email && !/^[^\s@,:;<>"()]+@[^\s@,:;<>"()]+\.[^\s@,:;<>"()]+$/.test(data.email))
    return { ok: false, error: "이메일 주소를 확인해 주세요.", field: "email" };
  if (data.phone && !validPhone(data.phone))
    return { ok: false, error: "연락처 번호가 맞는지 확인해 주세요. 예: 010-1234-5678", field: "phone" };
  if (kind === "견적" && !data.business) return { ok: false, error: "업종을 적어 주세요.", field: "business" };
  if (kind !== "견적" && !data.message) return { ok: false, error: "문의 내용을 적어 주세요.", field: "message" };
  if (get("agree") !== "on")
    return { ok: false, error: "개인정보 수집·이용에 동의해 주세요.", field: "agree" };

  return { ok: true, data };
}

// 검증 실패 때 폼에 되돌려 줄 입력값. 자바스크립트 없이 보낸 폼은 새로 그려지므로 이 값을 defaultValue로 다시 채운다.
// 숨김 필드(website)·동의(agree)는 넣지 않는다: 동의는 다시 받는다
export const keptFields = ["kind", "name", "email", "phone", "message", "business", "sample", "plan", "domain", "openDate"] as const;
export type KeptFields = Partial<Record<(typeof keptFields)[number], string>>;

export function keepFields(get: (key: string) => string | null): KeptFields {
  const out: KeptFields = {};
  for (const k of keptFields) {
    const v = get(k);
    // 빈 값도 남긴다: 지운 칸이 미리 채워 둔 값(예: 홈에서 넣은 상호)으로 되살아나지 않게
    if (v !== null) out[k] = v.slice(0, k === "message" ? 2000 : 100);
  }
  return out;
}

// Gmail 필터가 머리말([견적]·[앱]·[문의])로 분류한다
export const subject = (d: Inquiry) =>
  d.kind === "견적" ? `[견적] ${d.business} / ${d.name}` : `[${d.kind}] ${d.name}`;

export const body = (d: Inquiry, receipt: string) =>
  [
    `접수번호: ${receipt}`,
    `유형: ${d.kind}`,
    `이름: ${d.name}`,
    `이메일: ${d.email || "-"}`,
    `연락처: ${d.phone || "-"}`,
    ...(d.kind === "견적"
      ? [
          `상호·업종: ${d.business}`,
          `원하는 샘플: ${d.sample || "-"}`,
          `희망 플랜: ${d.plan || "-"}`,
          `도메인 보유: ${d.domain || "-"}`,
          `희망 오픈일: ${d.openDate || "-"}`,
        ]
      : []),
    "",
    d.message || "(내용 없음)",
  ].join("\n");
