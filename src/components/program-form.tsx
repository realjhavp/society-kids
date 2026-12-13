"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/coach/actions";
import type { Program } from "@/lib/types";
import { SubmitButton } from "./submit-button";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

const ACTIVITIES = [
  ["♟️", "Chess"], ["💃", "Dance"], ["🎨", "Art"], ["⚽", "Football"], ["🏊", "Swimming"], ["🎵", "Music"],
  ["🧘", "Yoga"], ["🛼", "Skating"], ["💻", "Coding"], ["🥋", "Karate"], ["🧮", "Abacus"], ["🎭", "Drama"],
] as const;

const SCHEDULES = ["Sat & Sun, 5 to 6 pm", "Sat & Sun, 10 to 11 am", "Mon, Wed, Fri, 6 to 7 pm", "Tue & Thu, 6 to 7 pm", "Weekdays, 7 to 8 am"];

export function ProgramForm({ action, program, defaultSociety = "" }: { action: Action; program?: Program; defaultSociety?: string }) {
  const [state, formAction] = useActionState(action, {});
  const p = program;
  const [activity, setActivity] = useState(p?.activity ?? "");
  const [title, setTitle] = useState(p?.title ?? "");
  const [titleEdited, setTitleEdited] = useState(Boolean(p));
  const [schedule, setSchedule] = useState(p?.schedule ?? "");
  const [feePeriod, setFeePeriod] = useState<"month" | "one_time">(p?.fee_period ?? "month");
  const [kind, setKind] = useState<"batch" | "camp">(p?.kind ?? "batch");
  const [gather, setGather] = useState(p ? p.min_kids !== null : false);

  function pickActivity(name: string) {
    setActivity(name);
    if (!titleEdited) setTitle(name ? `${name} for kids` : "");
  }

  return (
    <form action={formAction} className="space-y-5">
      {/* 1. Activity */}
      <section className="card space-y-3">
        <Step n={1} title="What do you teach?" />
        <div className="flex flex-wrap gap-2">
          {ACTIVITIES.map(([emoji, name]) => (
            <button
              key={name}
              type="button"
              onClick={() => pickActivity(name)}
              aria-pressed={activity === name}
              className={`chip ${activity === name ? "bg-brand-600 text-white ring-brand-600 hover:bg-brand-700" : ""}`}
            >
              {emoji} {name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="activity">Activity</label>
            <input id="activity" name="activity" className="input" placeholder="Or type your own" value={activity} onChange={(e) => pickActivity(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="title">Batch name</label>
            <input
              id="title"
              name="title"
              className="input"
              required
              placeholder="Chess for kids"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setTitleEdited(true); }}
            />
          </div>
        </div>
      </section>

      {/* 2. Where and when */}
      <section className="card space-y-3">
        <Step n={2} title="Where and when?" />
        <div>
          <label className="label" htmlFor="society">Society</label>
          <input id="society" name="society" className="input" required placeholder="Prestige Lakeside" defaultValue={p?.society ?? defaultSociety} />
        </div>
        <div>
          <label className="label" htmlFor="schedule">Days and time</label>
          <div className="mb-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {SCHEDULES.map((s) => (
              <button key={s} type="button" onClick={() => setSchedule(s)} className={`chip shrink-0 whitespace-nowrap ${schedule === s ? "bg-brand-600 text-white ring-brand-600 hover:bg-brand-700" : ""}`}>
                {s}
              </button>
            ))}
          </div>
          <input id="schedule" name="schedule" className="input" placeholder="Or type, e.g. Sat & Sun, 7 to 8 am" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
        </div>
      </section>

      {/* 3. Fee */}
      <section className="card space-y-3">
        <Step n={3} title="What's the fee?" />
        <div className="flex flex-wrap gap-2">
          <div className="relative min-w-40 flex-1">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-semibold text-stone-500">₹</span>
            <input id="fee_rupees" name="fee_rupees" type="number" inputMode="numeric" min={0} required aria-label="Fee in rupees" placeholder="1500" className="input pl-8 text-lg font-semibold" defaultValue={p?.fee_rupees ?? ""} />
          </div>
          <div className="flex rounded-2xl bg-stone-100 p-1 text-sm font-semibold" role="radiogroup" aria-label="Fee is">
            {([["month", "per month"], ["one_time", "one time"]] as const).map(([v, l]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={feePeriod === v}
                onClick={() => { setFeePeriod(v); setKind(v === "one_time" ? "camp" : "batch"); }}
                className={`rounded-xl px-3 transition ${feePeriod === v ? "bg-surface text-brand-700 shadow-sm" : "text-stone-500"}`}
              >
                {l}
              </button>
            ))}
          </div>
          <input type="hidden" name="fee_period" value={feePeriod} />
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200">
          <input type="checkbox" name="use_min_kids" checked={gather} onChange={(e) => setGather(e.target.checked)} className="mt-0.5" />
          <span className="text-sm">
            <b>Start only when enough kids sign up</b>
            <span className="block text-stone-600">Parents join a list first. Nobody pays until the batch is on.</span>
            {gather && (
              <span className="mt-2 flex items-center gap-2">
                Start at
                <input name="min_kids" type="number" min={2} max={100} defaultValue={p?.min_kids ?? 5} className="input w-20 py-1.5" aria-label="Minimum kids to start" />
                kids
              </span>
            )}
          </span>
        </label>
        {p && p.min_kids !== null && p.started_at && <p className="text-xs text-stone-500">This batch has already started.</p>}
      </section>

      {/* Extras */}
      <details className="card group" open={Boolean(p)}>
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-stone-700">
          <span>+ More options <span className="font-normal text-stone-500">(venue, dates, ages, seats…)</span></span>
          <span className="transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(["batch", "camp"] as const).map((k) => (
              <label key={k} className="flex cursor-pointer items-start gap-2.5 rounded-2xl p-3 ring-1 ring-stone-200 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand-500">
                <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="mt-0.5" />
                <span>
                  <span className="block font-semibold">{k === "batch" ? "Regular batch" : "Camp"}</span>
                  <span className="block text-xs leading-snug text-stone-500">{k === "batch" ? "Weekly classes" : "Fixed dates"}</span>
                </span>
              </label>
            ))}
          </div>
          <Field label="Venue in the society" name="venue" placeholder="Clubhouse, 2nd floor" defaultValue={p?.venue} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Starts" name="start_date" type="date" defaultValue={p?.start_date ?? ""} />
            <Field label="Ends (optional)" name="end_date" type="date" defaultValue={p?.end_date ?? ""} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min age" name="age_min" type="number" inputMode="numeric" min={1} max={18} defaultValue={p?.age_min ?? ""} />
            <Field label="Max age" name="age_max" type="number" inputMode="numeric" min={1} max={18} defaultValue={p?.age_max ?? ""} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Seats (empty = no limit)" name="seats" type="number" inputMode="numeric" min={1} defaultValue={p?.seats ?? ""} />
            <Field label="Monthly fee due on day" name="fee_due_day" type="number" inputMode="numeric" min={1} max={28} defaultValue={p?.fee_due_day ?? 5} />
          </div>
          <div>
            <label className="label" htmlFor="description">What kids will do</label>
            <textarea id="description" name="description" rows={3} className="input" defaultValue={p?.description} placeholder="What to bring, what they'll learn, your experience…" />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" name="is_open" defaultChecked={p?.is_open ?? true} /> Accepting registrations
          </label>
        </div>
      </details>

      {state.error && <p className="rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-700">{state.error}</p>}
      <SubmitButton className="btn-primary w-full py-4 text-base">{p ? "Save changes" : "Create and get my link 🎉"}</SubmitButton>
    </form>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="flex items-center gap-2 text-lg font-semibold">
      <span className="grid size-7 place-items-center rounded-full bg-brand-600 font-display text-sm text-white">{n}</span>
      {title}
    </h2>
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
