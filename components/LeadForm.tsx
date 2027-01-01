"use client";

import Link from "next/link";
import { useLeadExperience } from "@/components/lead-experience-context";

// Keep the existing caller props compatible while consultation intake is paused.
export function LeadForm({ mode = "modal" }: {
  defaultTargetAccountantId?: string | null;
  defaultSido?: string;
  defaultSigungu?: string;
  defaultSituation?: string;
  prefillMessage?: string;
  taxCaseToken?: string;
  taxCaseSummary?: string;
  mode?: "modal" | "embedded";
}) {
  const { close } = useLeadExperience();
  return <section className="space-y-4">
    <p className="font-semibold">현재 FindTax 상담 매칭 신청은 중지되었습니다.</p>
    <p className="text-sm text-neutral-700">지역별 공개 세무사 정보를 확인하고 공식 등록 정보 및 사무소 연락처를 직접 확인한 뒤 문의해 주세요. 이 화면에서는 연락처와 상담 내용을 수집하거나 전달하지 않습니다.</p>
    <Link href="/region" onClick={mode === "modal" ? close : undefined} className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 font-bold text-ink">지역별 세무사 정보 보기</Link>
    {mode === "modal" ? <button type="button" onClick={close} className="ml-3 underline">닫기</button> : null}
  </section>;
}
