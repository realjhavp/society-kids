import Link from "next/link";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { CoachBottomNav, CoachTopNav } from "@/components/coach-nav";
import { INFO_LINKS } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";

export default function CoachLayout({ children }: LayoutProps<"/coach">) {
  return (
    <>
      <header className="sticky top-0 z-30 band shadow-sm">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
          <Logo href="/coach" light />
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <CoachTopNav />
            <ThemeToggle />
            <form action="/auth/signout" method="post">
              <button type="submit" aria-label="Sign out" className="flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold text-white/85 hover:bg-white/10 sm:px-3">
                <LogOut aria-hidden="true" className="size-5 sm:hidden" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">{children}</main>
      <footer className="border-t border-stone-200 pb-24 sm:pb-0">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-5 text-xs text-stone-500">
          <span>© 2026 Society Kids</span>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            {INFO_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="py-1.5 hover:text-brand-700">{l.label}</Link>
            ))}
          </nav>
        </div>
      </footer>
      <CoachBottomNav />
    </>
  );
}
