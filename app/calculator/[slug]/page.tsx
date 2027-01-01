import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { AcquisitionTaxCalculator } from "@/components/calculators/AcquisitionTaxCalculator";
import { ComprehensiveIncomeTaxCalculator } from "@/components/calculators/ComprehensiveIncomeTaxCalculator";
import { GiftTaxCalculator } from "@/components/calculators/GiftTaxCalculator";
import { InheritanceGiftStrategyCalculator } from "@/components/calculators/InheritanceGiftStrategyCalculator";
import { SeverancePayCalculator } from "@/components/calculators/SeverancePayCalculator";
import { SideHustleTaxCalculator } from "@/components/calculators/SideHustleTaxCalculator";
import { SoloBusinessTaxPlanner } from "@/components/calculators/SoloBusinessTaxPlanner";
import { SocialInsuranceCalculator } from "@/components/calculators/SocialInsuranceCalculator";
import { TransferTaxCalculator } from "@/components/calculators/TransferTaxCalculator";
import { VatCalculator } from "@/components/calculators/VatCalculator";
import { WeeklyHolidayPayCalculator } from "@/components/calculators/WeeklyHolidayPayCalculator";
import { YearEndTaxOptimizationCalculator } from "@/components/calculators/YearEndTaxOptimizationCalculator";
import { JsonLd } from "@/components/JsonLd";
import { FaqSection } from "@/components/SeoBlocks";
import { StickyPageLeadSection } from "@/components/StickyPageLeadSection";
import { TaxRulesBadge } from "@/components/TaxRulesBadge";
import { TAX_RULES_LAST_VERIFIED } from "@/config/tax-display";
import { getBlogArticle } from "@/lib/blog/posts";
import { breadcrumbJsonLd, buildMainFaq } from "@/lib/seo/auto-content";
import { CALCULATOR_SLUGS, isCalculatorSlug, type CalculatorSlug } from "@/lib/seo/calculators";
import { absoluteUrl, calculatorPath, ogImages } from "@/lib/seo/urls";
import type { Metadata } from "next";

export const revalidate = 86400;

export function generateStaticParams() {
  return CALCULATOR_SLUGS.map((slug) => ({ slug }));
}

const titles: Record<CalculatorSlug, string> = {
  "1인사업자": "1인사업자 세무 운영표",
  부업: "N잡·부업 세금 계산기",
  종합소득세: "종합소득세 계산기",
  양도세: "양도세 계산기",
  부가세: "부가세 계산기",
  증여세: "증여세 계산기",
  취득세: "취득세 계산기",
  퇴직금: "퇴직금 계산기",
  "4대보험": "4대보험 계산기",
  주휴수당: "주휴수당 계산기",
  연말정산: "연금·IRP 절세 시뮬레이터",
  상속증여: "상속·증여 사전 시뮬레이터",
};

/** 결과 확인 뒤 이어서 볼 만한 관련 계산기 (같은 slug 중복 노출 방지) */
const relatedSlugs: Record<CalculatorSlug, CalculatorSlug[]> = {
  "1인사업자": ["부가세", "종합소득세", "4대보험"],
  부업: ["종합소득세", "부가세", "연말정산"],
  종합소득세: ["부업", "부가세", "연말정산"],
  양도세: ["취득세", "상속증여", "증여세"],
  부가세: ["1인사업자", "종합소득세", "부업"],
  증여세: ["상속증여", "양도세", "취득세"],
  취득세: ["양도세", "증여세", "상속증여"],
  퇴직금: ["연말정산", "4대보험", "주휴수당"],
  "4대보험": ["주휴수당", "퇴직금", "종합소득세"],
  주휴수당: ["4대보험", "퇴직금", "연말정산"],
  연말정산: ["종합소득세", "퇴직금", "부업"],
  상속증여: ["증여세", "양도세", "취득세"],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug: raw } = await params;
  const slug = decodeURIComponent(raw);
  if (!isCalculatorSlug(slug)) {
    return { title: "계산기" };
  }
  const path = calculatorPath(slug);
  const canonical = absoluteUrl(path);
  const desc = `${titles[slug]}로 세금이 달라지는 선택지를 먼저 비교하고, 필요할 때만 세무사와 마지막 판단을 맞춰보세요.`;
  return {
    title: titles[slug],
    description: desc,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: { images: ogImages(), url: canonical, title: titles[slug], description: desc },
  };
}

/** 계산기별 관련 가이드. 색인 대상 글만 연결한다. */
const guideSlugs: Record<CalculatorSlug, string[]> = {
  "1인사업자": ["2026-2기-부가세-확정신고-1월25일", "간편장부-복식부기-기장의무-기준금액", "사업자-비용처리-되는것-안되는것-15가지"],
  부업: ["프리랜서-3점3-종합소득세-환급-추가납부", "애드센스-쿠팡파트너스-부업-종합소득세", "직장인-부업-회사-알까-건강보험료"],
  종합소득세: ["프리랜서-3점3-종합소득세-환급-추가납부", "경정청구-5년-환급-방법", "간편장부-복식부기-기장의무-기준금액"],
  양도세: ["미국주식-양도세-손익통산-250만원-연말매도", "오피스텔-취득세-종부세-주택수-포함"],
  부가세: ["2026-2기-부가세-확정신고-1월25일", "부가세-신고-방법-개인사업자", "부가세-매입세액-불공제-항목"],
  증여세: ["증여세-계산-방법-쉽게", "증여재산공제-한도-배우자-자녀", "가족간-차용증-증여세-적정이자율"],
  취득세: ["오피스텔-취득세-종부세-주택수-포함", "종합부동산세-분납-신청방법"],
  퇴직금: ["퇴직금-irp-해지-세금-연금수령-방법", "연금저축계좌-세액공제-입문"],
  "4대보험": ["직장인-부업-회사-알까-건강보험료", "사업자-비용처리-되는것-안되는것-15가지"],
  주휴수당: ["사업자-비용처리-되는것-안되는것-15가지", "프리랜서-3점3-종합소득세-환급-추가납부"],
  연말정산: ["2027-연말정산-간소화-1월15일-부양가족-동의", "연말정산-환급-늘리는-법", "isa-연금저축-irp-차이"],
  상속증여: ["증여세-계산-방법-쉽게", "상속세-신고기한-배우자공제", "부담부증여-단순증여-비교"],
};

function CalculatorBySlug({ slug }: { slug: CalculatorSlug }) {
  switch (slug) {
    case "1인사업자":
      return <SoloBusinessTaxPlanner />;
    case "부업":
      return <SideHustleTaxCalculator />;
    case "종합소득세":
      return <ComprehensiveIncomeTaxCalculator />;
    case "양도세":
      return <TransferTaxCalculator />;
    case "부가세":
      return <VatCalculator />;
    case "증여세":
      return <GiftTaxCalculator />;
    case "취득세":
      return <AcquisitionTaxCalculator />;
    case "퇴직금":
      return <SeverancePayCalculator />;
    case "4대보험":
      return <SocialInsuranceCalculator />;
    case "주휴수당":
      return <WeeklyHolidayPayCalculator />;
    case "연말정산":
      return <YearEndTaxOptimizationCalculator />;
    case "상속증여":
      return <InheritanceGiftStrategyCalculator />;
    default: {
      const _u: never = slug;
      return _u;
    }
  }
}

function officialReferenceLinks(slug: CalculatorSlug) {
  if (slug === "4대보험") {
    return [
      { label: "국민연금공단", href: "https://www.nps.or.kr" },
      { label: "국민건강보험공단", href: "https://www.nhis.or.kr" },
    ];
  }

  if (slug === "퇴직금" || slug === "주휴수당") {
    return [{ label: "고용노동부", href: "https://www.moel.go.kr" }];
  }

  return [
    { label: "국세청", href: "https://www.nts.go.kr" },
    { label: "국가법령정보센터", href: "https://www.law.go.kr" },
  ];
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: raw } = await params;
  const slug = decodeURIComponent(raw);
  if (!isCalculatorSlug(slug)) notFound();

  const path = calculatorPath(slug);
  const url = absoluteUrl(path);
  const faqs = buildMainFaq();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "홈", url: "/" },
          { name: "계산기", url: "/calculator" },
          { name: titles[slug], url: path },
        ])}
      />

      <div className="app-shell-frame pb-24 pt-10 md:pb-28">
        <div className="space-y-10">
          <section className="space-y-6 border-b border-line pb-10">
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              <Link href="/" className="hover:text-ink">
                홈
              </Link>
              <span>/</span>
              <Link href="/calculator" className="hover:text-ink">
                계산기
              </Link>
              <span>/</span>
              <span className="text-ink">{slug}</span>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(260px,0.55fr)] lg:items-start">
              <div className="space-y-4">
                <SectionLabel>calculator_module</SectionLabel>
                <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{titles[slug]}</h1>
              </div>
              <p className="max-w-xl pt-2 text-left text-ink-muted lg:text-right">
                숫자를 계산하는 데서 멈추지 않고, 세금이 달라지는 선택지를 먼저 비교한 뒤 실제 신고 전 마지막 판단까지 이어지도록 구성했습니다.
              </p>
            </div>

            <div className="rounded-lg border border-line bg-surface-muted p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <TaxRulesBadge />
                <div className="flex flex-wrap gap-2 md:justify-end">
                  {officialReferenceLinks(slug).map((source) => (
                    <a
                      key={source.href}
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-bg-muted"
                    >
                      {source.label} 기준 확인
                    </a>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid gap-px overflow-hidden border-y border-line bg-line sm:grid-cols-3">
                <div className="bg-white px-4 py-4">
                  <p className="text-xs font-bold text-[#6A442D]">공식자료 대조</p>
                  <p className="mt-1 text-sm font-black text-ink">
                    세율·공제·기본기한
                  </p>
                </div>
                <div className="bg-white px-4 py-4">
                  <p className="text-xs font-bold text-[#6A442D]">기준 점검월</p>
                  <p className="mt-1 text-sm font-black text-ink">{TAX_RULES_LAST_VERIFIED}</p>
                </div>
                <div className="bg-white px-4 py-4">
                  <p className="text-xs font-bold text-[#6A442D]">결과 사용범위</p>
                  <p className="mt-1 text-sm font-black text-ink">
                    선택지 비교·준비자료 확인
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-ink-muted">
                공식기관 공개 기준을 대조한 자동 계산 참고값입니다. 결과 화면에서 적용한
                조건과 한계를 다시 보여드리며, 감면·특례·개인별 증빙에 따라 실제 결과는
                달라질 수 있습니다.
              </p>
            </div>
          </section>

          <div>
            <CalculatorBySlug slug={slug} />
          </div>

          <section className="rounded-lg border border-line bg-surface-muted p-6">
            <SectionLabel>related_calculators</SectionLabel>
            <h2 className="mt-3 text-2xl font-black text-ink">관련 계산기도 이어서 확인하세요.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
              한 가지 세금만 보고 결정하면 다른 신고·공제에서 차이가 생길 수 있습니다.
              아래 계산기로 조건을 바꿔 비교하고, 판단이 어려우면 세무사 상담으로 이어가세요.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {relatedSlugs[slug].map((related) => (
                <Link
                  key={related}
                  href={calculatorPath(related)}
                  className="btn-secondary text-sm font-bold"
                >
                  {titles[related]}
                </Link>
              ))}
              <Link href="/calculator" className="btn-secondary text-sm font-bold">
                전체 계산기 보기
              </Link>
              <Link href="/consult" className="btn-secondary text-sm font-bold">
                세무사 직접 확인 안내
              </Link>
            </div>
          </section>

          <section className="rounded-lg border border-line bg-white p-6">
            <SectionLabel>related_guides</SectionLabel>
            <h2 className="mt-3 text-2xl font-black text-ink">계산 전에 읽을 가이드</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {guideSlugs[slug].map((guideSlug) => {
                const article = getBlogArticle(guideSlug);
                if (!article) return null;
                return (
                  <li key={guideSlug}>
                    <Link
                      href={`/blog/${guideSlug}`}
                      className="font-semibold text-neutral-800 underline underline-offset-4 hover:text-brand-dark"
                    >
                      {article.h1}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href="/blog" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-ink underline underline-offset-4">
              전체 세금 가이드 보기
            </Link>
          </section>

          <FaqSection items={faqs} />
          <StickyPageLeadSection />
        </div>
      </div>
    </>
  );
}
