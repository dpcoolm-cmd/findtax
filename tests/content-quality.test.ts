import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BLOG_ARTICLES_PART4 } from "../lib/blog/all-posts-part4.ts";
import { BLOG_ARTICLES_PART1 } from "../lib/blog/all-posts-part1.ts";
import { mergeBlogExtra } from "../lib/blog/extra-body.ts";
import { hasSourceReferences } from "../lib/blog/source-references.ts";
import { getBlogCta, getBlogIndexCta } from "../lib/blog/cta.ts";
import { RECOVERED_2026_12_P4 } from "../lib/blog/recovered-2026-12-p4.ts";
import { RECOVERED_2026_12_P5 } from "../lib/blog/recovered-2026-12-p5.ts";
import { RECOVERED_2026_12_P6 } from "../lib/blog/recovered-2026-12-p6.ts";
import { RECOVERED_2026_12_P7 } from "../lib/blog/recovered-2026-12-p7.ts";
import { RECOVERED_2026_12_P8 } from "../lib/blog/recovered-2026-12-p8.ts";
import { RECOVERED_2026_12_P3 } from "../lib/blog/recovered-2026-12-p3.ts";
import { RECOVERED_2026_12_P2 } from "../lib/blog/recovered-2026-12-p2.ts";
import { RECOVERED_2026_12_P1 } from "../lib/blog/recovered-2026-12-p1.ts";
import { RECOVERED_2026_12 } from "../lib/blog/recovered-2026-12.ts";
import { BLOG_CATEGORIES, resolveBlogCategory } from "../lib/blog/categories.ts";
import { BLOG_ARTICLES_PART10 } from "../lib/blog/all-posts-part10.ts";
import { BLOG_ARTICLES_PART5 } from "../lib/blog/all-posts-part5.ts";
import { getContentReviewFlags } from "../lib/blog/content-audit.ts";

test("revised policy articles distinguish proposals throughout the reading path", () => {
  for (const original of BLOG_ARTICLES_PART10.slice(0, 2)) {
    const article = mergeBlogExtra(original);
    assert.equal(article.datePublished, "2026-09-02");
    assert.equal(article.dateModified, "2026-09-22");
    assert.ok(article.revisionNote);
    assert.deepEqual(article.sections, original.sections);
    assert.ok(article.sections.some((section) => section.table));
    assert.ok(article.sections.some((section) => section.checklist?.length));
    assert.deepEqual(getContentReviewFlags(article), ["CHECK_PROPOSAL_VS_ENACTED"]);
    for (const section of article.sections) {
      for (const row of section.table?.rows ?? []) {
        assert.equal(row.length, section.table?.headers.length);
      }
    }
  }
});

test("policy corrections retain exclusions, calculation limits and suitable handoffs", () => {
  const [business, family, platform] = BLOG_ARTICLES_PART10;
  assert.match(JSON.stringify(business), /15년/);
  assert.match(getBlogCta(business).description, /가업상속공제.*계산하지 않습니다/);
  assert.match(JSON.stringify(family), /2024~2026/);
  assert.match(JSON.stringify(family), /근로소득자만을 대상으로 하는 것은 아닙니다/);
  assert.equal(getBlogCta(family).href, "/calculator");
  assert.match(JSON.stringify(platform), /1\.1%포인트/);
  assert.match(JSON.stringify(platform), /연말정산 대상 인적용역/);
  assert.match(JSON.stringify(platform), /환급액이 아닙니다/);
  assert.equal(getBlogCta(platform).href, "/calculator/종합소득세");
  const moneyTable = platform.sections.find((section) => section.table?.caption.startsWith("100만원"))?.table;
  assert.deepEqual(moneyTable?.rows, [
    ["지급액", "1,000,000원", "1,000,000원"],
    ["미리 낸 세금", "33,000원", "22,000원"],
    ["세금 차감 후 수령액", "967,000원", "978,000원"],
  ]);
});

test("audit flags proposal metadata mismatches and generic sources without certifying accuracy", () => {
  const article = { ...BLOG_ARTICLES_PART10[0], h1: "세금이 달라집니다", metaTitle: "혜택이 늘어납니다", metaDescription: "더 많은 공제가 적용됩니다", sources: [{ title: "국세청", url: "https://www.nts.go.kr/", checkedAt: "2026-09-15" }] };
  const flags = getContentReviewFlags(article);
  assert.ok(flags.includes("CHECK_PROPOSAL_HEADLINE"));
  assert.ok(flags.includes("CHECK_PROPOSAL_DESCRIPTION"));
  assert.ok(flags.includes("SPECIFIC_SOURCE_NEEDED"));
  assert.ok(!flags.includes("SOURCE_REFERENCES_NEEDED"));
  assert.ok(getContentReviewFlags({ ...article, sources: [] }).includes("SOURCE_REFERENCES_NEEDED"));
});

test("audit includes appended content rather than only the catalog body", () => {
  const starter = BLOG_ARTICLES_PART1.find((article) => article.slug === "2026-종합소득세-신고-방법");
  assert.ok(starter);
  assert.ok(mergeBlogExtra(starter).sections.length > starter.sections.length);
  const script = readFileSync(new URL("../scripts/audit-blog-content.mjs", import.meta.url), "utf8");
  assert.match(script, /mergeBlogExtra\(article\)/);
});

const reviewedSlugs = [
  "부가세-신고-세무사-직접-판단",
  "프리랜서-3점3-종합소득세-환급-추가납부",
];

test("revised gift guide keeps its URL and replaces stale appended content", () => {
  const original = BLOG_ARTICLES_PART1.find((article) => article.slug === "증여세-계산-방법-쉽게");
  assert.ok(original);
  const article = mergeBlogExtra(original);
  assert.ok(hasSourceReferences(article));
  assert.equal(article.datePublished, "2026-04-18");
  assert.ok(article.sections.some((section) => section.table?.rows.length === 5));
  assert.ok(article.sections.some((section) => section.checklist?.length));
  assert.doesNotMatch(JSON.stringify(article), /신고 기한을 놓치면 공제를 못 받거나|무료 상담으로 먼저/);
  assert.equal(getBlogCta(article).href, "/calculator/증여세");
});

test("starter guides have usable tables, checklists and specific sources", () => {
  for (const slug of reviewedSlugs) {
    const article = BLOG_ARTICLES_PART4.find((item) => item.slug === slug);
    assert.ok(article, slug);
    assert.ok(article.revisionNote);
    assert.ok(article.dateModified >= article.datePublished);
    assert.ok(article.sections.some((section) => section.table));
    assert.ok(article.sections.some((section) => section.checklist?.length));
    assert.ok(article.sources?.length);
    for (const source of article.sources) {
      const url = new URL(source.url);
      assert.equal(url.protocol, "https:");
      assert.notEqual(url.pathname, "/", "Source must link to a specific document");
      assert.match(source.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    }
    for (const section of article.sections) {
      if (!section.table) continue;
      assert.ok(section.table.caption);
      for (const row of section.table.rows) {
        assert.equal(row.length, section.table.headers.length);
        assert.ok(row.every((cell) => cell.trim()));
      }
    }
    assert.deepEqual(mergeBlogExtra(article).sections, article.sections);
  }
});

test("short articles do not acquire automatic length padding", () => {
  const example = { ...BLOG_ARTICLES_PART4[0], slug: "short-test", sections: [] };
  assert.deepEqual(mergeBlogExtra(example).sections, []);
  const posts = readFileSync(new URL("../lib/blog/posts.ts", import.meta.url), "utf8");
  assert.doesNotMatch(posts, /buildLengthPadSection|countBlogBodyChars\(m\)/);
});

test("global layout preserves analytics and loads approved AdSense auto ads once", () => {
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  const footer = readFileSync(new URL("../components/Footer.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(layout, /CoupangRecommendBanner|<SiteAd|130px/);
  assert.doesNotMatch(footer, /<SiteAd/);
  assert.match(layout, /google-adsense-account/);
  assert.match(layout, /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=/);
  // Auto ads load after hydration to avoid React hydration mismatch.
  assert.match(layout, /id="google-adsense"[\s\S]*?strategy="afterInteractive"/);
  assert.equal((layout.match(/id="google-adsense"/g) ?? []).length, 1);
  assert.match(layout, /crossOrigin="anonymous"/);
  assert.match(layout, /google-tag-manager/);
  assert.match(footer, /\/editorial-policy/);
  assert.match(footer, /\/about/);
});

test("remote article batches stay registered and sitemap includes opened regions only", () => {
  const posts = readFileSync(new URL("../lib/blog/posts.ts", import.meta.url), "utf8");
  for (let part = 6; part <= 11; part++) {
    assert.match(posts, new RegExp(`import \\{ BLOG_ARTICLES_PART${part} \\}`));
    assert.match(posts, new RegExp(`^  BLOG_ARTICLES_PART${part},`, "m"));
  }
  const sitemap = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");
  assert.match(sitemap, /INDEXABLE_SIDOS/);
  assert.match(sitemap, /REGION_GUIDES/);
  assert.doesNotMatch(sitemap, /listActiveRegionPairs/);
  assert.doesNotMatch(sitemap, /new Date\(\)/);
  assert.match(sitemap, /new Date\(article.dateModified\)/);
});

test("public listings require references without claiming factual verification", () => {
  const posts = readFileSync(new URL("../lib/blog/posts.ts", import.meta.url), "utf8");
  const page = readFileSync(new URL("../app/blog/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(posts, /ALL_BLOG_ARTICLES\.filter\(hasSourceReferences\)/);
  assert.match(posts, /const bySlug = new Map\(ALL_BLOG_ARTICLES/);
  assert.match(page, /hasSourceReferences/);
  assert.doesNotMatch(page, /요건·기한·수치를 대조했습니다|확인한 공식 자료/);
  assert.match(page, /index: false, follow: true/);
});

test("public trust pages do not present themselves as unfinished templates", () => {
  const privacy = readFileSync(new URL("../app/privacy/page.tsx", import.meta.url), "utf8");
  const terms = readFileSync(new URL("../app/terms/page.tsx", import.meta.url), "utf8");
  const about = readFileSync(new URL("../app/about/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(`${privacy}\n${terms}`, /기본 개인정보처리방침|작성된 기본 약관|최종 점검이 필요/);
  assert.match(about, /누가 운영하나요/);
  assert.match(about, /세무법인이나 세무대리인이 아니며/);
});

test("source references reject missing sources, unsafe URLs and impossible dates", () => {
  const source = { title: "Example", url: "https://example.org/document", checkedAt: "2026-09-12" };
  assert.equal(hasSourceReferences({ sources: [source] }), true);
  assert.equal(hasSourceReferences({}), false);
  for (const patch of [{ url: "javascript:alert(1)" }, { checkedAt: "2026-02-30" }, { title: " " }, { checkedAt: "no-date" }]) {
    assert.equal(hasSourceReferences({ sources: [{ ...source, ...patch }] }), false);
  }
});

test("article CTA follows the main subject, with a generic fallback", () => {
  for (const [slug, href] of [
    ["증여세-계산-방법-쉽게", "/calculator/증여세"],
    ["가족간-차용증-증여세-적정이자율", "/calculator/증여세"],
    ["상속세-신고기한-배우자공제", "/calculator/상속증여"],
    ["프리랜서-3점3-종합소득세-환급-추가납부", "/calculator/종합소득세"],
    ["연금저축-irp-etf-구성-초보", "/calculator/retirement-income"],
    ["재산세-9월-정기분-납부", "/calculator"],
  ]) assert.equal(getBlogCta({ slug, h1: slug }).href, href);
});

test("blog index CTA changes only for year-end and travel categories", () => {
  const fallback = { href: "/calculator/부업", label: "부업 세금 계산기 보기" };
  assert.deepEqual(getBlogIndexCta(null), fallback);
  for (const { id } of BLOG_CATEGORIES) {
    assert.deepEqual(getBlogIndexCta(id), id === "year_end"
      ? { href: "/calculator/연말정산", label: "연금저축·IRP 세액공제 계산하기" }
      : id === "travel"
        ? { href: "/calculator/travel-customs", label: "해외여행 면세·관세 계산기 보기" }
        : fallback);
  }
  const page = readFileSync(new URL("../app/blog/page.tsx", import.meta.url), "utf8");
  assert.match(page, /getBlogIndexCta\(activeCategory\)/);
  assert.match(page, /href=\{primaryCalculatorLink\.href\}[\s\S]*?\{primaryCalculatorLink\.label\}/);
});

test("restored priority URLs retain unique original slugs, dates, sources and safe CTA", () => {
  const slugs = [
    "초등-학원비-교육비-세액공제-2026", "pension-savings-irp-additional-contribution-2026",
    "2026-japan-tax-free-refund-guide", "japan-donki-tax-free-food-consumption",
    "visit-japan-web-family-qr-tax-free", "japan-whisky-korea-duty-free-limit",
    "japan-yen-exchange-card-atm-customs-rate", "japan-tax-free-korea-entry-customs",
  ];
  assert.deepEqual(RECOVERED_2026_12.map((a) => a.slug), slugs);
  for (const article of RECOVERED_2026_12) {
    assert.ok(hasSourceReferences(article));
    assert.ok(article.datePublished <= article.dateModified);
    assert.ok(article.intro.length > 0 && article.closing.length > 0);
    assert.deepEqual(mergeBlogExtra(article).sections, article.sections);
    for (const section of article.sections) {
      for (const row of section.table?.rows ?? [])
        assert.equal(row.length, section.table?.headers.length);
    }
    if (article.category === "travel") {
      assert.equal(resolveBlogCategory(article).id, "travel");
      assert.equal(getBlogCta(article).href, "/calculator/travel-customs");
      assert.match(getBlogCta(article).description, /한도를 넘거나 조건 확인이 필요한 경우 정밀 세액은 관세청 공식 예상세액 조회/);
      assert.doesNotMatch(getBlogCta(article).description, /주류 사례의 참고 세액/);
    }
  }
  assert.equal(getBlogCta(RECOVERED_2026_12[0]).href, "/calculator");
  assert.equal(getBlogCta(RECOVERED_2026_12[1]).href, "/calculator/연말정산");
  const catalog = readFileSync(new URL("../lib/blog/posts.ts", import.meta.url), "utf8");
  assert.match(catalog, /BLOG_ARTICLES_PART2,\s+RECOVERED_2026_12,\s+RECOVERED_2026_12_P1,\s+RECOVERED_2026_12_P2,\s+RECOVERED_2026_12_P3,\s+RECOVERED_2026_12_P4,\s+RECOVERED_2026_12_P5,\s+RECOVERED_2026_12_P6,\s+RECOVERED_2026_12_P7,\s+RECOVERED_2026_12_P8,\s+\];/);
});

test("P1 restores five original year-end guides with limited and accurate directory CTA", () => {
  const slugs = [
    "2026-dual-income-child-deduction-allocation", "2026-child-tax-credit-card-academy",
    "연말정산-카드공제-체크카드-전환-계산", "월세-세액공제-계약서-전입신고-이체내역",
    "이직-중도퇴사-연말정산-원천징수영수증",
  ];
  assert.deepEqual(RECOVERED_2026_12_P1.map(a => a.slug), slugs);
  for (const article of RECOVERED_2026_12_P1) {
    assert.ok(hasSourceReferences(article));
    assert.equal(resolveBlogCategory(article).id, "year_end");
    assert.match(article.intro, /2026년 귀속/);
    assert.deepEqual(mergeBlogExtra(article).sections, article.sections);
    assert.equal(getBlogCta(article).href, "/calculator");
    assert.match(getBlogCta(article).description, /직접 계산하지 않습니다/);
    for (const section of article.sections)
      for (const row of section.table?.rows ?? [])
        assert.equal(row.length, section.table?.headers.length);
  }
});


test("P2 preserves exact original slugs, dates, source references and qualified CTA", () => {
  const expected = [["기부금-세액공제-한도-이월공제-총정리", "2026-09-30"], ["퇴직금-계산-방법-지급-기한", "2026-10-14"], ["주휴수당-지급-조건", "2026-10-14"]];
  assert.deepEqual(RECOVERED_2026_12_P2.map(a => [a.slug, a.datePublished]), expected);
  for (const article of RECOVERED_2026_12_P2) {
    assert.ok(hasSourceReferences(article));
    assert.equal(article.dateModified, "2026-12-28");
    assert.deepEqual(mergeBlogExtra(article).sections, article.sections);
    assert.equal(getBlogCta(article).href, "/calculator");
    for (const section of article.sections) for (const row of section.table?.rows ?? []) assert.equal(row.length, section.table?.headers.length);
  }
  assert.match(getBlogCta(RECOVERED_2026_12_P2[0]).description, /직접 계산하지 않습니다/);
  for (const article of RECOVERED_2026_12_P2.slice(1)) assert.match(getBlogCta(article).description, /확정 도구가 아닙니다/);
});


test("P3 restores three original finance guides with accurate CTA limits and original dates", () => {
  const expected = ["노란우산공제-소득공제-한도-확대-2026", "미국ETF-직접투자-국내상장ETF-세금비교", "배당-2천만원-금융소득종합과세-건강보험료"];
  assert.deepEqual(RECOVERED_2026_12_P3.map(a => a.slug), expected);
  for (const article of RECOVERED_2026_12_P3) {
    assert.ok(hasSourceReferences(article));
    assert.equal(article.datePublished, "2026-09-30");
    assert.equal(article.dateModified, "2026-12-28");
    assert.deepEqual(mergeBlogExtra(article).sections, article.sections);
    assert.equal(getBlogCta(article).href, "/calculator");
    assert.match(getBlogCta(article).description, /직접 계산하지 않습니다/);
    for (const section of article.sections) for (const row of section.table?.rows ?? []) assert.equal(row.length, section.table?.headers.length);
  }
});


test("P4 restores three original property and marriage guides without unsupported calculator claims", () => {
  const expected = [["양도세-필요경비-인정-항목", "2026-10-14"], ["일시적-2주택-비과세-기한", "2026-10-07"], ["결혼자금-증여-1억-공제-조건", "2026-10-07"]];
  assert.deepEqual(RECOVERED_2026_12_P4.map(a => [a.slug, a.datePublished]), expected);
  for (const article of RECOVERED_2026_12_P4) {
    assert.ok(hasSourceReferences(article)); assert.equal(article.dateModified, "2026-12-28");
    assert.deepEqual(mergeBlogExtra(article).sections, article.sections);
    for (const section of article.sections) for (const row of section.table?.rows ?? []) assert.equal(row.length, section.table?.headers.length);
  }
  assert.equal(getBlogCta(RECOVERED_2026_12_P4[0]).href, "/calculator/양도세");
  assert.match(getBlogCta(RECOVERED_2026_12_P4[0]).description, /판단하지 않으므로/);
  for (const article of RECOVERED_2026_12_P4.slice(1)) { assert.equal(getBlogCta(article).href, "/calculator"); assert.match(getBlogCta(article).description, /직접 판단하지 않습니다/); }
  assert.match(RECOVERED_2026_12_P4[1].intro, /2년 이내/);
});


test("P5 restores three original inheritance and tax-objection guides with scoped CTA", () => {
  const expected = [["상속세-면제-한도-총정리", "2026-10-10"], ["자녀-전세자금-증여세", "2026-10-10"], ["종합부동산세-고지서-이의신청-심사청구", "2026-10-03"]];
  assert.deepEqual(RECOVERED_2026_12_P5.map(a => [a.slug, a.datePublished]), expected);
  for (const a of RECOVERED_2026_12_P5) {
    assert.ok(hasSourceReferences(a)); assert.equal(a.dateModified, "2026-12-28");
    assert.deepEqual(mergeBlogExtra(a).sections, a.sections);
    assert.equal(getBlogCta(a).href, "/calculator"); assert.match(getBlogCta(a).description, /직접 판단하지 않습니다/);
    for (const s of a.sections) for (const row of s.table?.rows ?? []) assert.equal(row.length, s.table?.headers.length);
  }
});


test("P6 restores three original insurance, tax arrears and inherited-right guides with scoped CTA", () => {
  const expected = [["폐업-후-건강보험료-4대보험-체납-정리-순서", "2026-10-05"], ["세금-체납-분납-납부기한연장-압류유예-신청방법", "2026-09-28"], ["자녀-정기금-사전증여-상속세", "2026-11-20"]];
  assert.deepEqual(RECOVERED_2026_12_P6.map(a => [a.slug, a.datePublished]), expected);
  for (const a of RECOVERED_2026_12_P6) {
    assert.ok(hasSourceReferences(a)); assert.equal(a.dateModified, "2026-12-28");
    assert.deepEqual(mergeBlogExtra(a).sections, a.sections);
    assert.equal(getBlogCta(a).href, "/calculator"); assert.match(getBlogCta(a).description, /직접 판단하지 않습니다/);
    for (const s of a.sections) for (const row of s.table?.rows ?? []) assert.equal(row.length, s.table?.headers.length);
  }
});


test("P7 restores three original enacted 2027 property and historical merchant refund guides with limited CTA", () => {
  const expected = [["2026-세제개편-양도세-1주택자-기본공제-확대", "2026-10-03"], ["2026-세제개편-고령자-지방이주-양도세-감면", "2026-10-03"], ["소상공인-카드수수료-환급-조회", "2026-11-28"]];
  assert.deepEqual(RECOVERED_2026_12_P7.map(a => [a.slug, a.datePublished]), expected);
  for (const a of RECOVERED_2026_12_P7) {
    assert.ok(hasSourceReferences(a)); assert.equal(a.dateModified, "2026-12-28");
    assert.deepEqual(mergeBlogExtra(a).sections, a.sections);
    assert.equal(getBlogCta(a).href, "/calculator"); assert.match(getBlogCta(a).description, /직접 판단하지 않습니다/);
    for (const s of a.sections) for (const row of s.table?.rows ?? []) assert.equal(row.length, s.table?.headers.length);
  }
  assert.match(RECOVERED_2026_12_P7[0].intro, /아직 시행 전/);
  assert.match(RECOVERED_2026_12_P7[1].intro, /아직 시행 전/);
  assert.match(RECOVERED_2026_12_P7[1].intro, /60세 이상/);
  assert.match(RECOVERED_2026_12_P7[2].intro, /2026년/);
});


test("P8 restores the original cross-border tax refund and enacted card deduction guides with respective limited CTAs", () => {
  const expected = [["overseas-tax-refund-guide-japan-europe-singapore-thailand-taiwan-australia", "2026-10-27"], ["신용카드-소득공제-자녀추가공제-세제개편안", "2026-09-30"]];
  assert.deepEqual(RECOVERED_2026_12_P8.map(a => [a.slug, a.datePublished]), expected);
  for (const a of RECOVERED_2026_12_P8) {
    assert.ok(hasSourceReferences(a)); assert.equal(a.dateModified, "2026-12-28");
    assert.deepEqual(mergeBlogExtra(a).sections, a.sections);
    for (const s of a.sections) for (const row of s.table?.rows ?? []) assert.equal(row.length, s.table?.headers.length);
  }
  assert.equal(resolveBlogCategory(RECOVERED_2026_12_P8[0]).id, "travel");
  const travel = getBlogCta(RECOVERED_2026_12_P8[0]);
  assert.equal(travel.href, "/calculator/travel-customs");
  assert.match(travel.description, /해외 현지 환급액이 아닌/);
  assert.match(travel.description, /관세청 공식 예상세액 조회/);
  assert.equal(resolveBlogCategory(RECOVERED_2026_12_P8[1]).id, "year_end");
  const card = getBlogCta(RECOVERED_2026_12_P8[1]);
  assert.equal(card.href, "/calculator"); assert.match(card.description, /직접 계산하지 않습니다/);
});


test("enacted long-hold deduction distinguishes 2028 and 2029 with qualified CTA and original date", () => {
  const original = BLOG_ARTICLES_PART5.find(a => a.slug === "2026-세제개편-양도세-장기보유특별공제")!;
  const article = mergeBlogExtra(original);
  assert.equal(article.datePublished, "2026-08-17");
  assert.equal(article.dateModified, "2026-12-28");
  assert.deepEqual(article.sections, original.sections);
  assert.ok(hasSourceReferences(article));
  assert.match(article.intro, /법률 제22151호/);
  assert.match(article.intro, /2028년 1월 1일 이후/);
  assert.match(JSON.stringify(article.sections), /48%.*32%.*16%/);
  assert.match(JSON.stringify(article.sections), /4,800만원.*3,200만원.*1,600만원/);
  assert.match(JSON.stringify(article.sections), /1년 이상 계속 거주/);
  assert.match(JSON.stringify(article.sections), /각각 20억원.*각각 10억원/);
  assert.equal(getBlogCta(article).href, "/calculator");
  assert.match(getBlogCta(article).description, /직접 계산하지 않습니다/);
});

test("Japan coupon hub preserves original URL and nine direct, verified coupon links without duplicate table", async () => {
  const { BLOG_ARTICLES_PART40 } = await import("../lib/blog/all-posts-part40.ts");
  const [article] = BLOG_ARTICLES_PART40;
  assert.equal(article.slug, "일본-쇼핑-쿠폰-면세-환급-허브");
  assert.equal(article.datePublished, "2026-12-28");
  assert.equal(article.category, "travel");
  assert.equal(article.sections[0].links?.length, 9);
  assert.equal(new Set(article.sections[0].links?.map(l => l.href)).size, 9);
  assert.equal(article.sections[0].links?.[0].href, "https://livejapan.com/public/operation/coupon/donki/ko.html");
  assert.equal(article.sections[0].links?.[1].href, "https://en.matsumotokiyoshi.net/coupon");
  assert.ok(!article.sections.some(s => s.table));
  assert.match(JSON.stringify(article), /공용.*합산/);
  assert.match(JSON.stringify(article), /10,450엔/);
  assert.match(JSON.stringify(article), /950엔/);
  assert.match(JSON.stringify(article), /9,500엔/);
  assert.equal(getBlogCta(article).href, "/calculator/travel-customs");
});

test("2027 enacted withholding article uses payment date, statutory exceptions, and official sources", () => {
  const platform = BLOG_ARTICLES_PART10[2];
  const text = JSON.stringify(platform);
  const merged = mergeBlogExtra(platform);
  assert.equal(merged.datePublished, "2026-09-02");
  assert.equal(merged.dateModified, "2026-12-31");
  assert.ok(merged.revisionNote);
  assert.deepEqual(merged.sections, platform.sections);
  assert.ok(merged.sections.some(section => section.table));
  assert.ok(merged.sections.some(section => section.checklist?.length));
  for (const section of merged.sections) for (const row of section.table?.rows ?? []) assert.equal(row.length, section.table?.headers.length);
  // Date-based manual review flag stays; no proposal headline or description mismatch.
  assert.deepEqual(getContentReviewFlags(merged), ["CHECK_PROPOSAL_VS_ENACTED"]);
  assert.match(text, /2026년 12월 22일 공포/);
  assert.match(text, /2027년 1월 1일 이후 지급분/);
  assert.match(text, /의료보건 용역/);
  assert.match(text, /법률 제22151호/);
  assert.doesNotMatch(text, /개편안 가정 2\.2%|적용 목표는 2027년|최종 법령과 적용 범위를 확인해야/);
  assert.ok(platform.sources?.some(source => source.url.includes("efYd=20270101&joNo=012900")));
  assert.equal(getBlogCta(platform).href, "/calculator/종합소득세");
});
