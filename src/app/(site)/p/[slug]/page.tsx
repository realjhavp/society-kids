import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ageLabel, dateLabel, feeLabel, whatsappLink } from "@/lib/format";
import type { PublicProgram } from "@/lib/types";
import { activityEmoji } from "@/lib/site";
import { siteUrl } from "@/lib/coach";
import { Progress } from "@/components/progress";
import { MessageCircle } from "lucide-react";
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
  const siteBase = await siteUrl();
  const full = p.seats !== null && p.seats_taken >= p.seats;
  const left = p.seats !== null ? p.seats - p.seats_taken : null;

  const emoji = activityEmoji(p.activity, p.title);
  const gathering = !p.started && p.min_kids !== null;
  const needed = gathering && p.min_kids ? Math.max(0, p.min_kids - p.seats_taken) : 0;
  const facts = [
    p.society && { icon: "🏢", label: "Where", value: `${p.society}${p.venue ? `, ${p.venue}` : ""}` },
    p.schedule && { icon: "🗓️", label: "When", value: p.schedule },
    p.start_date && { icon: "▶️", label: "Dates", value: p.end_date ? `${dateLabel(p.start_date)} to ${dateLabel(p.end_date)}` : `Starts ${dateLabel(p.start_date)}` },
    ageLabel(p.age_min, p.age_max) && { icon: "👧", label: "Age", value: ageLabel(p.age_min, p.age_max) },
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-6 md:grid md:max-w-5xl md:grid-cols-[1.15fr_1fr] md:items-start md:gap-8 md:space-y-0 md:py-10">
      <div className="space-y-5">
      <section className="card space-y-5 p-6">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-3xl ring-1 ring-brand-100">{emoji}</span>
          <div className="min-w-0">
            <p className="eyebrow">{p.kind === "camp" ? "Camp" : "Regular batch"}{p.activity ? ` · ${p.activity}` : ""}</p>
            <h1 className="mt-1 text-2xl leading-tight sm:text-3xl">{p.title}</h1>
            <p className="mt-0.5 text-stone-500">with {p.coach_name}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="text-2xl font-semibold">{feeLabel(p.fee_rupees, p.fee_period)}</p>
          {left !== null && !full && (
            <span className="badge bg-amber-50 text-amber-800 ring-1 ring-amber-200">{left} seat{left === 1 ? "" : "s"} left</span>
          )}
        </div>
        {p.is_open && !full && (
          <a href="#register" className="btn-primary w-full md:hidden">
            {gathering ? "Join the interest list" : "Register your child"}
          </a>
        )}
      </section>

      {gathering && p.min_kids && (
        <section className="card space-y-3 ring-amber-200">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg">Starts at {p.min_kids} kids</h2>
            <span className="text-sm font-semibold whitespace-nowrap">{p.seats_taken} of {p.min_kids} joined</span>
          </div>
          <Progress value={p.seats_taken} max={p.min_kids} />
          <p className="text-sm text-stone-700">
            Join the interest list now. <b>You don&apos;t pay anything yet.</b> When {needed === 1 ? "1 more child joins" : `${needed} more kids join`}, the
            batch is on and {p.coach_name} will send you a payment link.
          </p>
          <a
            href={whatsappLink(`Hey! ${p.title}${p.society ? ` is coming to ${p.society}` : ""}. It starts once ${p.min_kids} kids sign up, ${p.seats_taken} so far. Join here: ${siteBase}/p/${p.slug}`)}
            target="_blank"
            rel="noreferrer"
            className="btn-whatsapp w-full"
          >
            Invite neighbours on WhatsApp
          </a>
        </section>
      )}

      {facts.length > 0 && (
        <ul className="grid grid-cols-2 gap-3">
          {facts.map((f) => (
            <li key={f.label} className={`card p-4 ${f.label === "Where" && f.value.length > 24 ? "col-span-2" : ""}`}>
              <p className="eyebrow">{f.label}</p>
              <p className="mt-1 text-sm font-medium text-stone-800">{f.value}</p>
            </li>
          ))}
        </ul>
      )}

      {p.description && (
        <section className="card space-y-2">
          <h2 className="text-lg">What kids will do</h2>
          <p className="whitespace-pre-line text-stone-700">{p.description}</p>
        </section>
      )}

      <section className="card flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-100 text-lg font-semibold text-brand-800">
          {p.coach_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Your coach</p>
          <p className="text-lg font-semibold">{p.coach_name}</p>
          <p className="text-sm text-stone-500">You pay {p.coach_name.split(" ")[0]} directly. No middleman.</p>
        </div>
        {p.coach_phone && (
          <a
            href={whatsappLink(`Hi ${p.coach_name}, I have a question about ${p.title}. `, p.coach_phone)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Ask ${p.coach_name} on WhatsApp`}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 transition active:scale-95"
          >
            <MessageCircle className="size-5" />
          </a>
        )}
      </section>

      </div>

      <div className="md:sticky md:top-24">
      {!p.is_open ? (
        <p className="card bg-stone-100 text-center font-semibold">Registrations are closed.</p>
      ) : full ? (
        <p className="card bg-stone-100 text-center">This one is full. Please message {p.coach_name} to join the waitlist.</p>
      ) : (
        <section id="register" className="scroll-mt-20 space-y-3">
          <h2 className="text-2xl">{gathering ? "Join the interest list" : "Register your child"}</h2>
          <RegisterForm slug={slug} cta={gathering ? "Count my child in" : "Register and pay"} />
          <p className="text-center text-xs text-stone-500">
            {gathering
              ? `No payment now. You'll pay ${p.coach_name} directly by UPI once the batch starts.`
              : `You'll pay ${p.coach_name} directly by UPI on the next screen.`}
          </p>
        </section>
      )}
      </div>
    </div>
  );
}
