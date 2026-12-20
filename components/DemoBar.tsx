import Link from "next/link";

// 샘플 아래 띠
export function DemoBar({ slug, text }: { slug: string; text: string }) {
  return (
    <div data-demobar className="focus-current fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-max flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl bg-ink px-5 py-2.5 text-center text-sm text-paper shadow-lg">
      <Link href="/samples" className="opacity-80 hover:opacity-100">
        ← 샘플 목록
      </Link>
      <span>{text}</span>
      <Link href={`/contact?sample=${slug}`} className="font-semibold underline">
        이 디자인으로 시작
      </Link>
    </div>
  );
}
