import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-6 pt-6">
      <div className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">For coaches in gated communities</p>
        <h1 className="text-3xl font-bold leading-tight">Run your kids&apos; batches and camps without the WhatsApp chaos.</h1>
        <p className="text-slate-600">
          Share one link in the society group. Parents register and pay by UPI. You see who has paid, mark attendance in
          one tap and send updates on WhatsApp.
        </p>
      </div>
      <Link href="/login" className="btn-primary w-full">Get started free</Link>
      <ul className="card space-y-3 text-sm text-slate-700">
        <li>✅ Sign-up page for each batch or camp, with seat limits</li>
        <li>💸 UPI payments straight to your account, no fees</li>
        <li>📋 Roster with paid and unpaid status</li>
        <li>🙋 One-tap attendance</li>
        <li>💬 Ready-made WhatsApp reminders and updates</li>
      </ul>
      <p className="text-center text-xs text-slate-400"><Link href="/privacy">Privacy policy</Link></p>
    </div>
  );
}
