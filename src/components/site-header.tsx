import Link from "next/link";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 print:hidden band shadow-sm">
      <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
        <Logo light />
        <nav aria-label="Main" className="flex shrink-0 items-center gap-1 text-[15px] font-bold text-white">
          <Link href="/how-it-works" className="hidden rounded-xl px-3 py-2 hover:bg-white/10 sm:block">How it works</Link>
          <Link href="/faq" className="hidden rounded-xl px-3 py-2 hover:bg-white/10 sm:block">FAQs</Link>
          <ThemeToggle className="ml-1" />
          <Link href="/login" className="btn ml-1 min-h-10 whitespace-nowrap bg-white/15 px-3 py-2 text-white ring-1 ring-white/40 sm:hidden">Log in</Link>
          <Link href="/login" className="btn-sun ml-1 hidden px-4 py-2 sm:inline-flex">Coach login</Link>
        </nav>
      </div>
    </header>
  );
}
