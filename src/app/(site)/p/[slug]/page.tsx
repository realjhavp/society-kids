import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ageLabel, dateLabel, feeLabel } from "@/lib/format";
import type { PublicProgram } from "@/lib/types";
import { activityEmoji } from "@/lib/site";
import { RegisterForm } from "./register-form";

async function load(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_public_program", { p_slug: slug });
  return (data as PublicProgram[] | null)?.[0] ?? null;
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: [p.society, p.schedule, feeLabel(p.fee_rupees, p.fee_period)].filter(Boolean).join(" · "),
  };
}

export default async function PublicProgramPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  const full = p.seats !== null && p.seats_taken >= p.seats;
  const left = p.seats !== null ? p.seats - p.seats_taken : null;

  const emoji = activityEmoji(p.activity, p.title);
  const facts = [
    p.society && { icon: "🏢", label: "Where", value: `${p.society}${p.venue ? `, ${p.venue}` : ""}` },
    p.schedule && { icon: "🗓️", label: "When", value: p.schedule },
    p.start_date && { icon: "▶️", label: "Dates", value: p.end_date ? `${dateLabel(p.start_date)} to ${dateLabel(p.end_date)}` : `Starts ${dateLabel(p.start_date)}` },
    ageLabel(p.age_min, p.age_max) && { icon: "👧", label: "Age", value: ageLabel(p.age_min, p.age_max) },
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-400 via-brand-500 to-amber-400 p-6 text-white shadow-lg">
        <span className="pointer-events-none absolute -right-6 -bottom-8 text-[9rem] leading-none opacity-25 select-none">{emoji}</span>
        <span className="badge bg-white/25 text-white backdrop-blur">{p.kind === "camp" ? "🏕️ Camp" : "📆 Regular batch"}{p.activity ? ` · ${p.activity}` : ""}</span>
        <p className="mt-4 text-5xl">{emoji}</p>
        <h1 className="mt-2 text-3xl font-bold">{p.title}</h1>
        <p className="mt-1 font-bold text-white/90">with {p.coach_name}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="rounded-2xl bg-white px-3 py-1.5 font-display text-lg font-semibold text-brand-700">{feeLabel(p.fee_rupees, p.fee_period)}</span>
          {left !== null && !full && (
            <span className="rounded-2xl bg-amber-300 px-3 py-1.5 text-sm font-bold text-stone-900">🎟️ {left} seat{left === 1 ? "" : "s"} left</span>
          )}
        </div>
      </section>

      {facts.length > 0 && (
        <ul className="grid grid-cols-2 gap-3">
          {facts.map((f) => (
            <li key={f.label} className="card p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">{f.icon} {f.label}</p>
              <p className="mt-1 text-sm font-bold text-stone-800">{f.value}</p>
            </li>
          ))}
        </ul>
      )}

      {p.description && <p className="card whitespace-pre-line text-stone-700">{p.description}</p>}

      {!p.is_open ? (
        <p className="card bg-stone-100 text-center font-bold">Registrations are closed.</p>
      ) : full ? (
        <p className="card bg-stone-100 text-center">This one is full. Please message {p.coach_name} to join the waitlist.</p>
      ) : (
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold">Register your child ✏️</h2>
          <RegisterForm slug={slug} />
          <p className="text-center text-xs text-stone-500">💳 You&apos;ll pay {p.coach_name} directly by UPI on the next screen.</p>
        </section>
      )}
    </div>
  );
}
