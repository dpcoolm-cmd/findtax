import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  const base = getBaseUrl().replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/go/",
          // 로그인·토큰 기반 비공개 화면은 크롤 예산을 쓰지 않도록 차단
          // (각 페이지의 noindex 메타와 별개로, 색인 대상 콘텐츠가 아님)
          "/admin/",
          "/auth/",
          "/case/",
          "/consult/status/",
          "/my-taxes",
          "/partner/dashboard",
        ],
      },
      {
        userAgent: "Mediapartners-Google",
        allow: "/",
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: (() => {
      try {
        return new URL(base).host;
      } catch {
        return undefined;
      }
    })(),
  };
}
