"use client";

import { AdBanner } from "@/components/AdBanner";
import { isAdEligiblePath } from "@/lib/seo/ad-eligibility";
import { getAdSlot, type AdZone } from "@/lib/seo/ads";
import { usePathname } from "next/navigation";

// 존 여백은 AdBanner 자체에 붙인다. 미충전으로 접히면 여백까지 함께 사라진다.
function SiteAdZone({ zone, className }: { zone: AdZone; className: string }) {
  const canShowAds = isAdEligiblePath(usePathname());
  const slot = getAdSlot(zone);
  if (!canShowAds || !slot) return null;
  return <AdBanner slot={slot} className={`ad-slot-zone mx-auto w-full max-w-5xl px-4 sm:px-6 ${className}`} />;
}

export function SiteAdTop() {
  return <SiteAdZone zone="top" className="pt-3" />;
}

export function SiteAdMid() {
  return <SiteAdZone zone="mid" className="py-6" />;
}

export function SiteAdFooter() {
  return <SiteAdZone zone="footer" className="pb-4" />;
}
