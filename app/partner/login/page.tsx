import { PartnerLoginForm } from "@/components/PartnerLoginForm";
export const metadata = { title: "파트너 로그인", robots: { index: false, follow: false } };
export default function PartnerLoginPage() {
  return <main className="mx-auto max-w-lg px-4 py-12"><h1 className="text-2xl font-bold">세무사 파트너 로그인</h1><PartnerLoginForm /></main>;
}
