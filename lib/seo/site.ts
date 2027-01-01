export const siteName = "findtax.kr";

export const siteDescription =
  "지역별 세무사 공개 정보와 세금 계산기·가이드. 가까운 사무소 정보를 확인하고 직접 문의하세요.";

export function getBaseUrl(): string {
  // 환경변수가 빠진 배포에서도 canonical/sitemap/robots가 운영 도메인을 가리키도록 폴백 고정.
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://findtax.kr"
  );
}
