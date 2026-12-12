import Link from "next/link";
import { requireCoach } from "@/lib/coach";
import { dateLabel, feeLabel } from "@/lib/format";
import { loadDues } from "@/lib/dues";
import { defaultPeriod, isDue, monthLabel } from "@/lib/fees";
import type { Enrollment } from "@/lib/types";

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
      <h1 className="text-2xl font-bold">Hi {coach.name.split(" ")[0] || "coach"} 👋</h1>

      {needsProfile && (
        <Link href="/coach/profile" className="card block bg-amber-50 ring-amber-200">
          <p className="font-semibold">Add your UPI ID and WhatsApp number</p>
          <p className="text-sm text-slate-600">Parents need these to pay you and reach you. Tap to finish setup.</p>
        </Link>
      )}

      {(unpaidNow > 0 || toConfirm > 0) && (
        <Link href="/coach/reminders" className="card block bg-indigo-50 ring-indigo-200">
          <p className="font-semibold">💸 Fees to collect</p>
          <p className="text-sm text-slate-600">
            {unpaidNow > 0 && `${unpaidNow} unpaid. Tap to send WhatsApp reminders.`}
            {unpaidNow > 0 && toConfirm > 0 && " "}
            {toConfirm > 0 && `${toConfirm} say they've paid and need your confirmation.`}
          </p>
        </Link>
      )}

      <Link href="/coach/programs/new" className="btn-primary w-full">+ New batch or camp</Link>

      {programs.length === 0 ? (
        <p className="text-center text-sm text-slate-500">No batches yet. Create one and share the link in your society group.</p>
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
                <Link href={`/coach/programs/${p.id}`} className="card block space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{p.title}</p>
                    <span className={`badge ${p.is_open ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"}`}>
                      {p.is_open ? "Open" : "Closed"}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {[p.society, p.schedule, p.start_date && `from ${dateLabel(p.start_date)}`].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-sm">
                    <b>{active.length}</b>{p.seats ? `/${p.seats}` : ""} kids · <b>{paid}</b>/{dueNow.length} paid{p.fee_period === "month" ? ` in ${monthLabel(period).split(" ")[0]}` : ""}
                    {claimed > 0 && <span className="text-amber-700"> · {claimed} to confirm</span>} · {feeLabel(p.fee_rupees, p.fee_period)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
