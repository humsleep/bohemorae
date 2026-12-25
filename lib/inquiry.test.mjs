import assert from "node:assert/strict";
import { test } from "node:test";
import { keepFields, parseInquiry, subject, toKind } from "./inquiry.ts";

const allowed = { samples: ["cafe"], plans: ["라이트"] };
const parse = (o) => parseInquiry((k) => o[k] ?? null, allowed);
const base = { kind: "견적", name: "홍길동", email: "a@b.co", business: "카페", agree: "on" };

test("정상 견적 문의", () => {
  const r = parse({ ...base, sample: "cafe", plan: "라이트" });
  assert.equal(r.ok, true);
  assert.equal(subject(r.data), "[견적] 카페 / 홍길동");
});

test("허용 목록에 없는 샘플·플랜은 버린다", () => {
  const r = parse({ ...base, sample: "../etc", plan: "무료" });
  assert.equal(r.data.sample, "");
  assert.equal(r.data.plan, "");
});

test("제목에 줄바꿈이 들어가지 않는다", () => {
  const r = parse({ ...base, name: "홍\r\nBcc: x@y.z" });
  assert.ok(!subject(r.data).includes("\n"));
});

test("필수값·동의·이메일 형식", () => {
  assert.equal(parse({ ...base, email: "nope" }).ok, false);
  assert.equal(parse({ ...base, email: "" }).ok, false); // 연락 수단 없음
  assert.equal(parse({ ...base, email: "", phone: "010-1234-5678" }).ok, true);
  assert.equal(parse({ ...base, agree: undefined }).ok, false);
  assert.equal(parse({ ...base, business: "" }).ok, false);
  assert.equal(parse({ ...base, kind: "문의", business: "" }).ok, false); // 내용 없음
  assert.equal(parse({ ...base, kind: "문의", message: "안녕하세요" }).ok, true);
});

test("숨김 필드가 채워지면 스팸", () => {
  assert.equal(parse({ ...base, website: "http://spam" }).spam, true);
});

test("검증 실패 이유별 문구", () => {
  assert.equal(parse({ ...base, name: "" }).error, "이름을 적어 주세요.");
  assert.equal(parse({ ...base, email: "nope" }).error, "이메일 주소를 확인해 주세요.");
  assert.equal(parse({ ...base, email: "", phone: "공일공" }).error, "연락처 번호가 맞는지 확인해 주세요. 예: 010-1234-5678");
  assert.equal(parse({ ...base, business: "" }).error, "업종을 적어 주세요.");
  assert.equal(parse({ ...base, agree: undefined }).error, "개인정보 수집·이용에 동의해 주세요.");
});

test("실패 때 되돌려 줄 입력값: 쓴 값은 남기고 숨김 필드·동의는 뺀다", () => {
  const form = { ...base, phone: "공일공", message: "줄1\n줄2", plan: "라이트", website: "x", agree: "on" };
  const kept = keepFields((k) => form[k] ?? null);
  assert.deepEqual(kept, {
    kind: "견적",
    name: "홍길동",
    email: "a@b.co",
    phone: "공일공",
    message: "줄1\n줄2",
    business: "카페",
    plan: "라이트",
  });
});

test("되돌려 줄 입력값: 지운 칸은 빈 값으로 남고 길이는 자른다", () => {
  const form = { business: "", name: "가".repeat(500), message: "나".repeat(5000) };
  const kept = keepFields((k) => form[k] ?? null);
  assert.equal(kept.business, "");
  assert.equal(kept.name.length, 100);
  assert.equal(kept.message.length, 2000);
});

test("이메일: 여러 주소·표시 이름으로 읽힐 수 있는 문자는 거부한다", () => {
  for (const email of ["a,b@c.co", "a@b.co>", "<a@b.co", "a;b@c.co", 'a"b@c.co', "a(b)@c.co", "a@b.co,c@d.co", "x <a@b.co>", "x:a@b.co", "a@b.co:c.d"])
    assert.equal(parse({ ...base, email }).error, "이메일 주소를 확인해 주세요.", email);
});

test("이메일: '+'·점·하이픈이 든 정상 주소는 통과한다", () => {
  for (const email of ["a+b@c.co", "first.last@mail.example.kr", "a-b_c@sub.d-e.com"])
    assert.equal(parse({ ...base, email }).ok, true, email);
});

test("연락처: 자릿수가 안 맞으면 거부한다", () => {
  for (const phone of ["-------", "+ - + - + -", "12-34-56", "010-0000-000", "010-0000-00", "0101234", "010-12345-67890", "+82 10 1234 567", "공일공-1234-5678"])
    assert.equal(parse({ ...base, email: "", phone }).ok, false, phone);
});

test("연락처: 일반 전화번호 형식은 통과한다", () => {
  for (const phone of ["010-1234-5678", "01012345678", "02-123-4567", "+82 10 1234 5678", "+82-010-1234-5678", "1588-1234", "031-123-4567", "070-1234-5678", "0507-1234-5678", "+1 415 555 0100", "821012345678", "0082-10-1234-5678", "02)123-4567", "(02) 123-4567", "010.1234.5678", "010–1234–5678"])
    assert.equal(parse({ ...base, email: "", phone }).ok, true, phone);
});

test("틀린 칸의 이름을 함께 알려 준다", () => {
  const field = (o) => parse({ ...base, ...o }).field;
  assert.equal(field({ name: "" }), "name");
  assert.equal(field({ email: "" }), "phone");
  assert.equal(field({ email: "nope" }), "email");
  assert.equal(field({ phone: "010-1" }), "phone");
  assert.equal(field({ business: "" }), "business");
  assert.equal(field({ kind: "앱" }), "message");
  assert.equal(field({ agree: undefined }), "agree");
});

test("앱 개발 문의: 업종 없이 내용만 있으면 되고 메일 제목으로 구분된다", () => {
  const r = parse({ ...base, kind: "앱", business: "", message: "예약 앱" });
  assert.equal(r.ok, true);
  assert.equal(subject(r.data), "[앱] 홍길동");
  assert.equal(toKind("이상한 값"), "견적");
});
