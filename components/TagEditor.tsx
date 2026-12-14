"use client";

import Chip from "./Chip";
import type { Tags } from "@/lib/tagging";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  COLORS,
  COLOR_NAMES,
  FORMALITY_LABELS,
  MATERIALS,
  PATTERNS,
  SEASONS,
  SUBCATEGORIES,
  type Category,
} from "@/lib/taxonomy";

// Every field is edited by tapping. The description is read-only.
export default function TagEditor({
  tags,
  onChange,
}: {
  tags: Tags;
  onChange: (tags: Tags) => void;
}) {
  const set = (patch: Partial<Tags>) => onChange({ ...tags, ...patch });

  function toggle<T>(list: T[], value: T) {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  function setCategory(category: Category) {
    const subs = SUBCATEGORIES[category] as readonly string[];
    set({
      category,
      subcategory: (subs.includes(tags.subcategory) ? tags.subcategory : subs[0]) as Tags["subcategory"],
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {tags.description && (
        <p className="font-serif text-lg italic">{tags.description}</p>
      )}

      <Field label="Category">
        {CATEGORIES.map((c) => (
          <Chip key={c} selected={tags.category === c} onClick={() => setCategory(c)}>
            {CATEGORY_LABELS[c]}
          </Chip>
        ))}
      </Field>

      <Field label="Type">
        {SUBCATEGORIES[tags.category].map((s) => (
          <Chip key={s} selected={tags.subcategory === s} onClick={() => set({ subcategory: s })}>
            {s}
          </Chip>
        ))}
      </Field>

      <Field label="Colors · up to 3">
        {COLOR_NAMES.map((c) => (
          <Chip
            key={c}
            selected={tags.colors.includes(c)}
            onClick={() => {
              const colors = toggle(tags.colors, c);
              if (colors.length >= 1 && colors.length <= 3) set({ colors });
            }}
          >
            <span
              className="h-4 w-4 rounded-full border border-rule"
              style={{ background: COLORS[c] }}
            />
            {c}
          </Chip>
        ))}
      </Field>

      <Field label="Pattern">
        {PATTERNS.map((p) => (
          <Chip key={p} selected={tags.pattern === p} onClick={() => set({ pattern: p })}>
            {p}
          </Chip>
        ))}
      </Field>

      <Field label="Material">
        {MATERIALS.map((m) => (
          <Chip key={m} selected={tags.material === m} onClick={() => set({ material: m })}>
            {m}
          </Chip>
        ))}
      </Field>

      <Field label="Formality">
        {FORMALITY_LABELS.map((label, i) => (
          <Chip key={label} selected={tags.formality === i + 1} onClick={() => set({ formality: i + 1 })}>
            {label}
          </Chip>
        ))}
      </Field>

      <Field label="Seasons">
        {SEASONS.map((s) => (
          <Chip
            key={s}
            selected={tags.seasons.includes(s)}
            onClick={() => {
              const seasons = toggle(tags.seasons, s);
              if (seasons.length >= 1) set({ seasons });
            }}
          >
            {s}
          </Chip>
        ))}
      </Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="label mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
