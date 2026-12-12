"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { registerChild } from "./actions";

export function RegisterForm({ slug, cta = "Register and pay" }: { slug: string; cta?: string }) {
  const [state, action] = useActionState(registerChild.bind(null, slug), {});
  return (
    <form action={action} className="card space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <label className="label" htmlFor="child_name">Child&apos;s name</label>
          <input id="child_name" name="child_name" className="input" required maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="child_age">Age</label>
          <input id="child_age" name="child_age" type="number" min={1} max={18} className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="parent_name">Your name</label>
        <input id="parent_name" name="parent_name" className="input" required maxLength={80} />
      </div>
      <div>
        <label className="label" htmlFor="parent_phone">WhatsApp number</label>
        <input id="parent_phone" name="parent_phone" className="input" inputMode="tel" required placeholder="98765 43210" />
      </div>
      <div>
        <label className="label" htmlFor="flat">Tower and flat</label>
        <input id="flat" name="flat" className="input" placeholder="B-1204" maxLength={40} />
      </div>
      <div>
        <label className="label" htmlFor="notes">Anything the coach should know? (optional)</label>
        <textarea id="notes" name="notes" rows={2} className="input" maxLength={500} placeholder="Allergies, experience level…" />
      </div>
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <SubmitButton>{cta}</SubmitButton>
    </form>
  );
}
