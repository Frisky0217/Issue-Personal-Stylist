"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const linkFailed = useSearchParams().get("error") === "link";
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    linkFailed ? "That link has expired or was already used. Send a new one." : "",
  );

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  // The email also carries a one-time code, for home-screen apps where the
  // link opens in the browser instead of the app.
  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });
    setBusy(false);
    if (error) setError(error.message);
    else router.replace("/");
  }

  if (!sent) {
    return (
      <form onSubmit={sendLink} className="flex flex-col gap-4">
        <label className="label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border-b border-ink bg-transparent py-2 text-lg outline-none"
        />
        <button
          disabled={busy}
          className="mt-4 bg-ink py-4 text-sm uppercase tracking-widest text-paper disabled:opacity-50"
        >
          {busy ? "Sending…" : "Send sign-in link"}
        </button>
        {error && <p className="text-sm text-accent">{error}</p>}
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} className="flex flex-col gap-4">
      <p className="font-serif text-xl">Check your inbox.</p>
      <p className="text-sm text-muted">
        Tap the link in the email, or enter the code from it below.
      </p>
      <label className="label mt-4" htmlFor="code">
        Code
      </label>
      <input
        id="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6,8}"
        required
        value={code}
        onChange={(e) => setCode(e.target.value.trim())}
        className="border-b border-ink bg-transparent py-2 text-2xl tracking-[0.3em] outline-none"
      />
      <button
        disabled={busy}
        className="mt-4 bg-ink py-4 text-sm uppercase tracking-widest text-paper disabled:opacity-50"
      >
        {busy ? "Checking…" : "Sign in"}
      </button>
      <button
        type="button"
        onClick={() => setSent(false)}
        className="label self-start"
      >
        Use a different email
      </button>
      {error && <p className="text-sm text-accent">{error}</p>}
    </form>
  );
}
