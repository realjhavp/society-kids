import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireCoach } from "@/lib/coach";
import { dateLabel, rupees } from "@/lib/format";
import { ADMIN_EMAIL } from "@/lib/plan";
import { PageHeader } from "@/components/page-header";
import { decideSubscription, setPro } from "../actions";

export const metadata: Metadata = { title: "Admin" };

type Row = {
  id: string; name: string; email: string; phone: string; created_at: string; pro_until: string | null;
  batches: number; kids: number; pending_id: string | null; pending_months: number | null; pending_amount: number | null; pending_ref: string | null; pending_at: string | null;
};

export default async function AdminPage() {
  const { supabase } = await requireCoach();
  const { data: claims } = await supabase.auth.getClaims();
  if (claims?.claims?.email !== ADMIN_EMAIL) redirect("/coach");
  const { data, error } = await supabase.rpc("admin_coaches");
  const rows = (data ?? []) as Row[];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const pending = rows.filter((r) => r.pending_id);
  const proCount = rows.filter((r) => r.pro_until && r.pro_until >= today).length;

  return (
    <div className="space-y-6">
      <PageHeader icon="🛠️" title="Admin" subtitle={`${rows.length} coaches · ${proCount} on Pro · ${pending.length} payment${pending.length === 1 ? "" : "s"} to check`} />
      {error && <p className="card text-sm text-red-700">{error.message}</p>}

      <section className="space-y-3">
        <h2 className="text-xl">Payments to check</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-stone-500">Nothing waiting. When a coach taps &quot;I&apos;ve paid&quot;, it shows up here.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {pending.map((r) => (
              <div key={r.pending_id} className="card space-y-3 ring-amber-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{r.name || r.email}</p>
                    <p className="truncate text-sm text-stone-500">{r.email}</p>
                  </div>
                  <p className="text-right font-semibold">{rupees(r.pending_amount ?? 0)}<span className="block text-xs font-normal text-stone-500">{r.pending_months === 12 ? "1 year" : "1 month"}</span></p>
                </div>
                <p className="text-sm text-stone-600">Ref: {r.pending_ref || "none given"} · {dateLabel(r.pending_at!.slice(0, 10))}</p>
                <p className="text-xs text-stone-500">Check your UPI app for this payment before approving.</p>
                <div className="grid grid-cols-2 gap-2">
                  <form action={decideSubscription}><input type="hidden" name="id" value={r.pending_id!} /><input type="hidden" name="approve" value="1" /><button className="btn-primary w-full">Approve</button></form>
                  <form action={decideSubscription}><input type="hidden" name="id" value={r.pending_id!} /><input type="hidden" name="approve" value="0" /><button className="btn-secondary w-full">Reject</button></form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl">All coaches</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {rows.map((r) => {
            const pro = !!r.pro_until && r.pro_until >= today;
            return (
              <div key={r.id} className="card space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{r.name || "No name yet"}</p>
                    <p className="truncate text-sm text-stone-500">{r.email}{r.phone ? ` · ${r.phone}` : ""}</p>
                  </div>
                  <span className={`badge shrink-0 ${pro ? "bg-brand-100 text-brand-800" : "bg-stone-100 text-stone-600"}`}>{pro ? `Pro to ${dateLabel(r.pro_until!)}` : "Free"}</span>
                </div>
                <p className="text-sm text-stone-600">{r.batches} batches · {r.kids} kids · joined {dateLabel(r.created_at.slice(0, 10))}</p>
                <div className="flex flex-wrap gap-2">
                  <form action={setPro}><input type="hidden" name="coach" value={r.id} /><input type="hidden" name="months" value="3" /><button className="chip">Give 3 months free</button></form>
                  {pro && <form action={setPro}><input type="hidden" name="coach" value={r.id} /><input type="hidden" name="months" value="0" /><button className="chip">Remove Pro</button></form>}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
