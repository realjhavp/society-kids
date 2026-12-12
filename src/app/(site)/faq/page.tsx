import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "FAQs" };

const GROUPS: { title: string; items: [string, React.ReactNode][] }[] = [
  {
    title: "For coaches",
    items: [
      ["How much does Society Kids cost?", "It's free for coaches right now. We don't take any cut of your fees."],
      ["How do I get paid?", "Parents pay straight into your UPI ID from any UPI app. The money never passes through us."],
      ["How do I know a parent has paid?", "Parents tap “I've paid” after paying. You check your UPI app and tap “Paid” to confirm. You can also mark cash payments as paid."],
      ["Can I run monthly classes and one-off camps?", "Yes. Choose a monthly fee with a due date for regular batches, or a one-time fee for camps and workshops."],
      ["Can I limit the number of seats?", "Yes. Set the number of seats and the sign-up page shows how many are left. It stops taking sign-ups when full."],
      ["Do reminders go out automatically?", "Not yet. The Fees screen lists everyone who owes for the month, and one tap opens a ready-made WhatsApp reminder for each parent."],
      ["Can I run batches in more than one society?", "Yes. Create a separate batch for each society or time slot, each with its own link."],
    ],
  },
  {
    title: "For parents",
    items: [
      ["Do I need to download an app or create an account?", "No. Just open the link your coach shared and fill in a short form."],
      ["How do I pay?", "Tap “Pay with any UPI app” to open GPay, PhonePe, Paytm or your bank's app, or scan the QR code. You pay the coach directly."],
      ["How do I pay next month's fee?", "After registering you get a private link. Open it any time to pay the next month and see your fee history. Your coach can also send it to you on WhatsApp."],
      ["I lost my link. What do I do?", "Message your coach. They can send it to you again."],
      ["Who can see my child's details?", <>Only your child&apos;s coach. Read our <Link href="/privacy">privacy policy</Link> for details.</>],
    ],
  },
];

export default function Faq() {
  return (
    <InfoPage emoji="🤔" title="Frequently asked questions" intro="Quick answers for coaches and parents.">
      <div className="space-y-10">
        {GROUPS.map((g) => (
          <section key={g.title} className="space-y-3">
            <h2 className="text-2xl font-semibold">{g.title}</h2>
            {g.items.map(([q, a]) => (
              <details key={q} className="card group p-0 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 font-bold">
                  {q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700 transition group-open:rotate-45">+</span>
                </summary>
                <div className="px-5 pb-5 text-stone-600 [&_a]:font-bold [&_a]:text-brand-600">{a}</div>
              </details>
            ))}
          </section>
        ))}
        <p className="text-center text-stone-600">
          Still have a question? <Link href="/contact" className="link">Contact us</Link>
        </p>
      </div>
    </InfoPage>
  );
}
