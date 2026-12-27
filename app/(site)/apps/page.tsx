import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactLink } from "@/components/Shop";
import { PageTop } from "@/components/World";
import { apps } from "@/lib/apps";

export const metadata: Metadata = {
  title: "앱 개발",
  alternates: { canonical: "/apps" },
  description: "Bohemorae(보헤모레)가 직접 만들어 앱스토어에 출시한 앱입니다. 앱 개발도 맡기실 수 있습니다.",
};

export default function Apps() {
  return (
    <>
      <PageTop title="앱 개발">
        기획, 디자인, 개발, 출시까지 혼자 해 낸 앱 {apps.length}개입니다. 앱 개발도 맡기실 수 있습니다.
      </PageTop>
      <ul className="sheet pt-0! pb-0!">
        {apps.map((a) => (
          <li key={a.slug} className="border-line not-first:border-t-2">
            <div className="wrap grid gap-8 py-[clamp(48px,6vw,96px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:items-center md:gap-16">
              <div>
                <Image src={a.icon} alt={`${a.name} 아이콘`} width={120} height={120} className="size-24 rounded-[23%] md:size-30" />
                <h2 className="mid mt-6">
                  <Link href={`/apps/${a.slug}`} className="hover:underline">
                    {a.name}
                  </Link>
                </h2>
                <p className="mt-3 text-xl">{a.desc}</p>
                {a.note ? <p className="mt-2 font-bold">{a.note}</p> : null}
                <p className="mt-2 text-muted">
                  {a.category}, {a.status.replace(" · ", ", ")}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={`/apps/${a.slug}`} className="btn btn-dark">
                    자세히 보기
                  </Link>
                  <a href={a.url} className="btn btn-line">
                    App Store
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 md:gap-5">
                {a.shots.slice(0, 3).map((src, i) => (
                  <div key={src} className="relative aspect-[598/1300] overflow-hidden rounded-xl bg-surface md:rounded-3xl">
                    <Image src={src} alt={`${a.name} 앱 화면 ${i + 1}`} fill sizes="(min-width: 768px) 19vw, 31vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <section className="wrap py-[clamp(72px,9vw,150px)]">
        <h2 className="big">앱도, 홈페이지도 맡기실 수 있습니다</h2>
        <p className="mt-5 max-w-[36em] text-xl">앱은 기능과 화면에 따라 달라 상담 후 견적을 드립니다.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ContactLink className="btn btn-accent">앱 개발 문의하기</ContactLink>
          <Link href="/samples" className="btn btn-line">
            홈페이지 샘플 보기
          </Link>
        </div>
      </section>
    </>
  );
}
