"use client";

import { useActionState, useRef, useState } from "react";
import { saveProfile } from "../actions";
import { SubmitButton } from "@/components/submit-button";
import type { Coach } from "@/lib/types";

export function WelcomeWizard({ coach }: { coach: Coach }) {
  const [state, action] = useActionState(saveProfile, {});
  const [step, setStep] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  function next() {
    const fields = formRef.current?.querySelectorAll<HTMLInputElement>("[data-step='0'] input[required]") ?? [];
    for (const f of fields) if (!f.reportValidity()) return;
    setStep(1);
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="space-y-2 text-center">
        <p className="float inline-block text-5xl">👋</p>
        <h1 className="text-3xl font-bold">Welcome, coach!</h1>
        <p className="text-stone-600">Two quick things, then your first batch. About a minute in all.</p>
      </div>

      <ol className="flex items-center justify-center gap-2 text-xs font-bold" aria-label="Progress">
        {["About you", "Getting paid", "First batch"].map((l, i) => (
          <li key={l} className="flex items-center gap-2">
            <span className={`grid size-7 place-items-center rounded-full ${i <= step ? "bg-brand-600 text-white" : "bg-stone-200 text-stone-500"}`}>{i + 1}</span>
            <span className={i <= step ? "text-stone-800" : "text-stone-400"}>{l}</span>
            {i < 2 && <span className="h-0.5 w-4 bg-stone-200" />}
          </li>
        ))}
      </ol>

      <form ref={formRef} action={action} className="card space-y-4">
        <input type="hidden" name="first" value="1" />
        <div data-step="0" className={step === 0 ? "space-y-4" : "hidden"}>
          <div>
            <label className="label" htmlFor="name">Your name</label>
            <input id="name" name="name" className="input" required defaultValue={coach.name} autoComplete="name" />
            <p className="mt-1 text-xs text-stone-500">Parents see this on your sign-up page.</p>
          </div>
          <div>
            <label className="label" htmlFor="phone">WhatsApp number</label>
            <input id="phone" name="phone" className="input" inputMode="tel" required placeholder="98765 43210" defaultValue={coach.phone} autoComplete="tel-national" pattern="[0-9 +\-]{10,15}" />
            <p className="mt-1 text-xs text-stone-500">So parents can message you with questions.</p>
          </div>
          <button type="button" onClick={next} className="btn-primary w-full py-3.5 text-base">Next →</button>
        </div>

        <div className={step === 1 ? "space-y-4" : "hidden"}>
          <div className="rounded-2xl bg-brand-50 p-3 text-sm text-brand-900 ring-1 ring-brand-200">
            💸 Parents pay <b>straight to your UPI ID</b>. Society Kids never touches the money and takes no cut.
          </div>
          <div>
            <label className="label" htmlFor="upi_id">Your UPI ID</label>
            <input id="upi_id" name="upi_id" className="input" required={step === 1} autoCapitalize="none" autoCorrect="off" placeholder="yourname@okhdfcbank" defaultValue={coach.upi_id} />
            <p className="mt-1 text-xs text-stone-500">Find it in GPay, PhonePe or Paytm under your profile.</p>
          </div>
          <div>
            <label className="label" htmlFor="upi_name">Name on your bank account (optional)</label>
            <input id="upi_name" name="upi_name" className="input" defaultValue={coach.upi_name} />
          </div>
          {state.error && <p className="rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700">{state.error}</p>}
          <SubmitButton className="btn-primary w-full py-3.5 text-base">Next: create my first batch →</SubmitButton>
          <button type="button" onClick={() => setStep(0)} className="w-full py-2 text-sm font-bold text-stone-500">← Back</button>
        </div>
      </form>
    </div>
  );
}
