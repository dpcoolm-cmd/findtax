"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createBrowserClient } from "@/lib/supabase";

export function PartnerLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup" | "link">("login");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("auth_error")) {
      setMessage("로그인 링크가 만료되었거나 인증을 완료하지 못했습니다. 다시 로그인하거나 새 이메일 링크를 요청해 주세요.");
    }
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createBrowserClient();
      const callback = `${window.location.origin}/auth/callback?next=/partner/dashboard`;
      if (mode === "link") {
        const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: callback } });
        if (error) throw error;
        setMessage("등록된 계정이면 로그인 링크가 발송됩니다. 받은편지함과 스팸함을 확인해 주세요. 새 계정은 회원가입을 이용해 주세요.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: callback } });
        if (error) throw error;
        if (data.session) window.location.assign("/partner/apply");
        else setMessage("이메일 인증 후 입점 신청을 계속해 주세요. 이미 가입한 이메일이면 로그인 탭을 이용해 주세요.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        window.location.assign("/partner/dashboard");
      }
    } catch {
      setMessage("진행하지 못했습니다. 이메일·비밀번호와 이메일 인증 여부를 확인해 주세요. 비밀번호를 잊었다면 이메일 링크 로그인을 이용해 주세요.");
    } finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setMessage("");
    try {
      const { error } = await createBrowserClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=/partner/dashboard` } });
      if (error) throw error;
    } catch { setMessage("Google 로그인에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요."); setBusy(false); }
  }
  return <div className="mt-6 space-y-5">
    <p className="text-sm text-neutral-600">기존 계정은 로그인 후 신청 상태와 배정된 상담을 확인할 수 있습니다. 처음 방문했다면 회원가입 후 자격 정보를 제출해 주세요.</p>
    <div className="flex flex-wrap gap-2">{([["login", "로그인"], ["signup", "회원가입"], ["link", "이메일 링크 로그인"]] as const).map(([value, label]) => <button key={value} type="button" disabled={busy} aria-pressed={mode === value} className={`rounded-lg border px-3 py-2 ${mode === value ? "bg-brand font-bold" : "bg-white"}`} onClick={() => { setMode(value); setMessage(""); }}>{label}</button>)}</div>
    <form onSubmit={submit} className="space-y-4">
      <label className="block">이메일<input type="email" name="email" spellCheck={false} autoComplete="email" required disabled={busy} value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>
      {mode !== "link" && <label className="block">비밀번호<input type="password" name="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 8 : undefined} required disabled={busy} value={password} onChange={e => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border p-3" /></label>}
      <button disabled={busy} className="w-full rounded-lg bg-brand p-3 font-bold">{busy ? "처리 중…" : mode === "login" ? "로그인" : mode === "signup" ? "계정 만들기" : "로그인 링크 받기"}</button>
    </form>
    <button type="button" disabled={busy} onClick={() => void google()} className="w-full rounded-lg border p-3">Google로 계속하기</button>
    {message && <p role="status" className="rounded-lg bg-neutral-100 p-3 text-sm">{message}</p>}
    <p className="text-sm"><Link href="/partner/pricing" className="underline">열람 비용 안내</Link> · <Link href="/support" className="underline">로그인 문제 문의</Link></p>
  </div>;
}
