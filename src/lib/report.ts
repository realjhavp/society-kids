import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isDue, ONCE } from "./fees";
import type { Enrollment, Payment, Program } from "./types";

export type ReportLine = {
  program: Program;
  enrollment: Enrollment;
  period: string;
  amount: number;
  status: "paid" | "claimed" | "unpaid";
  payment?: Payment;
};

/**
 * One month's fees across every batch. Monthly batches count that month's fee;
 * one-time camps count when the fee was confirmed in that month (or is still owed).
 */
export async function loadReport(supabase: SupabaseClient, month: string) {
  const [{ data: programs }, { data: enrollments }, { data: payments }] = await Promise.all([
    supabase.from("programs").select("*").order("created_at"),
    supabase.from("enrollments").select("*").order("child_name"),
    supabase.from("payments").select("*"),
  ]);
  const pays = new Map(((payments ?? []) as Payment[]).map((p) => [`${p.enrollment_id}:${p.period}`, p]));
  const lines: ReportLine[] = [];
  for (const program of (programs ?? []) as Program[]) {
    if (program.fee_rupees === 0) continue;
    for (const e of ((enrollments ?? []) as Enrollment[]).filter((x) => x.program_id === program.id)) {
      const period = program.fee_period === "one_time" ? ONCE : month;
      const payment = pays.get(`${e.id}:${period}`);
      if (program.fee_period === "one_time") {
        const paidMonth = payment?.status === "paid" ? (payment.paid_at ?? payment.created_at).slice(0, 7) : null;
        if (paidMonth ? paidMonth !== month : e.status !== "active" || !isDue(program, e.created_at, period)) continue;
      } else {
        if (!payment && (e.status !== "active" || !isDue(program, e.created_at, period))) continue;
      }
      lines.push({ program, enrollment: e, period, amount: payment?.amount ?? program.fee_rupees, status: (payment?.status as ReportLine["status"]) ?? "unpaid", payment });
    }
  }
  const sum = (f: (l: ReportLine) => boolean) => lines.filter(f).reduce((s, l) => s + l.amount, 0);
  const byProgram = ((programs ?? []) as Program[])
    .map((program) => {
      const ls = lines.filter((l) => l.program.id === program.id);
      return {
        program,
        kids: ls.length,
        expected: ls.reduce((s, l) => s + l.amount, 0),
        collected: ls.filter((l) => l.status === "paid").reduce((s, l) => s + l.amount, 0),
      };
    })
    .filter((r) => r.kids > 0);
  return {
    lines,
    byProgram,
    expected: sum(() => true),
    collected: sum((l) => l.status === "paid"),
    waiting: sum((l) => l.status === "claimed"),
    outstanding: sum((l) => l.status !== "paid"),
  };
}
