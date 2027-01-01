"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@/lib/supabase";

export function PartnerDashboardClient() {
  const [status, setStatus] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createBrowserClient();
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData.session) {
          window.location.assign("/partner/login");
          return;
        }
        const { data, error } = await supabase.from("partners")
          .select("status")
          .eq("user_id", sessionData.session.user.id)
          .maybeSingle();
        if (error) throw error;
        if (active) setStatus(data?.status ?? null);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setReady(true);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  if (!ready) return <p role="status">신청 상태를 확인하고 있습니다…</p>;
  if (error) return <p role="alert">신청 상태를 불러오지 못했습니다. 새로고침하거나 운영팀에 문의해 주세요.</p>;
  const label = status === "approved" ? "등록 승인 완료" : status === "rejected" ? "등록 반려" : status === "pending" ? "등록 심사 중" : "등록 신청 정보 없음";
  return <section className="space-y-4 rounded-xl border bg-white p-6">
    <h2 className="text-lg font-bold">{label}</h2>
    <p className="text-sm text-neutral-700">현재 전문가 프로필 등록과 신청 상태 확인만 운영합니다. 상담 매칭, 연락처 열람, 유료 프로그램은 중지되었습니다.</p>
    <Link href="/partner/apply" className="inline-flex min-h-11 items-center rounded-lg bg-brand px-4 font-bold text-ink">신청 상태·증빙 확인</Link>
    <p><Link href="/support" className="underline">등록 문의</Link></p>
    <button type="button" className="underline" onClick={async () => { await createBrowserClient().auth.signOut(); window.location.assign("/partner/login"); }}>다른 계정으로 로그인</button>
  </section>;
}
