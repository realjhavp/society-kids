import type { FeePeriod, PaymentStatus } from "./types";

/** Months are "YYYY-MM" strings; one-time fees use the period "once". */
export const ONCE = "once";

export function currentMonthIST() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(0, 7);
}

export function todayDayIST() {
  return Number(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(8, 10));
}

export function isMonth(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
}

export function addMonths(period: string, n: number) {
  const [y, m] = period.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

export function monthLabel(period: string) {
  if (period === ONCE) return "Fee";
  const [y, m] = period.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });
}

function monthOf(date: string | null | undefined) {
  return date ? date.slice(0, 7) : null;
}

/** First month a child owes: the later of the batch start and the month they joined (IST). */
export function firstMonth(startDate: string | null, joinedAt: string) {
  const joined = new Date(joinedAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(0, 7);
  const start = monthOf(startDate);
  return start && start > joined ? start : joined;
}

type FeeProgram = { fee_period: FeePeriod; start_date: string | null; end_date: string | null; started_at: string | null };

/** Fees count from the later of joining and the batch starting (interest-list batches start once enough kids join). */
function owesFrom(program: FeeProgram, joinedAt: string) {
  return program.started_at && program.started_at > joinedAt ? program.started_at : joinedAt;
}

/** Whether a child owes a fee for this period. Nothing is due while a batch is still gathering kids. */
export function isDue(program: FeeProgram, joinedAt: string, period: string) {
  if (!program.started_at) return false;
  if (program.fee_period === "one_time") return period === ONCE;
  if (period < firstMonth(program.start_date, owesFrom(program, joinedAt))) return false;
  const end = monthOf(program.end_date);
  return !end || period <= end;
}

/** Months a child has owed up to and including `upTo`, newest first. */
export function dueMonths(program: FeeProgram, joinedAt: string, upTo: string) {
  if (!program.started_at) return [];
  if (program.fee_period === "one_time") return [ONCE];
  const out: string[] = [];
  const first = firstMonth(program.start_date, owesFrom(program, joinedAt));
  const end = monthOf(program.end_date);
  let last = end && end < upTo ? end : upTo;
  if (last < first) last = first; // joined ahead of the start: show the first month as due
  for (let p = last; p >= first && out.length < 24; p = addMonths(p, -1)) out.push(p);
  return out;
}

/** Whether a batch is still waiting for enough kids to start. */
export function isGathering(program: { started_at: string | null }) {
  return !program.started_at;
}

/** The period the coach is looking at by default. */
export function defaultPeriod(feePeriod: FeePeriod) {
  return feePeriod === "one_time" ? ONCE : currentMonthIST();
}

export function statusOf(payments: Map<string, { status: "claimed" | "paid" }>, key: string): PaymentStatus {
  return payments.get(key)?.status ?? "unpaid";
}
