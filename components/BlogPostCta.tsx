"use client";

import Link from "next/link";
import { trackSiteEvent } from "@/lib/site-track";

type BlogPostCtaProps = {
  slug: string;
  title: string;
  description: string;
  href: string;
  calculatorType: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  /** intro: 첫 문단 직후 결정 지점용 컴팩트 박스, article_end: 글 끝 기본 박스 */
  placement?: "intro" | "article_end";
};

function trackBlogCta(input: {
  slug: string;
  target: string;
  href: string;
  calculatorType: string;
  placement: string;
}) {
  trackSiteEvent("blog_cta_click", {
        blog_slug: input.slug,
        target: input.target,
        href: input.href,
        calculator_type: input.calculatorType,
        path: typeof window !== "undefined" ? window.location.pathname : undefined,
        destination: input.href,
        placement: input.placement,
  });
}

/** Compact article-specific link preserves the existing calculator CTA event contract. */
export function BlogCalculatorLink({ slug, href, calculatorType, placement, children, className }: Pick<BlogPostCtaProps, "slug" | "href" | "calculatorType"> & { placement: "intro" | "article_end"; children: string; className: string }) {
  return (
    <Link href={href} className={className} onClick={() => trackBlogCta({ slug, href, calculatorType, target: "calculator", placement })}>
      {children}
    </Link>
  );
}

export function BlogPostCta({
  slug,
  title,
  description,
  href,
  calculatorType,
  secondaryHref,
  secondaryLabel,
  placement = "article_end",
}: BlogPostCtaProps) {
  if (placement === "intro") {
    return (
      <div className="mt-6 flex flex-col gap-3 rounded-lg border border-line-strong bg-surface-muted p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-black leading-tight text-neutral-950">{title}</p>
          <p className="mt-1 text-sm leading-6 text-neutral-700">{description}</p>
        </div>
        <Link
          href={href}
          onClick={() => trackBlogCta({ slug, href, calculatorType, target: "calculator", placement })}
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-brand px-5 text-sm font-bold text-brand-dark transition-colors hover:bg-brand-light"
        >
          계산기로 확인하기 →
        </Link>
      </div>
    );
  }
  return (
    <div className="mt-12 rounded-lg border border-line-strong bg-surface-muted p-6">
      <p className="text-xs font-bold uppercase text-positive-deep">다음 단계</p>
      <h2 className="mt-3 text-2xl font-black leading-tight text-neutral-950">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-neutral-700">{description}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link
          href={href}
          onClick={() =>
            trackBlogCta({
              slug,
              href,
              calculatorType,
              target: "calculator",
              placement,
            })
          }
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-5 text-sm font-bold text-brand-dark transition-colors hover:bg-brand-light"
        >
          계산기로 확인하기
        </Link>
        {secondaryHref && secondaryLabel ? (
          <Link
            href={secondaryHref}
            onClick={() =>
              trackBlogCta({
                slug,
                href: secondaryHref,
                calculatorType,
                target: "calculator",
                placement,
              })
            }
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-bold text-neutral-900 transition hover:border-neutral-900"
          >
            {secondaryLabel}
          </Link>
        ) : null}
        <Link
          href="/consult"
          onClick={() =>
            trackBlogCta({
              slug,
              href: "/consult",
              calculatorType,
              target: "consult",
              placement,
            })
          }
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-bold text-neutral-900 transition hover:border-neutral-900"
        >
          세무사 직접 확인 안내
        </Link>
      </div>
      <p className="mt-3 text-xs leading-5 text-neutral-500">
        계산 결과만으로 판단이 어려우면 공식 등록 정보를 확인한 뒤 사무소에 직접 문의하세요. 지역별 세무사는{" "}
        <Link href="/region" className="font-semibold underline underline-offset-4">
          지역 세무사 찾기
        </Link>
        에서도 확인할 수 있습니다.
      </p>
    </div>
  );
}
