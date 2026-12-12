import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCoach, siteUrl } from "@/lib/coach";
import { ageLabel, dateLabel, feeLabel, rupees, whatsappLink } from "@/lib/format";
import type { Enrollment, Payment, PaymentStatus, Program } from "@/lib/types";
import { addMonths, currentMonthIST, defaultPeriod, isDue, isGathering, isMonth, monthLabel } from "@/lib/fees";
import { ordinal, reminderText } from "@/lib/messages";
import { CopyButton } from "@/components/copy-button";
import { Progress } from "@/components/progress";
import { setEnrollmentStatus, setPaymentStatus, startProgram } from "../../actions";
import { activityEmoji } from "@/lib/site";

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
  const gathering = isGathering(program);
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
    gathering && program.min_kids ? `✋ Starts once ${program.min_kids} kids join (${active.length} so far). No payment until it's on!` : "",
    `Register here: ${link}`,
  ]
    .filter(Boolean)
    .join("\n");

  const startedText = `🎉 It's on! ${program.title} has ${active.length} kids, so the batch is starting${program.start_date ? ` on ${dateLabel(program.start_date)}` : ""}${program.schedule ? ` (${program.schedule})` : ""}. I'll send each parent their payment link on WhatsApp. Thank you! – ${coach.name}`;
  const groupUpdate = `Hi parents 👋 Reminder: ${program.title} ${program.schedule ? `(${program.schedule})` : ""}${program.venue ? ` at ${program.venue}` : ""}. See you there! – ${coach.name}`;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/coach" className="back-link">← All batches</Link>
        <div className="mt-1 flex items-center gap-3">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-100 to-amber-100 text-3xl shadow-sm">{activityEmoji(program.activity, program.title)}</span>
          <h1 className="text-2xl leading-tight font-bold">{program.title}</h1>
        </div>
        <p className="mt-2 text-sm text-stone-600">
          {[program.kind === "camp" ? "Camp" : "Batch", program.society, program.schedule, feeLabel(program.fee_rupees, program.fee_period)]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link href={`/coach/programs/${id}/edit`} className="chip">✏️ Edit</Link>
          <Link href={`/p/${program.slug}`} className="chip">👀 View sign-up page</Link>
        </div>
      </div>

      {gathering && program.min_kids && (
        <section className="card space-y-3 bg-amber-50 ring-amber-200">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">✋ Interest list</h2>
            <span className="text-sm font-bold">{active.length} of {program.min_kids} kids</span>
          </div>
          <Progress value={active.length} max={program.min_kids} />
          <p className="text-sm text-stone-600">
            The batch starts automatically when {program.min_kids} kids have signed up. Parents don&apos;t pay until then.
          </p>
          <form action={startProgram}>
            <input type="hidden" name="program_id" value={program.id} />
            <button className="btn-secondary w-full">Start the batch now anyway</button>
          </form>
        </section>
      )}

      {!gathering && program.min_kids && (
        <section className="card space-y-2 bg-green-50 ring-green-200">
          <h2 className="font-semibold">🎉 The batch is on!</h2>
          <p className="text-sm text-stone-600">Tell the group, then send each parent their payment link with the Fee reminder button below.</p>
          <a href={whatsappLink(startedText)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full">Announce in the parents group</a>
        </section>
      )}

      <section className="card space-y-3">
        <h2 className="font-semibold">🔗 Share the sign-up link</h2>
        <p className="break-all rounded-lg bg-stone-100 p-2 text-sm">{link}</p>
        <div className="grid gap-2 min-[400px]:grid-cols-2">
          <a href={whatsappLink(shareText)} target="_blank" rel="noreferrer" className="btn-whatsapp">💬 Share on WhatsApp</a>
          <CopyButton text={shareText} label="Copy message" />
        </div>
      </section>

      {!gathering && (
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat icon="👧" label="Kids" value={`${active.length}${program.seats ? `/${program.seats}` : ""}`} />
        <Stat icon="✅" label={monthly ? `Paid · ${monthLabel(period)}` : "Paid"} value={`${paidCount}/${due.length}`} />
        <Stat icon="💰" label="Collected" value={rupees(collected)} />
      </div>
      )}

      {monthly && !gathering && (
        <div className="flex items-center justify-between gap-2 text-sm">
          <Link href={`/coach/programs/${id}?month=${addMonths(period, -1)}`} aria-label="Previous month" className="btn-secondary size-11 shrink-0 p-0">←</Link>
          <p className="text-center leading-tight">
            <span className="block font-bold">Fees for {monthLabel(period)}</span>
            <span className="text-xs text-stone-500">due on the {ordinal(program.fee_due_day)}</span>
          </p>
          <Link href={`/coach/programs/${id}?month=${addMonths(period, 1)}`} aria-label="Next month" className="btn-secondary size-11 shrink-0 p-0">→</Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Link href={`/coach/programs/${id}/attendance`} className="btn-primary">🙋 Attendance</Link>
        <a href={whatsappLink(groupUpdate)} target="_blank" rel="noreferrer" className="btn-secondary">📣 Message group</a>
      </div>

      <section className="space-y-2">
        <h2 className="font-semibold">👧 Kids ({active.length})</h2>
        {active.length === 0 && <p className="text-sm text-stone-500">No one has registered yet. Share the link above.</p>}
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
          <summary className="cursor-pointer text-stone-500">Cancelled ({cancelled.length})</summary>
          <ul className="mt-2 space-y-2">
            {cancelled.map((e) => (
              <li key={e.id} className="card flex items-center justify-between">
                <span>{e.child_name} · {e.parent_name}</span>
                <form action={setEnrollmentStatus}>
                  <input type="hidden" name="enrollment_id" value={e.id} />
                  <input type="hidden" name="program_id" value={program.id} />
                  <input type="hidden" name="status" value="active" />
                  <button className="text-brand-600">Restore</button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="card px-2 py-3">
      <p className="text-base leading-none">{icon}</p>
      <p className="text-lg font-bold leading-tight">{value}</p>
      <p className="mt-0.5 text-xs leading-tight text-stone-500">{label}</p>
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
        <div className="min-w-0">
          <p className="font-semibold">
            {e.child_name}
            {e.child_age ? <span className="font-normal text-stone-500"> · {e.child_age} yrs</span> : null}
          </p>
          <p className="text-sm text-stone-600">{[e.parent_name, e.flat, e.parent_phone].filter(Boolean).join(" · ")}</p>
          {e.notes && <p className="text-xs text-stone-500">📝 {e.notes}</p>}
          {payment?.ref && <p className="text-xs text-stone-500">UPI ref: {payment.ref}</p>}
        </div>
        {due ? (
          <span className={`badge shrink-0 whitespace-nowrap ${PAY_BADGE[status]}`}>{PAY_LABEL[status]}</span>
        ) : (
          <span className="badge shrink-0 whitespace-nowrap bg-stone-100 text-stone-500">{isGathering(program) ? "Interested" : "Not due"}</span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {due && (
          <form action={setPaymentStatus}>
            <input type="hidden" name="enrollment_id" value={e.id} />
            <input type="hidden" name="program_id" value={program.id} />
            <input type="hidden" name="period" value={period} />
            <input type="hidden" name="status" value={status === "paid" ? "unpaid" : "paid"} />
            <button className={`w-full ${status === "paid" ? "btn-secondary" : "btn-primary"}`}>
              {status === "paid" ? "Mark unpaid" : status === "claimed" ? "✓ Confirm paid" : "✓ Mark paid"}
            </button>
          </form>
        )}
        {due && status !== "paid" ? (
          <a href={whatsappLink(reminder, e.parent_phone)} target="_blank" rel="noreferrer" className="btn-whatsapp">Fee reminder</a>
        ) : (
          <a href={whatsappLink(hello, e.parent_phone)} target="_blank" rel="noreferrer" className={`btn-secondary ${due ? "" : "col-span-2"}`}>💬 WhatsApp</a>
        )}
      </div>
      <div className="-mb-2 flex items-center justify-between border-t border-stone-100 pt-1 text-sm">
        {due && status !== "paid" ? (
          <a href={whatsappLink(hello, e.parent_phone)} target="_blank" rel="noreferrer" className="py-2 font-bold text-stone-600">💬 Message parent</a>
        ) : (
          <a href={`tel:+91${e.parent_phone}`} className="py-2 font-bold text-stone-600">📞 Call</a>
        )}
        <form action={setEnrollmentStatus}>
          <input type="hidden" name="enrollment_id" value={e.id} />
          <input type="hidden" name="program_id" value={program.id} />
          <input type="hidden" name="status" value="cancelled" />
          <button className="py-2 pl-4 text-stone-400 hover:text-red-600">Remove</button>
        </form>
      </div>
    </li>
  );
}
