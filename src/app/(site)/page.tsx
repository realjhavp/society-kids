import Link from "next/link";

const FEATURES = [
  { icon: "🔗", tint: "bg-brand-100", title: "One sign-up link", text: "Every batch or camp gets its own page with schedule, fee and seats left. Share it in the society group." },
  { icon: "✋", tint: "bg-amber-100", title: "Starts at 5 kids", text: "Not sure there's demand? Open an interest list. The batch starts on its own once enough kids join, and nobody pays until then." },
  { icon: "💸", tint: "bg-green-100", title: "100% of fees, straight to you", text: "Parents pay from any UPI app directly into your account. No payment gateway, no commission, ever." },
  { icon: "📅", tint: "bg-teal-100", title: "Monthly fees, sorted", text: "See who has paid this month at a glance and send a polite reminder in one tap." },
  { icon: "🙋", tint: "bg-sky-100", title: "One-tap attendance", text: "Tick off kids as they arrive. No registers, no spreadsheets." },
  { icon: "💬", tint: "bg-teal-100", title: "WhatsApp-ready messages", text: "Ready-made reminders and updates open straight in WhatsApp, to one parent or the whole group." },
  { icon: "🤝", tint: "bg-rose-100", title: "Your parents stay yours", text: "We're not a marketplace. We never list you next to other coaches or contact your parents. Nothing to install for them either." },
];

const ACTIVITIES = ["♟️ Chess", "💃 Dance", "🎨 Art", "⚽ Football", "🏊 Swimming", "🎵 Music", "🧘 Yoga", "🛼 Skating", "💻 Coding", "🥋 Karate", "🧮 Abacus", "🎭 Drama"];

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-amber-200/60 blur-3xl" />
        <div className="pointer-events-none absolute top-40 -left-24 size-72 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-4 pt-10 pb-14 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div className="space-y-5">
            <span className="badge bg-white px-3 py-1 text-brand-700 ring-1 ring-brand-200">🏡 For independent coaches who teach in societies</span>
            <h1 className="text-4xl leading-[1.1] font-bold sm:text-5xl">
              The free back office for <span className="text-brand-500">society coaches.</span>
            </h1>
            <p className="text-lg text-stone-600">
              Sign-ups, UPI fees, attendance and WhatsApp reminders in one place. <b className="text-stone-800">Your parents stay yours, and you keep 100% of your fees.</b>
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="btn-primary px-6 text-base">Get started free</Link>
              <Link href="/how-it-works" className="btn-secondary px-6 text-base">See how it works</Link>
            </div>
            <p className="text-sm text-stone-500">Free for coaches. No commission. Parents don&apos;t need to download anything.</p>
          </div>
          <PhonePreview />
        </div>
      </section>

      {/* Activities strip */}
      <section className="border-y border-orange-100 bg-white/70 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-2 px-4">
          {ACTIVITIES.map((a) => (
            <span key={a} className="rounded-full bg-cream px-3 py-1 text-sm font-bold text-stone-700 ring-1 ring-orange-100">{a}</span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-center text-3xl font-bold">Everything a society coach needs</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-stone-600">Built for the way independent coaches really run classes in apartment clubhouses and play areas.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card space-y-2">
              <span className={`grid size-12 place-items-center rounded-2xl text-2xl ${f.tint}`}>{f.icon}</span>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-stone-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Promise */}
      <section className="mx-auto max-w-5xl px-4 pb-14">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card space-y-3 bg-brand-50 ring-brand-200">
            <p className="text-sm font-bold uppercase tracking-wide text-brand-700">Society Kids</p>
            <ul className="space-y-2 text-stone-800">
              <li>✅ You keep 100% of every fee</li>
              <li>✅ Your parents, your WhatsApp, your brand</li>
              <li>✅ You set the fee, timings and batch size</li>
              <li>✅ Free to use</li>
            </ul>
          </div>
          <div className="card space-y-3">
            <p className="text-sm font-bold uppercase tracking-wide text-stone-500">Class marketplaces and academies</p>
            <ul className="space-y-2 text-stone-600">
              <li>➖ Take a cut of every fee</li>
              <li>➖ Own the parent relationship</li>
              <li>➖ List you next to other coaches</li>
              <li>➖ Decide pricing for you</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-5xl px-4 pb-14">
        <div className="rounded-[2rem] bg-teal-700 px-6 py-10 text-white sm:px-10">
          <h2 className="text-3xl font-bold">Up and running in 5 minutes</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {[
              ["Create a batch", "Add the activity, society, timings, fee and seats."],
              ["Share the link", "Post it in the society WhatsApp group. Use an interest list to start only when 5 kids join."],
              ["Collect & teach", "Parents pay you directly by UPI. You just coach."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-300 font-display text-lg font-bold text-stone-900">{i + 1}</span>
                <div>
                  <p className="font-display text-lg font-semibold">{t}</p>
                  <p className="text-sm text-teal-50/90">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="btn-sun mt-8">Read the full walkthrough →</Link>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 pb-6 text-center">
        <p className="text-5xl">🎉</p>
        <h2 className="mt-3 text-3xl font-bold">Ready for your next batch?</h2>
        <p className="mt-2 text-stone-600">Sign in with Google and create your first sign-up page in minutes.</p>
        <Link href="/login" className="btn-primary mt-6 px-8 text-base">Start free</Link>
      </section>
    </div>
  );
}

function PhonePreview() {
  return (
    <div className="relative mx-auto w-full max-w-xs">
      <div className="absolute -top-4 -left-6 rotate-[-8deg] rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg ring-1 ring-orange-100">✅ Aarav paid ₹1,500</div>
      <div className="absolute -right-4 bottom-16 z-10 rotate-[6deg] rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg ring-1 ring-orange-100">🎟️ 3 seats left</div>
      <div className="rounded-[2.5rem] bg-stone-900 p-3 shadow-2xl">
        <div className="space-y-3 rounded-[2rem] bg-cream p-4">
          <div className="rounded-3xl bg-gradient-to-br from-brand-400 to-amber-300 p-4 text-white">
            <p className="text-4xl">♟️</p>
            <p className="mt-2 font-display text-xl font-semibold">Chess for Beginners</p>
            <p className="text-sm text-white/90">by Coach Priya</p>
          </div>
          <ul className="space-y-1.5 rounded-2xl bg-white p-3 text-xs text-stone-700 ring-1 ring-orange-100">
            <li>🏢 Green Meadows, Clubhouse</li>
            <li>🗓️ Sat &amp; Sun, 5 to 6 pm</li>
            <li>👧 Ages 6 to 12</li>
            <li>💰 <b>₹1,500 / month</b></li>
          </ul>
          <div className="btn-primary w-full">Register and pay</div>
        </div>
      </div>
    </div>
  );
}
