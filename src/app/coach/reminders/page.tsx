import type { Metadata } from "next";
import Link from "next/link";
import { requireCoach, siteUrl } from "@/lib/coach";
import { loadDues } from "@/lib/dues";
import { rupees, whatsappLink } from "@/lib/format";
import { monthLabel, ONCE } from "@/lib/fees";
import { reminderText } from "@/lib/messages";
import { setPaymentStatus } from "../actions";

export const metadata: Metadata = { title: "Fee reminders" };

export default async function RemindersPage() {
  const { supabase, coach } = await requireCoach();
  const [{ dues }, base] = await Promise.all([loadDues(supabase), siteUrl()]);
  const toConfirm = dues.filter((d) => d.claimed);
  const unpaid = dues.filter((d) => !d.claimed);
  const total = unpaid.reduce((s, d) => s + d.program.fee_rupees, 0);

  return (
    <div className="space-y-5">
      <div>
        <Link href="/coach" className="text-sm text-stone-500">← All batches</Link>
        <h1 className="mt-1 text-2xl font-bold">Fees due</h1>
        <p className="text-sm text-stone-600">
          {unpaid.length === 0 ? "Nobody owes anything right now 🎉" : `${unpaid.length} unpaid · ${rupees(total)} outstanding`}
        </p>
      </div>

      {toConfirm.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Parents say they&apos;ve paid ({toConfirm.length})</h2>
          <p className="text-sm text-stone-600">Check your UPI app, then confirm.</p>
          {toConfirm.map((d) => (
            <DueRow key={`${d.enrollment.id}:${d.period}`} d={d}>
              <ConfirmButton d={d} />
            </DueRow>
          ))}
        </section>
      )}

      {unpaid.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Send reminders ({unpaid.length})</h2>
          <p className="text-sm text-stone-600">Each button opens WhatsApp with the message ready. Tap send, come back, and do the next one.</p>
          {unpaid.map((d) => (
            <DueRow key={`${d.enrollment.id}:${d.period}`} d={d}>
              <a
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp py-2"
                href={whatsappLink(
                  reminderText({
                    parent: d.enrollment.parent_name,
                    child: d.enrollment.child_name,
                    coach: coach.name,
                    title: d.program.title,
                    fee: d.program.fee_rupees,
                    period: d.period,
                    link: `${base}/r/${d.enrollment.access_token}`,
                  }),
                  d.enrollment.parent_phone,
                )}
              >
                Remind
              </a>
              <ConfirmButton d={d} />
            </DueRow>
          ))}
        </section>
      )}
    </div>
  );
}

function DueRow({ d, children }: { d: Awaited<ReturnType<typeof loadDues>>["dues"][number]; children: React.ReactNode }) {
  return (
    <div className="card flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="truncate font-medium">{d.enrollment.child_name} <span className="font-normal text-stone-500">· {d.enrollment.parent_name}</span></p>
        <p className="truncate text-xs text-stone-500">
          {d.program.title} · {d.period === ONCE ? "One-time" : monthLabel(d.period)} · {rupees(d.program.fee_rupees)}
        </p>
      </div>
      <div className="flex shrink-0 gap-2 text-sm">{children}</div>
    </div>
  );
}

function ConfirmButton({ d }: { d: Awaited<ReturnType<typeof loadDues>>["dues"][number] }) {
  return (
    <form action={setPaymentStatus}>
      <input type="hidden" name="enrollment_id" value={d.enrollment.id} />
      <input type="hidden" name="program_id" value={d.program.id} />
      <input type="hidden" name="period" value={d.period} />
      <input type="hidden" name="status" value="paid" />
      <button className="btn-secondary py-2">Paid ✓</button>
    </form>
  );
}
