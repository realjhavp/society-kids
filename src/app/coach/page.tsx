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
import { ChevronRight, HandCoins, Plus } from "lucide-react";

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
      <section className="band space-y-5 rounded-[28px] p-5 sm:p-6">
        <div>
          <p className="text-sm text-white/80">{greeting()},</p>
          <h1 className="text-3xl">Coach {coach.name.split(" ")[0] || ""}</h1>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { n: programs.filter((p) => p.is_open).length, label: "Open batches" },
            { n: enrollments.length, label: "Kids enrolled" },
            { n: unpaidNow + toConfirm, label: "Fees pending" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white/12 p-4 ring-1 ring-white/15">
              <p className="text-xs text-white/80">{s.label}</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight">{s.n}</p>
            </div>
          ))}
        </div>
      </section>

      {needsProfile && (
        <Link href="/coach/profile" className="card block ring-amber-200">
          <p className="font-semibold">Add your UPI ID and WhatsApp number</p>
          <p className="text-sm text-stone-600">Parents need these to pay you and reach you. Tap to finish setup.</p>
        </Link>
      )}

      {(unpaidNow > 0 || toConfirm > 0) && (
        <Link href="/coach/reminders" className="card flex items-center gap-4 transition hover:ring-brand-300">
          <span className="icon-tile"><HandCoins className="size-5" /></span>
          <div className="min-w-0 flex-1">
          <p className="font-semibold">Fees to collect</p>
          <p className="text-sm text-stone-600">
            {unpaidNow > 0 && `${unpaidNow} unpaid. Tap to send WhatsApp reminders.`}
            {unpaidNow > 0 && toConfirm > 0 && " "}
            {toConfirm > 0 && `${toConfirm} say they've paid and need your confirmation.`}
          </p>
          </div>
          <ChevronRight className="size-5 text-stone-500" />
        </Link>
      )}

      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex items-baseline justify-between gap-4 md:justify-start">
          <h2 className="text-xl">Your batches</h2>
          <Link href="/coach/report" className="link text-sm">Income report</Link>
        </div>
        <Link href="/coach/programs/new" className="btn-primary w-full py-3 text-base md:w-auto md:px-5"><Plus className="size-4" /> New batch or camp</Link>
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
                <Link href={`/coach/programs/${p.id}`} className="card flex h-full gap-3 p-4 transition hover:ring-stone-300 active:scale-[0.99] sm:gap-4 sm:p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-stone-50 text-2xl ring-1 ring-stone-200">{activityEmoji(p.activity, p.title)}</span>
                  <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                    <p className="leading-tight font-semibold">{p.title}</p>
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
                  <div className="flex flex-wrap gap-1.5 pt-1 text-xs font-medium">
                    <span className="rounded-full bg-stone-100 px-2 py-1">{active.length}{p.seats ? `/${p.seats}` : ""} kids</span>
                    <span className="rounded-full bg-green-50 px-2 py-1 text-green-800">{paid}/{dueNow.length} paid{p.fee_period === "month" ? ` in ${monthLabel(period).split(" ")[0]}` : ""}</span>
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
