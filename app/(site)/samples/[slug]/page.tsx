import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactLink } from "@/components/Shop";
import { TryPreview } from "@/components/TryPreview";
import { Faq, Guarantee, PlanCard, Section } from "@/components/ui";
import { fill, tint } from "@/components/World";
import { industries } from "@/content/industries";
import { faqs, plans } from "@/lib/pricing";
import { getSample, samples } from "@/lib/samples";
import { site } from "@/lib/site";
import { worlds } from "@/lib/worlds";

// "미용실 홈페이지 제작"처럼 업종으로 검색한 사장님이 처음 만나는 페이지
export const dynamicParams = false;
export const generateStaticParams = () => samples.map((s) => ({ slug: s.slug }));

export async function generateMetadata(props: PageProps<"/samples/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const sample = getSample(slug);
  if (!sample) return {};
  const plan = plans[sample.plan];
  return {
    title: `${worlds[slug].label} 홈페이지 제작`,
    description: plan.quote
      ? `${industries[slug].lead} 필요한 기능을 듣고 상담 후 견적을 드립니다.`
      : `${industries[slug].lead} 구축 ${plan.build}, 월 ${plan.monthly}에 대신 고쳐 드립니다. 부가세 별도.`,
    alternates: { canonical: `/samples/${slug}` },
  };
}

export default async function IndustryPage(props: PageProps<"/samples/[slug]">) {
  const { slug } = await props.params;
  const sample = getSample(slug);
  if (!sample) notFound();
  const world = worlds[slug];
  const text = industries[slug];
  const plan = plans[sample.plan];
  return (
    <>
      <section className="hero wrap">
        <p className="hero-title">
          {plan.quote ? (
            <>
              기능을 듣고,
              <br />
              {plan.price}
            </>
          ) : (
            <>
              만드는 데 {plan.build},
              <br />
              고치는 데는 월 {plan.monthly}
            </>
          )}
        </p>
        <p className="hero-lead">
          {text.lead}
          {plan.quote ? "" : " 부가세 별도입니다."}
        </p>
        {/* 업종 색과 글꼴은 이 카드 안에서만. 페이지 틀은 브랜드 색 */}
        <div className="hero-card" style={tint(world)}>
        <div className="shape" style={{ clipPath: world.shape }}>
          {sample.photos?.hero ? (
            <Image src={sample.photos.hero} alt="" fill sizes="(max-width: 760px) 84vw, 44vw" preload data-on />
          ) : null}
        </div>
        <h1 className="name" style={fill([world.label], world.em)}>
          <span className="face">{world.label}</span>
          <span className="sr-only"> 홈페이지 제작</span>
        </h1>
        </div>
        <div className="relative z-3 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 pt-3 pb-[clamp(18px,3.2vh,34px)]">
          <p aria-hidden className="mid">
            홈페이지 제작
          </p>
          <div className="flex flex-wrap gap-2">
            <ContactLink className="btn btn-accent">무료 견적 받기</ContactLink>
            <Link href={`/demo/${slug}`} className="btn btn-line">
              샘플 열어 보기
            </Link>
          </div>
        </div>
      </section>

      <div className="sheet pt-[clamp(28px,3.5vw,58px)]!">
        <Section title="내 가게 이름으로 먼저 보세요" lead={`${sample.intro} 샘플 속 상호, 인물, 경력, 숫자, 후기는 모두 가상입니다.`} wide>
          <TryPreview sample={sample} />
        </Section>

        <Section title="이런 내용이 들어갑니다" lead={`구성은 ${plan.specs[0][1]}입니다. 순서와 내용은 가게에 맞게 바꿉니다.`}>
          <dl className="divide-y divide-line border-y-2 border-ink">
            {text.needs.map(([title, body]) => (
              <div key={title} className="py-6">
                <dt className="text-2xl font-extrabold tracking-tight">{title}</dt>
                <dd className="mt-1.5 max-w-[36em] text-muted">{body}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          title="바뀐 게 있으면 이렇게 보내 주세요"
          lead={`${plan.name}는 ${plan.specs[1][1]}까지, ${plan.specs[2][1]} 안에 고칩니다.`}
        >
          <ul className="flex flex-col items-start gap-3">
            {text.asks.map((ask) => (
              <li
                key={ask}
                className="max-w-full rounded-[26px] rounded-bl-md bg-(--f) px-6 py-4 text-[clamp(17px,1.6vw,23px)] font-semibold text-(--g) even:ml-[8%] last:ml-[16%]"
              >
                {ask}
              </li>
            ))}
          </ul>
        </Section>

        <Section title={`${world.label} 홈페이지 요금`} lead="월 요금에는 호스팅, 보안 인증서, 검색 등록이 들어 있습니다. 최소 이용 기간은 3개월입니다.">
          <PlanCard index={sample.plan} />
          <div className="mt-6">
            <Guarantee />
          </div>
          <Link href="/pricing" className="link mt-3 inline-block py-2 font-bold">
            다른 요금과 해지 조건 보기
          </Link>
        </Section>

        <Section title="자주 묻는 질문">
          <Faq items={[...text.faq, faqs[0]]} />
        </Section>
      </div>

      <section className="wrap py-[clamp(80px,11vw,180px)]">
        <h2 className="big">
          {world.label} 홈페이지,
          <br />
          이 디자인으로 만들까요?
        </h2>
        <div className="mt-9 flex flex-wrap gap-3">
          <ContactLink className="btn btn-accent">무료 견적 받기</ContactLink>
          {site.kakaoChannelUrl ? (
            <a href={site.kakaoChannelUrl} className="btn btn-line">
              카톡으로 물어보기
            </a>
          ) : null}
        </div>
      </section>
    </>
  );
}
