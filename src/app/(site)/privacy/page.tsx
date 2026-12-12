import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, Prose } from "@/components/info-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <InfoPage emoji="🔒" title="Privacy policy" intro="What we store, why, and how you stay in control. Last updated 12 December 2026.">
      <Prose>
        <p>
          Society Kids helps coaches run kids&apos; batches and camps in residential societies. We collect only what&apos;s
          needed to run sign-ups, fees and attendance.
        </p>
        <h2>Coaches</h2>
        <p>
          When you sign in with Google we receive your name, email address and profile picture. You may add your WhatsApp
          number and UPI ID so parents can contact and pay you. Parents see your name, WhatsApp number and UPI ID on the
          pages for your batches.
        </p>
        <h2>Parents and children</h2>
        <p>
          When you register a child we store the child&apos;s name and age, your name, WhatsApp number, tower and flat number,
          and any notes you add. We also store payment status (for example “paid for March”) and attendance. Only the coach
          of that batch can see these details.
        </p>
        <h2>Payments</h2>
        <p>
          Payments go directly from the parent to the coach through UPI. We never see, handle or store bank account, card or
          UPI PIN details. A payment reference you choose to enter is stored to help the coach confirm it.
        </p>
        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t sell or rent your data.</li>
          <li>We don&apos;t show ads or use advertising trackers.</li>
          <li>We don&apos;t message parents ourselves. Coaches send messages from their own WhatsApp.</li>
        </ul>
        <h2>Where data is stored</h2>
        <p>
          Data is stored with our hosting providers, Supabase (database, in Mumbai, India) and Vercel (website hosting),
          only to run the service.
        </p>
        <h2>Deleting your data</h2>
        <p>
          Parents can ask their coach to remove a registration. Coaches can ask us to delete their account and all of its
          batches and registrations. Reach us on the <Link href="/contact">contact page</Link>.
        </p>
        <h2>Changes</h2>
        <p>If we change this policy we will update this page and the date above.</p>
      </Prose>
    </InfoPage>
  );
}
