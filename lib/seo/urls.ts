import { getBaseUrl } from "@/lib/seo/site";

export function absoluteUrl(path: string): string {
  const base = getBaseUrl().replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

export function regionSidoPath(sido: string): string {
  return `/region/${encodeURIComponent(sido)}`;
}

export function regionSigunguPath(sido: string, sigungu: string): string {
  return `/region/${encodeURIComponent(sido)}/${encodeURIComponent(sigungu)}`;
}

export function regionAccountantPath(
  sido: string,
  sigungu: string,
  slug: string,
): string {
  return `/region/${encodeURIComponent(sido)}/${encodeURIComponent(sigungu)}/${encodeURIComponent(slug)}`;
}

export function situationPath(situationId: string): string {
  return `/situation/${encodeURIComponent(situationId)}`;
}

export function calculatorPath(slug: string): string {
  return `/calculator/${encodeURIComponent(slug)}`;
}

export function taxAccountantProfilePath(id: string): string {
  return `/taxaccountant/${encodeURIComponent(id)}`;
}

/**
 * 사이트 기본 OG 이미지(app/opengraph-image.tsx).
 * 자식 세그먼트가 openGraph를 직접 정의하면 파일 컨벤션 이미지가 상속되지
 * 않으므로, openGraph를 정의하는 페이지는 이 값을 images에 명시한다.
 */
export function ogImages() {
  return [
    {
      url: absoluteUrl("/opengraph-image"),
      width: 1200,
      height: 630,
      alt: "FindTax | 세금 계산부터 세무사 연결까지",
    },
  ];
}
