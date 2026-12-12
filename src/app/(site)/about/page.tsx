import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, Prose } from "@/components/info-page";

export const metadata: Metadata = { title: "Why we built this" };

export default function About() {
  return (
    <InfoPage emoji="💡" title="Why we built this" intro="Independent coaches run great classes in society clubhouses every evening. They deserve a free back office, not a middleman.">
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
          The usual answer is to join a class marketplace or academy. They fill your batch, but they take a cut of every
          fee, own the relationship with your parents and often set the price for you. Many coaches would rather stay
          independent.
        </p>
        <p>
          So we built Society Kids as the <b>free back office for independent coaches who teach inside societies</b>. It
          handles the admin, but the parents stay yours and you keep 100% of your fees.
        </p>
        <h2>What we believe</h2>
        <ul>
          <li><b>Coaches keep every rupee.</b> Payments go directly to the coach over UPI. No commission.</li>
          <li><b>The parents belong to the coach.</b> We&apos;re not a marketplace and never contact parents ourselves.</li>
          <li><b>Start small, grow on demand.</b> Interest lists let a batch start only once enough kids join.</li>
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
