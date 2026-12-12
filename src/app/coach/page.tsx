import Link from "next/link";
import { requireCoach } from "@/lib/coach";
import { dateLabel, feeLabel } from "@/lib/format";
import { loadDues } from "@/lib/dues";
import { defaultPeriod, isDue, isGathering, monthLabel } from "@/lib/fees";
import { Progress } from "@/components/progress";
import type { Enrollment } from "@/lib/types";
import { activityEmoji } from "@/lib/site";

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

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-bold text-brand-600">Coach dashboard</p>
        <h1 className="text-3xl font-bold">Hi {coach.name.split(" ")[0] || "coach"} 👋</h1>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { n: programs.filter((p) => p.is_open).length, label: "Open batches", tint: "bg-brand-100 text-brand-800" },
          { n: enrollments.length, label: "Kids enrolled", tint: "bg-pine-100 text-pine-800" },
          { n: unpaidNow + toConfirm, label: "Fees pending", tint: "bg-amber-100 text-amber-900" },
        ].map((s) => (
          <div key={s.label} className={`rounded-3xl p-3 sm:p-4 ${s.tint}`}>
            <p className="font-display text-3xl font-bold">{s.n}</p>
            <p className="text-xs leading-tight font-bold">{s.label}</p>
          </div>
        ))}
      </div>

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

      <Link href="/coach/programs/new" className="btn-primary w-full py-3.5 text-base">＋ New batch or camp</Link>

      {programs.length === 0 ? (
        <div className="card space-y-2 py-10 text-center">
          <p className="text-5xl">🌱</p>
          <p className="font-display text-xl font-semibold">No batches yet</p>
          <p className="text-sm text-stone-500">Create one and share the link in your society group.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {programs.map((p) => {
            const active = enrollments.filter((e) => e.program_id === p.id);
            const period = defaultPeriod(p.fee_period);
            const dueNow = active.filter((e) => isDue(p, e.created_at, period));
            const open = dues.filter((d) => d.program.id === p.id && d.period === period);
            const paid = dueNow.length - open.length;
            const claimed = open.filter((d) => d.claimed).length;
            return (
              <li key={p.id}>
                <Link href={`/coach/programs/${p.id}`} className="card flex gap-3 p-4 transition hover:-translate-y-0.5 active:scale-[0.99] sm:gap-4 sm:p-5">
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
