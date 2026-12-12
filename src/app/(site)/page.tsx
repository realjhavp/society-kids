import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { SocietyScene } from "@/components/society-scene";

const FEATURES = [
  { icon: "🔗", tint: "bg-brand-100", title: "One sign-up link", text: "Every batch or camp gets its own page with schedule, fee and seats left. Share it in the society group." },
  { icon: "✋", tint: "bg-amber-100", title: "Starts at 5 kids", text: "Not sure there's demand? Open an interest list. The batch starts on its own once enough kids join, and nobody pays until then." },
  { icon: "💸", tint: "bg-green-100", title: "100% of fees, straight to you", text: "Parents pay from any UPI app directly into your account. No payment gateway, no commission, ever." },
  { icon: "📅", tint: "bg-pine-100", title: "Monthly fees, sorted", text: "See who has paid this month at a glance and send a polite reminder in one tap." },
  { icon: "🙋", tint: "bg-sky-100", title: "One-tap attendance", text: "Tick off kids as they arrive. No registers, no spreadsheets." },
  { icon: "💬", tint: "bg-pine-100", title: "WhatsApp-ready messages", text: "Ready-made reminders and updates open straight in WhatsApp, to one parent or the whole group." },
  { icon: "🤝", tint: "bg-rose-100", title: "Your parents stay yours", text: "We're not a marketplace. We never list you next to other coaches or contact your parents. Nothing to install for them either." },
];

const ACTIVITIES = ["♟️ Chess", "💃 Dance", "🎨 Art", "⚽ Football", "🏊 Swimming", "🎵 Music", "🧘 Yoga", "🛼 Skating", "💻 Coding", "🥋 Karate", "🧮 Abacus", "🎭 Drama"];

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-brand-50 via-cream to-cream">
        <div className="dots pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-amber-200/60 blur-3xl" />
        <div className="pointer-events-none absolute top-40 -left-24 size-72 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-4 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div className="rise space-y-5">
            <span className="badge bg-white px-3 py-1 text-brand-700 shadow-sm ring-1 ring-brand-200">🏡 For independent coaches who teach in societies</span>
            <h1 className="text-4xl leading-[1.08] font-bold sm:text-5xl lg:text-6xl">
              The free back office for{" "}
              <span className="relative inline-block text-brand-600">
                society coaches.
                <svg viewBox="0 0 300 16" className="absolute -bottom-2 left-0 w-full" aria-hidden="true">
                  <path d="M4 11 Q 75 2 150 9 T 296 7" fill="none" stroke="#fcd34d" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="text-lg text-stone-600">
              Sign-ups, UPI fees, attendance and WhatsApp reminders in one place. <b className="text-stone-800">Your parents stay yours, and you keep 100% of your fees.</b>
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="btn-primary px-6 text-base">Get started free →</Link>
              <Link href="/how-it-works" className="btn-secondary px-6 text-base">See how it works</Link>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-stone-600">
              <li>✓ Free for coaches</li>
              <li>✓ No commission</li>
              <li>✓ Nothing for parents to install</li>
            </ul>
          </div>
          <PhonePreview />
        </div>
        <SocietyScene className="relative mt-6 h-28 w-full overflow-visible sm:h-40 md:h-52" />
      </section>

      {/* Activities marquee */}
      <section className="border-b border-stone-200 bg-white py-4" aria-label="Activities coaches run">
        <div className="flex w-max marquee gap-2 hover:[animation-play-state:paused]">
          {[...ACTIVITIES, ...ACTIVITIES].map((a, i) => (
            <span key={i} className="rounded-full bg-cream px-4 py-1.5 text-sm font-bold whitespace-nowrap text-stone-700 ring-1 ring-stone-200">{a}</span>
          ))}
        </div>
      </section>

      {/* Before / after */}
      <section className="mx-auto max-w-5xl px-4 pt-16">
        <h2 className="reveal text-center text-3xl font-bold sm:text-4xl">Less admin. More coaching.</h2>
        <p className="reveal mx-auto mt-2 max-w-xl text-center text-stone-600">What running a batch in your society looks like, before and after.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="reveal card space-y-3 bg-stone-50">
            <p className="text-sm font-bold uppercase tracking-wide text-stone-500">😩 Before</p>
            <ul className="space-y-2.5 text-stone-600">
              <li>📒 Names and phone numbers scattered across chats and a notebook</li>
              <li>🤔 &quot;Did Aarav&apos;s mom pay for December?&quot;</li>
              <li>😬 Awkward one-by-one fee reminders</li>
              <li>🤷 Starting a batch and hoping enough kids turn up</li>
            </ul>
          </div>
          <div className="reveal card space-y-3 bg-brand-50 ring-brand-200">
            <p className="text-sm font-bold uppercase tracking-wide text-brand-700">😄 With Society Kids</p>
            <ul className="space-y-2.5 text-stone-800">
              <li>🔗 One link: parents sign up themselves</li>
              <li>✅ Paid, pending and unpaid at a glance</li>
              <li>💬 Polite reminders ready in WhatsApp, one tap each</li>
              <li>✋ The batch starts only once 5 kids join</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="reveal text-center text-3xl font-bold sm:text-4xl">Everything a society coach needs</h2>
        <p className="reveal mx-auto mt-2 max-w-xl text-center text-stone-600">Built for the way independent coaches really run classes in apartment clubhouses and play areas.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={`reveal card group space-y-2 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${i === FEATURES.length - 1 ? "sm:col-span-2 lg:col-span-3 lg:flex lg:items-center lg:gap-5 lg:space-y-0 bg-gradient-to-r from-white to-brand-50" : ""}`}
            >
              <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-2xl transition group-hover:scale-110 group-hover:rotate-6 ${f.tint}`}>{f.icon}</span>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-stone-600">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Promise */}
      <section className="relative bg-white py-16">
        <div className="dots pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-5xl px-4">
          <h2 className="reveal text-center text-3xl font-bold sm:text-4xl">Your batch. Your parents. Your money.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="reveal card space-y-3 bg-brand-50 ring-2 ring-brand-300">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-700"><LogoMark className="size-6" /> Society Kids</p>
              <ul className="space-y-2 text-stone-800">
                <li>✅ You keep 100% of every fee</li>
                <li>✅ Your parents, your WhatsApp, your brand</li>
                <li>✅ You set the fee, timings and batch size</li>
                <li>✅ Free to use</li>
              </ul>
            </div>
            <div className="reveal card space-y-3">
              <p className="text-sm font-bold uppercase tracking-wide text-stone-500">Class marketplaces and academies</p>
              <ul className="space-y-2 text-stone-600">
                <li>➖ Take a cut of every fee</li>
                <li>➖ Own the parent relationship</li>
                <li>➖ List you next to other coaches</li>
                <li>➖ Decide pricing for you</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="reveal relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pine-700 to-pine-900 px-6 py-10 text-white shadow-xl sm:px-10">
          <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-brand-500/30 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 size-56 rounded-full bg-amber-300/20 blur-2xl" />
          <h2 className="relative text-3xl font-bold sm:text-4xl">Up and running in 5 minutes</h2>
          <ol className="relative mt-8 grid gap-6 sm:grid-cols-3">
            {[
              ["Create a batch", "Add the activity, society, timings, fee and seats.", "📝"],
              ["Share the link", "Post it in the society WhatsApp group. Use an interest list to start only when 5 kids join.", "📲"],
              ["Collect & teach", "Parents pay you directly by UPI. You just coach.", "🏆"],
            ].map(([t, d, e], i) => (
              <li key={t} className="rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-300 font-display text-lg font-bold text-stone-900">{i + 1}</span>
                  <span className="text-2xl">{e}</span>
                </div>
                <p className="mt-3 font-display text-lg font-semibold">{t}</p>
                <p className="mt-1 text-sm text-pine-50/90">{d}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="btn-sun relative mt-8">Read the full walkthrough →</Link>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-4">
        <div className="reveal relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-amber-50 to-brand-50 px-6 pt-12 text-center ring-1 ring-brand-200">
          <p className="float text-5xl">🎉</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Ready for your next batch?</h2>
          <p className="mx-auto mt-2 max-w-md text-stone-600">Sign in with Google and create your first sign-up page in minutes. It&apos;s free.</p>
          <Link href="/login" className="btn-primary mt-6 px-8 text-base">Start free →</Link>
          <SocietyScene className="mt-8 h-24 w-full sm:h-36" />
        </div>
      </section>
    </div>
  );
}

function PhonePreview() {
  return (
    <div className="rise relative mx-auto w-full max-w-xs [animation-delay:150ms]">
      <div className="float absolute -top-4 -left-6 z-10 rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg ring-1 ring-stone-200 [--r:-8deg]">✅ Aarav paid ₹1,500</div>
      <div className="float absolute -right-4 bottom-16 z-10 rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg ring-1 ring-stone-200 [--r:6deg] [animation-delay:1.2s]">🎟️ 3 seats left</div>
      <div className="float absolute top-12 -right-10 z-10 hidden rounded-2xl bg-green-500 px-3 py-2 text-sm font-bold text-white shadow-lg sm:block [--r:-4deg] [animation-delay:2.4s]">💬 Reminder sent</div>
      <div className="rotate-2 rounded-[2.5rem] bg-stone-900 p-3 shadow-2xl shadow-brand-900/30 transition duration-500 hover:rotate-0">
        <div className="space-y-3 rounded-[2rem] bg-cream p-4">
          <div className="rounded-3xl bg-gradient-to-br from-brand-400 to-amber-300 p-4 text-white">
            <p className="text-4xl">♟️</p>
            <p className="mt-2 font-display text-xl font-semibold">Chess for Beginners</p>
            <p className="text-sm text-white/90">by Coach Priya</p>
          </div>
          <ul className="space-y-1.5 rounded-2xl bg-white p-3 text-xs text-stone-700 ring-1 ring-stone-200">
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
