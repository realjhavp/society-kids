import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { dateLabel, rupees } from "@/lib/format";
import { monthLabel } from "@/lib/fees";
import { LogoMark } from "@/components/logo";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Receipt", robots: { index: false } };

type Receipt = {
  child_name: string; parent_name: string; program_title: string; society: string; coach_name: string; coach_phone: string;
  upi_id: string; period: string; amount: number; ref: string; paid_at: string | null; receipt_no: string;
};

export default async function ReceiptPage({ params }: PageProps<"/r/[token]/receipt/[period]">) {
  const { token, period } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_receipt", { p_token: token, p_period: period });
  const r = (data as Receipt[] | null)?.[0];
  if (!r) notFound();
  const rows: [string, string][] = [
    ["Received from", r.parent_name],
    ["For", `${r.child_name}, ${r.program_title}${r.society ? `, ${r.society}` : ""}`],
    ["Fee period", r.period === "once" ? "One-time fee" : monthLabel(r.period)],
    ["Paid to", `${r.coach_name}${r.upi_id ? ` (UPI ${r.upi_id})` : ""}`],
    ["Payment method", "UPI"],
  ];
  if (r.ref) rows.push(["UPI reference", r.ref]);

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6 print:max-w-none print:p-0">
      <Link href={`/r/${token}`} className="back-link print:hidden"><ChevronLeft className="size-4" /> Back</Link>
      <article className="card space-y-6 p-7 print:shadow-none print:ring-0">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Payment receipt</p>
            <h1 className="mt-1 text-3xl">{rupees(r.amount)}</h1>
            <p className="mt-1 text-sm text-stone-500">Paid{r.paid_at ? ` on ${dateLabel(r.paid_at.slice(0, 10))}` : ""}</p>
          </div>
          <div className="text-right">
            <LogoMark className="ml-auto size-9" />
            <p className="mt-2 text-xs text-stone-500">Receipt no.</p>
            <p className="font-mono text-sm font-semibold">SK-{r.receipt_no}</p>
          </div>
        </header>
        <dl className="divide-y divide-stone-200 border-y border-stone-200 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-3">
              <dt className="text-stone-500">{k}</dt>
              <dd className="text-right font-medium text-stone-800">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs leading-relaxed text-stone-500">
          This receipt confirms that {r.coach_name} has received the fee above. The payment was made directly to the coach by UPI. Issued through Society Kids.
        </p>
      </article>
      <PrintButton />
    </div>
  );
}
