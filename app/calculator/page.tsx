import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorDirectory } from "@/components/CalculatorDirectory";
import { IndustryTaxDiagnosisHub } from "@/components/IndustryTaxDiagnosisHub";
import { JsonLd } from "@/components/JsonLd";
import { getBlogArticle } from "@/lib/blog/posts";
import { breadcrumbJsonLd } from "@/lib/seo/auto-content";
import { CALCULATOR_DIRECTORY } from "@/lib/seo/calculators";
import { absoluteUrl, ogImages } from "@/lib/seo/urls";

/** 계산 전에 읽으면 입력 조건을 맞추기 쉬운 시즌·핵심 가이드 */
const GUIDE_SLUGS = [
  "2026-2기-부가세-확정신고-1월25일",
  "연말정산-환급-늘리는-법",
  "프리랜서-3점3-종합소득세-환급-추가납부",
  "증여세-계산-방법-쉽게",
] as const;

export const revalidate = 86400;

const title = "세금·연금 계산기 전체 목록";
const description =
  "사업·부업, 부동산, 상속·증여, 근로, 연금·재무 계산기를 한 곳에서 선택하세요. 노후월급과 연금·IRP 절세까지 내 조건으로 비교합니다.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absoluteUrl("/calculator") },
  robots: { index: true, follow: true },
  openGraph: {
    images: ogImages(),
    url: absoluteUrl("/calculator"),
    title,
    description,
  },
};

export default function CalculatorHubPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "홈", url: "/" },
          { name: "계산기", url: "/calculator" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "세금·연금 계산기 전체 목록",
          numberOfItems: CALCULATOR_DIRECTORY.length,
          itemListElement: CALCULATOR_DIRECTORY.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.title,
            url: absoluteUrl(item.href),
          })),
        }}
      />

      <section className="border-b border-line bg-bg">
        <div className="app-shell-frame py-10 md:py-14">
          <p className="text-sm font-bold text-brand-dark">전체 계산기</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-tight text-ink md:text-5xl">
            세금부터 연금까지, 내 숫자로 비교하세요.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-muted">
            많이 찾는 계산기를 먼저 표시했습니다. 목적에 맞는 계산기를 선택해 바로 결과를
            확인할 수 있습니다.
          </p>
        </div>
      </section>

      <CalculatorDirectory
        title="전체 계산기"
        description="추천 항목부터 사업자·근로·자산 관련 계산기까지 같은 목록에서 바로 이동할 수 있습니다."
      />

      <IndustryTaxDiagnosisHub />

      <section aria-labelledby="calculator-guides-title" className="app-shell-frame py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="calculator-guides-title" className="text-2xl font-bold text-ink">계산 전에 읽을 가이드</h2>
          <Link href="/blog" className="inline-flex min-h-11 items-center text-sm font-semibold text-ink underline underline-offset-4">
            전체 세금 가이드
          </Link>
        </div>
        <div className="mt-6 grid gap-x-10 md:grid-cols-2">
          {GUIDE_SLUGS.map((slug) => {
            const article = getBlogArticle(slug);
            if (!article) return null;
            return (
              <Link key={slug} href={`/blog/${slug}`} className="group border-t border-line py-6">
                <h3 className="text-lg font-bold leading-snug text-ink group-hover:underline underline-offset-4">{article.h1}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink-muted">{article.metaDescription}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
