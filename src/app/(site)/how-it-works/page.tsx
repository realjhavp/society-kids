import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = { title: "How it works" };

const COACH = [
  { icon: "🔐", title: "Sign in with Google", text: "No passwords to remember. Add your WhatsApp number and UPI ID once so parents can reach and pay you." },
  { icon: "✏️", title: "Create a batch or camp", text: "Pick the activity, society, venue, timings, age group, fee (monthly or one-time) and number of seats." },
  { icon: "✋", title: "Optional: start with an interest list", text: "Not sure enough kids will join? Turn on “Start only when enough kids sign up” (5 by default). Parents join without paying, and the batch starts by itself once it fills." },
  { icon: "📣", title: "Share the sign-up link", text: "Tap “Share on WhatsApp” to post a ready-made message with the link in your society group." },
  { icon: "📋", title: "Watch sign-ups roll in", text: "Your roster fills up with each child, parent, flat number and phone. Seats close automatically when full." },
  { icon: "✅", title: "Confirm payments", text: "When a parent says they've paid, check your UPI app and tap “Paid”. Everyone's status is always up to date." },
  { icon: "🔔", title: "Remind and update", text: "Each month the Fees screen lists who still owes. One tap opens a polite WhatsApp reminder to that parent." },
  { icon: "🙋", title: "Take attendance", text: "Open today's attendance and tick each child as they arrive." },
];

const PARENT = [
  { icon: "👆", title: "Open the link", text: "Tap the link your coach shared. You'll see timings, venue, fee and seats left." },
  { icon: "📝", title: "Register your child", text: "Enter your child's name and age, your name, WhatsApp number and flat. No app or login needed." },
  { icon: "✋", title: "Waiting for more kids?", text: "Some batches start only once enough kids join. You'll see how many have signed up, and you won't pay until the batch is on." },
  { icon: "💳", title: "Pay by UPI", text: "Pay with GPay, PhonePe, Paytm or any UPI app, straight to the coach. Then tap “I've paid”." },
  { icon: "🔖", title: "Keep your link", text: "You get a private page to pay future months and see your fee history. Bookmark it." },
];

function Steps({ steps, color }: { steps: typeof COACH; color: string }) {
  return (
    <ol className="relative space-y-4 border-l-4 border-dashed border-orange-200 pl-6">
      {steps.map((s, i) => (
        <li key={s.title} className="card relative">
          <span className={`absolute top-5 -left-[2.65rem] grid size-8 place-items-center rounded-full font-display text-sm font-bold text-white ${color}`}>{i + 1}</span>
          <p className="font-display text-lg font-semibold">{s.icon} {s.title}</p>
          <p className="mt-1 text-sm text-stone-600">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorks() {
  return (
    <InfoPage emoji="🛠️" title="How it works" intro="Society Kids is the free back office for independent coaches. Sign-ups, fees and attendance live in one place, while the parents and every rupee stay with you.">
      <div className="space-y-12">
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold">For coaches</h2>
          <Steps steps={COACH} color="bg-brand-500" />
        </section>
        <section className="space-y-5">
          <h2 className="text-2xl font-semibold">For parents</h2>
          <Steps steps={PARENT} color="bg-teal-600" />
        </section>
        <div className="card bg-amber-50 text-center ring-amber-200">
          <p className="font-display text-xl font-semibold">Ready to try it?</p>
          <p className="mt-1 text-sm text-stone-600">It&apos;s free, and your first batch takes about five minutes.</p>
          <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/login" className="btn-primary">Start as a coach</Link>
            <Link href="/faq" className="btn-secondary">Read the FAQs</Link>
          </div>
        </div>
      </div>
    </InfoPage>
  );
}
