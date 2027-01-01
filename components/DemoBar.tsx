import Link from "next/link";

// 샘플 아래 띠
export function DemoBar({ slug, text }: { slug: string; text: string }) {
  return (
    <div data-demobar className="focus-current fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-max items-center justify-center gap-x-3 rounded-2xl bg-ink px-4 text-center text-sm whitespace-nowrap text-paper shadow-lg sm:bottom-4 sm:px-5">
      <Link href="/samples" className="flex min-h-11 items-center opacity-80 hover:opacity-100">
        ← <span className="hidden sm:inline">샘플&nbsp;</span>목록
      </Link>
      {/* 휴대폰에서는 한 줄로 줄인다. 두세 줄이면 작은 화면의 샘플을 크게 가린다 */}
      <span className="md:hidden">가상의 샘플</span>
      <span className="hidden md:inline">{text}</span>
      <Link href={`/contact?sample=${slug}`} className="flex min-h-11 items-center font-semibold underline">
        이 디자인으로 시작
      </Link>
    </div>
  );
}
