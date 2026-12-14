"use client";

import { useState } from "react";
import Image from "next/image";
import Chip from "@/components/Chip";
import { createClient } from "@/lib/supabase/client";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/lib/taxonomy";
import type { Item } from "@/lib/items";

export default function ClosetGrid({ initialItems }: { initialItems: Item[] }) {
  const supabase = createClient();
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<Category | "all">("all");
  const [selected, setSelected] = useState<Item | null>(null);
  const [error, setError] = useState("");

  const shown = filter === "all" ? items : items.filter((i) => i.category === filter);
  const count = (c: Category) => items.filter((i) => i.category === c).length;

  async function toggleAvailable(item: Item) {
    const available = !item.available;
    const { error } = await supabase.from("items").update({ available }).eq("id", item.id);
    if (error) return setError("Couldn't update. Try again.");
    setItems((is) => is.map((i) => (i.id === item.id ? { ...i, available } : i)));
    setSelected(null);
  }

  async function remove(item: Item) {
    if (!confirm(`Delete this ${item.subcategory}? This can't be undone.`)) return;
    const { error } = await supabase.from("items").delete().eq("id", item.id);
    if (error) return setError("Couldn't delete. Try again.");
    await supabase.storage.from("items").remove([item.image_path]);
    setItems((is) => is.filter((i) => i.id !== item.id));
    setSelected(null);
  }

  return (
    <>
      <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2">
        <Chip selected={filter === "all"} onClick={() => setFilter("all")}>
          All {items.length}
        </Chip>
        {CATEGORIES.filter(count).map((c) => (
          <Chip key={c} selected={filter === c} onClick={() => setFilter(c)}>
            {CATEGORY_LABELS[c]} {count(c)}
          </Chip>
        ))}
      </div>

      {error && <p className="mt-2 text-sm text-accent">{error}</p>}

      <div className="mt-4 grid grid-cols-3 gap-2 pb-10">
        {shown.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelected(item)}
            className="flex flex-col text-left"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-rule/40">
              <Image
                src={item.url}
                alt={item.description}
                fill
                unoptimized
                className={`object-cover ${item.available ? "" : "opacity-35 grayscale"}`}
              />
              {!item.available && (
                <span className="label absolute inset-x-0 bottom-1 text-center text-ink">
                  Unavailable
                </span>
              )}
            </div>
            <span className="label mt-1 truncate">{item.subcategory}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-10 flex items-end bg-black/40"
          onClick={() => setSelected(null)}
        >
          <div
            className="mx-auto flex w-full max-w-md flex-col gap-3 bg-paper p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-serif text-lg italic">{selected.description}</p>
            <p className="label">
              {[selected.colors.join(", "), selected.pattern, selected.material].join(" · ")}
            </p>
            <button
              onClick={() => toggleAvailable(selected)}
              className="mt-2 bg-ink py-4 text-sm uppercase tracking-widest text-paper"
            >
              {selected.available ? "Mark unavailable" : "Mark available"}
            </button>
            <button
              onClick={() => remove(selected)}
              className="border border-accent py-4 text-sm uppercase tracking-widest text-accent"
            >
              Delete
            </button>
            <button onClick={() => setSelected(null)} className="label py-2">
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}
