import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, Prose } from "@/components/info-page";

export const metadata: Metadata = { title: "Why we built this" };

export default function About() {
  return (
    <InfoPage emoji="💡" title="Why we built this" intro="Great classes happen in society clubhouses every evening. Running them shouldn't take a second job.">
      <Prose>
        <p>
          In gated communities across Bengaluru and other cities, some of the best kids&apos; classes happen right downstairs:
          chess in the clubhouse, dance in the party hall, football on the society turf, art camps in the summer holidays.
          Parents love it because it&apos;s safe and close. Coaches love it because the kids are all in one place.
        </p>
        <p>But behind every batch is a lot of admin:</p>
        <ul>
          <li>Sign-ups scattered across WhatsApp messages and Google Forms</li>
          <li>Screenshots of UPI payments to match against names every month</li>
          <li>Awkward reminders to parents who forgot to pay</li>
          <li>Paper registers for attendance</li>
        </ul>
        <p>
          Big class-booking apps are built for academies and gyms, and they often take a cut of every payment. We wanted
          something small and simple, made for a coach with a phone and a society WhatsApp group.
        </p>
        <h2>What we believe</h2>
        <ul>
          <li><b>Coaches keep every rupee.</b> Payments go directly to the coach over UPI.</li>
          <li><b>Parents shouldn&apos;t need another app.</b> A link and a short form is enough.</li>
          <li><b>WhatsApp is where communities talk.</b> So that&apos;s where updates and reminders go.</li>
          <li><b>Kids&apos; data is precious.</b> We collect only what the coach needs, and never sell it.</li>
        </ul>
        <p>
          Society Kids is new and growing. If you&apos;re a coach or a society committee member and want to try it, or you
          have ideas, we&apos;d love to hear from you on our <Link href="/contact">contact page</Link>.
        </p>
      </Prose>
    </InfoPage>
  );
}
