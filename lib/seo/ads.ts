export type AdZone = "top" | "mid" | "footer";

// 빈 문자열 환경변수도 미설정으로 취급해 레거시 슬롯으로 폴백한다.
const LEGACY = process.env.NEXT_PUBLIC_ADSENSE_BANNER_SLOT?.trim() || undefined;

export function getAdSlot(zone: AdZone): string | undefined {
  const map: Record<AdZone, string | undefined> = {
    top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP?.trim() || LEGACY,
    mid: process.env.NEXT_PUBLIC_ADSENSE_SLOT_MID?.trim() || LEGACY,
    footer: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER?.trim() || LEGACY,
  };
  return map[zone];
}
