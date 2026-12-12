"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/coach/actions";
import type { Program } from "@/lib/types";
import { SubmitButton } from "./submit-button";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

export function ProgramForm({ action, program, defaultSociety = "" }: { action: Action; program?: Program; defaultSociety?: string }) {
  const [state, formAction] = useActionState(action, {});
  const p = program;
  return (
    <form action={formAction} className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {(["batch", "camp"] as const).map((k) => (
          <label key={k} className="card flex cursor-pointer items-center gap-2 has-[:checked]:ring-2 has-[:checked]:ring-indigo-500">
            <input type="radio" name="kind" value={k} defaultChecked={(p?.kind ?? "batch") === k} />
            <span>
              <span className="block font-semibold">{k === "batch" ? "Regular batch" : "Camp"}</span>
              <span className="text-xs text-slate-500">{k === "batch" ? "Weekly classes, monthly fee" : "Fixed dates, one fee"}</span>
            </span>
          </label>
        ))}
      </div>
      <Field label="Name" name="title" required placeholder="Junior Chess – Weekend batch" defaultValue={p?.title} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Activity" name="activity" placeholder="Chess" defaultValue={p?.activity} />
        <Field label="Society" name="society" placeholder="Prestige Lakeside" defaultValue={p?.society ?? defaultSociety} />
      </div>
      <Field label="Venue in the society" name="venue" placeholder="Clubhouse, 2nd floor" defaultValue={p?.venue} />
      <Field label="Schedule" name="schedule" placeholder="Sat & Sun, 7–8 AM" defaultValue={p?.schedule} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Starts" name="start_date" type="date" defaultValue={p?.start_date ?? ""} />
        <Field label="Ends (optional)" name="end_date" type="date" defaultValue={p?.end_date ?? ""} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Min age" name="age_min" type="number" min={1} max={18} defaultValue={p?.age_min ?? ""} />
        <Field label="Max age" name="age_max" type="number" min={1} max={18} defaultValue={p?.age_max ?? ""} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fee (₹)" name="fee_rupees" type="number" min={0} required defaultValue={p?.fee_rupees ?? ""} />
        <div>
          <label className="label" htmlFor="fee_period">Fee is</label>
          <select id="fee_period" name="fee_period" className="input" defaultValue={p?.fee_period ?? "month"}>
            <option value="month">Per month</option>
            <option value="one_time">One time</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Seats (empty = no limit)" name="seats" type="number" min={1} defaultValue={p?.seats ?? ""} />
        <Field label="Monthly fee due on day" name="fee_due_day" type="number" min={1} max={28} defaultValue={p?.fee_due_day ?? 5} />
      </div>
      <div>
        <label className="label" htmlFor="description">What kids will do</label>
        <textarea id="description" name="description" rows={4} className="input" defaultValue={p?.description} placeholder="What to bring, what they'll learn, your experience…" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_open" defaultChecked={p?.is_open ?? true} /> Accepting registrations
      </label>
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <SubmitButton>{p ? "Save changes" : "Create and get link"}</SubmitButton>
    </form>
  );
}

function Field({ label, name, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className="input" {...rest} />
    </div>
  );
}
