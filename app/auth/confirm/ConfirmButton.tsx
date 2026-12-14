"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ConfirmButton() {
  const router = useRouter();
  const tokenHash = useSearchParams().get("token_hash");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    if (!tokenHash) return;
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.verifyOtp({
      token_hash: tokenHash,
      type: "email",
    });
    if (error) {
      setBusy(false);
      setError("That link has expired or was already used. Send a new one.");
    } else {
      router.replace("/");
      router.refresh();
    }
  }

  if (!tokenHash) {
    return <p className="text-accent">This sign-in link is incomplete.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={confirm}
        disabled={busy}
        className="bg-ink py-4 text-sm uppercase tracking-widest text-paper disabled:opacity-50"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
      {error && (
        <>
          <p className="text-sm text-accent">{error}</p>
          <a href="/login" className="label underline">
            Back to sign in
          </a>
        </>
      )}
    </div>
  );
}
