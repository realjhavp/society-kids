import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Lock } from "lucide-react";
import { requireCoach } from "@/lib/coach";
import { rupees } from "@/lib/format";
import { addMonths, currentMonthIST, isMonth, monthLabel } from "@/lib/fees";
import { isPro } from "@/lib/plan";
import { loadReport } from "@/lib/report";
import { PageHeader } from "@/components/page-header";
import { Progress } from "@/components/progress";

export const metadata: Metadata = { title: "Income report" };

const STATUS = {
  paid: ["Paid", "bg-green-50 text-green-800"],
  claimed: ["To confirm", "bg-amber-50 text-amber-800"],
  unpaid: ["Due", "bg-red-50 text-red-700"],
} as const;

export default async function ReportPage({ searchParams }: PageProps<"/coach/report">) {
  const { month: m } = await searchParams;
  const month = isMonth(m) ? m : currentMonthIST();
  const { supabase, coach } = await requireCoach();
  const pro = isPro(coach);

  if (!pro) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader icon="📊" title="Income report" back={{ href: "/coach", label: "All batches" }} />
        <section className="card space-y-4 p-8 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100"><Lock className="size-5" /></span>
          <h2 className="text-2xl">A Pro feature</h2>
          <p className="mx-auto max-w-sm text-stone-600">See what you collected, what&apos;s still due and which batch earns the most, every month. Download it as a spreadsheet for your accounts.</p>
          <Link href="/coach/plan" className="btn-primary px-6">See Pro, ₹299 a month</Link>
        </section>
      </div>
    );
  }

  const r = await loadReport(supabase, month);
  const next = addMonths(month, 1);
  return (
    <div className="space-y-6">
      <PageHeader icon="📊" title="Income report" back={{ href: "/coach", label: "All batches" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link href={`/coach/report?month=${addMonths(month, -1)}`} aria-label="Previous month" className="btn-secondary size-10 p-0"><ChevronLeft className="size-4" /></Link>
            <p className="px-1 text-center font-semibold whitespace-nowrap">{monthLabel(month)}</p>
            {next <= currentMonthIST() ? (
              <Link href={`/coach/report?month=${next}`} aria-label="Next month" className="btn-secondary size-10 p-0"><ChevronRight className="size-4" /></Link>
            ) : <span className="size-10" />}
          </div>
          <a href={`/coach/report/csv?month=${month}`} className="btn-secondary"><Download className="size-4" /> Download CSV</a>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Collected", r.collected, "text-stone-900"],
          ["Expected", r.expected, "text-stone-900"],
          ["To confirm", r.waiting, "text-amber-700"],
          ["Still due", r.outstanding - r.waiting, "text-red-700"],
        ].map(([label, n, c]) => (
          <div key={label as string} className="card p-4">
            <p className="text-xs text-stone-500">{label}</p>
            <p className={`mt-1 text-2xl font-semibold tracking-tight ${c}`}>{rupees(n as number)}</p>
          </div>
        ))}
      </div>

      {r.lines.length === 0 ? (
        <p className="card text-center text-sm text-stone-600">No fees for {monthLabel(month)}.</p>
      ) : (
        <>
          <section className="card space-y-4">
            <h2 className="text-lg">By batch</h2>
            <ul className="space-y-4">
              {r.byProgram.map((b) => (
                <li key={b.program.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="font-medium">{b.program.title} <span className="text-stone-500">· {b.kids} kids</span></span>
                    <span className="whitespace-nowrap"><b className="font-semibold">{rupees(b.collected)}</b> <span className="text-stone-500">of {rupees(b.expected)}</span></span>
                  </div>
                  <Progress value={b.collected} max={b.expected || 1} />
                </li>
              ))}
            </ul>
          </section>

          <section className="card space-y-2">
            <h2 className="text-lg">Every fee</h2>
            <ul className="divide-y divide-stone-100 text-sm">
              {r.lines.map((l) => (
                <li key={`${l.enrollment.id}:${l.period}`} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{l.enrollment.child_name}</span>
                    <span className="block truncate text-xs text-stone-500">{l.program.title}{l.payment?.ref ? ` · UPI ${l.payment.ref}` : ""}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="font-medium">{rupees(l.amount)}</span>
                    <span className={`badge ${STATUS[l.status][1]}`}>{STATUS[l.status][0]}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
