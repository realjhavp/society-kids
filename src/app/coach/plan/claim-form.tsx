"use client";

import { useActionState } from "react";
import { claimSubscription } from "../actions";
import { SubmitButton } from "@/components/submit-button";

export function ClaimSubscription({ months }: { months: number }) {
  const [state, action] = useActionState(claimSubscription, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="months" value={months} />
      <div>
        <label className="label" htmlFor="ref">UPI reference or UTR (optional)</label>
        <input id="ref" name="ref" className="input" maxLength={40} placeholder="Helps us find your payment" />
      </div>
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <SubmitButton>I&apos;ve paid</SubmitButton>
    </form>
  );
}
