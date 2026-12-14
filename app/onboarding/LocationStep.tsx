"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getTimezone } from "@/lib/weather";

export default function LocationStep() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function share() {
    if (!navigator.geolocation) {
      setError("This browser can't share a location.");
      return;
    }
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return router.replace("/login");

        // Two decimals (~1 km) is plenty for a forecast.
        const lat = Math.round(coords.latitude * 100) / 100;
        const lon = Math.round(coords.longitude * 100) / 100;
        // Use the location's timezone, not the device clock's setting.
        const timezone = await getTimezone(lat, lon).catch(
          () => Intl.DateTimeFormat().resolvedOptions().timeZone,
        );

        const { error } = await supabase
          .from("profiles")
          .update({ lat, lon, timezone })
          .eq("id", user.id);

        if (error) {
          setBusy(false);
          setError(error.message);
        } else {
          router.replace("/");
          router.refresh();
        }
      },
      () => {
        setBusy(false);
        setError(
          "Location was blocked. Allow it in your browser settings and try again.",
        );
      },
      { maximumAge: 60 * 60 * 1000, timeout: 15000 },
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        onClick={share}
        disabled={busy}
        className="bg-ink py-4 text-sm uppercase tracking-widest text-paper disabled:opacity-50"
      >
        {busy ? "Locating…" : "Share my location"}
      </button>
      {error && <p className="text-sm text-accent">{error}</p>}
    </div>
  );
}
