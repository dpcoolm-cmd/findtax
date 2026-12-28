import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogCalculatorLink, BlogPostCta } from "@/components/BlogPostCta";
import { SiteAdMid } from "@/components/SiteAdZones";
import { AffiliateDisclosure, AffiliateOfferCard } from "@/components/monetization/AffiliateOfferCard";
import { getAffiliateOfferForArticle } from "@/config/affiliate-offers";
import { hasNoApprovedPartners } from "@/lib/partner-availability";
import { JsonLd } from "@/components/JsonLd";
import { resolveBlogCategory } from "@/lib/blog/categories";
import { BLOG_ARTICLES, getAllBlogSlugs, getBlogArticle, hasSourceReferences } from "@/lib/blog/posts";
import { getBlogCta } from "@/lib/blog/cta";
import { getBaseUrl, siteName } from "@/lib/seo/site";
import { absoluteUrl } from "@/lib/seo/urls";

type Props = { params: Promise<{ slug: string }> };


export async function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

/**
 * 글마다 metaTitle 끝에 "| FindTax" 또는 "| findtax.kr"을 직접 붙여 둔 경우가 있는데,
 * 레이아웃 title 템플릿(`%s | findtax.kr`)이 한 번 더 붙여 브랜드명이 중복된다.
 * 여기서 접미사를 제거해 템플릿이 한 번만 붙도록 정리한다.
 */
function stripBrandSuffix(title: string): string {
  return title.replace(/\s*\|\s*(findtax\.kr|FindTax)\s*$/i, "").trim();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const article = getBlogArticle(slug);
  if (!article) {
    return { title: "찾을 수 없음" };
  }
  const url = absoluteUrl(`/blog/${slug}`);
  const cleanTitle = stripBrandSuffix(article.metaTitle);
  // 대표 이미지가 있으면 그것을, 없으면 같은 폴더 opengraph-image.tsx가
  // 글 제목으로 동적 생성하는 이미지를 쓴다. 파일 컨벤션이 만드는 URL은
  // 한글 slug가 이중 인코딩(%25EC...)돼 제목 없는 기본 이미지가 되므로,
  // 여기서 한 번만 인코딩한 URL을 명시한다.
  const imageUrl = article.image
    ? absoluteUrl(article.image.src)
    : absoluteUrl(`/blog/${encodeURIComponent(slug)}/opengraph-image`);
  return {
    title: cleanTitle,
    description: article.metaDescription,
    keywords: article.keywords,
    alternates: { canonical: url },
    robots: hasSourceReferences(article)
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      url,
      title: cleanTitle,
      description: article.metaDescription,
      type: "article",
      publishedTime: `${article.datePublished}T09:00:00+09:00`,
      modifiedTime: `${article.dateModified}T09:00:00+09:00`,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: article.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: cleanTitle,
      description: article.metaDescription,
      images: [imageUrl],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const article = getBlogArticle(slug);
  if (!article) notFound();

  const url = absoluteUrl(`/blog/${slug}`);
  const base = getBaseUrl();
  const cta = getBlogCta(article);
  const isJapanCouponHub = article.slug === "일본-쇼핑-쿠폰-면세-환급-허브";
  const affiliateOffer = getAffiliateOfferForArticle(article, { noApprovedPartners: await hasNoApprovedPartners() });
  const category = resolveBlogCategory(article);
  // 같은 카테고리의 색인 대상 글로 내부링크를 이어 크롤·색인 신호를 모은다.
  // 최신 4개만 고정하면 오래된 글은 관련글 링크를 거의 받지 못하므로,
  // 글 slug 해시로 시작 위치를 돌려 카테고리 전체에 인바운드 링크가 퍼지게 한다.
  const categoryPool = BLOG_ARTICLES.filter(
    (candidate) =>
      candidate.slug !== article.slug &&
      resolveBlogCategory(candidate).id === category.id,
  ).sort((a, b) => b.dateModified.localeCompare(a.dateModified));
  let slugHash = 0;
  for (let i = 0; i < article.slug.length; i++) {
    slugHash = (slugHash * 31 + article.slug.charCodeAt(i)) >>> 0;
  }
  const relatedStart = categoryPool.length ? slugHash % categoryPool.length : 0;
  const relatedArticles = Array.from(
    { length: Math.min(4, categoryPool.length) },
    (_, i) => categoryPool[(relatedStart + i) % categoryPool.length],
  );
  // 대표 이미지가 없는 글은 동적 OG 이미지를 본문 대표 이미지로도 쓴다.
  const coverImage = article.image ?? {
    src: `/blog/${encodeURIComponent(slug)}/opengraph-image`,
    alt: `${article.h1} 대표 이미지`,
  };

  const articleJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.h1,
    description: article.metaDescription,
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    author: {
      "@type": "Organization",
      name: siteName,
      url: `${base}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: base,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/images/hero-mark.svg"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    keywords: article.keywords.join(", "),
    articleSection: category.label,
    inLanguage: "ko-KR",
    image: absoluteUrl(coverImage.src),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "세금 가이드", item: absoluteUrl("/blog") },
      {
        "@type": "ListItem",
        position: 3,
        name: category.label,
        item: absoluteUrl(`/blog?category=${category.id}`),
      },
      { "@type": "ListItem", position: 4, name: article.h1, item: url },
    ],
  };

  const faqJsonLd = article.faq?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: article.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : null;

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
      <div className="bg-white">
      <article className={isJapanCouponHub ? "mx-auto max-w-[900px] px-4 py-5 sm:px-6 sm:py-8" : "mx-auto max-w-[820px] px-4 py-12 sm:px-6 sm:py-16"}>
        <nav className="text-sm text-neutral-600">
          <Link href="/" className="hover:text-brand">
            홈
          </Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="hover:text-brand">
            블로그
          </Link>
          <span className="mx-2">/</span>
          <span className="line-clamp-1 text-neutral-900">{article.h1}</span>
        </nav>

        <div className="mt-5">
          <Link
            href={`/blog?category=${category.id}`}
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold transition-opacity hover:opacity-80 ${category.badgeClass}`}
          >
            {category.label}
          </Link>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
          {article.h1}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          발행 <time dateTime={article.datePublished}>{article.datePublished}</time>
          {" · 수정 "}<time dateTime={article.dateModified}>{article.dateModified}</time>
          {" · 작성: "}
          <Link href="/about" rel="author" className="underline underline-offset-4">
            FindTax 편집팀
          </Link>
        </p>
        {!isJapanCouponHub ? <div className="mt-4 border-l-2 border-brand-dark pl-4 text-sm leading-6 text-neutral-600">
          <p>작성·편집: FindTax 편집팀</p>
          <p>
            출처 표시는 참고한 자료를 안내하며, 모든 내용의 최신성이나 세무사의 개별 검수를 보증하지 않습니다.
          </p>
        </div> : null}
        {affiliateOffer ? <AffiliateDisclosure offer={affiliateOffer} /> : null}
        {article.revisionNote && !isJapanCouponHub ? (
          <p className="mt-3 text-sm leading-6 text-neutral-600">이번 수정: {article.revisionNote}</p>
        ) : null}
        {article.originalSource ? (
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            원문과 작성 배경: {" "}
            <a href={article.originalSource.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              {article.originalSource.title}
            </a>
          </p>
        ) : null}
        <p className={isJapanCouponHub ? "mt-4 text-base leading-7 text-neutral-800" : "mt-8 text-lg leading-relaxed text-neutral-800"}>
          {article.intro}
        </p>
        {isJapanCouponHub ? (
          <>
            <nav aria-label="일본 쇼핑 빠른 메뉴" className="mt-5 grid grid-cols-2 gap-3">
              <a href="#section-1" className="flex min-h-12 items-center justify-center rounded-lg bg-brand px-3 py-3 text-center text-sm font-black text-brand-dark focus-visible:outline focus-visible:outline-2">쿠폰 바로 열기 ↓</a>
              <BlogCalculatorLink slug={article.slug} href={cta.href} calculatorType={cta.calculatorType} placement="intro" className="flex min-h-12 items-center justify-center rounded-lg border border-line-strong bg-white px-3 py-3 text-center text-sm font-black text-ink focus-visible:outline focus-visible:outline-2">실구매가 계산 →</BlogCalculatorLink>
            </nav>
            <p className="mt-2 text-xs leading-5 text-neutral-600">계산기에서 ‘일본 쇼핑 실구매가’ 탭을 선택하세요.</p>
            <section id="section-1" className="mt-7 scroll-mt-32" aria-label="브랜드 쿠폰">
              <h2 className="text-2xl font-bold leading-snug text-ink">{article.sections[0].h2}</h2>
              {article.sections[0].paragraphs.map((p) => <p key={p} className="mt-2 text-sm leading-6 text-ink-muted">{p}</p>)}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {article.sections[0].links?.map((link, i) => (
                  <div key={link.href} className="flex flex-col rounded-xl border border-line bg-white p-4 shadow-sm">
                    <p className="text-xs font-bold text-neutral-500">{String(i + 1).padStart(2, "0")} · 공개 쿠폰</p>
                    <h3 className="mt-1 text-xl font-black leading-snug text-ink">{link.label}</h3>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="mt-3 flex min-h-12 items-center justify-center rounded-lg border border-line-strong bg-surface-muted px-4 py-3 text-center text-sm font-bold text-ink hover:bg-white focus-visible:outline focus-visible:outline-2" aria-label={link.label + " 쿠폰 화면 열기"}>쿠폰 화면 열기 ↗</a>
                    <p className="mt-3 flex-1 text-sm leading-6 text-neutral-700">{link.note}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : null}
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImage.src}
            alt={coverImage.alt}
            width={1200}
            height={630}
            fetchPriority="high"
            className="w-full rounded-lg border border-line"
          />
          {article.image?.caption ? (
            <figcaption className="mt-2 text-sm leading-6 text-neutral-500">
              {article.image.caption}
            </figcaption>
          ) : null}
        </figure>
        {!isJapanCouponHub ? <BlogPostCta
          slug={article.slug}
          title={cta.title}
          description={cta.description}
          href={cta.href}
          calculatorType={cta.calculatorType}
          placement="intro"
        /> : null}
        {!hasSourceReferences(article) ? (
          <aside className="mt-5 border-l-4 border-amber-600 bg-amber-50 p-4 text-sm leading-7 text-ink">
            보관된 이전 글입니다. 출처 보완이 필요하므로 이 글만으로 신고나 거래를 결정하지 마세요.
            <Link href="/blog" className="ml-2 font-semibold underline underline-offset-4">현재 가이드 보기</Link>
          </aside>
        ) : null}

        <nav aria-label="이 글의 목차" className="mt-8 border-y border-line py-5">
          <h2 className="text-base font-bold text-ink">이 글에서 확인할 내용</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6">
            {article.sections.map((section, index) => (
              <li key={section.h2}>
                <a href={`#section-${index + 1}`} className="text-neutral-700 underline decoration-neutral-300 underline-offset-4 hover:text-ink">
                  {section.h2}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {article.sections.map((s, index) => (isJapanCouponHub && index === 0 ? null :
          <section key={s.h2} id={`section-${index + 1}`} className="mt-10 scroll-mt-32">
            <h2 className="text-2xl font-bold leading-snug text-ink">{s.h2}</h2>
            {s.paragraphs.map((p, i) => (
              <p key={i} className="mt-4 leading-8 text-ink-muted">
                {p}
              </p>
            ))}
            {s.table ? (
              <div className="mt-5 overflow-x-auto rounded-lg border border-line" role="region" aria-label={s.table.caption} tabIndex={0}>
                <table className="w-full min-w-[540px] border-collapse text-left text-sm leading-6">
                  <caption className="bg-white px-4 py-3 text-left font-semibold text-ink">{s.table.caption}</caption>
                  <thead className="bg-surface-muted text-ink">
                    <tr>{s.table.headers.map((header) => <th key={header} scope="col" className="px-4 py-3 font-bold">{header}</th>)}</tr>
                  </thead>
                  <tbody>{s.table.rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-t border-line">
                      {row.map((cell, columnIndex) => columnIndex === 0
                        ? <th key={columnIndex} scope="row" className="px-4 py-3 font-semibold text-ink">{cell}</th>
                        : <td key={columnIndex} className="px-4 py-3 text-neutral-700">{cell}</td>)}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            ) : null}
            {s.links?.length ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {s.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-14 flex-col justify-center rounded-lg border border-line-strong bg-surface-muted px-5 py-3 transition-colors hover:bg-white"
                  >
                    <span className="text-sm font-bold text-neutral-950">{link.label} →</span>
                    {link.note ? <span className="mt-0.5 text-xs leading-5 text-neutral-600">{link.note}</span> : null}
                  </a>
                ))}
              </div>
            ) : null}
            {s.checklist ? (
              <ul className="mt-5 list-disc space-y-3 border-l-2 border-brand-dark pl-7 text-base leading-7 text-neutral-700">
                {s.checklist.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ) : null}
          </section>
        ))}

        {article.faq?.length ? (
          <section className="mt-12 border-t border-line pt-8" aria-label="자주 묻는 질문">
            <h2 className="text-2xl font-bold leading-snug text-ink">자주 묻는 질문</h2>
            <div className="mt-5 space-y-6">
              {article.faq.map((item) => (
                <div key={item.question}>
                  <h3 className="text-lg font-bold leading-snug text-ink">{item.question}</h3>
                  <p className="mt-2 leading-8 text-ink-muted">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12 rounded-lg border border-line-strong bg-surface-muted p-6">
          <p className="leading-8 text-ink-muted">{article.closing}</p>
        </div>

        {article.sources?.length ? (
          <section className="mt-10 border-t border-line pt-6">
            <h2 className="text-base font-bold text-ink">출처와 참고 자료</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-neutral-800 underline underline-offset-4 hover:text-brand-dark"
                  >
                    {source.title}
                  </a>
                  <span className="ml-2 text-neutral-500">확인 {source.checkedAt}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <aside className="mt-8 border-y border-line py-5 text-sm leading-7 text-ink-muted">
          <p>
            이 글은 일반적인 정보 제공을 위한 자료이며 개별 세무 자문이나 신고 대행이 아닙니다.
            출처 확인일은 전문가 검수일을 뜻하지 않습니다. 실제 신고·가입 전에는 해당 연도와 본인 상황에 적용되는 요건을 확인하세요.
          </p>
          <p className="mt-2">
            <Link href="/editorial-policy" className="font-semibold text-neutral-800 underline underline-offset-4">
              편집 원칙과 수정 정책 보기
            </Link>
            {" · "}<Link href="/support" className="font-semibold text-neutral-800 underline underline-offset-4">오류 제보</Link>
          </p>
        </aside>

        <SiteAdMid />

        {relatedArticles.length ? (
          <nav aria-label="관련 가이드" className="mt-10 border-t border-line pt-6">
            <h2 className="text-base font-bold text-ink">관련 가이드</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {relatedArticles.map((related) => (
                <li key={related.slug}>
                  <Link
                    href={`/blog/${related.slug}`}
                    className="font-medium text-neutral-800 underline underline-offset-4 hover:text-brand-dark"
                  >
                    {related.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        <nav aria-label="세금 허브" className="mt-8 flex flex-wrap gap-2 text-sm font-semibold">
          <Link href="/calculator" className="rounded-full border border-line bg-white px-4 py-2 text-neutral-800 hover:border-line-strong">
            전체 계산기
          </Link>
          <Link href={`/blog?category=${category.id}`} className="rounded-full border border-line bg-white px-4 py-2 text-neutral-800 hover:border-line-strong">
            {category.label} 가이드 더 보기
          </Link>
          <Link href="/situation" className="rounded-full border border-line bg-white px-4 py-2 text-neutral-800 hover:border-line-strong">
            상황별 세무 안내
          </Link>
          <Link href="/region" className="rounded-full border border-line bg-white px-4 py-2 text-neutral-800 hover:border-line-strong">
            지역별 세무사 찾기
          </Link>
        </nav>

        {isJapanCouponHub ? (
          <div className="mt-8 rounded-xl border border-line-strong bg-surface-muted p-5">
            <h2 className="text-xl font-black text-ink">쇼핑 예산을 다시 확인하세요</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">쿠폰 적용 후 일본 실구매가와 한국 입국 면세 범위를 따로 확인하세요.</p>
            <BlogCalculatorLink slug={article.slug} href={cta.href} calculatorType={cta.calculatorType} placement="article_end" className="mt-3 inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-4 py-3 text-sm font-bold text-brand-dark">실구매가·면세 계산 →</BlogCalculatorLink>
          </div>
        ) : <BlogPostCta
          slug={article.slug}
          title={cta.title}
          description={cta.description}
          href={cta.href}
          calculatorType={cta.calculatorType}
          {...(cta.calculatorType === "retirement_income" ? { secondaryHref: "/calculator/연말정산", secondaryLabel: "연금·IRP 절세 확인" } : {})}
        />}
        {affiliateOffer ? <AffiliateOfferCard offer={affiliateOffer} /> : null}
      </article>
      </div>
    </>
  );
}
