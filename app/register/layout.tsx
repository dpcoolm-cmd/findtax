import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo/urls";

export const metadata: Metadata = {
  title: "세무사 파트너 입점",
  description:
    "findtax.kr 무료 세무사 프로필 등록 및 자격 검토 안내.",
  alternates: { canonical: absoluteUrl("/register") },
  robots: { index: false, follow: true },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
