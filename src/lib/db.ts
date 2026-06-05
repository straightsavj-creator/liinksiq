/**
 * Database query helpers.
 * All functions accept a Supabase client so they work from both
 * server components (createClient from server.ts) and
 * server actions (createClient from server.ts).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BioPageData, BioLink, BioSocial } from "@/lib/types";

// ---- Profile ----

export async function getProfile(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}

export async function upsertProfile(
  supabase: SupabaseClient,
  userId: string,
  patch: { full_name?: string; username?: string; avatar_url?: string }
) {
  const { error } = await supabase
    .from("profiles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) throw error;
}

// ---- Bio page ----

export async function getBioPageByUser(
  supabase: SupabaseClient,
  userId: string
) {
  const { data, error } = await supabase
    .from("bio_pages")
    .select("*, links(*)")
    .eq("user_id", userId)
    .order("position", { referencedTable: "links", ascending: true })
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getBioPageByUsername(
  supabase: SupabaseClient,
  username: string
) {
  const { data, error } = await supabase
    .from("bio_pages")
    .select("*, links(*)")
    .eq("username", username)
    .eq("published", true)
    .order("position", { referencedTable: "links", ascending: true })
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Convert Supabase row → BioPageData (used by the builder) */
export function rowToBioPageData(row: Record<string, unknown>): BioPageData {
  const links = (row.links as Record<string, unknown>[] | undefined) ?? [];
  return {
    id: row.id as string,
    username: row.username as string,
    name: row.name as string,
    handle: (row.handle as string) || `@${row.username}`,
    role: (row.role as string) || "",
    niche: "",
    bio: (row.bio as string) || "",
    stats: (row.stats as [string, string][]) || [],
    theme: (row.theme as BioPageData["theme"]) || {
      bg: "#08090c", card: "rgba(255,255,255,0.06)", text: "#f3f5fb",
      accent: "#3e74ff", accent2: "#34e89e",
      avatar: "linear-gradient(140deg, var(--blue-2), #8b5bff)", preset: "clean-dark",
    },
    socials: (row.socials as BioSocial[]) || [],
    featured: (row.featured as BioPageData["featured"]) || {
      emoji: "🔗", title: "My links", sub: "", url: "#",
    },
    featured_enabled: (row.featured_enabled as boolean) ?? true,
    product: row.product as BioPageData["product"],
    email_capture: (row.email_capture as boolean) ?? true,
    show_branding: (row.show_branding as boolean) ?? true,
    links: links
      .sort((a, b) => ((a.position as number) || 0) - ((b.position as number) || 0))
      .map((l) => ({
        id: l.id as number,
        title: l.title as string,
        sub: l.sub as string | undefined,
        url: l.url as string,
        icon: l.icon as string,
        active: l.active as boolean,
        hot: l.hot as boolean,
        schedule_enabled: (l.schedule_enabled as boolean) ?? false,
        start_at: l.start_at as string | undefined,
        end_at: l.end_at as string | undefined,
      })) as BioLink[],
  };
}

export async function saveBioPage(
  supabase: SupabaseClient,
  userId: string,
  page: BioPageData
) {
  // Upsert the bio_page row (match on user_id)
  const { data: existing } = await supabase
    .from("bio_pages")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  const pageRow = {
    user_id: userId,
    username: page.username,
    name: page.name,
    handle: page.handle,
    role: page.role,
    bio: page.bio,
    stats: page.stats,
    theme: page.theme,
    socials: page.socials,
    featured: page.featured,
    featured_enabled: page.featured_enabled ?? true,
    product: page.product ?? null,
    email_capture: page.email_capture,
    show_branding: page.show_branding ?? true,
    updated_at: new Date().toISOString(),
  };

  let pageId: string;

  if (existing) {
    pageId = existing.id as string;
    const { error } = await supabase
      .from("bio_pages")
      .update(pageRow)
      .eq("id", pageId);
    if (error) throw error;
  } else {
    const { data, error } = await supabase
      .from("bio_pages")
      .insert({ ...pageRow, published: false })
      .select("id")
      .single();
    if (error) throw error;
    pageId = data.id as string;
  }

  // Delete removed links, upsert existing ones
  const { error: delErr } = await supabase
    .from("links")
    .delete()
    .eq("page_id", pageId)
    .not("id", "in", `(${page.links.map(l => `'${l.id}'`).join(",") || "''"})` );
  // Ignore errors from empty IN clause
  void delErr;

  for (let i = 0; i < page.links.length; i++) {
    const l = page.links[i];
    await supabase.from("links").upsert({
      id: typeof l.id === "number" ? undefined : l.id, // new links have numeric placeholder IDs
      page_id: pageId,
      user_id: userId,
      title: l.title,
      sub: l.sub ?? null,
      url: l.url,
      icon: l.icon,
      position: i,
      active: l.active,
      hot: l.hot,
      schedule_enabled: l.schedule_enabled ?? false,
      start_at: l.start_at ?? null,
      end_at: l.end_at ?? null,
    });
  }

  return pageId;
}

export async function publishBioPage(
  supabase: SupabaseClient,
  userId: string
) {
  const { error } = await supabase
    .from("bio_pages")
    .update({ published: true, updated_at: new Date().toISOString() })
    .eq("user_id", userId);
  if (error) throw error;
}

// ---- Analytics ----

export async function trackEvent(
  supabase: SupabaseClient,
  event: {
    page_id: string;
    user_id: string;
    type: "page_view" | "link_click";
    link_id?: string;
    source?: string;
    device?: string;
    country?: string;
  }
) {
  // Fire-and-forget — don't block page render
  supabase.from("analytics_events").insert(event).then(() => {});
}

export async function getAnalyticsSummary(
  supabase: SupabaseClient,
  userId: string,
  days = 30
) {
  const since = new Date(Date.now() - days * 86400_000).toISOString();
  const { data } = await supabase
    .from("analytics_events")
    .select("type, created_at")
    .eq("user_id", userId)
    .gte("created_at", since);

  const events = (data as { type: string }[] | null) ?? [];
  const views = events.filter((e) => e.type === "page_view").length;
  const clicks = events.filter((e) => e.type === "link_click").length;
  return { views, clicks, ctr: views ? Math.round((clicks / views) * 1000) / 10 : 0 };
}

// ---- Leads ----

export async function getLeads(
  supabase: SupabaseClient,
  userId: string,
  limit = 100
) {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function submitLead(
  supabase: SupabaseClient,
  lead: { page_id: string; user_id: string; email: string; source_link?: string }
) {
  const { error } = await supabase
    .from("leads")
    .upsert(lead, { onConflict: "page_id,email", ignoreDuplicates: true });
  if (error) throw error;
}
