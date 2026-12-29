import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DeviceTrio } from "@/components/DeviceTrio";
import { Navigator } from "@/components/Navigator";
import { PlanTrio } from "@/components/PlanFit";
import { ContactLink, EndTitle } from "@/components/Shop";
import { TalkScene } from "@/components/TalkScene";
import { Faq } from "@/components/ui";
import { industries } from "@/content/industries";
import { apps } from "@/lib/apps";
import { faqs, plans } from "@/lib/pricing";
import { samples } from "@/lib/samples";
import { site } from "@/lib/site";

const light = plans[0];

// ?make=cafe 같은 변형은 모두 이 주소 하나로 본다
export const metadata: Metadata = { alternates: { canonical: "/" } };

// 검색엔진에 알리는 운영자 정보. 화면(푸터)에 이미 적힌 것만 담는다
const ld = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${site.url}/#org`, name: `${site.name} Studio`, alternateName: site.nameKo, url: site.url, email: site.email },
    { "@type": "WebSite", url: site.url, name: site.name, alternateName: site.nameKo, inLanguage: "ko", publisher: { "@id": `${site.url}/#org` } },
  ],
}).replace(/</g, "\\u003c"); // 나중에 값이 바뀌어도 </script>로 빠져나가지 못하게

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <Navigator
        items={samples.map((s) => ({
          slug: s.slug,
          type: s.type,
          photos: s.photos,
          ask: industries[s.slug].ask,
          group: industries[s.slug].group,
          menu: industries[s.slug].menu,
          town: s.sections.some((x) => x.kind === "info"),
          // 화면에 쓰는 값만 넘긴다. 통째로 넘기면 견적 플랜의 계산용 금액이 페이지 소스에 실린다
          plan: (({ en, name, price, scope, quote }) => ({ en, name, price, scope, quote }))(plans[s.plan]),
        }))}
        // 가격은 어느 질문에서도 보인다
        price={
          <dl className="price">
            <div>
              <dt>구축</dt>
              <dd>
                <b>{light.build}</b>부터
              </dd>
            </div>
            <div>
              <dt>월 관리</dt>
              <dd>
                <b>{light.monthly}</b>부터
              </dd>
            </div>
            <div>
              <dt className="sr-only">세금</dt>
              <dd>부가세 별도</dd>
            </div>
          </dl>
        }
      >
        <p className="flex flex-wrap gap-x-5">
          <Link href="/samples" className="link inline-flex min-h-11 items-center font-bold">
            샘플 {samples.length}개 보기
          </Link>
          {site.kakaoChannelUrl ? (
            <a href={site.kakaoChannelUrl} className="link inline-flex min-h-11 items-center font-bold">
              카톡으로 물어보기
            </a>
          ) : null}
        </p>
      </Navigator>

      <section id="plan" className="sheet">
        <div className="wrap">
          <p lang="en" className="label">
            Pricing
          </p>
          <h2 tabIndex={-1} className="big outline-none!">
            구축비 한 번, 관리비는 매달
          </h2>
          <PlanTrio fits={Object.fromEntries(samples.map((s) => [s.slug, s.plan]))} />
          <p className="mt-6 text-muted">부가세 별도, 최소 이용 3개월입니다. 샘플 디자인 그대로 만들 때의 금액입니다.</p>
        </div>
      </section>

      <section className="relative z-1 mt-[calc(var(--round)*-1)] rounded-t-(--round) bg-(--f) pt-[clamp(64px,8vw,130px)] pb-[clamp(56px,7vw,110px)]">
        <div className="wrap">
        <p lang="en" className="label">
          Every screen
        </p>
        <h2 className="big">
          컴퓨터, 휴대폰,
          <br />
          홈 화면 앱까지
        </h2>
        <p className="mt-6 max-w-2xl text-lg">홈페이지 하나를 만들면 화면 크기에 맞춰 바뀌고, 휴대폰 홈 화면에 앱처럼 설치됩니다.</p>
        <DeviceTrio samples={samples.map(({ slug, type, name }) => ({ slug, type, name }))} />
        </div>
      </section>

      <TalkScene>
        라이트는 {light.specs[1][1]}까지, {light.specs[2][1]} 안에 고칩니다. 그만두셔도 홈페이지는 30일 더 열려 있고, 주소와 파일은 고객님 것입니다. 달목 커피는 예시로 만든 가게입니다.
      </TalkScene>

      <section className="sheet z-1 mt-[calc(var(--round)*-1)]">
        <div className="wrap">
          <p lang="en" className="label">
            Our apps
          </p>
          <h2 className="big">앱 {apps.length}개를 만든 사람이 직접 만듭니다</h2>
          {/* 넓은 화면에서는 포인터에 가까운 아이콘이 커진다(--c: 그 아이콘의 가운데) */}
          <ul data-px className="dock mt-[clamp(36px,5vw,80px)] grid grid-cols-2 gap-x-[clamp(12px,2.4vw,40px)] gap-y-8 md:grid-cols-5">
            {apps.map((a, i) => (
              <li key={a.slug} style={{ "--c": (i + 0.5) / apps.length } as React.CSSProperties}>
                <Link href={`/apps/${a.slug}`} className="group block">
                  <Image
                    src={a.icon}
                    alt=""
                    width={512}
                    height={512}
                    sizes="(max-width: 767px) 45vw, 18vw"
                    className="w-full rounded-[23%]"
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

          <p lang="en" className="label mt-[clamp(80px,10vw,160px)]">
            FAQ
          </p>
          <h2 className="big">자주 묻는 질문</h2>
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
        <p lang="en" className="label">
          Contact
        </p>
        <EndTitle />
        <p className="mt-6 max-w-[34em] text-lg">
          문의에는 영업일 2일 안에 답합니다. 전화 영업은 하지 않고, 초안을 받기 전에 취소하면 전액 돌려드립니다.
        </p>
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
