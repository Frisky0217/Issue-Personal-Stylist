"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import TagEditor from "@/components/TagEditor";
import { createClient } from "@/lib/supabase/client";
import { resizeImage } from "@/lib/resize";
import type { Tags } from "@/lib/tagging";

type Entry = {
  id: string;
  path: string;
  preview?: string;
  status: "processing" | "ready" | "error";
  tags?: Tags;
  error?: string;
};

const CONCURRENCY = 2;

// Pick photos → each is resized, uploaded, and tagged in the background →
// the user confirms them one at a time.
export default function AddItems() {
  const supabase = createClient();
  const files = useRef(new Map<string, File>());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [saved, setSaved] = useState(0);
  const [saving, setSaving] = useState(false);

  const update = (id: string, patch: Partial<Entry>) =>
    setEntries((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const remove = (entry: Entry) => {
    setEntries((es) => es.filter((e) => e.id !== entry.id));
    files.current.delete(entry.id);
    if (entry.preview) URL.revokeObjectURL(entry.preview);
  };

  async function processEntry(entry: Entry) {
    update(entry.id, { status: "processing", error: undefined });
    try {
      const blob = await resizeImage(files.current.get(entry.id)!);
      update(entry.id, { preview: URL.createObjectURL(blob) });

      const { error: uploadError } = await supabase.storage
        .from("items")
        .upload(entry.path, blob, { contentType: "image/jpeg", upsert: true });
      if (uploadError) throw new Error("Upload failed");

      const res = await fetch("/api/tag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_path: entry.path }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Tagging failed");
      update(entry.id, { status: "ready", tags: body });
    } catch (e) {
      update(entry.id, {
        status: "error",
        error: e instanceof Error ? e.message : "Something went wrong",
      });
    }
  }

  async function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const added: Entry[] = Array.from(list).map((file) => {
      const id = crypto.randomUUID();
      files.current.set(id, file);
      return { id, path: `${user.id}/${id}.jpg`, status: "processing" };
    });
    setEntries((es) => [...es, ...added]);

    const queue = [...added];
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        while (queue.length) await processEntry(queue.shift()!);
      }),
    );
  }

  async function save(entry: Entry) {
    if (!entry.tags) return;
    setSaving(true);
    const { error } = await supabase
      .from("items")
      .insert({ id: entry.id, image_path: entry.path, ...entry.tags });
    setSaving(false);
    if (error) {
      update(entry.id, { status: "error", error: "Couldn't save. Try again." });
      return;
    }
    setSaved((n) => n + 1);
    remove(entry);
  }

  async function skip(entry: Entry) {
    remove(entry);
    await supabase.storage.from("items").remove([entry.path]);
  }

  const current = entries[0];

  if (!current) {
    return (
      <div className="flex flex-col gap-4 py-8">
        {saved > 0 && (
          <p className="font-serif text-2xl">
            {saved} {saved === 1 ? "piece" : "pieces"} added.
          </p>
        )}
        <Picker onFiles={addFiles} />
        {saved > 0 && (
          <Link href="/closet" className="label self-center underline">
            Back to closet
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <p className="label">
        Reviewing 1 of {entries.length}
      </p>

      <div className="relative aspect-[4/5] w-full overflow-hidden bg-rule/40">
        {current.preview && (
          <Image src={current.preview} alt="" fill unoptimized className="object-contain" />
        )}
      </div>

      {current.status === "processing" && (
        <p className="label text-center">Vivienne is taking notes…</p>
      )}

      {current.status === "error" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-accent">{current.error}</p>
          <div className="flex gap-3">
            <button
              onClick={() => (current.tags ? save(current) : processEntry(current))}
              className="flex-1 bg-ink py-3 text-sm uppercase tracking-widest text-paper"
            >
              Retry
            </button>
            <button onClick={() => skip(current)} className="flex-1 border border-ink py-3 text-sm uppercase tracking-widest">
              Skip
            </button>
          </div>
        </div>
      )}

      {current.status === "ready" && current.tags && (
        <>
          <TagEditor tags={current.tags} onChange={(tags) => update(current.id, { tags })} />
          <div className="sticky bottom-0 flex gap-3 bg-paper py-4">
            <button
              onClick={() => skip(current)}
              className="flex-1 border border-ink py-4 text-sm uppercase tracking-widest"
            >
              Skip
            </button>
            <button
              onClick={() => save(current)}
              disabled={saving}
              className="flex-[2] bg-ink py-4 text-sm uppercase tracking-widest text-paper disabled:opacity-50"
            >
              {saving ? "Saving…" : "Add to closet"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Picker({ onFiles }: { onFiles: (files: FileList | null) => void }) {
  const button = "flex w-full items-center justify-center py-4 text-sm uppercase tracking-widest";
  return (
    <div className="flex flex-col gap-3">
      <label className={`${button} bg-ink text-paper`}>
        Take a photo
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <label className={`${button} border border-ink`}>
        Choose from library
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <p className="text-center text-xs text-muted">
        One item per photo. Lay it flat or hang it against a plain wall.
      </p>
    </div>
  );
}
