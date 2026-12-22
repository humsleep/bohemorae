import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Paint } from "@/components/World";
import { readDoc } from "@/lib/appDocs";
import { apps, docTitles, getApp } from "@/lib/apps";
import { pages } from "@/lib/worlds";

// 앱 개인정보처리방침·이용약관·데이터 삭제 안내. 본문은 humsleep/apps에서 복사한 원문 그대로다
export const dynamicParams = false;
export const generateStaticParams = () =>
  apps.flatMap((a) => (a.docs?.pages ?? []).filter((p) => p !== "faq").map((doc) => ({ slug: a.slug, doc })));

const find = async (props: PageProps<"/apps/[slug]/[doc]">) => {
  const { slug, doc } = await props.params;
  const app = getApp(slug);
  if (!app?.docs?.pages.includes(doc as never) || !(doc in docTitles)) return null;
  return { app, doc, title: `${app.name} ${docTitles[doc as keyof typeof docTitles]}` };
};

export async function generateMetadata(props: PageProps<"/apps/[slug]/[doc]">): Promise<Metadata> {
  const found = await find(props);
  if (!found) return {};
  return { title: found.title, alternates: { canonical: `/apps/${found.app.slug}/${found.doc}` } };
}

export default async function AppDoc(props: PageProps<"/apps/[slug]/[doc]">) {
  const found = await find(props);
  if (!found) notFound();
  const { app, doc, title } = found;
  return (
    // 사이트의 개인정보처리방침(/privacy)과 같은 글 위주 모양. 큰 제목 글꼴은 긴 문서 제목이 넘친다
    <div className="wrap max-w-3xl! py-10">
      <Paint skin={pages.legal} />
      <Link href={`/apps/${app.slug}`} className="link inline-block py-2 font-bold">
        {app.name} 안내로 돌아가기
      </Link>
      <h1 className="big mt-6 text-[clamp(2rem,5vw,4rem)]!">{title}</h1>
      {/* 개발자가 직접 쓴 원문이라 그대로 넣는다(사용자 입력이 아님) */}
      <article className="doc mt-8" dangerouslySetInnerHTML={{ __html: readDoc(app.slug, doc) }} />
    </div>
  );
}
