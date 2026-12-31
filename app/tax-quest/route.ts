import { renderTaxQuestHtml } from '../../lib/quests/tax-quest-html.ts';

export const dynamic = 'force-static';

export function GET(): Response {
  // Default is off. Turning on measurement requires separate verified consent/policy approval.
  const tag = process.env.NEXT_PUBLIC_TAXQUEST_MEASUREMENT === 'enabled'
    ? process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? 'G-PG94DFHSY0'
    : '';
  const measurementTag = /^G-[A-Z0-9]{6,20}$/.test(tag) ? tag : '';
  const script = measurementTag ? "'self' https://www.googletagmanager.com" : "'self'";
  const connect = measurementTag
    ? "https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com"
    : "'none'";
  return new Response(renderTaxQuestHtml(measurementTag), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, follow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': [
        "default-src 'none'", "base-uri 'none'", "object-src 'none'",
        "frame-ancestors 'none'", "form-action 'none'",
        `script-src ${script}`, "style-src 'self'", "img-src 'self' data: blob:",
        `connect-src ${connect}`, "font-src 'self'",
      ].join('; '),
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    },
  });
}
