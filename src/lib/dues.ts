import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { currentMonthIST, dueMonths, todayDayIST } from "./fees";
import type { Enrollment, Payment, Program } from "./types";

export type Due = { program: Program; enrollment: Enrollment; period: string; claimed: boolean };

/** Every fee that is past due and unpaid (or claimed but unconfirmed) across the coach's batches, oldest first. */
export async function loadDues(supabase: SupabaseClient) {
  const [{ data: programs }, { data: enrollments }, { data: payments }] = await Promise.all([
    supabase.from("programs").select("*"),
    supabase.from("enrollments").select("*").eq("status", "active"),
    supabase.from("payments").select("enrollment_id, period, status"),
  ]);
  const byId = new Map(((programs ?? []) as Program[]).map((p) => [p.id, p]));
  const pay = new Map(((payments ?? []) as Pick<Payment, "enrollment_id" | "period" | "status">[]).map((p) => [`${p.enrollment_id}:${p.period}`, p.status]));
  const now = currentMonthIST();
  const dues: Due[] = [];
  for (const e of (enrollments ?? []) as Enrollment[]) {
    const program = byId.get(e.program_id);
    if (!program || program.fee_rupees === 0) continue;
    for (const period of dueMonths(program, e.created_at, now)) {
      // Not yet due: a future month, or this month before its due day.
      if (period !== "once" && (period > now || (period === now && todayDayIST() < program.fee_due_day))) continue;
      const status = pay.get(`${e.id}:${period}`);
      if (status !== "paid") dues.push({ program, enrollment: e, period, claimed: status === "claimed" });
    }
  }
  dues.sort((a, b) => a.period.localeCompare(b.period) || a.enrollment.child_name.localeCompare(b.enrollment.child_name));
  return { dues, programs: (programs ?? []) as Program[] };
}
