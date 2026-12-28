export type BlogSection = {
  h2: string;
  paragraphs: string[];
  table?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  checklist?: string[];
  /** 표·본문에서 바로 여는 외부 링크 버튼(쿠폰 페이지 등). 제휴 링크는 config/affiliate-offers.ts로만 연결한다. */
  links?: { label: string; href: string; note?: string }[];
};

export type BlogArticle = {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  /**
   * 카테고리 ID (lib/blog/categories.ts).
   * 비워두면 slug·키워드로 자동 분류된다. 자동 분류가 어색할 때만 직접 지정한다.
   */
  category?: string;
  h1: string;
  intro: string;
  sections: BlogSection[];
  closing: string;
  datePublished: string;
  dateModified: string;
  sources?: { title: string; url: string; checkedAt: string }[];
  originalSource?: { title: string; url: string };
  revisionNote?: string;
  /** 대표 이미지(자체 제작 인포그래픽 등). alt 필수, OG 이미지로도 쓰인다. */
  image?: { src: string; alt: string; caption?: string };
  /** 자주 묻는 질문 3개. 본문 FAQ 섹션과 FAQPage 구조화 데이터로 렌더링된다. */
  faq?: { question: string; answer: string }[];
};
