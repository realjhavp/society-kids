"use client";

import { useEffect, useState } from "react";

/** Tells parents how to keep their payment page one tap away. Hidden once installed. */
export function HomeScreenTip() {
  const [os, setOs] = useState<"ios" | "android" | "other" | "installed" | null>(null);
  useEffect(() => {
    const ua = navigator.userAgent;
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the browser after mount
    setOs(standalone ? "installed" : /iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : "other");
  }, []);
  if (!os || os === "installed" || os === "other") return null;
  return (
    <div className="flex items-start gap-3 rounded-3xl bg-white p-4 text-sm ring-1 ring-stone-200">
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-100 text-xl">📲</span>
      <p className="text-stone-700">
        <b>Keep this page one tap away.</b>{" "}
        {os === "ios" ? <>Tap <b>Share</b> ⬆️ then <b>Add to Home Screen</b>.</> : <>Tap the <b>⋮ menu</b> then <b>Add to Home screen</b>.</>}{" "}
        You&apos;ll pay here every month.
      </p>
    </div>
  );
}
