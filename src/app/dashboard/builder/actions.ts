"use server";

import { createClient } from "@/lib/supabase/server";
import { saveBioPage, publishBioPage } from "@/lib/db";
import type { BioPageData } from "@/lib/types";

export async function savePage(page: BioPageData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const pageId = await saveBioPage(supabase, user.id, page);
  return { pageId };
}

export async function publishPage(page: BioPageData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  await saveBioPage(supabase, user.id, page);
  await publishBioPage(supabase, user.id);
  return { ok: true };
}
