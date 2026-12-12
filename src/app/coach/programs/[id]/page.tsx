import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCoach, siteUrl } from "@/lib/coach";
import { ageLabel, dateLabel, feeLabel, rupees, whatsappLink } from "@/lib/format";
import type { Enrollment, Payment, PaymentStatus, Program } from "@/lib/types";
import { addMonths, currentMonthIST, defaultPeriod, isDue, isMonth, monthLabel } from "@/lib/fees";
import { ordinal, reminderText } from "@/lib/messages";
import { CopyButton } from "@/components/copy-button";
import { setEnrollmentStatus, setPaymentStatus } from "../../actions";

const PAY_BADGE = {
  unpaid: "bg-red-100 text-red-800",
  claimed: "bg-amber-100 text-amber-800",
  paid: "bg-green-100 text-green-800",
} as const;
const PAY_LABEL = { unpaid: "Not paid", claimed: "Says paid", paid: "Paid" } as const;

export default async function ProgramPage({ params, searchParams }: PageProps<"/coach/programs/[id]">) {
  const { id } = await params;
  const { month } = await searchParams;
  const { supabase, coach } = await requireCoach();
  const { data: program } = await supabase.from("programs").select("*").eq("id", id).maybeSingle<Program>();
  if (!program) notFound();
  const monthly = program.fee_period === "month";
  const period = monthly ? (isMonth(month) ? month : currentMonthIST()) : defaultPeriod(program.fee_period);
  const [{ data: enrollments }, { data: payRows }] = await Promise.all([
    supabase.from("enrollments").select("*").eq("program_id", id).order("created_at"),
    supabase.from("payments").select("*").eq("program_id", id).eq("period", period),
  ]);
  const payments = new Map(((payRows ?? []) as Payment[]).map((p) => [p.enrollment_id, p]));

  const base = await siteUrl();
  const link = `${base}/p/${program.slug}`;
  const all = (enrollments ?? []) as Enrollment[];
  const active = all.filter((e) => e.status === "active");
  const cancelled = all.filter((e) => e.status === "cancelled");
  const due = active.filter((e) => isDue(program, e.created_at, period));
  const paidRows = due.map((e) => payments.get(e.id)).filter((p) => p?.status === "paid");
  const paidCount = paidRows.length;
  const collected = paidRows.reduce((sum, p) => sum + (p?.amount ?? 0), 0);

  const shareText = [
    `🎉 ${program.title}${program.society ? ` at ${program.society}` : ""}`,
    program.schedule && `🗓️ ${program.schedule}${program.start_date ? `, from ${dateLabel(program.start_date)}` : ""}`,
    program.venue && `📍 ${program.venue}`,
    ageLabel(program.age_min, program.age_max) && `👧 ${ageLabel(program.age_min, program.age_max)}`,
    `💰 ${feeLabel(program.fee_rupees, program.fee_period)}`,
    program.seats ? `Only ${program.seats} seats.` : "",
    `Register here: ${link}`,
  ]
    .filter(Boolean)
    .join("\n");

  const groupUpdate = `Hi parents 👋 Reminder: ${program.title} ${program.schedule ? `(${program.schedule})` : ""}${program.venue ? ` at ${program.venue}` : ""}. See you there! – ${coach.name}`;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/coach" className="text-sm text-slate-500">← All batches</Link>
        <h1 className="mt-1 text-2xl font-bold">{program.title}</h1>
        <p className="text-sm text-slate-600">
          {[program.kind === "camp" ? "Camp" : "Batch", program.society, program.schedule, feeLabel(program.fee_rupees, program.fee_period)]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-2 flex gap-3 text-sm">
          <Link href={`/coach/programs/${id}/edit`} className="text-indigo-600">Edit</Link>
          <Link href={`/p/${program.slug}`} className="text-indigo-600">View sign-up page</Link>
        </div>
      </div>

      <section className="card space-y-3">
        <h2 className="font-semibold">Share the sign-up link</h2>
        <p className="break-all rounded-lg bg-slate-100 p-2 text-sm">{link}</p>
        <div className="grid grid-cols-2 gap-2">
          <a href={whatsappLink(shareText)} target="_blank" rel="noreferrer" className="btn-whatsapp">Share on WhatsApp</a>
          <CopyButton text={shareText} label="Copy message" />
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Kids" value={`${active.length}${program.seats ? `/${program.seats}` : ""}`} />
        <Stat label={monthly ? `Paid · ${monthLabel(period)}` : "Paid"} value={`${paidCount}/${due.length}`} />
        <Stat label="Collected" value={rupees(collected)} />
      </div>

      {monthly && (
        <div className="flex items-center justify-between text-sm">
          <Link href={`/coach/programs/${id}?month=${addMonths(period, -1)}`} className="btn-secondary px-3 py-2">←</Link>
          <span className="font-semibold">Fees for {monthLabel(period)} · due on the {ordinal(program.fee_due_day)}</span>
          <Link href={`/coach/programs/${id}?month=${addMonths(period, 1)}`} className="btn-secondary px-3 py-2">→</Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Link href={`/coach/programs/${id}/attendance`} className="btn-primary">Take attendance</Link>
        <a href={whatsappLink(groupUpdate)} target="_blank" rel="noreferrer" className="btn-secondary">Message parents group</a>
      </div>

      <section className="space-y-2">
        <h2 className="font-semibold">Kids ({active.length})</h2>
        {active.length === 0 && <p className="text-sm text-slate-500">No one has registered yet. Share the link above.</p>}
        <ul className="space-y-2">
          {active.map((e) => (
            <KidRow
              key={e.id}
              e={e}
              program={program}
              coachName={coach.name}
              base={base}
              period={period}
              due={isDue(program, e.created_at, period)}
              payment={payments.get(e.id)}
            />
          ))}
        </ul>
      </section>

      {cancelled.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-slate-500">Cancelled ({cancelled.length})</summary>
          <ul className="mt-2 space-y-2">
            {cancelled.map((e) => (
              <li key={e.id} className="card flex items-center justify-between">
                <span>{e.child_name} · {e.parent_name}</span>
                <form action={setEnrollmentStatus}>
                  <input type="hidden" name="enrollment_id" value={e.id} />
                  <input type="hidden" name="program_id" value={program.id} />
                  <input type="hidden" name="status" value="active" />
                  <button className="text-indigo-600">Restore</button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function KidRow({
  e, program, coachName, base, period, due, payment,
}: {
  e: Enrollment; program: Program; coachName: string; base: string; period: string; due: boolean; payment?: Payment;
}) {
  const regLink = `${base}/r/${e.access_token}`;
  const status: PaymentStatus = payment?.status ?? "unpaid";
  const reminder = reminderText({ parent: e.parent_name, child: e.child_name, coach: coachName, title: program.title, fee: program.fee_rupees, period, link: regLink });
  const hello = `Hi ${e.parent_name}, this is ${coachName} from ${program.title}. `;
  return (
    <li className="card space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">
            {e.child_name}
            {e.child_age ? <span className="font-normal text-slate-500"> · {e.child_age} yrs</span> : null}
          </p>
          <p className="text-sm text-slate-600">{[e.parent_name, e.flat, e.parent_phone].filter(Boolean).join(" · ")}</p>
          {e.notes && <p className="text-xs text-slate-500">📝 {e.notes}</p>}
          {payment?.ref && <p className="text-xs text-slate-500">UPI ref: {payment.ref}</p>}
        </div>
        {due ? (
          <span className={`badge ${PAY_BADGE[status]}`}>{PAY_LABEL[status]}</span>
        ) : (
          <span className="badge bg-slate-100 text-slate-500">Not due</span>
        )}
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {due && (
          <form action={setPaymentStatus}>
            <input type="hidden" name="enrollment_id" value={e.id} />
            <input type="hidden" name="program_id" value={program.id} />
            <input type="hidden" name="period" value={period} />
            <input type="hidden" name="status" value={status === "paid" ? "unpaid" : "paid"} />
            <button className={status === "paid" ? "btn-secondary py-2" : "btn-primary py-2"}>
              {status === "paid" ? "Mark unpaid" : status === "claimed" ? "Confirm paid" : "Mark paid"}
            </button>
          </form>
        )}
        {due && status !== "paid" && (
          <a href={whatsappLink(reminder, e.parent_phone)} target="_blank" rel="noreferrer" className="btn-whatsapp py-2">Fee reminder</a>
        )}
        <a href={whatsappLink(hello, e.parent_phone)} target="_blank" rel="noreferrer" className="btn-secondary py-2">WhatsApp</a>
        <form action={setEnrollmentStatus} className="ml-auto">
          <input type="hidden" name="enrollment_id" value={e.id} />
          <input type="hidden" name="program_id" value={program.id} />
          <input type="hidden" name="status" value="cancelled" />
          <button className="py-2 text-slate-500">Remove</button>
        </form>
      </div>
    </li>
  );
}
