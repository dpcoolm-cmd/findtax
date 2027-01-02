import { BLOG_ARTICLES_PART1 } from "@/lib/blog/all-posts-part1";
import { BLOG_ARTICLES_PART2 } from "@/lib/blog/all-posts-part2";
import { BLOG_ARTICLES_PART3 } from "@/lib/blog/all-posts-part3";
import { BLOG_ARTICLES_PART4 } from "@/lib/blog/all-posts-part4";
import { BLOG_ARTICLES_PART5 } from "@/lib/blog/all-posts-part5";
import { BLOG_ARTICLES_PART6 } from "@/lib/blog/all-posts-part6";
import { BLOG_ARTICLES_PART7 } from "@/lib/blog/all-posts-part7";
import { BLOG_ARTICLES_PART8 } from "@/lib/blog/all-posts-part8";
import { BLOG_ARTICLES_PART9 } from "@/lib/blog/all-posts-part9";
import { BLOG_ARTICLES_PART10 } from "@/lib/blog/all-posts-part10";
import { BLOG_ARTICLES_PART11 } from "@/lib/blog/all-posts-part11";
import { BLOG_ARTICLES_PART12 } from "@/lib/blog/all-posts-part12";
import { BLOG_ARTICLES_PART13 } from "@/lib/blog/all-posts-part13";
import { BLOG_ARTICLES_PART14 } from "@/lib/blog/all-posts-part14";
import { BLOG_ARTICLES_PART15 } from "@/lib/blog/all-posts-part15";
import { BLOG_ARTICLES_PART16 } from "@/lib/blog/all-posts-part16";
import { BLOG_ARTICLES_PART17 } from "@/lib/blog/all-posts-part17";
import { BLOG_ARTICLES_PART18 } from "@/lib/blog/all-posts-part18";
import { BLOG_ARTICLES_PART19 } from "@/lib/blog/all-posts-part19";
import { BLOG_ARTICLES_PART20 } from "@/lib/blog/all-posts-part20";
import { BLOG_ARTICLES_PART21 } from "@/lib/blog/all-posts-part21";
import { BLOG_ARTICLES_PART22 } from "@/lib/blog/all-posts-part22";
import { BLOG_ARTICLES_PART23 } from "@/lib/blog/all-posts-part23";
import { BLOG_ARTICLES_PART24 } from "@/lib/blog/all-posts-part24";
import { BLOG_ARTICLES_PART25 } from "@/lib/blog/all-posts-part25";
import { BLOG_ARTICLES_PART26 } from "@/lib/blog/all-posts-part26";
import { BLOG_ARTICLES_PART37 } from "@/lib/blog/all-posts-part37";
import { BLOG_ARTICLES_PART38 } from "@/lib/blog/all-posts-part38";
import { BLOG_ARTICLES_PART39 } from "@/lib/blog/all-posts-part39";
import { BLOG_ARTICLES_PART40 } from "@/lib/blog/all-posts-part40";
import { BLOG_ARTICLES_PART41 } from "@/lib/blog/all-posts-part41";
import { BLOG_ARTICLES_PART42 } from "@/lib/blog/all-posts-part42";
import { BLOG_ARTICLES_PART43 } from "@/lib/blog/all-posts-part43";
import { BLOG_ARTICLES_PART44 } from "@/lib/blog/all-posts-part44";
import { BLOG_ARTICLES_PART45 } from "@/lib/blog/all-posts-part45";
import { BLOG_ARTICLES_PART46_A } from "@/lib/blog/all-posts-part46-a";
import { BLOG_ARTICLES_PART46_B } from "@/lib/blog/all-posts-part46-b";
import { BLOG_ARTICLES_PART46_C } from "@/lib/blog/all-posts-part46-c";
import { BLOG_ARTICLES_PART47 } from "@/lib/blog/all-posts-part47";
import { BLOG_ARTICLES_PART48 } from "@/lib/blog/all-posts-part48";
import { BLOG_ARTICLES_SPONSORED } from "@/lib/blog/all-posts-sponsored";
import { RECOVERED_2026_12_P4 } from "@/lib/blog/recovered-2026-12-p4";
import { RECOVERED_2026_12_P5 } from "@/lib/blog/recovered-2026-12-p5";
import { RECOVERED_2026_12_P6 } from "@/lib/blog/recovered-2026-12-p6";
import { RECOVERED_2026_12_P7 } from "@/lib/blog/recovered-2026-12-p7";
import { RECOVERED_2026_12_P8 } from "@/lib/blog/recovered-2026-12-p8";
import { RECOVERED_2026_12_P3 } from "@/lib/blog/recovered-2026-12-p3";
import { RECOVERED_2026_12_P2 } from "@/lib/blog/recovered-2026-12-p2";
import { RECOVERED_2026_12_P1 } from "@/lib/blog/recovered-2026-12-p1";
import { RECOVERED_2026_12 } from "@/lib/blog/recovered-2026-12";
import { mergeBlogExtra } from "@/lib/blog/extra-body";
import type { BlogArticle } from "@/lib/blog/types";
import { hasSourceReferences } from "./source-references";
export { hasSourceReferences } from "./source-references";

function finalizeArticle(a: BlogArticle): BlogArticle {
  return mergeBlogExtra(a);
}

/**
 * 최신 파트가 앞에 오도록 나열합니다. 같은 slug가 여러 파트에 있으면
 * 앞(=더 최신)에 있는 글이 이기고 뒤의 글은 자동으로 제외됩니다.
 * 새 파트를 추가할 때는 import 후 이 배열 맨 앞에 넣기만 하면 됩니다.
 */
const ALL_PARTS: BlogArticle[][] = [
  BLOG_ARTICLES_PART48,
  BLOG_ARTICLES_PART47,
  BLOG_ARTICLES_PART46_A,
  BLOG_ARTICLES_PART46_B,
  BLOG_ARTICLES_PART46_C,
  BLOG_ARTICLES_PART45,
  BLOG_ARTICLES_PART44,
  BLOG_ARTICLES_PART43,
  BLOG_ARTICLES_PART42,
  BLOG_ARTICLES_PART41,
  BLOG_ARTICLES_PART40,
  BLOG_ARTICLES_PART39,
  BLOG_ARTICLES_PART38,
  BLOG_ARTICLES_PART37,
  BLOG_ARTICLES_PART26,
  BLOG_ARTICLES_PART25,
  BLOG_ARTICLES_PART24,
  BLOG_ARTICLES_SPONSORED,
  BLOG_ARTICLES_PART23,
  BLOG_ARTICLES_PART22,
  BLOG_ARTICLES_PART21,
  BLOG_ARTICLES_PART20,
  BLOG_ARTICLES_PART19,
  BLOG_ARTICLES_PART18,
  BLOG_ARTICLES_PART17,
  BLOG_ARTICLES_PART16,
  BLOG_ARTICLES_PART15,
  BLOG_ARTICLES_PART14,
  BLOG_ARTICLES_PART13,
  BLOG_ARTICLES_PART12,
  BLOG_ARTICLES_PART11,
  BLOG_ARTICLES_PART10,
  BLOG_ARTICLES_PART9,
  BLOG_ARTICLES_PART8,
  BLOG_ARTICLES_PART7,
  BLOG_ARTICLES_PART6,
  BLOG_ARTICLES_PART5,
  BLOG_ARTICLES_PART4,
  BLOG_ARTICLES_PART3,
  BLOG_ARTICLES_PART1,
  BLOG_ARTICLES_PART2,
  RECOVERED_2026_12,
  RECOVERED_2026_12_P1,
  RECOVERED_2026_12_P2,
  RECOVERED_2026_12_P3,
  RECOVERED_2026_12_P4,
  RECOVERED_2026_12_P5,
  RECOVERED_2026_12_P6,
  RECOVERED_2026_12_P7,
  RECOVERED_2026_12_P8,
];

function dedupeBySlug(articles: BlogArticle[]): BlogArticle[] {
  const seen = new Set<string>();
  const out: BlogArticle[] = [];
  for (const article of articles) {
    if (seen.has(article.slug)) continue;
    seen.add(article.slug);
    out.push(article);
  }
  return out;
}

const ALL_BLOG_ARTICLES: BlogArticle[] = dedupeBySlug(
  ALL_PARTS.flat(),
).map(finalizeArticle);


/**
 * Public blog surfaces only include articles with directly checkable sources.
 * Older drafts remain addressable for link continuity, but are noindex and are
 * excluded from listings and the sitemap until source references are supplied.
 * This structural filter does not certify factual accuracy or expert review.
 */
export const BLOG_ARTICLES: BlogArticle[] = ALL_BLOG_ARTICLES.filter(hasSourceReferences);

const bySlug = new Map(ALL_BLOG_ARTICLES.map((a) => [a.slug, a]));

export function getBlogArticle(slug: string): BlogArticle | undefined {
  return bySlug.get(slug);
}

export function getAllBlogSlugs(): string[] {
  return BLOG_ARTICLES.map((a) => a.slug);
}

/** 본문 글자수(공백·줄바꿈 포함) — 일반적인 ‘글자 수’ 기준 */
export function countBlogBodyChars(article: BlogArticle): number {
  const parts = [
    article.intro,
    ...article.sections.flatMap((s) => [
      s.h2, ...s.paragraphs, ...(s.checklist ?? []),
      ...(s.table ? [s.table.caption, ...s.table.headers, ...s.table.rows.flat()] : []),
    ]),
    ...(article.faq?.flatMap((item) => [item.question, item.answer]) ?? []),
    article.closing,
  ];
  return parts.join("\n").length;
}
