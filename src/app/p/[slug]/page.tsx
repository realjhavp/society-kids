import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ageLabel, dateLabel, feeLabel } from "@/lib/format";
import type { PublicProgram } from "@/lib/types";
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

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <span className="badge bg-indigo-100 text-indigo-800">{p.kind === "camp" ? "Camp" : "Regular batch"}{p.activity ? ` · ${p.activity}` : ""}</span>
        <h1 className="text-2xl font-bold">{p.title}</h1>
        <p className="text-slate-600">by {p.coach_name}</p>
      </div>

      <ul className="card space-y-2 text-sm">
        {p.society && <li>🏢 {p.society}{p.venue ? `, ${p.venue}` : ""}</li>}
        {p.schedule && <li>🗓️ {p.schedule}</li>}
        {p.start_date && <li>▶️ {p.end_date ? `${dateLabel(p.start_date)} to ${dateLabel(p.end_date)}` : `Starts ${dateLabel(p.start_date)}`}</li>}
        {ageLabel(p.age_min, p.age_max) && <li>👧 {ageLabel(p.age_min, p.age_max)}</li>}
        <li>💰 <b>{feeLabel(p.fee_rupees, p.fee_period)}</b>, paid by UPI</li>
        {left !== null && !full && <li>🎟️ {left} seat{left === 1 ? "" : "s"} left</li>}
      </ul>

      {p.description && <p className="whitespace-pre-line text-slate-700">{p.description}</p>}

      {!p.is_open ? (
        <p className="card bg-slate-100 text-center">Registrations are closed.</p>
      ) : full ? (
        <p className="card bg-slate-100 text-center">This one is full. Please message {p.coach_name} to join the waitlist.</p>
      ) : (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Register your child</h2>
          <RegisterForm slug={slug} />
        </section>
      )}
    </div>
  );
}
