import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ error: "partner_program_paused", message: "추천인 프로그램이 중지되었습니다." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
