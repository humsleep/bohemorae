import Image from "next/image";
import Link from "next/link";
import { DeviceTrio } from "@/components/DeviceTrio";
import { Hero } from "@/components/Hero";
import { SampleRail } from "@/components/SampleRail";
import { ContactLink, EndTitle } from "@/components/Shop";
import { TalkScene } from "@/components/TalkScene";
import { Faq, PlanStack } from "@/components/ui";
import { Paint } from "@/components/World";
import { apps } from "@/lib/apps";
import { faqs, plans } from "@/lib/pricing";
import { samples } from "@/lib/samples";
import { site } from "@/lib/site";
import { worlds } from "@/lib/worlds";

const light = plans[0];

export default function Home() {
  return (
    <>
      <Paint skin={worlds.cafe} />
      <Hero>
        <h1 className="hero-title">
          만드는 데 19만원,
          <br />
          고치는 데는 월 2.5만원
        </h1>
        <p className="hero-lead">가게 홈페이지를 만들고 매달 대신 고쳐 드립니다. 라이트 기준, 부가세 별도입니다.</p>
      </Hero>

      <TalkScene>
        라이트는 {light.specs[1][1]}까지, {light.specs[2][1]} 안에 고칩니다. 해지해도 도메인과 소스, 콘텐츠는 고객님 것입니다. 달목 커피는 예시로 만든 가게입니다.
      </TalkScene>

      <section className="pt-[clamp(72px,10vw,160px)] pb-[clamp(56px,7vw,110px)]">
        <SampleRail items={samples.map((s) => ({ slug: s.slug, type: s.type }))}>
          <h2 className="big">
            {samples.length}개 업종,
            <br />
            골라서 시작하세요
          </h2>
        </SampleRail>
        <div className="wrap">
          <Link href="/samples" className="btn btn-line">
            샘플 모두 보기
          </Link>
        </div>
      </section>

      <section className="wrap pb-[clamp(56px,7vw,110px)]">
        <h2 className="big">
          컴퓨터, 휴대폰,
          <br />
          홈 화면 앱까지
        </h2>
        <p className="mt-6 max-w-2xl text-lg">홈페이지 하나를 만들면 화면 크기에 맞춰 바뀌고, 휴대폰 홈 화면에 앱처럼 설치됩니다.</p>
        <DeviceTrio samples={samples.map(({ slug, type, name }) => ({ slug, type, name }))} />
      </section>

      <section aria-label="요금">
        <PlanStack />
      </section>

      <section className="sheet z-1 mt-[calc(var(--round)*-1)]">
        <div className="wrap">
          <h2 className="big">앱 {apps.length}개를 만든 사람이 직접 만듭니다</h2>
          <ul className="mt-[clamp(36px,5vw,80px)] grid grid-cols-2 gap-x-[clamp(12px,2.4vw,40px)] gap-y-8 md:grid-cols-5">
            {apps.map((a) => (
              <li key={a.slug}>
                <Link href={`/apps/${a.slug}`} className="group block">
                  <Image
                    src={a.icon}
                    alt=""
                    width={512}
                    height={512}
                    sizes="(max-width: 767px) 45vw, 18vw"
                    className="w-full rounded-[23%] transition-transform duration-500 group-hover:-translate-y-2 group-hover:-rotate-3"
                  />
                  <span className="mt-4 block text-xl font-extrabold tracking-tight">{a.name}</span>
                  <span className="block text-muted">{a.desc}</span>
                  {a.note ? <span className="mt-1 block text-sm text-muted">{a.note}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10">
            <Link href="/about" className="link inline-block py-3 font-bold">
              누가 만드는지 보기
            </Link>
          </p>

          <h2 className="big mt-[clamp(80px,10vw,160px)]">자주 묻는 질문</h2>
          <div className="mt-[clamp(24px,3vw,48px)]">
            {/* 해지·도메인은 위에서 말했으니 겹치지 않는 질문만 */}
            <Faq items={[faqs[2], faqs[3], faqs[5]]} />
          </div>
          <p className="mt-6">
            <Link href="/pricing" className="link inline-block py-3 font-bold">
              수정 범위와 해지 조건 보기
            </Link>
          </p>
        </div>
      </section>

      <section className="wrap py-[clamp(80px,11vw,180px)]">
        <h2 className="big">
          <EndTitle />
          <br />
          홈페이지 만들까요?
        </h2>
        <p className="mt-6 max-w-[34em] text-lg">
          문의에는 영업일 2일 안에 답합니다. 전화 영업은 하지 않고, 초안을 받기 전에 취소하면 전액 돌려드립니다.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ContactLink className="btn">무료 견적 받기</ContactLink>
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
