import { Resend } from "resend";
import { getBaseUrl } from "@/lib/seo/site";

function createResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function fromAddress(): string {
  const verified =
    process.env.RESEND_DOMAIN_VERIFIED?.trim().toLowerCase() === "true" ||
    process.env.RESEND_DOMAIN_VERIFIED?.trim() === "1";
  const custom = process.env.RESEND_FROM_EMAIL?.trim();
  if (verified && custom) return custom;
  return "onboarding@resend.dev";
}

export async function sendPartnerApprovedEmail(input: {
  to: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const resend = createResend();
  if (!resend) return { sent: false, reason: "missing_resend_key" };
  const base = getBaseUrl().replace(/\/$/, "");
  const dash = `${base}/partner/dashboard`;
  const subject = "findtax.kr 파트너 승인 완료! 이렇게 시작하세요";
  const text = [
    "findtax.kr 파트너 등록이 승인되었습니다.",
    "",
    "무료 전문가 프로필 등록 상태는 대시보드에서 확인하세요.",
    "현재 상담 매칭, 연락처 열람 및 유료 프로그램은 중지되었습니다.",
    "",
    `대시보드: ${dash}`,
  ].join("\n");

  const html = `<pre style="font-family:system-ui;white-space:pre-wrap">${text.replace(
    /</g,
    "&lt;",
  )}</pre><p><a href="${dash}">대시보드로 이동</a></p>`;

  try {
    const { error } = await resend.emails.send({
      from: fromAddress(),
      to: input.to,
      subject,
      text,
      html,
    });
    if (error) return { sent: false, reason: error.message };
    return { sent: true };
  } catch {
    return { sent: false, reason: "send_exception" };
  }
}
