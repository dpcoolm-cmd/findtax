import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "consultation_paused" }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
