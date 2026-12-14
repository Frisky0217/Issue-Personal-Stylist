import type { Tags } from "./tagging";

export type Item = Tags & {
  id: string;
  image_path: string;
  available: boolean;
  created_at: string;
  url: string; // signed URL for the photo
};

export const ITEM_COLUMNS =
  "id, image_path, category, subcategory, colors, pattern, material, formality, seasons, description, available, created_at";
