import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <article className="space-y-4 text-sm leading-relaxed text-slate-700">
      <h1 className="text-2xl font-bold text-slate-900">Privacy policy</h1>
      <p>Society Kids helps coaches run kids&apos; batches and camps in residential societies. This page explains what we store and why.</p>
      <h2 className="font-semibold text-slate-900">Coaches</h2>
      <p>When you sign in with Google we receive your name and email address. You may add your WhatsApp number and UPI ID so parents can contact and pay you. We use this only to run the service.</p>
      <h2 className="font-semibold text-slate-900">Parents</h2>
      <p>When you register a child we store the child&apos;s name and age, your name, mobile number, flat number and any notes you add. Only the coach of that batch can see them. Payments go directly from you to the coach over UPI; we never see or store bank or card details.</p>
      <h2 className="font-semibold text-slate-900">Sharing</h2>
      <p>We do not sell or share your data. It is stored with our hosting providers (Supabase and Vercel) to run the app.</p>
      <h2 className="font-semibold text-slate-900">Deleting your data</h2>
      <p>Ask your coach to remove a registration, or contact us to delete a coach account and all its data.</p>
    </article>
  );
}
