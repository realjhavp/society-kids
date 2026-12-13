import { PageHeader } from "@/components/page-header";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCoach, siteUrl } from "@/lib/coach";
import { ageLabel, dateLabel, feeLabel, rupees, whatsappLink } from "@/lib/format";
import type { Enrollment, Payment, PaymentStatus, Program } from "@/lib/types";
import { addMonths, currentMonthIST, defaultPeriod, isDue, isGathering, isMonth, monthLabel } from "@/lib/fees";
import { ordinal, reminderText, shareMessage } from "@/lib/messages";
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
  const { month, tab: tabParam } = await searchParams;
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
  const tab = tabParam === "fees" || tabParam === "share" || tabParam === "kids" ? tabParam : gathering || active.length === 0 ? "share" : "kids";
  const tabHref = (t: string) => `/coach/programs/${id}?tab=${t}${month && isMonth(month) ? `&month=${month}` : ""}`;
  const due = active.filter((e) => isDue(program, e.created_at, period));
  const paidRows = due.map((e) => payments.get(e.id)).filter((p) => p?.status === "paid");
  const paidCount = paidRows.length;
  const collected = paidRows.reduce((sum, p) => sum + (p?.amount ?? 0), 0);

  const shareText = shareMessage(program, active.length, link);

  const startedText = `🎉 It's on! ${program.title} has ${active.length} kids, so the batch is starting${program.start_date ? ` on ${dateLabel(program.start_date)}` : ""}${program.schedule ? ` (${program.schedule})` : ""}. I'll send each parent their payment link on WhatsApp. Thank you! – ${coach.name}`;
  const groupUpdate = `Hi parents 👋 Reminder: ${program.title} ${program.schedule ? `(${program.schedule})` : ""}${program.venue ? ` at ${program.venue}` : ""}. See you there! – ${coach.name}`;

  return (
    <div className="space-y-5">
      <PageHeader
        icon={activityEmoji(program.activity, program.title)}
        title={program.title}
        back={{ href: "/coach", label: "All batches" }}
        subtitle={[program.society, program.schedule, feeLabel(program.fee_rupees, program.fee_period)].filter(Boolean).join(" · ")}
      >
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href={`/coach/programs/${id}/edit`} className="chip">✏️ Edit</Link>
          <Link href={`/p/${program.slug}`} className="chip">👀 View sign-up page</Link>
        </div>
      </PageHeader>

      <nav className="sticky top-16 z-20 -mx-4 bg-cream/90 px-4 py-2 backdrop-blur" aria-label="Batch sections">
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-stone-200/70 p-1 text-sm font-bold">
          {([["kids", `👧 Kids · ${active.length}`], ["fees", gathering ? "💸 Fees" : `💸 Fees · ${paidCount}/${due.length}`], ["share", "🔗 Share"]] as const).map(([t, l]) => (
            <Link key={t} href={tabHref(t)} scroll={false} aria-current={tab === t ? "page" : undefined} className={`rounded-xl px-2 py-2.5 text-center transition ${tab === t ? "bg-white text-brand-700 shadow-sm" : "text-stone-600"}`}>
              {l}
            </Link>
          ))}
        </div>
      </nav>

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

      {tab === "share" && !gathering && program.min_kids && (
        <section className="card space-y-2 bg-green-50 ring-green-200">
          <h2 className="font-semibold">🎉 The batch is on!</h2>
          <p className="text-sm text-stone-600">Tell the group, then send each parent their payment link with the Fee reminder button below.</p>
          <a href={whatsappLink(startedText)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full">Announce in the parents group</a>
        </section>
      )}

      {tab === "share" && (
        <section className="grid gap-3 md:grid-cols-[1.2fr_1fr] md:items-start md:gap-6">
          <div className="space-y-2">
            <p className="text-sm font-bold text-stone-500">Message for your society group</p>
            <div className="rounded-3xl rounded-tl-md bg-[#dcf8c6] p-4 text-sm whitespace-pre-line text-stone-800 shadow-sm">{shareText}</div>
          </div>
          <div className="space-y-3 md:card md:sticky md:top-36">
            <p className="hidden font-display text-xl font-semibold md:block">Share it in one tap</p>
            <p className="hidden text-sm text-stone-600 md:block">Post this in your society&apos;s WhatsApp group. Parents sign up from the link, and you see them here.</p>
            <a href={whatsappLink(shareText)} target="_blank" rel="noreferrer" className="btn-whatsapp w-full py-3.5 text-base">💬 Share on WhatsApp</a>
            <div className="grid grid-cols-2 gap-2">
              <CopyButton text={link} label="🔗 Copy link" />
              <CopyButton text={shareText} label="📋 Copy message" />
            </div>
          </div>
        </section>
      )}

      {tab === "fees" && !gathering && (
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat icon="👧" label="Kids" value={`${active.length}${program.seats ? `/${program.seats}` : ""}`} />
        <Stat icon="✅" label={monthly ? `Paid · ${monthLabel(period)}` : "Paid"} value={`${paidCount}/${due.length}`} />
        <Stat icon="💰" label="Collected" value={rupees(collected)} />
      </div>
      )}

      {tab === "fees" && gathering && (
        <p className="card text-center text-sm text-stone-600">💤 No fees yet. Parents pay once the batch starts.</p>
      )}

      {tab === "fees" && monthly && !gathering && (
        <div className="flex items-center justify-between gap-2 text-sm">
          <Link href={`/coach/programs/${id}?tab=fees&month=${addMonths(period, -1)}`} aria-label="Previous month" className="btn-secondary size-11 shrink-0 p-0">←</Link>
          <p className="text-center leading-tight">
            <span className="block font-bold">Fees for {monthLabel(period)}</span>
            <span className="text-xs text-stone-500">due on the {ordinal(program.fee_due_day)}</span>
          </p>
          <Link href={`/coach/programs/${id}?tab=fees&month=${addMonths(period, 1)}`} aria-label="Next month" className="btn-secondary size-11 shrink-0 p-0">→</Link>
        </div>
      )}

      {tab === "kids" && (
      <div className="grid grid-cols-2 gap-2">
        <Link href={`/coach/programs/${id}/attendance`} className="btn-primary">🙋 Attendance</Link>
        <a href={whatsappLink(groupUpdate)} target="_blank" rel="noreferrer" className="btn-secondary">📣 Message group</a>
      </div>
      )}

      {(tab === "kids" || (tab === "fees" && !gathering)) && (
      <section className="space-y-2">
        {active.length === 0 && (
          <div className="card space-y-2 text-center">
            <p className="text-4xl">🌱</p>
            <p className="font-semibold">No sign-ups yet</p>
            <Link href={tabHref("share")} className="btn-whatsapp w-full">💬 Share your link</Link>
          </div>
        )}
        <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-3">
          {active.map((e) => (
            <KidRow
              key={e.id}
              mode={tab === "fees" ? "fees" : "kids"}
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
      )}

      {tab === "kids" && cancelled.length > 0 && (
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
  mode, e, program, coachName, base, period, due, payment,
}: {
  mode: "kids" | "fees"; e: Enrollment; program: Program; coachName: string; base: string; period: string; due: boolean; payment?: Payment;
}) {
  const regLink = `${base}/r/${e.access_token}`;
  const status: PaymentStatus = payment?.status ?? "unpaid";
  const reminder = reminderText({ parent: e.parent_name, child: e.child_name, coach: coachName, title: program.title, fee: program.fee_rupees, period, link: regLink });
  const hello = `Hi ${e.parent_name}, this is ${coachName} from ${program.title}. `;
  const initials = e.child_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  if (mode === "kids") {
    return (
      <li className="card space-y-2 p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">{initials}</span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {e.child_name}
              {e.child_age ? <span className="font-normal text-stone-500"> · {e.child_age} yrs</span> : null}
            </p>
            <p className="truncate text-sm text-stone-500">{[e.parent_name, e.flat].filter(Boolean).join(" · ")}</p>
            {e.notes && <p className="text-xs text-stone-500">📝 {e.notes}</p>}
          </div>
          {isGathering(program) && <span className="badge shrink-0 bg-amber-100 text-amber-900">Interested</span>}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <a href={whatsappLink(hello, e.parent_phone)} target="_blank" rel="noreferrer" className="btn-secondary flex-1 px-3 py-2 whitespace-nowrap">💬 WhatsApp</a>
          <a href={`tel:+91${e.parent_phone}`} className="btn-secondary flex-1 px-3 py-2 whitespace-nowrap">📞 Call</a>
          <form action={setEnrollmentStatus}>
            <input type="hidden" name="enrollment_id" value={e.id} />
            <input type="hidden" name="program_id" value={program.id} />
            <input type="hidden" name="status" value="cancelled" />
            <button className="min-h-11 px-2 text-stone-400 hover:text-red-600" aria-label={`Remove ${e.child_name}`}>Remove</button>
          </form>
        </div>
      </li>
    );
  }

  return (
    <li className="card space-y-3 p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">{initials}</span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{e.child_name}</p>
          <p className="truncate text-sm text-stone-500">{e.parent_name}{payment?.ref ? ` · UPI ref ${payment.ref}` : ""}</p>
        </div>
        {due ? (
          <span className={`badge shrink-0 whitespace-nowrap ${PAY_BADGE[status]}`}>{PAY_LABEL[status]}</span>
        ) : (
          <span className="badge shrink-0 whitespace-nowrap bg-stone-100 text-stone-500">Not due</span>
        )}
      </div>
      {due && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <form action={setPaymentStatus}>
            <input type="hidden" name="enrollment_id" value={e.id} />
            <input type="hidden" name="program_id" value={program.id} />
            <input type="hidden" name="period" value={period} />
            <input type="hidden" name="status" value={status === "paid" ? "unpaid" : "paid"} />
            <button className={`w-full ${status === "paid" ? "btn-secondary" : "btn-primary"}`}>
              {status === "paid" ? "Undo paid" : status === "claimed" ? "✓ Confirm paid" : "✓ Mark paid"}
            </button>
          </form>
          {status !== "paid" ? (
            <a href={whatsappLink(reminder, e.parent_phone)} target="_blank" rel="noreferrer" className="btn-whatsapp">💬 Remind</a>
          ) : (
            <a href={whatsappLink(hello, e.parent_phone)} target="_blank" rel="noreferrer" className="btn-secondary">💬 WhatsApp</a>
          )}
        </div>
      )}
    </li>
  );
}
