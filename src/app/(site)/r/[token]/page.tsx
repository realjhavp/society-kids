import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { dateLabel, feeLabel, rupees, upiLink, whatsappLink } from "@/lib/format";
import { currentMonthIST, dueMonths, monthLabel, ONCE } from "@/lib/fees";
import type { Registration, RegistrationPayment } from "@/lib/types";
import { CopyButton } from "@/components/copy-button";
import { ordinal } from "@/lib/messages";
import { activityEmoji } from "@/lib/site";
import { ClaimForm } from "./claim-form";
import { Progress } from "@/components/progress";
import { siteUrl } from "@/lib/coach";
import { Confetti } from "@/components/confetti";

export const metadata: Metadata = { title: "Your registration", robots: { index: false } };

const BADGE = {
  unpaid: "bg-red-100 text-red-800",
  claimed: "bg-amber-100 text-amber-800",
  paid: "bg-green-100 text-green-800",
} as const;
const LABEL = { unpaid: "Due", claimed: "Waiting for coach", paid: "Paid" } as const;

export default async function RegistrationPage({ params, searchParams }: PageProps<"/r/[token]">) {
  const { token } = await params;
  const { new: isNew } = await searchParams;
  const supabase = await createClient();
  const [{ data }, { data: payData }] = await Promise.all([
    supabase.rpc("get_registration", { p_token: token }),
    supabase.rpc("get_registration_payments", { p_token: token }),
  ]);
  const r = (data as Registration[] | null)?.[0];
  if (!r) notFound();
  const base = await siteUrl();

  const paid = new Map(((payData ?? []) as RegistrationPayment[]).map((p) => [p.period, p]));
  const periods = dueMonths(r, r.created_at, currentMonthIST());
  const statusOf = (p: string) => paid.get(p)?.status ?? "unpaid";
  // Pay the oldest unpaid period first.
  const toPay = [...periods].reverse().find((p) => statusOf(p) === "unpaid");
  const monthly = r.fee_period === "month";
  const gathering = !r.started_at;

  const canPayUpi = Boolean(r.upi_id) && r.fee_rupees > 0;
  let pay = "";
  let qr = "";
  if (toPay && canPayUpi) {
    const note = `${r.child_name} ${r.program_title}${toPay === ONCE ? "" : ` ${monthLabel(toPay)}`}`;
    pay = upiLink({ upiId: r.upi_id, name: r.upi_name || r.coach_name, amount: r.fee_rupees, note });
    qr = await QRCode.toDataURL(pay, { margin: 1, width: 240 });
  }

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-6">
      {isNew && (
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-50 to-brand-50 p-5 text-center ring-1 ring-brand-200">
          <Confetti />
          <p className="float text-5xl">🎉</p>
          <h2 className="mt-2 text-2xl font-bold">{gathering ? `${r.child_name} is on the list!` : `${r.child_name} is in!`}</h2>
          <p className="mt-1 text-sm text-stone-700">
            {gathering
              ? "We'll let you know once the batch starts. You'll pay right here."
              : `This page is your link to pay${monthly ? " every month" : ""} and check status.`}
          </p>
          <p className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-stone-600 ring-1 ring-stone-200">📌 Bookmark this page or save it in WhatsApp</p>
        </section>
      )}

      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pine-700 via-pine-600 to-brand-500 p-6 text-white shadow-lg">
        <span className="pointer-events-none absolute -right-4 -bottom-6 text-[8rem] leading-none opacity-20 select-none">{activityEmoji(r.program_title)}</span>
        <span className="badge bg-white/20 text-white">👧 {r.child_name}</span>
        <h1 className="mt-2 text-3xl font-bold">{r.program_title}</h1>
        <p className="mt-2 text-sm text-pine-50">
          {[r.society, r.venue, r.schedule, r.start_date && `from ${dateLabel(r.start_date)}`].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-1 text-sm font-bold">
          {feeLabel(r.fee_rupees, r.fee_period)}
          {monthly && `, due by the ${ordinal(r.fee_due_day)} of each month`}
        </p>
      </div>

      {r.status === "cancelled" ? (
        <p className="card bg-stone-100">This registration was cancelled. Please contact {r.coach_name} if this is a mistake.</p>
      ) : gathering ? (
        <section className="card space-y-3 bg-amber-50 ring-amber-200">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">✋ Waiting for {r.min_kids ?? "more"} kids</h2>
            {r.min_kids && <span className="text-sm font-bold whitespace-nowrap">{r.kids_count} of {r.min_kids} joined</span>}
          </div>
          {r.min_kids && <Progress value={r.kids_count} max={r.min_kids} />}
          <p className="text-sm text-stone-700">
            Nothing to pay yet. The batch starts once enough kids join. Then you&apos;ll pay {r.coach_name} right here. Invite friends in your society to fill it faster!
          </p>
          <a
            href={whatsappLink(`Hey! I've signed ${r.child_name} up for ${r.program_title}${r.society ? ` in ${r.society}` : ""}. It starts once ${r.min_kids ?? "a few"} kids join. Join here: ${base}/p/${r.program_slug}`)}
            target="_blank"
            rel="noreferrer"
            className="btn-whatsapp w-full"
          >
            Invite neighbours on WhatsApp
          </a>
        </section>
      ) : !toPay ? (
        periods.some((p) => statusOf(p) === "claimed") ? (
          <section className="card space-y-1 bg-amber-50 text-center ring-amber-200">
            <p className="text-4xl">⏳</p>
            <h2 className="text-xl font-bold">Thanks! Payment sent</h2>
            <p className="text-sm text-stone-600">{r.coach_name} will confirm it shortly. Nothing else to do.</p>
          </section>
        ) : (
          <section className="relative overflow-hidden card space-y-1 bg-green-50 text-center ring-green-200">
            <p className="text-4xl">✅</p>
            <h2 className="text-xl font-bold text-green-900">All paid up!</h2>
            <p className="text-sm text-green-800">See you at {r.schedule || "the next class"}. 👋</p>
          </section>
        )
      ) : canPayUpi ? (
        <section className="card space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-semibold">Pay {rupees(r.fee_rupees)}</h2>
            <span className="text-sm text-stone-500">{toPay === ONCE ? "One-time fee" : monthLabel(toPay)}</span>
          </div>
          <ol className="grid grid-cols-3 gap-2 text-center text-xs font-bold text-stone-600">
            <li className="rounded-2xl bg-brand-50 p-2"><span className="block text-lg">👆</span>Tap Pay</li>
            <li className="rounded-2xl bg-brand-50 p-2"><span className="block text-lg">📱</span>Pay in UPI app</li>
            <li className="rounded-2xl bg-brand-50 p-2"><span className="block text-lg">✅</span>Tap &quot;I&apos;ve paid&quot;</li>
          </ol>
          <a href={pay} className="btn-primary w-full py-4 text-base">💸 Pay {rupees(r.fee_rupees)} with any UPI app</a>
          <div className="space-y-2 text-center text-sm text-stone-600">
            <div className="hidden sm:block">
              <p>On a computer? Scan with your phone:</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="UPI QR code" className="mx-auto size-48" />
            </div>
            <details className="sm:hidden">
              <summary className="cursor-pointer py-2 font-bold text-stone-600">Paying from another phone? Show QR code</summary>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="UPI QR code" className="mx-auto mt-2 size-52" />
            </details>
            <div className="flex items-center justify-center gap-2">
              <span>UPI ID: <b>{r.upi_id}</b></span>
              <CopyButton text={r.upi_id} label="Copy" className="btn-secondary min-h-9 px-3 py-1.5" />
            </div>
          </div>
          <hr className="border-stone-200" />
          <ClaimForm token={token} period={toPay} />
        </section>
      ) : (
        <p className="card">Please contact {r.coach_name} for payment details.</p>
      )}

      {monthly && periods.length > 0 && r.status !== "cancelled" && (
        <section className="card space-y-2">
          <h2 className="text-xl font-semibold">Fee history</h2>
          <ul className="divide-y divide-stone-100 text-sm">
            {periods.map((p) => {
              const s = statusOf(p);
              return (
                <li key={p} className="flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-2"><span>{s === "paid" ? "✅" : s === "claimed" ? "⏳" : "🗓️"}</span>{monthLabel(p)}</span>
                  <span className={`badge ${BADGE[s]}`}>{LABEL[s]}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {r.coach_phone && (
        <a
          href={whatsappLink(`Hi ${r.coach_name}, this is ${r.parent_name}, ${r.child_name}'s parent (${r.program_title}). `, r.coach_phone)}
          target="_blank"
          rel="noreferrer"
          className="btn-whatsapp w-full"
        >
          💬 Message {r.coach_name} on WhatsApp
        </a>
      )}
    </div>
  );
}
