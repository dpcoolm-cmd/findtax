import { CALCULATOR_DIRECTORY } from '@/lib/seo/calculators';
import { absoluteUrl } from '@/lib/seo/urls';

export const dynamic = 'force-static';
// The date records this release's content change, not the time of a crawler request.
const DEFAULT_LAST_MODIFIED = '2026-10-11';
// 2027-01-01 요율·세율 갱신으로 내용이 실제로 바뀐 계산기만 날짜를 올린다.
const LAST_MODIFIED_BY_KEY: Record<string, string> = {
  'income-tax': '2027-01-01',
  'social-insurance': '2027-01-01',
};
export function GET() {
  const entries = [
    { path: '/calculator', lastmod: DEFAULT_LAST_MODIFIED },
    ...CALCULATOR_DIRECTORY.map(item => ({
      path: item.href,
      lastmod: LAST_MODIFIED_BY_KEY[item.key] ?? DEFAULT_LAST_MODIFIED,
    })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.map(entry => `<url><loc>${absoluteUrl(entry.path)}</loc><lastmod>${entry.lastmod}</lastmod></url>`).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
