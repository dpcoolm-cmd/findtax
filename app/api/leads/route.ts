import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "consultation_paused", message: "현재 상담 매칭 신청이 중지되었습니다. 지역별 공개 세무사 정보를 직접 확인해 주세요." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
