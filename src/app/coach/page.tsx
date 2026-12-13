import Link from "next/link";
import { redirect } from "next/navigation";
import { requireCoach } from "@/lib/coach";
import { dateLabel, feeLabel } from "@/lib/format";
import { loadDues } from "@/lib/dues";
import { defaultPeriod, isDue, isGathering, monthLabel } from "@/lib/fees";
import { Progress } from "@/components/progress";
import type { Enrollment } from "@/lib/types";
import { activityEmoji } from "@/lib/site";
import { SocietyScene } from "@/components/society-scene";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function CoachHome() {
  const { supabase, coach } = await requireCoach();
  const [{ dues, programs: all }, { data: enrollmentRows }] = await Promise.all([
    loadDues(supabase),
    supabase.from("enrollments").select("*").eq("status", "active"),
  ]);
  const programs = [...all].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const enrollments = (enrollmentRows ?? []) as Enrollment[];
  const unpaidNow = dues.filter((d) => !d.claimed).length;
  const toConfirm = dues.filter((d) => d.claimed).length;
  const needsProfile = !coach.upi_id || !coach.phone;
  if (needsProfile && programs.length === 0) redirect("/coach/welcome");

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pine-700 via-pine-600 to-brand-500 p-5 text-white shadow-lg sm:p-6">
        <div className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-amber-300/30 blur-2xl" />
        <div className="dots pointer-events-none absolute inset-0 opacity-15" />
        <p className="relative text-sm font-bold text-brand-100">{greeting()},</p>
        <h1 className="relative text-3xl font-bold">Coach {coach.name.split(" ")[0] || ""} <span className="float inline-block">👋</span></h1>
        <div className="relative mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { n: programs.filter((p) => p.is_open).length, label: "Open batches", icon: "📚" },
            { n: enrollments.length, label: "Kids enrolled", icon: "👧" },
            { n: unpaidNow + toConfirm, label: "Fees pending", icon: "💸" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/15 p-3 ring-1 ring-white/20 backdrop-blur">
              <p className="text-lg leading-none">{s.icon}</p>
              <p className="mt-1 font-display text-3xl font-bold">{s.n}</p>
              <p className="text-xs leading-tight font-bold text-white/85">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {needsProfile && (
        <Link href="/coach/profile" className="card block bg-amber-50 ring-amber-200">
          <p className="font-semibold">Add your UPI ID and WhatsApp number</p>
          <p className="text-sm text-stone-600">Parents need these to pay you and reach you. Tap to finish setup.</p>
        </Link>
      )}

      {(unpaidNow > 0 || toConfirm > 0) && (
        <Link href="/coach/reminders" className="card block bg-brand-50 ring-brand-200">
          <p className="font-semibold">💸 Fees to collect</p>
          <p className="text-sm text-stone-600">
            {unpaidNow > 0 && `${unpaidNow} unpaid. Tap to send WhatsApp reminders.`}
            {unpaidNow > 0 && toConfirm > 0 && " "}
            {toConfirm > 0 && `${toConfirm} say they've paid and need your confirmation.`}
          </p>
        </Link>
      )}

      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <h2 className="hidden text-2xl font-semibold md:block">Your batches</h2>
        <Link href="/coach/programs/new" className="btn-primary w-full py-3.5 text-base md:w-auto md:px-6">＋ New batch or camp</Link>
      </div>

      {programs.length === 0 ? (
        <div className="card space-y-2 overflow-hidden px-0 pt-10 pb-0 text-center">
          <p className="float text-5xl">🌱</p>
          <p className="font-display text-xl font-semibold">Your first batch starts here</p>
          <p className="px-6 text-sm text-stone-500">Create one, share the link in your society group, and watch the sign-ups roll in.</p>
          <SocietyScene className="mt-4 h-24 w-full" />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {programs.map((p) => {
            const active = enrollments.filter((e) => e.program_id === p.id);
            const period = defaultPeriod(p.fee_period);
            const dueNow = active.filter((e) => isDue(p, e.created_at, period));
            const open = dues.filter((d) => d.program.id === p.id && d.period === period);
            const paid = dueNow.length - open.length;
            const claimed = open.filter((d) => d.claimed).length;
            return (
              <li key={p.id} className="h-full">
                <Link href={`/coach/programs/${p.id}`} className="card flex h-full gap-3 p-4 transition hover:-translate-y-0.5 active:scale-[0.99] sm:gap-4 sm:p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-100 to-amber-100 text-2xl sm:size-14 sm:text-3xl">{activityEmoji(p.activity, p.title)}</span>
                  <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-lg leading-tight font-semibold">{p.title}</p>
                    <span className={`badge shrink-0 whitespace-nowrap ${isGathering(p) ? "bg-amber-100 text-amber-900" : p.is_open ? "bg-green-100 text-green-800" : "bg-stone-100 text-stone-600"}`}>
                      {isGathering(p) ? "Gathering" : p.is_open ? "Open" : "Closed"}
                    </span>
                  </div>
                  <p className="text-sm text-stone-600">
                    {[p.society, p.schedule, p.start_date && `from ${dateLabel(p.start_date)}`].filter(Boolean).join(" · ")}
                  </p>
                  {isGathering(p) && p.min_kids ? (
                    <div className="space-y-1 pt-1">
                      <p className="text-sm"><b>{active.length}</b> of {p.min_kids} kids interested · starts at {p.min_kids}</p>
                      <Progress value={active.length} max={p.min_kids} />
                    </div>
                  ) : (
                  <div className="flex flex-wrap gap-1.5 pt-1 text-xs font-bold">
                    <span className="rounded-full bg-stone-100 px-2 py-1">👧 {active.length}{p.seats ? `/${p.seats}` : ""} kids</span>
                    <span className="rounded-full bg-green-50 px-2 py-1 text-green-800">✓ {paid}/{dueNow.length} paid{p.fee_period === "month" ? ` in ${monthLabel(period).split(" ")[0]}` : ""}</span>
                    {claimed > 0 && <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-900">{claimed} to confirm</span>}
                    <span className="rounded-full bg-stone-100 px-2 py-1">{feeLabel(p.fee_rupees, p.fee_period)}</span>
                  </div>
                  )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
