import Link from "next/link";
import { requireCoach } from "@/lib/coach";
import { dateLabel, feeLabel } from "@/lib/format";
import type { Program } from "@/lib/types";

type Row = Program & { enrollments: { status: string; payment_status: string }[] };

export default async function CoachHome() {
  const { supabase, coach } = await requireCoach();
  const { data } = await supabase
    .from("programs")
    .select("*, enrollments(status, payment_status)")
    .order("created_at", { ascending: false });
  const programs = (data ?? []) as Row[];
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

      <Link href="/coach/programs/new" className="btn-primary w-full">+ New batch or camp</Link>

      {programs.length === 0 ? (
        <p className="text-center text-sm text-slate-500">No batches yet. Create one and share the link in your society group.</p>
      ) : (
        <ul className="space-y-3">
          {programs.map((p) => {
            const active = p.enrollments.filter((e) => e.status === "active");
            const paid = active.filter((e) => e.payment_status === "paid").length;
            const claimed = active.filter((e) => e.payment_status === "claimed").length;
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
                    <b>{active.length}</b>{p.seats ? `/${p.seats}` : ""} kids · <b>{paid}</b> paid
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
