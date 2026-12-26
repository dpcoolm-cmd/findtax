import { ImageResponse } from "next/og";
import { getBlogArticle } from "@/lib/blog/posts";
import { resolveBlogCategory } from "@/lib/blog/categories";

export const alt = "FindTax 세금 가이드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 블로그 글 OG 이미지: 글 제목·카테고리로 동적 생성한다.
 * 한글 폰트는 Google Fonts에서 런타임에 받아오고, 실패하면 기본 폰트로 렌더링한다.
 */
async function loadKoreanFont(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700&display=swap",
      { headers: { "User-Agent": "Mozilla/5.0" } },
    ).then((res) => res.text());
    const url = css.match(/src: url\((https:[^)]+)\)/)?.[1];
    if (!url) return null;
    return await fetch(url).then((res) => res.arrayBuffer());
  } catch {
    return null;
  }
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  const article = getBlogArticle(decodeURIComponent(rawSlug));
  const title = article?.h1 ?? "FindTax 세금 가이드";
  const category = article ? resolveBlogCategory(article).label : "세금 가이드";
  const font = await loadKoreanFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#3B2E25",
          color: "#ffffff",
          padding: "64px",
          fontFamily: font ? "Noto Sans KR" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#9FE870" }}>
          {`findtax.kr · ${category}`}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 42 ? 54 : 64,
            fontWeight: 700,
            lineHeight: 1.3,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#E2F6D5" }}>
          세금 계산부터 세무사 연결까지
        </div>
      </div>
    ),
    {
      ...size,
      ...(font
        ? {
            fonts: [
              {
                name: "Noto Sans KR",
                data: font,
                style: "normal" as const,
                weight: 700 as const,
              },
            ],
          }
        : {}),
    },
  );
}
