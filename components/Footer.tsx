import Link from "next/link";
import { AuthFooterControls } from "@/components/AuthFooterControls";

const FOOTER_LINKS = [
  { href: "/region", label: "지역 세무사 찾기" },
  { href: "/calculator", label: "세금 계산기" },
  { href: "/blog", label: "세금 가이드" },
  { href: "/register", label: "전문가 입점" },
  { href: "/about", label: "FindTax 소개" },
  { href: "/editorial-policy", label: "편집·수정 원칙" },
] as const;

const GUIDE_LINKS = [
  { href: "/blog/2027-연말정산-간소화-1월15일-부양가족-동의", label: "연말정산 간소화 1월 15일 개통" },
  { href: "/blog/2026-2기-부가세-확정신고-1월25일", label: "부가세 확정신고 1월 25일 마감" },
  { href: "/blog/2027-자동차세-연납-1월-신청", label: "자동차세 연납 1월 신청" },
  { href: "/blog/연말정산-환급-늘리는-법", label: "연말정산 환급 늘리는 법" },
  { href: "/situation", label: "상황별 세무 안내" },
] as const;

const SISTER_LINKS = [
  { href: "https://findarch.kr", label: "findarch.kr · 건축·토지 가이드" },
  { href: "https://worthit.kr", label: "worthit.kr · 일·소득 계획" },
  { href: "https://home-atoz.kr", label: "home-atoz.kr · 주거·생활비 계산기" },
  { href: "https://golf.worthit.kr", label: "golf.worthit.kr · 골프 가이드" },
  { href: "https://blog.naver.com/keepcalm2022", label: "Worth.IT 블로그" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto bg-primary text-white">
      <div className="app-shell-frame py-14">
        <div className="grid gap-12 md:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg font-black text-ink">
                F
              </span>
              <span className="text-xl font-black">FindTax</span>
            </div>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/65">
              사업과 세금 문제를 계산기와 실무 가이드로 이해하고 준비할 수 있도록 돕습니다.
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm font-semibold text-white/75">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-brand">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <nav aria-label="자주 찾는 가이드" className="mt-12 border-t border-white/15 pt-6">
          <p className="text-xs font-bold uppercase tracking-wide text-white/50">
            자주 찾는 가이드
          </p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/75">
            {GUIDE_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-brand">
                {link.label}
              </Link>
            ))}
          </div>
        </nav>

        <nav
          aria-label="자매 사이트"
          className="mt-12 border-t border-white/15 pt-6"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-white/50">
            함께 운영하는 사이트
          </p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/75">
            {SISTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-brand"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="mt-12 flex flex-col gap-5 border-t border-white/15 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-4">
            <Link href="/terms" className="hover:text-white">
              이용약관
            </Link>
            <Link href="/privacy" className="font-semibold text-white/75 hover:text-white">
              개인정보처리방침
            </Link>
            <Link href="/support" className="hover:text-white">
              서비스 문의
            </Link>
          </div>
          <AuthFooterControls />
          <p>© 2026 findtax.kr</p>
        </div>
      </div>
    </footer>
  );
}
