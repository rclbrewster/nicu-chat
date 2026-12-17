import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Pinged on a schedule (see vercel.json) purely to generate database
 * activity — Supabase's free tier auto-pauses projects after 7 days with
 * no activity.
 */
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const supabase = getServiceSupabase();
  const { error } = await supabase
    .from("access_requests")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("keep-alive query failed:", error.message);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, time: new Date().toISOString() });
}
