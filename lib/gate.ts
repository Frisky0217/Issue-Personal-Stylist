import type { Category } from "./taxonomy";

// The daily issue unlocks at 15 items, with at least 3 tops,
// 2 bottoms (one-pieces count as bottoms), and 2 pairs of shoes.
// All items count, including ones marked unavailable.
export const GATE = { total: 15, tops: 3, bottoms: 2, shoes: 2 };

export function gateProgress(categories: Category[]) {
  const count = (...cs: Category[]) => categories.filter((c) => cs.includes(c)).length;
  const progress = {
    total: categories.length,
    tops: count("top"),
    bottoms: count("bottom", "one_piece"),
    shoes: count("shoes"),
  };
  const unlocked =
    progress.total >= GATE.total &&
    progress.tops >= GATE.tops &&
    progress.bottoms >= GATE.bottoms &&
    progress.shoes >= GATE.shoes;
  return { ...progress, unlocked };
}
