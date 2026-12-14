import { Suspense } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import { getCloset } from "@/lib/closet";
import ClosetGrid from "./ClosetGrid";

export default function ClosetPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Nav current="closet" />
      <div className="mt-6 flex items-end justify-between">
        <h1 className="font-serif text-4xl font-bold">Closet</h1>
        <Link
          href="/closet/add"
          className="bg-ink px-4 py-2 text-xs uppercase tracking-widest text-paper"
        >
          Add
        </Link>
      </div>
      <Suspense fallback={<p className="label mt-8">Loading…</p>}>
        <ClosetContent />
      </Suspense>
    </main>
  );
}

async function ClosetContent() {
  const items = await getCloset();
  if (!items.length) {
    return (
      <p className="mt-10 text-muted">
        Nothing here yet. Add your first pieces to get started.
      </p>
    );
  }
  return <ClosetGrid initialItems={items} />;
}
