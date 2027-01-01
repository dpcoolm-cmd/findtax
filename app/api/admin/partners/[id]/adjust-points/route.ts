import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "partner_program_paused", message: "유료 프로그램과 포인트 이용이 중지되었습니다." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
