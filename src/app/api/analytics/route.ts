import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { page_id, user_id, type, link_id, source } = body;

    if (!page_id || !user_id || !type) {
      return NextResponse.json({ error: "page_id, user_id, type required" }, { status: 400 });
    }

    // Detect device from User-Agent
    const ua = req.headers.get("user-agent") ?? "";
    const device = /mobile|android|iphone|ipad/i.test(ua)
      ? "mobile"
      : /tablet|ipad/i.test(ua)
      ? "tablet"
      : "desktop";

    // Country from Cloudflare header (works on Vercel edge)
    const country = req.headers.get("cf-ipcountry") ?? undefined;

    const supabase = await createClient();
    const { error } = await supabase.from("analytics_events").insert({
      page_id,
      user_id,
      type,
      link_id: link_id ?? null,
      source: source ?? req.headers.get("referer") ?? null,
      device,
      country: country ?? null,
    });

    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    // Don't block the user for analytics failures — log and move on
    console.error("Analytics insert failed:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
