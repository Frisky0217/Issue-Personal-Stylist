import "server-only";
import { requireUser } from "./supabase/server";
import { ITEM_COLUMNS, type Item } from "./items";

// All of the signed-in user's items, newest first, with signed photo URLs.
export async function getCloset(): Promise<Item[]> {
  const { supabase } = await requireUser();
  const { data: rows, error } = await supabase
    .from("items")
    .select(ITEM_COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  if (!rows.length) return [];

  const { data: signed } = await supabase.storage
    .from("items")
    .createSignedUrls(rows.map((r) => r.image_path), 60 * 60);
  const urls = new Map(signed?.map((s) => [s.path, s.signedUrl]));

  return rows.map((r) => ({ ...r, url: urls.get(r.image_path) ?? "" })) as Item[];
}
