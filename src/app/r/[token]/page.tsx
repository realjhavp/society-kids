import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";
import { dateLabel, feeLabel, rupees, upiLink, whatsappLink } from "@/lib/format";
import type { Registration } from "@/lib/types";
import { CopyButton } from "@/components/copy-button";
import { ClaimForm } from "./claim-form";

export const metadata: Metadata = { title: "Your registration", robots: { index: false } };

export default async function RegistrationPage({ params, searchParams }: PageProps<"/r/[token]">) {
  const { token } = await params;
  const { new: isNew } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_registration", { p_token: token });
  const r = (data as Registration[] | null)?.[0];
  if (!r) notFound();

  const note = `${r.child_name} - ${r.program_title}`;
  const canPayUpi = Boolean(r.upi_id) && r.fee_rupees > 0;
  const pay = canPayUpi ? upiLink({ upiId: r.upi_id, name: r.upi_name || r.coach_name, amount: r.fee_rupees, note }) : "";
  const qr = canPayUpi ? await QRCode.toDataURL(pay, { margin: 1, width: 240 }) : "";

  return (
    <div className="space-y-5">
      {isNew && r.payment_status === "unpaid" && (
        <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800">
          ✅ {r.child_name} is registered! Save this page. It&apos;s your link to pay and check status.
        </p>
      )}

      <div>
        <p className="text-sm text-slate-500">Registration for {r.child_name}</p>
        <h1 className="text-2xl font-bold">{r.program_title}</h1>
        <p className="text-sm text-slate-600">
          {[r.society, r.venue, r.schedule, r.start_date && `from ${dateLabel(r.start_date)}`].filter(Boolean).join(" · ")}
        </p>
      </div>

      {r.status === "cancelled" ? (
        <p className="card bg-slate-100">This registration was cancelled. Please contact {r.coach_name} if this is a mistake.</p>
      ) : r.payment_status === "paid" ? (
        <p className="card bg-green-50 font-semibold text-green-800">✅ Payment received. See you there!</p>
      ) : r.payment_status === "claimed" ? (
        <p className="card bg-amber-50 text-amber-900">
          Thanks! {r.coach_name} will confirm your payment{r.payment_ref ? ` (ref ${r.payment_ref})` : ""} shortly.
        </p>
      ) : canPayUpi ? (
        <section className="card space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">Pay {rupees(r.fee_rupees)}</h2>
            <span className="text-sm text-slate-500">{feeLabel(r.fee_rupees, r.fee_period)}</span>
          </div>
          <a href={pay} className="btn-primary w-full">Pay with any UPI app</a>
          <div className="space-y-2 text-center text-sm text-slate-600">
            <p>On a computer? Scan with your phone:</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="UPI QR code" className="mx-auto size-48" />
            <div className="flex items-center justify-center gap-2">
              <span>UPI ID: <b>{r.upi_id}</b></span>
              <CopyButton text={r.upi_id} label="Copy" className="btn-secondary px-2 py-1" />
            </div>
          </div>
          <hr className="border-slate-200" />
          <ClaimForm token={token} />
        </section>
      ) : (
        <p className="card">Please contact {r.coach_name} for payment details.</p>
      )}

      {r.coach_phone && (
        <a
          href={whatsappLink(`Hi ${r.coach_name}, this is ${r.parent_name}, ${r.child_name}'s parent (${r.program_title}). `, r.coach_phone)}
          target="_blank"
          rel="noreferrer"
          className="btn-whatsapp w-full"
        >
          Message {r.coach_name} on WhatsApp
        </a>
      )}
    </div>
  );
}
