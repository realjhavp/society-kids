"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { claimPayment } from "./actions";

export function ClaimForm({ token, period }: { token: string; period: string }) {
  const [state, action] = useActionState(claimPayment.bind(null, token, period), {});
  return (
    <form action={action} className="space-y-3">
      <p className="text-sm font-medium">Paid already? Let the coach know.</p>
      <input name="ref" className="input" placeholder="UPI reference / UTR (optional)" maxLength={40} />
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      <SubmitButton className="btn-secondary w-full">I&apos;ve paid</SubmitButton>
    </form>
  );
}
