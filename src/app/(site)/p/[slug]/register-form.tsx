"use client";

import { useActionState, useEffect, useRef } from "react";
import { SubmitButton } from "@/components/submit-button";
import { registerChild } from "./actions";

const SAVED = "sk-parent";

export function RegisterForm({ slug, cta = "Register and pay" }: { slug: string; cta?: string }) {
  const [state, action] = useActionState(registerChild.bind(null, slug), {});
  const form = useRef<HTMLFormElement>(null);

  // Remember the parent's own details on this phone, so a sibling or second class takes seconds.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED) ?? "{}") as Record<string, string>;
      for (const k of ["parent_name", "parent_phone", "flat"]) {
        const el = form.current?.elements.namedItem(k) as HTMLInputElement | null;
        if (el && !el.value && saved[k]) el.value = saved[k];
      }
    } catch {}
  }, []);

  function remember() {
    const f = form.current;
    if (!f) return;
    const get = (k: string) => (f.elements.namedItem(k) as HTMLInputElement | null)?.value ?? "";
    try {
      localStorage.setItem(SAVED, JSON.stringify({ parent_name: get("parent_name"), parent_phone: get("parent_phone"), flat: get("flat") }));
    } catch {}
  }

  return (
    <form ref={form} action={action} onSubmit={remember} className="card space-y-4">
      <div>
        <label className="label" htmlFor="child_name">Child&apos;s name</label>
        <input id="child_name" name="child_name" className="input" required maxLength={80} autoComplete="off" />
      </div>
      <div>
        <label className="label" htmlFor="parent_name">Your name</label>
        <input id="parent_name" name="parent_name" className="input" required maxLength={80} autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="parent_phone">Your WhatsApp number</label>
        <input id="parent_phone" name="parent_phone" className="input" inputMode="tel" required placeholder="98765 43210" autoComplete="tel-national" />
      </div>
      <details className="group rounded-2xl bg-stone-50 ring-1 ring-stone-200">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 text-sm font-medium text-stone-600">
          + Add age, flat or a note <span className="font-normal text-stone-400">optional</span>
        </summary>
        <div className="space-y-3 px-4 pb-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label" htmlFor="child_age">Age</label>
              <input id="child_age" name="child_age" type="number" inputMode="numeric" min={1} max={18} className="input" />
            </div>
            <div className="col-span-2">
              <label className="label" htmlFor="flat">Tower and flat</label>
              <input id="flat" name="flat" className="input" placeholder="B-1204" maxLength={40} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="notes">Note for the coach</label>
            <textarea id="notes" name="notes" rows={2} className="input" maxLength={500} placeholder="Allergies, experience level…" />
          </div>
        </div>
      </details>
      {state.error && <p className="rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-700">{state.error}</p>}
      <SubmitButton className="btn-primary w-full py-4 text-base">{cta}</SubmitButton>
      <p className="text-center text-xs text-stone-500">Only your coach sees these details.</p>
    </form>
  );
}
