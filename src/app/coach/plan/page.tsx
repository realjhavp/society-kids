import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { Check, Clock, Sparkles } from "lucide-react";
import { requireCoach } from "@/lib/coach";
import { dateLabel, rupees, upiLink } from "@/lib/format";
import { isPro, OWNER_NAME, OWNER_UPI, PLANS, PRO_FEATURES } from "@/lib/plan";
import { PageHeader } from "@/components/page-header";
import { CopyButton } from "@/components/copy-button";
import { ClaimSubscription } from "./claim-form";

export const metadata: Metadata = { title: "Your plan" };

const FREE = ["Unlimited batches and camps", "Sign-up links and interest lists", "UPI fees straight to you", "Attendance and WhatsApp reminders"];

export default async function PlanPage({ searchParams }: PageProps<"/coach/plan">) {
  const { months: m } = await searchParams;
  const { supabase, coach } = await requireCoach();
  const pro = isPro(coach);
  const { data: pending } = await supabase
    .from("subscription_payments")
    .select("months, amount, created_at")
    .eq("status", "claimed")
    .maybeSingle<{ months: number; amount: number; created_at: string }>();
  const plan = PLANS.find((p) => String(p.months) === m) ?? PLANS[0];
  const pay = upiLink({ upiId: OWNER_UPI, name: OWNER_NAME, amount: plan.amount, note: `Society Kids Pro ${plan.label} ${coach.name}`.slice(0, 50) });
  const qr = await QRCode.toDataURL(pay, { margin: 1, width: 220 });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        icon="✨"
        title="Your plan"
        back={{ href: "/coach/profile", label: "Profile" }}
        subtitle={pro ? `You're on Pro until ${dateLabel(coach.pro_until!)}. Thank you for supporting Society Kids.` : "Society Kids is free. Pro adds receipts and reports for coaches who want a little more."}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <section className={`card space-y-4 p-6 ${pro ? "" : "ring-2 ring-stone-300"}`}>
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl">Free</h2>
            {!pro && <span className="badge bg-stone-100 text-stone-700">Current plan</span>}
          </div>
          <p className="text-3xl font-semibold">₹0</p>
          <ul className="space-y-2.5 text-sm text-stone-700">
            {FREE.map((t) => (
              <li key={t} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-stone-500" /> {t}</li>
            ))}
          </ul>
        </section>
        <section className={`card space-y-4 p-6 ${pro ? "ring-2 ring-brand-500" : "ring-brand-200"}`}>
          <div className="flex items-baseline justify-between">
            <h2 className="flex items-center gap-2 text-xl"><Sparkles className="size-5 text-amber-500" /> Pro</h2>
            {pro && <span className="badge bg-brand-100 text-brand-800">Current plan</span>}
          </div>
          <p className="text-3xl font-semibold">₹299 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="space-y-2.5 text-sm text-stone-700">
            <li className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-brand-700" /> Everything in Free</li>
            {PRO_FEATURES.map((f) => (
              <li key={f.title} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-brand-700" /> <span><b className="font-semibold">{f.title}.</b> {f.text}</span></li>
            ))}
          </ul>
          {pro && <Link href="/coach/report" className="btn-secondary w-full">Open your income report</Link>}
        </section>
      </div>

      {pending ? (
        <section className="card flex items-start gap-4 p-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-600 ring-1 ring-amber-100"><Clock className="size-5" /></span>
          <div>
            <h2 className="text-lg">Payment waiting for confirmation</h2>
            <p className="mt-1 text-sm text-stone-600">
              We got your {rupees(pending.amount)} payment for {pending.months === 12 ? "a year" : "a month"} of Pro. It&apos;s usually confirmed within a day, and Pro switches on by itself.
            </p>
          </div>
        </section>
      ) : (
        <section className="card space-y-5 p-6">
          <h2 className="text-xl">{pro ? "Extend Pro" : "Upgrade to Pro"}</h2>
          <div className="grid grid-cols-2 gap-2">
            {PLANS.map((p) => (
              <Link
                key={p.months}
                href={`/coach/plan?months=${p.months}`}
                scroll={false}
                aria-current={p.months === plan.months ? "true" : undefined}
                className={`rounded-xl p-3 ring-1 transition ${p.months === plan.months ? "bg-brand-50 ring-2 ring-brand-500" : "bg-surface ring-stone-300 hover:bg-stone-50"}`}
              >
                <p className="font-semibold">{p.label}</p>
                <p className="text-sm text-stone-600">{p.note}</p>
              </Link>
            ))}
          </div>
          <ol className="space-y-4 text-sm">
            <li className="space-y-3">
              <p><b className="font-semibold">1.</b> Pay {rupees(plan.amount)} by UPI to <b className="font-semibold">{OWNER_UPI}</b>.</p>
              <a href={pay} className="btn-primary w-full sm:hidden">Pay {rupees(plan.amount)} with any UPI app</a>
              <div className="hidden items-center gap-4 sm:flex">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt="UPI QR code for Society Kids" className="size-36 rounded-xl ring-1 ring-stone-200" />
                <p className="text-stone-600">Scan with any UPI app on your phone.</p>
              </div>
              <CopyButton text={OWNER_UPI} label="Copy UPI ID" className="btn-secondary min-h-9 px-3 py-1.5" />
            </li>
            <li className="space-y-3">
              <p><b className="font-semibold">2.</b> Tell us you&apos;ve paid. We&apos;ll switch on Pro once we see it.</p>
              <ClaimSubscription months={plan.months} />
            </li>
          </ol>
        </section>
      )}
    </div>
  );
}
