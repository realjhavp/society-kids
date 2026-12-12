import type { Metadata } from "next";
import { requireCoach } from "@/lib/coach";
import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const { coach } = await requireCoach();
  const initials = (coach.name || "Coach").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader icon="🙂" title="Your profile" subtitle="Parents pay straight to this UPI ID. Your number is shown so they can reach you." />

      <section className="card flex items-center gap-4 bg-gradient-to-br from-white to-brand-50">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-pine-600 font-display text-xl font-bold text-white ring-4 ring-brand-100">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold tracking-wide text-stone-400 uppercase">How parents see you</p>
          <p className="truncate font-display text-lg font-semibold">{coach.name || "Your name"}</p>
          <p className="truncate text-sm text-stone-500">{coach.upi_id ? `Pays to ${coach.upi_id}` : "Add your UPI ID below"}</p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-green-500 text-xl text-white shadow-md" aria-hidden="true">💬</span>
      </section>

      <ProfileForm coach={coach} />
    </div>
  );
}
