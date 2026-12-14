import { z } from "zod";
import {
  ALL_SUBCATEGORIES,
  CATEGORIES,
  COLOR_NAMES,
  MATERIALS,
  PATTERNS,
  SEASONS,
} from "./taxonomy";

export const TagsSchema = z.object({
  category: z.enum(CATEGORIES),
  subcategory: z.enum(ALL_SUBCATEGORIES),
  colors: z.array(z.enum(COLOR_NAMES)).min(1).max(3),
  pattern: z.enum(PATTERNS),
  material: z.enum(MATERIALS),
  formality: z.number().int().min(1).max(5),
  seasons: z.array(z.enum(SEASONS)).min(1),
  description: z.string(),
});

export type Tags = z.infer<typeof TagsSchema>;

export const TAGGING_PROMPT = `You tag photos of clothing for a wardrobe app. Each photo shows one item the user owns. If several things are visible, tag the most prominent garment, shoe, or accessory.

Fields:
- category and subcategory: the item type. The subcategory must belong to the category (e.g. a blazer is outerwear, a dress is one_piece).
- colors: 1 to 3 dominant colors, most prominent first. Use "multicolor" only when no 3 colors describe it.
- pattern: "solid" unless a pattern is clearly visible.
- material: your best guess from the texture.
- formality, 1 to 5: 1 lounge (sweats, slides), 2 casual (tees, jeans, sneakers), 3 smart casual (knitwear, chinos, loafers), 4 business (tailoring, dress shoes), 5 formal (evening wear).
- seasons: every season the item is comfortable to wear in.
- description: 6 to 14 words, factual, specific enough to tell it apart from similar items, e.g. "Cropped cream cable-knit wool sweater with a crew neck". Mention fit, cut, and details (hardware, collar, wash, heel height) when visible.`;
