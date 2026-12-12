"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

export function GoogleButton() {
  const [busy, setBusy] = useState(false);
  async function signIn() {
    setBusy(true);
    const supabase = createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }
  return (
    <button onClick={signIn} disabled={busy} className="btn-secondary w-full">
      {busy ? "Opening Google…" : "Continue with Google"}
    </button>
  );
}
