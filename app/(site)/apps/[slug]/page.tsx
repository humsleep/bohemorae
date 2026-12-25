import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShots } from "@/components/AppShots";
import { ContactLink } from "@/components/Shop";
import { KV, Section } from "@/components/ui";
import { PageTop } from "@/components/World";
import { readDoc } from "@/lib/appDocs";
import { apps, docTitles, getApp } from "@/lib/apps";

// 앱 하나의 소개(포트폴리오)이자 안내·문의 페이지. 자주 묻는 질문과 정책 문서는 humsleep/apps에서 복사한 원문이다
export const dynamicParams = false;
export const generateStaticParams = () => apps.map((a) => ({ slug: a.slug }));

export async function generateMetadata(props: PageProps<"/apps/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const app = getApp(slug);
  if (!app) return {};
  return {
    title: `${app.name}, ${app.desc}`,
    description: app.lead,
    alternates: { canonical: `/apps/${slug}` },
  };
}

const day = (d: string) => {
  const [y, m, dd] = d.split("-").map(Number);
  return `${y}년 ${m}월 ${dd}일`;
};

export default async function AppPage(props: PageProps<"/apps/[slug]">) {
  const { slug } = await props.params;
  const app = getApp(slug);
  if (!app) notFound();
  const next = apps[(apps.indexOf(app) + 1) % apps.length];
  const pages_ = app.docs?.pages ?? [];
  // 정책 링크: 이 사이트로 옮긴 문서 먼저, 그다음 앱 쪽 사이트에 있는 것
  const policies: [string, string][] = [
    ...pages_.filter((p) => p !== "faq").map((p): [string, string] => [docTitles[p as keyof typeof docTitles], `/apps/${slug}/${p}`]),
    ...app.links,
  ];
  return (
    <>
      <PageTop title={app.name}>
        {app.lead}
      </PageTop>

      <div className="sheet pt-[clamp(28px,3.5vw,58px)]!">
        {/* Section과 같은 두 칸: 아이콘이 제목 칸, 받기 버튼이 내용 칸 */}
        <section className="wrap grid gap-8 py-[clamp(36px,4.5vw,72px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:items-start lg:gap-16">
          <Image src={app.icon} alt={`${app.name} 아이콘`} width={120} height={120} preload className="size-24 rounded-[23%] md:size-30" />
          <div>
            <p className="text-xl">{app.desc}</p>
            {app.note ? <p className="mt-2 font-bold">{app.note}</p> : null}
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={app.url} className="btn btn-dark">
                App Store에서 받기
              </a>
              {app.more.map(([label, href]) => (
                <a key={href} href={href} className="btn btn-line">
                  {label}
                </a>
              ))}
            </div>
          </div>
        </section>

        <AppShots name={app.name} shots={app.shots} />

        <Section title="이런 앱입니다">
          <dl className="divide-y divide-line border-y-2 border-ink">
            {app.features.map(([title, body]) => (
              <div key={title} className="py-6">
                <dt className="text-2xl font-extrabold tracking-tight">{title}</dt>
                <dd className="mt-1.5 max-w-[36em] text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="어떻게 만들었나" lead="기획, 디자인, 개발, 출시까지 혼자 했습니다.">
          <p className="max-w-[36em] text-xl">{app.how}</p>
          <ul aria-label="쓴 기술" className="mt-6 flex flex-wrap gap-2">
            {app.stack.map((t) => (
              <li key={t} className="rounded-full border-2 border-line px-3 py-1 text-sm text-muted">
                {t}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="출시 기록">
          <KV
            rows={[
              ["분야", `${app.category}, ${app.status.replace(" · ", ", ")}`],
              ["처음 출시", day(app.released)],
              ["지금 버전", `${app.version} (${day(app.updated)} 업데이트)`],
            ]}
          />
        </Section>

        <Section title="안내·문의" lead="앱을 쓰다 궁금한 점이나 고장 난 곳이 있으면 알려 주세요.">
          {pages_.includes("faq") ? (
            <>
              <h3 className="text-2xl font-extrabold tracking-tight">자주 묻는 질문</h3>
              <div className="doc mt-4" dangerouslySetInnerHTML={{ __html: readDoc(slug, "faq") }} />
            </>
          ) : null}
          <p className="mt-10 max-w-[36em] text-muted">
            버그 제보나 의견은 이메일로 보내 주세요. 휴대폰 기종과 iOS 버전, 어떤 화면에서 생긴 일인지 적어 주시면 빨리 고칠 수 있습니다.
          </p>
          <a href={app.mail} className="btn btn-dark mt-5">
            문의 메일 보내기
          </a>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-1">
            {policies.map(([label, href]) => (
              <li key={href}>
                {href.startsWith("/") ? (
                  <Link href={href} className="link inline-block py-2 font-bold">
                    {label}
                  </Link>
                ) : (
                  <a href={href} className="link inline-block py-2 font-bold">
                    {label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <section className="wrap py-[clamp(72px,9vw,150px)]">
        <h2 className="big">이런 앱을 맡기실 수 있습니다</h2>
        <p className="mt-5 max-w-[36em] text-xl">기획, 디자인, 개발, 출시까지 이 앱을 만든 사람이 직접 합니다.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ContactLink className="btn btn-accent">앱 개발 문의하기</ContactLink>
          <Link href="/samples" className="btn btn-line">
            홈페이지 샘플 보기
          </Link>
        </div>
        <Link href={`/apps/${next.slug}`} className="link mt-6 inline-block py-2 font-bold">
          다음 앱: {next.name}
        </Link>
      </section>
    </>
  );
}
