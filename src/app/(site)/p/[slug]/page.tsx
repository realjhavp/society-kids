import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ageLabel, dateLabel, feeLabel, whatsappLink } from "@/lib/format";
import type { PublicProgram } from "@/lib/types";
import { activityEmoji } from "@/lib/site";
import { siteUrl } from "@/lib/coach";
import { Progress } from "@/components/progress";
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
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 via-brand-400 to-amber-300 p-6 text-white shadow-lg shadow-brand-900/20">
        <span className="pointer-events-none absolute -right-6 -bottom-8 text-[9rem] leading-none opacity-25 select-none">{emoji}</span>
        <div className="dots pointer-events-none absolute inset-0 opacity-20" />
        <span className="badge bg-white/25 text-white backdrop-blur">{p.kind === "camp" ? "🏕️ Camp" : "📆 Regular batch"}{p.activity ? ` · ${p.activity}` : ""}</span>
        <p className="float mt-4 inline-block text-5xl">{emoji}</p>
        <h1 className="mt-2 text-3xl font-bold">{p.title}</h1>
        <p className="mt-1 font-bold text-white/90">with {p.coach_name}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="rounded-2xl bg-white px-3 py-1.5 font-display text-lg font-semibold text-brand-700">{feeLabel(p.fee_rupees, p.fee_period)}</span>
          {left !== null && !full && (
            <span className="rounded-2xl bg-amber-300 px-3 py-1.5 text-sm font-bold text-stone-900">🎟️ {left} seat{left === 1 ? "" : "s"} left</span>
          )}
        </div>
        {p.is_open && !full && (
          <a href="#register" className="btn-sun relative mt-5 w-full sm:w-auto md:hidden">
            {gathering ? "✋ Join the interest list" : "✏️ Register your child"}
          </a>
        )}
      </section>

      {gathering && p.min_kids && (
        <section className="card space-y-3 bg-amber-50 ring-amber-200">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">✋ Starts at {p.min_kids} kids</h2>
            <span className="text-sm font-bold whitespace-nowrap">{p.seats_taken} of {p.min_kids} joined</span>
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
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400">{f.icon} {f.label}</p>
              <p className="mt-1 text-sm font-bold text-stone-800">{f.value}</p>
            </li>
          ))}
        </ul>
      )}

      {p.description && (
        <section className="card space-y-2">
          <h2 className="text-lg font-semibold">What kids will do</h2>
          <p className="whitespace-pre-line text-stone-700">{p.description}</p>
        </section>
      )}

      <section className="card flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-pine-600 font-display text-xl font-bold text-white ring-4 ring-brand-100">
          {p.coach_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-400">Your coach</p>
          <p className="font-display text-lg font-semibold">{p.coach_name}</p>
          <p className="text-sm text-stone-500">You pay {p.coach_name.split(" ")[0]} directly. No middleman.</p>
        </div>
        {p.coach_phone && (
          <a
            href={whatsappLink(`Hi ${p.coach_name}, I have a question about ${p.title}. `, p.coach_phone)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Ask ${p.coach_name} on WhatsApp`}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-green-500 text-xl text-white shadow-md transition active:scale-95"
          >
            💬
          </a>
        )}
      </section>

      </div>

      <div className="md:sticky md:top-24">
      {!p.is_open ? (
        <p className="card bg-stone-100 text-center font-bold">Registrations are closed.</p>
      ) : full ? (
        <p className="card bg-stone-100 text-center">This one is full. Please message {p.coach_name} to join the waitlist.</p>
      ) : (
        <section id="register" className="scroll-mt-20 space-y-3 md:rounded-[2rem] md:bg-gradient-to-br md:from-brand-50 md:to-amber-50 md:p-6 md:ring-1 md:ring-brand-100">
          <h2 className="text-2xl font-semibold">{gathering ? "Join the interest list ✋" : "Register your child ✏️"}</h2>
          <RegisterForm slug={slug} cta={gathering ? "Count my child in" : "Register and pay"} />
          <p className="text-center text-xs text-stone-500">
            {gathering
              ? `💳 No payment now. You'll pay ${p.coach_name} directly by UPI once the batch starts.`
              : `💳 You'll pay ${p.coach_name} directly by UPI on the next screen.`}
          </p>
        </section>
      )}
      </div>
    </div>
  );
}
