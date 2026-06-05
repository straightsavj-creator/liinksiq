/**
 * AI → Builder pending changes store (localStorage).
 *
 * When the user clicks "Apply" in the AI assistant, changes are written here.
 * The Builder reads them on mount and offers a one-click banner to apply.
 */

export type PendingChange =
  | { type: "bio"; text: string }
  | { type: "reorder"; titles: string[] }       // link titles in new order
  | { type: "rename"; from: string; to: string } // rename one link
  | { type: "rename_all"; pairs: { from: string; to: string }[] };

const KEY = "linkiq_pending_changes";

export function savePending(change: PendingChange) {
  if (typeof window === "undefined") return;
  const existing = loadAllPending();
  // Replace same-type changes (no point stacking 3 bios)
  const filtered = existing.filter((c) => {
    if (change.type === "reorder" && c.type === "reorder") return false;
    if (change.type === "bio" && c.type === "bio") return false;
    if (change.type === "rename_all" && c.type === "rename_all") return false;
    return true;
  });
  filtered.push(change);
  localStorage.setItem(KEY, JSON.stringify(filtered));
}

export function loadAllPending(): PendingChange[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function clearPending() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}

export function hasPending(): boolean {
  return loadAllPending().length > 0;
}

/** Parse "Old title" -> "New title" card format back into from/to */
export function parseRenameCard(cardTitle: string): { from: string; to: string } | null {
  // Handles both -> and → (in case browser renders Unicode)
  const match = cardTitle.match(/^[""]?(.+?)[""]?\s*[-–→]+\s*[""]?(.+?)[""]?$/);
  if (!match) return null;
  return { from: match[1].trim(), to: match[2].trim() };
}
