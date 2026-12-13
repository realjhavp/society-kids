"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCoach } from "@/lib/coach";
import { isValidPhone, normalizePhone, slugify } from "@/lib/format";
import { ADMIN_EMAIL } from "@/lib/plan";

export type FormState = { error?: string; ok?: boolean };

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
const intOrNull = (f: FormData, k: string) => {
  const v = str(f, k);
  if (!v) return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
};

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const { supabase, coach } = await requireCoach();
  const phone = normalizePhone(str(form, "phone"));
  const upi_id = str(form, "upi_id", 80).toLowerCase();
  const name = str(form, "name", 80);
  if (!name) return { error: "Please enter your name." };
  if (!isValidPhone(phone)) return { error: "Please enter a valid 10-digit mobile number." };
  if (!/^[\w.\-]{2,}@[a-z]{2,}$/i.test(upi_id)) return { error: "That UPI ID doesn't look right. It should look like name@okhdfcbank." };
  const { error } = await supabase
    .from("coaches")
    .update({ name, phone, upi_id, upi_name: str(form, "upi_name", 80) || name })
    .eq("id", coach.id);
  if (error) return { error: error.message };
  revalidatePath("/coach", "layout");
  redirect(form.get("first") ? "/coach/programs/new?first=1" : "/coach");
}

function programFields(form: FormData) {
  return {
    kind: str(form, "kind") === "camp" ? "camp" : "batch",
    title: str(form, "title", 100),
    activity: str(form, "activity", 60),
    society: str(form, "society", 100),
    venue: str(form, "venue", 100),
    description: str(form, "description", 2000),
    schedule: str(form, "schedule", 200),
    start_date: str(form, "start_date") || null,
    end_date: str(form, "end_date") || null,
    age_min: intOrNull(form, "age_min"),
    age_max: intOrNull(form, "age_max"),
    fee_rupees: intOrNull(form, "fee_rupees") ?? 0,
    fee_period: str(form, "fee_period") === "one_time" ? "one_time" : "month",
    seats: intOrNull(form, "seats"),
    fee_due_day: Math.min(28, Math.max(1, intOrNull(form, "fee_due_day") ?? 5)),
    is_open: form.get("is_open") !== null,
    min_kids: form.get("use_min_kids") !== null ? Math.min(100, Math.max(2, intOrNull(form, "min_kids") ?? 5)) : null,
  } as const;
}

function validateProgram(p: ReturnType<typeof programFields>) {
  if (!p.title) return "Please give it a name.";
  if (p.fee_rupees < 0) return "Fee can't be negative.";
  if (p.age_min && p.age_max && p.age_min > p.age_max) return "Minimum age is more than maximum age.";
  if (p.start_date && p.end_date && p.start_date > p.end_date) return "End date is before the start date.";
  if (p.seats !== null && p.seats < 1) return "Seats must be at least 1, or leave it empty for no limit.";
  if (p.min_kids !== null && p.seats !== null && p.min_kids > p.seats) return "The batch can't need more kids to start than it has seats.";
  return null;
}

export async function createProgram(_: FormState, form: FormData): Promise<FormState> {
  const { supabase, coach } = await requireCoach();
  const fields = programFields(form);
  const err = validateProgram(fields);
  if (err) return { error: err };
  const { data, error } = await supabase
    .from("programs")
    .insert({ ...fields, coach_id: coach.id, slug: slugify(`${fields.activity || fields.title} ${fields.society}`) })
    .select("id")
    .single();
  if (error) return { error: error.message };
  await supabase.rpc("maybe_start_program", { p_program_id: data.id });
  revalidatePath("/coach");
  redirect(`/coach/programs/${data.id}/ready`);
}

export async function updateProgram(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireCoach();
  const fields = programFields(form);
  const err = validateProgram(fields);
  if (err) return { error: err };
  const { error } = await supabase.from("programs").update(fields).eq("id", id);
  if (error) return { error: error.message };
  await supabase.rpc("maybe_start_program", { p_program_id: id });
  revalidatePath(`/coach/programs/${id}`);
  redirect(`/coach/programs/${id}`);
}

/** Start an interest-list batch now, even if it hasn't reached its minimum. */
export async function startProgram(form: FormData) {
  const { supabase } = await requireCoach();
  const id = str(form, "program_id");
  await supabase.from("programs").update({ started_at: new Date().toISOString() }).eq("id", id).is("started_at", null);
  revalidatePath("/coach", "layout");
}

export async function setPaymentStatus(form: FormData) {
  const { supabase } = await requireCoach();
  const enrollment_id = str(form, "enrollment_id");
  const program_id = str(form, "program_id");
  const period = str(form, "period");
  const status = str(form, "status");
  if (!(period === "once" || /^\d{4}-(0[1-9]|1[0-2])$/.test(period))) return;
  if (status === "paid") {
    const { data: program } = await supabase.from("programs").select("fee_rupees").eq("id", program_id).single();
    if (!program) return;
    await supabase.from("payments").upsert(
      { enrollment_id, program_id, period, amount: program.fee_rupees, status: "paid", paid_at: new Date().toISOString() },
      { onConflict: "enrollment_id,period" },
    );
  } else if (status === "unpaid") {
    await supabase.from("payments").delete().eq("enrollment_id", enrollment_id).eq("period", period);
  }
  revalidatePath(`/coach/programs/${program_id}`);
  revalidatePath("/coach/reminders");
}

export async function setEnrollmentStatus(form: FormData) {
  const { supabase } = await requireCoach();
  const status = str(form, "status");
  if (!["active", "cancelled"].includes(status)) return;
  await supabase.from("enrollments").update({ status }).eq("id", str(form, "enrollment_id"));
  revalidatePath(`/coach/programs/${str(form, "program_id")}`);
}

export async function saveAttendance(programId: string, day: string, form: FormData) {
  const { supabase } = await requireCoach();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  const ids = form.getAll("enrollment_id").map(String);
  const present = new Set(form.getAll("present").map(String));
  const rows = ids.map((enrollment_id) => ({
    enrollment_id,
    program_id: programId,
    day,
    present: present.has(enrollment_id),
  }));
  if (rows.length) await supabase.from("attendance").upsert(rows, { onConflict: "enrollment_id,day" });
  revalidatePath(`/coach/programs/${programId}/attendance`);
  redirect(`/coach/programs/${programId}/attendance?day=${day}&saved=1`);
}

export async function claimSubscription(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireCoach();
  const months = Number(str(form, "months")) === 12 ? 12 : 1;
  const { error } = await supabase.rpc("claim_subscription", { p_months: months, p_ref: str(form, "ref", 40) });
  if (error) return { error: error.message };
  revalidatePath("/coach/plan");
  return { ok: true };
}

async function requireAdmin() {
  const { supabase } = await requireCoach();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.email !== ADMIN_EMAIL) redirect("/coach");
  return supabase;
}

export async function decideSubscription(form: FormData) {
  const supabase = await requireAdmin();
  await supabase.rpc("admin_decide_payment", { p_id: str(form, "id"), p_approve: str(form, "approve") === "1" });
  revalidatePath("/coach/admin");
}

export async function setPro(form: FormData) {
  const supabase = await requireAdmin();
  const months = Number(str(form, "months"));
  let until: string | null = null;
  if (months > 0) {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    until = d.toISOString().slice(0, 10);
  }
  await supabase.rpc("admin_set_pro", { p_coach: str(form, "coach"), p_until: until });
  revalidatePath("/coach/admin");
}
