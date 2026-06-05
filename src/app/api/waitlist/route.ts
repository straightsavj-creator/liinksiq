import { createServiceClient } from "@/lib/supabase/service";

export async function POST(req: Request) {
  try {
    const { name, email, referrer } = await req.json();

    const trimmedEmail = (email ?? "").trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      return Response.json({ error: "A valid email address is required." }, { status: 400 });
    }

    const supabase = createServiceClient();

    const { error } = await supabase.from("waitlist").upsert(
      {
        email: trimmedEmail,
        name: name?.trim() || null,
        referrer: referrer || null,
      },
      { onConflict: "email", ignoreDuplicates: true }
    );

    if (error) {
      console.error("Waitlist insert error:", error.message);
      return Response.json({ error: "Could not save your spot. Please try again." }, { status: 500 });
    }

    // Return current total for the social counter
    const { count } = await supabase
      .from("waitlist")
      .select("*", { count: "exact", head: true });

    return Response.json({ ok: true, count: count ?? 1 });
  } catch (err) {
    console.error("Waitlist route error:", err);
    return Response.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function GET() {
  try {
    const supabase = createServiceClient();
    const { count } = await supabase
      .from("waitlist")
      .select("*", { count: "exact", head: true });
    return Response.json({ count: count ?? 0 });
  } catch {
    return Response.json({ count: 0 });
  }
}
