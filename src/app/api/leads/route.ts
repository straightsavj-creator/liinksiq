import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const { page_id, user_id, email, source_link } = await req.json();

    if (!page_id || !user_id || !email) {
      return NextResponse.json({ error: "page_id, user_id, email required" }, { status: 400 });
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    const supabase = await createClient();
    const { error } = await supabase.from("leads").upsert(
      {
        page_id,
        user_id,
        email: email.toLowerCase().trim(),
        source_link: source_link ?? null,
        referrer: req.headers.get("referer") ?? null,
      },
      { onConflict: "page_id,email", ignoreDuplicates: true }
    );

    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Lead insert failed:", err);
    return NextResponse.json({ error: "Failed to save lead" }, { status: 500 });
  }
}
