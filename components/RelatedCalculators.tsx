import Link from "next/link";

export type RelatedCalculatorItem = {
  href: string;
  title: string;
  description: string;
};

/**
 * 계산 결과·페이지 하단의 "다음 계산" 추천 블록.
 * 맥락이 이어지는 계산기·가이드 2~3개만 연결해 세션당 페이지뷰를 늘린다.
 */
export function RelatedCalculators({
  items,
  heading = "다음으로 확인할 계산",
}: {
  items: RelatedCalculatorItem[];
  heading?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-label={heading} className="mt-10 border-t border-line pt-7">
      <h2 className="text-xl font-bold">{heading}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {items.slice(0, 3).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg border border-line bg-white p-4 transition-colors hover:bg-bg-muted"
          >
            <span className="block text-sm font-bold leading-6 text-ink">{item.title}</span>
            <span className="mt-1 block text-sm leading-6 text-ink-muted">{item.description}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
