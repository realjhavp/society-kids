import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  HandCoins,
  Handshake,
  Link2,
  MessageCircle,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/logo";

const FEATURES = [
  { icon: Link2, title: "One sign-up link", text: "Every batch or camp gets its own page with schedule, fee and seats left. Share it in the society group." },
  { icon: UsersRound, title: "Starts at 5 kids", text: "Open an interest list. The batch starts on its own once enough kids join, and nobody pays until then." },
  { icon: Wallet, title: "100% of fees, straight to you", text: "Parents pay from any UPI app directly into your account. No gateway, no commission." },
  { icon: HandCoins, title: "Monthly fees, sorted", text: "See who has paid this month at a glance and send a polite reminder in one tap." },
  { icon: CalendarCheck, title: "One-tap attendance", text: "Tick off kids as they arrive. No registers, no spreadsheets." },
  { icon: MessageCircle, title: "WhatsApp-ready messages", text: "Reminders and updates open straight in WhatsApp, to one parent or the whole group." },
];

const ACTIVITIES = ["Chess", "Dance", "Art", "Football", "Swimming", "Music", "Yoga", "Skating", "Coding", "Karate", "Abacus", "Drama"];

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="border-b border-stone-200/70 bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.15fr_1fr] md:py-24">
          <div className="rise space-y-6">
            <span className="badge bg-brand-50 px-3 py-1 text-brand-700 ring-1 ring-brand-100">For coaches who teach inside societies</span>
            <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl">
              The free back office for <span className="text-brand-600">society coaches.</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-stone-600">
              Sign-ups, UPI fees, attendance and WhatsApp reminders in one calm place. Your parents stay yours, and you keep 100% of your fees.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="btn-primary px-6 text-base">
                Get started free <ArrowRight className="size-4" />
              </Link>
              <Link href="/how-it-works" className="btn-secondary px-6 text-base">See how it works</Link>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600">
              {["Free for coaches", "No commission", "Nothing for parents to install"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="size-4 text-brand-600" /> {t}</li>
              ))}
            </ul>
          </div>
          <PhonePreview />
        </div>
      </section>

      {/* Activities */}
      <section className="mx-auto max-w-6xl px-4 py-8" aria-label="Activities coaches run">
        <p className="text-center text-sm text-stone-500">
          Used for {ACTIVITIES.slice(0, -1).join(", ").toLowerCase()} and {ACTIVITIES.at(-1)!.toLowerCase()} classes
        </p>
      </section>

      {/* Before / after */}
      <section className="mx-auto max-w-5xl px-4 pt-10">
        <h2 className="reveal text-center text-3xl sm:text-4xl">Less admin. More coaching.</h2>
        <p className="reveal mx-auto mt-3 max-w-xl text-center text-stone-600">What running a batch in your society looks like, before and after.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="reveal card space-y-4 p-6">
            <p className="eyebrow">Before</p>
            <ul className="space-y-3 text-stone-600">
              {[
                "Names and numbers scattered across chats and a notebook",
                "“Did Aarav’s mom pay for December?”",
                "Awkward one-by-one fee reminders",
                "Starting a batch and hoping enough kids turn up",
              ].map((t) => (
                <li key={t} className="flex gap-3"><X className="mt-0.5 size-5 shrink-0 text-stone-400" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="reveal card space-y-4 p-6 ring-brand-200">
            <p className="eyebrow text-brand-700">With Society Kids</p>
            <ul className="space-y-3 text-stone-800">
              {[
                "One link: parents sign up themselves",
                "Paid, pending and unpaid at a glance",
                "Polite reminders ready in WhatsApp, one tap each",
                "The batch starts only once 5 kids join",
              ].map((t) => (
                <li key={t} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-brand-600" /> {t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-4 py-20">
        <h2 className="reveal text-center text-3xl sm:text-4xl">Everything a society coach needs</h2>
        <p className="reveal mx-auto mt-3 max-w-xl text-center text-stone-600">Built for the way independent coaches really run classes in clubhouses and play areas.</p>
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="reveal space-y-3">
              <span className="icon-tile"><f.icon className="size-5" /></span>
              <h3 className="text-lg">{f.title}</h3>
              <p className="text-sm leading-relaxed text-stone-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Promise */}
      <section className="border-y border-stone-200/70 bg-white py-20">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="reveal text-center text-3xl sm:text-4xl">Your batch. Your parents. Your money.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="reveal card space-y-4 p-6 ring-2 ring-brand-200">
              <p className="flex items-center gap-2 font-semibold"><LogoMark className="size-6" /> Society Kids</p>
              <ul className="space-y-3 text-stone-800">
                {["You keep 100% of every fee", "Your parents, your WhatsApp, your brand", "You set the fee, timings and batch size", "Free to use"].map((t) => (
                  <li key={t} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0 text-brand-600" /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="reveal card space-y-4 bg-stone-50 p-6 shadow-none">
              <p className="font-semibold text-stone-500">Class marketplaces and academies</p>
              <ul className="space-y-3 text-stone-600">
                {["Take a cut of every fee", "Own the parent relationship", "List you next to other coaches", "Decide pricing for you"].map((t) => (
                  <li key={t} className="flex gap-3"><X className="mt-0.5 size-5 shrink-0 text-stone-400" /> {t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-5xl px-4 py-20">
        <h2 className="reveal text-3xl sm:text-4xl">Up and running in 5 minutes</h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-3">
          {[
            ["Create a batch", "Add the activity, society, timings and fee."],
            ["Share the link", "Post it in the society WhatsApp group. Use an interest list to start only when 5 kids join."],
            ["Collect and teach", "Parents pay you directly by UPI. You just coach."],
          ].map(([t, d], i) => (
            <li key={t} className="reveal space-y-2 border-t-2 border-brand-600 pt-5">
              <p className="text-sm font-semibold text-brand-600">Step {i + 1}</p>
              <p className="text-lg font-semibold">{t}</p>
              <p className="text-sm leading-relaxed text-stone-600">{d}</p>
            </li>
          ))}
        </ol>
        <Link href="/how-it-works" className="link mt-10 inline-flex items-center gap-1">Read the full walkthrough <ArrowRight className="size-4" /></Link>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-4">
        <div className="reveal rounded-3xl bg-brand-50 px-6 py-14 text-center ring-1 ring-brand-100">
          <Handshake className="mx-auto size-8 text-brand-600" />
          <h2 className="mt-4 text-3xl sm:text-4xl">Ready for your next batch?</h2>
          <p className="mx-auto mt-3 max-w-md text-stone-600">Sign in with Google and create your first sign-up page in minutes. It&apos;s free.</p>
          <Link href="/login" className="btn-primary mt-7 px-8 text-base">Start free <ArrowRight className="size-4" /></Link>
        </div>
      </section>
    </div>
  );
}

function PhonePreview() {
  return (
    <div className="rise relative mx-auto w-full max-w-[19rem] [animation-delay:150ms]">
      <div className="absolute -top-5 -left-8 z-10 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-medium shadow-lg ring-1 ring-stone-200">
        <span className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white"><Check className="size-3.5" /></span>
        Aarav paid ₹1,500
      </div>
      <div className="rounded-[2.5rem] bg-white p-2.5 shadow-[0_30px_60px_-20px_rgba(16,24,40,0.25)] ring-1 ring-stone-200">
        <div className="space-y-3 rounded-[2rem] bg-cream p-4">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
            <p className="eyebrow">Regular batch · chess</p>
            <p className="mt-1.5 text-xl font-semibold">Chess for Beginners</p>
            <p className="text-sm text-stone-500">with Coach Priya</p>
            <p className="mt-3 text-lg font-semibold">₹1,500 <span className="text-sm font-normal text-stone-500">/ month</span></p>
          </div>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            {[["Where", "Green Meadows"], ["When", "Sat & Sun, 5 pm"], ["Ages", "6 to 12"], ["Seats", "3 left"]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white p-2.5 ring-1 ring-stone-200">
                <dt className="text-stone-500">{k}</dt>
                <dd className="font-semibold text-stone-800">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="btn-primary w-full">Register and pay</div>
        </div>
      </div>
    </div>
  );
}
