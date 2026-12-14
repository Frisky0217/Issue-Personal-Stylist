import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import Nav from "@/components/Nav";
import { requireUser } from "@/lib/supabase/server";
import { GATE, gateProgress } from "@/lib/gate";
import type { Category } from "@/lib/taxonomy";
import SignOutButton from "./SignOutButton";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Nav current="today" />
      <Suspense fallback={<p className="label mt-8">Loading…</p>}>
        <HomeContent />
      </Suspense>
    </main>
  );
}

async function HomeContent() {
  const { supabase, user } = await requireUser();
  const [{ data: profile }, { data: items }] = await Promise.all([
    supabase.from("profiles").select("lat").eq("id", user.id).single(),
    supabase.from("items").select("category"),
  ]);

  if (profile?.lat == null) redirect("/onboarding");

  const progress = gateProgress((items ?? []).map((i) => i.category as Category));

  return (
    <div className="flex flex-1 flex-col py-8">
      {progress.unlocked ? (
        // Phase 3 replaces this with the cover.
        <p className="font-serif text-3xl">Your closet is ready. The first issue is coming.</p>
      ) : (
        <ClosetProgress progress={progress} />
      )}
      {/* Temporary until Settings in Phase 4 */}
      <div className="mt-auto pt-10">
        <SignOutButton />
      </div>
    </div>
  );
}

function ClosetProgress({ progress }: { progress: ReturnType<typeof gateProgress> }) {
  const rows = [
    { label: "Pieces", have: progress.total, need: GATE.total },
    { label: "Tops", have: progress.tops, need: GATE.tops },
    { label: "Bottoms or one-pieces", have: progress.bottoms, need: GATE.bottoms },
    { label: "Shoes", have: progress.shoes, need: GATE.shoes },
  ];

  return (
    <>
      <p className="label">Before the first issue</p>
      <h1 className="mt-2 font-serif text-4xl font-bold leading-tight">
        Vivienne can&apos;t style what she hasn&apos;t seen.
      </h1>
      <ul className="mt-8 flex flex-col">
        {rows.map((r) => {
          const done = r.have >= r.need;
          return (
            <li key={r.label} className="border-t border-rule py-3 last:border-b">
              <div className="flex items-baseline justify-between">
                <span className={done ? "text-muted line-through" : ""}>{r.label}</span>
                <span className="font-serif text-lg">
                  {Math.min(r.have, r.need)}/{r.need}
                </span>
              </div>
              <div className="mt-2 h-px bg-rule">
                <div
                  className="h-px bg-ink"
                  style={{ width: `${Math.min(100, (r.have / r.need) * 100)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <Link
        href="/closet/add"
        className="mt-8 bg-ink py-4 text-center text-sm uppercase tracking-widest text-paper"
      >
        Add pieces
      </Link>
    </>
  );
}
