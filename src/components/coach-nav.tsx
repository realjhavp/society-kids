"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const ITEMS = [
  { href: "/coach", label: "Batches", icon: "🏠", match: (p: string) => p === "/coach" || p.startsWith("/coach/programs/") && !p.endsWith("/new") },
  { href: "/coach/programs/new", label: "New", icon: "➕", match: (p: string) => p === "/coach/programs/new" },
  { href: "/coach/reminders", label: "Fees", icon: "💸", match: (p: string) => p.startsWith("/coach/reminders") },
  { href: "/coach/profile", label: "Profile", icon: "🙂", match: (p: string) => p.startsWith("/coach/profile") },
];

export function CoachTopNav() {
  return <Suspense fallback={<TopNav path="" />}><TopNavLive /></Suspense>;
}

function TopNavLive() {
  return <TopNav path={usePathname()} />;
}

function TopNav({ path }: { path: string }) {
  return (
    <nav className="hidden items-center gap-1 text-sm font-bold sm:flex">
      {ITEMS.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          className={`rounded-xl px-3 py-2 ${i.match(path) ? "bg-brand-100 text-brand-700" : "text-stone-600 hover:bg-orange-100/60"}`}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

export function CoachBottomNav() {
  return <Suspense fallback={<BottomNav path="" />}><BottomNavLive /></Suspense>;
}

function BottomNavLive() {
  return <BottomNav path={usePathname()} />;
}

function BottomNav({ path }: { path: string }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-orange-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {ITEMS.map((i) => {
          const on = i.match(path);
          return (
            <li key={i.href}>
              <Link href={i.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${on ? "text-brand-600" : "text-stone-500"}`}>
                <span className={`grid h-8 w-12 place-items-center rounded-full text-lg ${on ? "bg-brand-100" : ""}`}>{i.icon}</span>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
