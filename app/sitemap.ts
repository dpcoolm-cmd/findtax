import type { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/lib/blog/posts";
import { CALCULATOR_SLUGS } from "@/lib/seo/calculators";
import { getBaseUrl } from "@/lib/seo/site";
import {
  calculatorPath,
  regionSidoPath,
  regionSigunguPath,
  situationPath,
} from "@/lib/seo/urls";
import {
  INDEXABLE_SIDOS,
  REGION_GUIDES,
  REGION_GUIDE_LAST_MODIFIED,
} from "@/lib/seo/region-guides";
import { TAX_SITUATIONS } from "@/lib/situations";

export const revalidate = 86400;

/**
 * 정적 페이지의 실제 콘텐츠 갱신일. 해당 페이지 내용을 고칠 때 함께 갱신한다.
 * (lastmod를 배포일·오늘 날짜로 일괄 찍으면 구글이 신호를 무시한다.
 *  changefreq/priority도 구글이 사용하지 않아 넣지 않는다.)
 */
const STATIC_LAST_MODIFIED: Record<string, string> = {
  "/": "2026-12-27",
  "/consult": "2026-07-25",
  "/situation": "2026-07-19",
  "/calculator": "2026-12-27",
  "/calculator/travel-customs": "2026-10-26",
  "/calculator/jangbu": "2026-07-19",
  "/calculator/retirement-income": "2026-09-06",
  "/calculator/savings-interest": "2026-09-24",
  "/region": "2026-12-26",
  "/about": "2026-09-11",
  "/editorial-policy": "2026-09-23",
  "/support": "2026-04-25",
  "/terms": "2026-09-11",
  "/privacy": "2026-09-11",
};
const SITUATION_LAST_MODIFIED = "2026-07-16";
const CALCULATOR_LAST_MODIFIED = "2026-10-26";
/** 2027-01-01 계산기 요율·세율 갱신으로 내용이 실제로 바뀐 계산기만 따로 찍는다. */
const CALCULATOR_LAST_MODIFIED_OVERRIDES: Partial<Record<string, string>> = {
  종합소득세: "2027-01-01",
  "4대보험": "2027-01-01",
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getBaseUrl().replace(/\/$/, "");

  const latestArticleModified = BLOG_ARTICLES.reduce(
    (latest, article) =>
      article.dateModified > latest ? article.dateModified : latest,
    "1970-01-01",
  );

  const urls: MetadataRoute.Sitemap = [
    ...Object.entries(STATIC_LAST_MODIFIED).map(([path, lastModified]) => ({
      url: path === "/" ? `${base}/` : `${base}${path}`,
      lastModified: new Date(lastModified),
    })),
    // 블로그 목록은 최신 글 수정일을 따른다.
    { url: `${base}/blog`, lastModified: new Date(latestArticleModified) },
  ];

  // 출처가 있는 색인 대상 글만 등재된다 (noindex 글은 BLOG_ARTICLES에서 제외됨).
  for (const article of BLOG_ARTICLES) {
    urls.push({
      url: `${base}/blog/${article.slug}`,
      lastModified: new Date(article.dateModified),
    });
  }

  for (const situation of TAX_SITUATIONS) {
    urls.push({
      url: `${base}${situationPath(situation.id)}`,
      lastModified: new Date(SITUATION_LAST_MODIFIED),
    });
  }

  for (const slug of CALCULATOR_SLUGS) {
    urls.push({
      url: `${base}${calculatorPath(slug)}`,
      lastModified: new Date(CALCULATOR_LAST_MODIFIED_OVERRIDES[slug] ?? CALCULATOR_LAST_MODIFIED),
    });
  }

  // 단계적 색인 개방 지역만 등재한다 (나머지 지역 페이지는 noindex 유지).
  for (const sido of INDEXABLE_SIDOS) {
    urls.push({
      url: `${base}${regionSidoPath(sido)}`,
      lastModified: new Date(REGION_GUIDE_LAST_MODIFIED),
    });
  }
  for (const guide of REGION_GUIDES) {
    urls.push({
      url: `${base}${regionSigunguPath(guide.sido, guide.sigungu)}`,
      lastModified: new Date(REGION_GUIDE_LAST_MODIFIED),
    });
  }

  // 같은 URL이 두 번 등재되지 않도록 방어적으로 중복을 제거한다.
  const seen = new Set<string>();
  return urls.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
