import Link from "next/link";
import { ChevronRight, MessageCircle, Sparkles } from "lucide-react";
import { dateLabel } from "@/lib/format";
import { ADMIN_EMAIL, isPro } from "@/lib/plan";
import type { Metadata } from "next";
import { requireCoach } from "@/lib/coach";
import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const { supabase, coach } = await requireCoach();
  const { data: claims } = await supabase.auth.getClaims();
  const admin = claims?.claims?.email === ADMIN_EMAIL;
  const pro = isPro(coach);
  const initials = (coach.name || "Coach").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader icon="🙂" title="Your profile" subtitle="Parents pay straight to this UPI ID. Your number is shown so they can reach you." />

      <section className="card flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-100 text-lg font-semibold text-brand-800">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">How parents see you</p>
          <p className="truncate text-lg font-semibold">{coach.name || "Your name"}</p>
          <p className="truncate text-sm text-stone-500">{coach.upi_id ? `Pays to ${coach.upi_id}` : "Add your UPI ID below"}</p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" aria-hidden="true"><MessageCircle className="size-5" /></span>
      </section>

      <ProfileForm coach={coach} />

      <Link href="/coach/plan" className="card flex items-center gap-4 transition hover:ring-stone-300">
        <span className="icon-tile"><Sparkles className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{pro ? "Society Kids Pro" : "Free plan"}</p>
          <p className="text-sm text-stone-500">{pro ? `Active until ${dateLabel(coach.pro_until!)}` : "Upgrade for receipts and income reports"}</p>
        </div>
        <ChevronRight className="size-5 text-stone-500" />
      </Link>
      {admin && <Link href="/coach/admin" className="btn-secondary w-full">Open admin</Link>}
    </div>
  );
}
