"use client";

import { useActionState } from "react";
import { saveProfile } from "../actions";
import { SubmitButton } from "@/components/submit-button";
import type { Coach } from "@/lib/types";

export function ProfileForm({ coach }: { coach: Coach }) {
  const [state, action] = useActionState(saveProfile, {});
  return (
    <form action={action} className="card space-y-4">
      <div>
        <label className="label" htmlFor="name">Your name</label>
        <input id="name" name="name" className="input" required defaultValue={coach.name} />
      </div>
      <div>
        <label className="label" htmlFor="phone">WhatsApp number</label>
        <input id="phone" name="phone" className="input" inputMode="tel" required placeholder="98765 43210" defaultValue={coach.phone} />
      </div>
      <div>
        <label className="label" htmlFor="upi_id">UPI ID</label>
        <input id="upi_id" name="upi_id" className="input" required autoCapitalize="none" placeholder="yourname@okhdfcbank" defaultValue={coach.upi_id} />
      </div>
      <div>
        <label className="label" htmlFor="upi_name">Name on your bank account (optional)</label>
        <input id="upi_name" name="upi_name" className="input" defaultValue={coach.upi_name} />
      </div>
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <SubmitButton>Save</SubmitButton>
    </form>
  );
}
