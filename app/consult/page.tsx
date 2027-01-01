import Link from "next/link";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { LeadForm } from "@/components/LeadForm";
import { breadcrumbJsonLd } from "@/lib/seo/auto-content";
import { absoluteUrl, ogImages } from "@/lib/seo/urls";

const path = "/consult";

export const metadata: Metadata = {
  title: "세무사 직접 확인 안내",
  description:
    "상담 매칭 신청은 중지되었습니다. 지역별 공개 세무사 정보와 공식 등록 정보를 확인해 주세요.",
  alternates: { canonical: absoluteUrl(path) },
  robots: { index: true, follow: true },
  openGraph: {
    images: ogImages(),
    url: absoluteUrl(path),
    title: "세무사 직접 확인 안내",
    description:
      "지역별 공개 정보를 확인하고 사무소에 직접 문의하세요.",
  },
};

export default function ConsultPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "홈", url: "/" },
          { name: "상담 신청", url: path },
        ])}
      />

      <div className="app-shell-frame pb-24 pt-10 md:pb-28">
        <div className="space-y-10">
          {/* 상단 헤더 */}
          <section className="space-y-5 border-b border-line pb-8">
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              <Link href="/" className="hover:text-ink">홈</Link>
              <span>/</span>
              <span className="text-ink">상담 신청</span>
            </div>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(260px,0.55fr)] lg:items-start">
              <div className="space-y-4">
                <SectionLabel>consultation</SectionLabel>
                <h1 className="max-w-3xl text-[3.75rem] leading-[0.95] md:text-[5rem]">
                  세무사 직접 확인 안내
                </h1>
              </div>
              <p className="pt-2 text-right text-ink-muted">
                현재 상담 매칭 신청은 중지되었습니다. 공개 정보를 확인한 뒤 사무소에 직접 문의해 주세요.
              </p>
            </div>
          </section>

          {/* 폼 */}
          <div className="mx-auto max-w-2xl">
            <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-8">
              <LeadForm mode="embedded" />
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
