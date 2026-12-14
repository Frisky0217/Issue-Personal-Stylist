// Every tag value the app knows. Claude must pick from these lists, so every
// field can be edited by tapping a chip instead of typing.

export const SUBCATEGORIES = {
  top: ["t-shirt", "tank", "shirt", "blouse", "polo", "sweater", "cardigan", "sweatshirt", "hoodie"],
  bottom: ["jeans", "trousers", "chinos", "shorts", "skirt", "leggings"],
  one_piece: ["dress", "jumpsuit", "overalls"],
  outerwear: ["jacket", "coat", "blazer", "trench", "puffer", "vest"],
  shoes: ["sneakers", "boots", "loafers", "heels", "flats", "sandals", "oxfords"],
  accessory: ["hat", "bag", "belt", "scarf", "sunglasses", "tie", "gloves"],
  jewelry: ["necklace", "bracelet", "ring", "earrings", "watch", "brooch"],
} as const;

export type Category = keyof typeof SUBCATEGORIES;
export const CATEGORIES = Object.keys(SUBCATEGORIES) as Category[];
export const ALL_SUBCATEGORIES = Object.values(SUBCATEGORIES).flat();

export const CATEGORY_LABELS: Record<Category, string> = {
  top: "Tops",
  bottom: "Bottoms",
  one_piece: "One-pieces",
  outerwear: "Outerwear",
  shoes: "Shoes",
  accessory: "Accessories",
  jewelry: "Jewelry",
};

// Name → swatch colour for the chips.
export const COLORS = {
  black: "#111111",
  white: "#ffffff",
  cream: "#f1e9d2",
  grey: "#8e8e8e",
  navy: "#1f2a44",
  blue: "#2f5fb3",
  "light blue": "#a9c8ea",
  green: "#2e7d4f",
  olive: "#6b6b2a",
  brown: "#6b4226",
  tan: "#c8a27a",
  camel: "#b98a4e",
  burgundy: "#6d1a2a",
  red: "#c62828",
  pink: "#f2a7c3",
  purple: "#6a3d9a",
  yellow: "#f2c94c",
  orange: "#e67e22",
  gold: "#c9a227",
  silver: "#c0c0c0",
  multicolor: "conic-gradient(#c62828, #f2c94c, #2e7d4f, #2f5fb3, #6a3d9a, #c62828)",
} as const;
export const COLOR_NAMES = Object.keys(COLORS) as (keyof typeof COLORS)[];

export const PATTERNS = ["solid", "striped", "plaid", "check", "floral", "polka dot", "graphic", "animal print", "camo", "paisley", "textured"] as const;

export const MATERIALS = ["cotton", "denim", "wool", "cashmere", "linen", "silk", "leather", "suede", "knit", "fleece", "synthetic", "canvas", "metal", "other"] as const;

export const SEASONS = ["spring", "summer", "fall", "winter"] as const;

export const FORMALITY_LABELS = ["Lounge", "Casual", "Smart casual", "Business", "Formal"] as const;

// The category a subcategory belongs to.
export function categoryOf(subcategory: string): Category | undefined {
  return CATEGORIES.find((c) =>
    (SUBCATEGORIES[c] as readonly string[]).includes(subcategory),
  );
}
