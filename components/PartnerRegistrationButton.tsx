"use client";
import Link from "next/link";
export function PartnerRegistrationButton({ label = "전문가 입점", className = "", onNavigate }: { label?: string; className?: string; onNavigate?: () => void }) {
  return <Link href="/partner/apply" className={className} onClick={onNavigate}>{label}</Link>;
}
