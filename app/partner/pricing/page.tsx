import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "전문가 등록 안내",
  description: "무료 전문가 프로필 등록 안내. 유료 프로그램과 상담 매칭은 중지되었습니다.",
  robots: { index: false, follow: false },
};

export default function PartnerPricingPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-brand-dark">전문가 등록 안내</h1>
      <p className="mt-4 text-sm text-neutral-700">현재 무료 전문가 프로필 등록만 신청할 수 있습니다. 포인트 충전, 유료 연락처 열람 및 상담 매칭은 중지되었습니다. 상담 건수나 수임은 보장하지 않습니다.</p>
      <Link href="/partner/apply" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-brand px-4 font-bold text-ink">무료 등록 신청</Link>
      <p className="mt-4 text-sm"><Link href="/support" className="underline">등록 문의</Link></p>
    </main>
  );
}
