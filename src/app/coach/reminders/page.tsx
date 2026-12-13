import { PageHeader } from "@/components/page-header";
import type { Metadata } from "next";
import Link from "next/link";
import { requireCoach, siteUrl } from "@/lib/coach";
import { loadDues } from "@/lib/dues";
import { rupees, whatsappLink } from "@/lib/format";
import { monthLabel, ONCE } from "@/lib/fees";
import { reminderText } from "@/lib/messages";
import { setPaymentStatus } from "../actions";
import { ReminderRunner } from "./runner";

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
        <PageHeader icon="💸" title="Fees due" back={{ href: "/coach", label: "All batches" }} subtitle="Chase what's unpaid and confirm what parents say they've paid." />
        {unpaid.length === 0 && toConfirm.length === 0 ? (
          <div className="card mt-3 space-y-1 bg-green-50 text-center ring-green-200">
            <p className="float inline-block text-4xl">🎉</p>
            <p className="font-display text-xl font-semibold text-green-900">Everyone has paid!</p>
            <p className="text-sm text-green-800">Nothing to chase. Enjoy your class.</p>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2 md:gap-3">
            <div className="rounded-3xl bg-amber-100 p-4 text-amber-900">
              <p className="text-xs font-semibold">Outstanding</p>
              <p className="font-display text-2xl font-semibold">{rupees(total)}</p>
              <p className="text-xs font-semibold">{unpaid.length} unpaid</p>
            </div>
            <div className="rounded-3xl bg-brand-100 p-4 text-brand-800">
              <p className="text-xs font-semibold">⏳ To confirm</p>
              <p className="font-display text-2xl font-semibold">{toConfirm.length}</p>
              <p className="text-xs font-semibold">say they&apos;ve paid</p>
            </div>
          </div>
        )}
      </div>

      {toConfirm.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Parents say they&apos;ve paid ({toConfirm.length})</h2>
          <p className="text-sm text-stone-600">Check your UPI app, then confirm.</p>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-3">
          {toConfirm.map((d) => (
            <DueRow key={`${d.enrollment.id}:${d.period}`} d={d}>
              <ConfirmButton d={d} />
            </DueRow>
          ))}
          </div>
        </section>
      )}

      {unpaid.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Send reminders ({unpaid.length})</h2>
          <p className="text-sm text-stone-600">Each opens WhatsApp with a polite message ready. Tap send, come back, and go to the next.</p>
          <ReminderRunner
            items={unpaid.map((d) => ({
              key: `${d.enrollment.id}:${d.period}`,
              child: d.enrollment.child_name,
              detail: `${d.program.title} · ${d.period === ONCE ? "One-time" : monthLabel(d.period)}`,
              amount: rupees(d.program.fee_rupees),
              href: whatsappLink(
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
              ),
            }))}
          />
          <div className="grid grid-cols-1 gap-2 pt-1 md:grid-cols-2 md:gap-3">
          {unpaid.map((d) => (
            <DueRow key={`${d.enrollment.id}:${d.period}`} d={d}>
              <a
                target="_blank"
                rel="noreferrer"
                className="btn-whatsapp"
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
          </div>
        </section>
      )}
    </div>
  );
}

function DueRow({ d, children }: { d: Awaited<ReturnType<typeof loadDues>>["dues"][number]; children: React.ReactNode }) {
  return (
    <div className="card space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">{d.enrollment.child_name}</p>
          <p className="truncate text-sm text-stone-500">{d.program.title}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-semibold">{rupees(d.program.fee_rupees)}</p>
          <p className="text-xs text-stone-500">{d.period === ONCE ? "One-time" : monthLabel(d.period)}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">{children}</div>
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
      <button className="btn-secondary w-full">Mark paid</button>
    </form>
  );
}
