"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createBrowserClient } from "@/lib/supabase";
import { RegionSelector } from "@/components/RegionSelector";
import { TAX_SITUATIONS } from "@/lib/situations";
import { FOUNDING_PARTNER_MEMBER_CAP } from "@/config/partner-program";
import { normalizeLicenseNumber, validateLicenseFormat } from "@/lib/partner-license";

export function PartnerApplyForm() {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<{ id: string; status: string } | null>(null);
  const [hasCertificate, setHasCertificate] = useState(false);
  const [license, setLicense] = useState("");
  const [office, setOffice] = useState("");
  const [representative, setRepresentative] = useState("");
  const [sido, setSido] = useState("서울특별시");
  const [sigungu, setSigungu] = useState("강남구");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [referral, setReferral] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [businessFile, setBusinessFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [founders, setFounders] = useState<number | null>(null);

  useEffect(() => {
    void fetch("/api/partners/founder-stats").then(r => r.json()).then(j => {
      if (typeof j.used === "number") setFounders(j.used);
    }).catch(() => {});
    async function load() {
      try {
        const supabase = createBrowserClient();
        const { data } = await supabase.auth.getUser();
        if (!data.user) return;
        setUserId(data.user.id); setEmail(data.user.email ?? "");
        const { data: row, error } = await supabase.from("partners")
          .select("id,status,license_display,office_name,representative_name,sido,sigungu,specialties")
          .eq("user_id", data.user.id).maybeSingle();
        if (error) throw error;
        if (row) {
          setProfile(row); setLicense(row.license_display ?? ""); setOffice(row.office_name);
          setRepresentative(row.representative_name ?? ""); setSido(row.sido ?? ""); setSigungu(row.sigungu ?? "");
          setSpecialties(row.specialties ?? []);
          const { data: docs, error: docError } = await supabase.from("partner_documents")
            .select("id").eq("partner_id", row.id).eq("doc_type", "certificate").limit(1);
          if (docError) throw docError;
          setHasCertificate(Boolean(docs?.length));
        }
      } catch { setLoadError(true); }
      finally { setReady(true); }
    }
    void load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      if (!userId) throw new Error("로그인 후 신청해 주세요.");
      if ((!hasCertificate && !file) || [file, businessFile].some(item => item && (!["application/pdf", "image/jpeg", "image/png"].includes(item.type) || item.size > 10 * 1024 * 1024 || item.size === 0))) {
        throw new Error("자격 증빙은 JPG·PNG·PDF 형식으로 10MB 이하의 파일을 선택해 주세요.");
      }
      const supabase = createBrowserClient();
      let partnerId = profile?.id;
      if (!partnerId) {
        const format = validateLicenseFormat(license, "tax_advisor");
        if (!format.ok) throw new Error(format.message);
        if (!office.trim() || !sido || !sigungu || specialties.length === 0) throw new Error("사무소·지역·전문 분야를 확인해 주세요.");
        const response = await fetch("/api/partners/license-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ license, professional: "tax_advisor" }) });
        const check = await response.json();
        if (!response.ok) throw new Error("자격번호를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        if (!check.formatOk || !check.duplicateOk) throw new Error("자격번호 형식 또는 중복 여부를 확인해 주세요. 기존 신청은 운영팀에 문의해 주세요.");
        let referrerId: string | null = null;
        if (referral.trim()) {
          const response = await fetch(`/api/partners/referral-resolve?code=${encodeURIComponent(referral.trim())}`);
          const result = await response.json();
          if (!response.ok || !result.referrerPartnerId) throw new Error("추천인 코드를 확인하거나 비워 주세요.");
          referrerId = result.referrerPartnerId;
        }
        const { data, error } = await supabase.from("partners").insert({
          user_id: userId, professional_type: "tax_advisor",
          license_number_normalized: normalizeLicenseNumber(license), license_display: license.trim(),
          office_name: office.trim(), representative_name: representative.trim() || null,
          sido, sigungu, specialties, status: "pending", referrer_partner_id: referrerId,
        }).select("id").single();
        if (error || !data) throw new Error("신청 정보를 저장하지 못했습니다. 기존 신청 여부를 확인한 뒤 다시 시도해 주세요.");
        partnerId = data.id;
        setProfile({ id: partnerId, status: "pending" });
      }
      // A failed upload can be resumed on this account without creating another application.
      if (!hasCertificate && file) {
      const path = `certificates/${partnerId}/${crypto.randomUUID()}`;
      const { error: uploadError } = await supabase.storage.from("partner_docs").upload(path, file, { upsert: false });
      if (uploadError) throw new Error("기본 정보는 저장됐지만 증빙 업로드에 실패했습니다. 파일을 다시 제출해 주세요.");
      const { error: docError } = await supabase.from("partner_documents").insert({ partner_id: partnerId, doc_type: "certificate", storage_path: path });
      if (docError) throw new Error("증빙 등록을 마무리하지 못했습니다. 파일을 다시 제출하거나 운영팀에 문의해 주세요.");
      setHasCertificate(true);
      }
      if (businessFile) {
        const path = `business_licenses/${partnerId}/${crypto.randomUUID()}`;
        const { error: uploadError } = await supabase.storage.from("partner_docs").upload(path, businessFile);
        if (uploadError) throw new Error("자격 증빙은 접수됐지만 사업자등록증 업로드에 실패했습니다. 다시 제출해 주세요.");
        const { error: docError } = await supabase.from("partner_documents").insert({ partner_id: partnerId, doc_type: "business_license", storage_path: path });
        if (docError) throw new Error("사업자등록증 등록에 실패했습니다. 다시 제출해 주세요.");
      }
      setMessage("");
    } catch (error) { setMessage(error instanceof Error ? error.message : "신청 중 오류가 발생했습니다. 다시 시도해 주세요."); }
    finally { setBusy(false); }
  }

  if (!ready) return <p role="status">신청 상태를 확인하고 있습니다…</p>;
  if (loadError) return <p role="alert">신청 상태를 불러오지 못했습니다. 새로고침 후 다시 확인하거나 <Link href="/support" className="underline">운영팀에 문의</Link>해 주세요.</p>;
  if (!userId) return <div className="rounded-xl border p-6 space-y-4">
    <p>로그인·회원가입 → 자격 정보·증빙 제출 → 운영팀 승인 → 배정 상담 확인</p>
    <Link href="/partner/login" className="inline-block rounded-lg bg-brand px-5 py-3 font-bold">로그인 / 회원가입 후 신청하기</Link>
    <p className="text-sm">가입 후 자격 증빙을 제출해야 검토가 진행됩니다. <Link href="/partner/pricing" className="underline">비용·베타 혜택 보기</Link></p>
  </div>;
  if (profile && (profile.status !== "pending" || (hasCertificate && !message && !busy))) return <div className="rounded-xl border p-6 space-y-4">
    <p className="font-bold">{profile.status === "approved" ? "승인된 파트너입니다." : profile.status === "rejected" ? "신청이 반려되었습니다. 운영팀에 보완 방법을 문의해 주세요." : "자격 증빙 제출이 완료되어 승인 대기 중입니다."}</p>
    <p className="text-sm">{email} 계정으로 신청했습니다. 승인이 완료되면 이메일로 안내드립니다.</p>
    {profile.status === "approved" && <Link className="underline" href="/partner/dashboard">내 상담 대시보드</Link>}
    <Link className="block underline" href="/support">신청 상태·서류 보완 문의</Link>
    <button type="button" className="underline" onClick={async () => { await createBrowserClient().auth.signOut(); window.location.assign("/partner/login"); }}>다른 계정으로 로그인</button>
  </div>;
  return <form onSubmit={submit} className="mx-auto max-w-xl space-y-5 rounded-xl border bg-white p-6">
    <p className="font-semibold">오픈베타 파운더: 승인 {founders ?? "확인 중"} / {FOUNDING_PARTNER_MEMBER_CAP}명</p>
    <p className="text-sm">로그인 계정: {email}. 자격번호 형식·중복 확인 후 운영팀이 증빙을 검토합니다.</p>
    {profile && <p role="status">기본 정보가 저장되어 있습니다. 증빙 제출을 마무리해 주세요.</p>}
    <fieldset disabled={busy || Boolean(profile)} className="space-y-4">
      <label className="block">자격(등록)번호<input required value={license} onChange={e => setLicense(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
      <label className="block">사무소명<input required value={office} onChange={e => setOffice(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
      <label className="block">대표자명<input value={representative} onChange={e => setRepresentative(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
      <RegionSelector sido={sido} sigungu={sigungu} onSidoChange={setSido} onSigunguChange={setSigungu} disabled={busy || Boolean(profile)} />
      <fieldset className="space-y-2"><legend className="font-medium">전문 분야 (하나 이상 선택)</legend>
        {TAX_SITUATIONS.map(item => <label key={item.id} className="block text-sm"><input type="checkbox" checked={specialties.includes(item.id)} onChange={e => setSpecialties(e.target.checked ? [...specialties, item.id] : specialties.filter(key => key !== item.id))} /> {item.label}</label>)}
      </fieldset>
      <label className="block">추천인 코드 (선택)<input value={referral} onChange={e => setReferral(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
    </fieldset>
    <label className="block">자격 증빙 (필수)<input type="file" required={!hasCertificate} disabled={busy || hasCertificate} accept=".pdf,.jpg,.jpeg,.png" onChange={e => setFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full" /><span className="mt-2 block text-xs">JPG·PNG·PDF, 최대 10MB. 주민등록번호 등 심사에 불필요한 정보는 가려 주세요.</span></label>
    <label className="block">사업자등록증 (선택)<input type="file" disabled={busy} accept=".pdf,.jpg,.jpeg,.png" onChange={e => setBusinessFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full" /><span className="text-xs">JPG·PNG·PDF, 최대 10MB</span></label>
    <p className="text-sm">제출 정보는 자격 확인·파트너 운영에 사용됩니다. <Link href="/privacy" className="underline">개인정보처리방침</Link> · <Link href="/partner/pricing" className="underline">열람 비용</Link></p>
    {message && <p role="alert" className="rounded-lg bg-neutral-100 p-3 text-sm">{message}</p>}
    <button disabled={busy} className="w-full rounded-lg bg-brand p-3 font-bold">{busy ? "제출 중…" : "자격 증빙 제출하고 심사 요청"}</button>
  </form>;
}
