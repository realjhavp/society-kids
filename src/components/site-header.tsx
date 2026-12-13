import Link from "next/link";
import { Logo } from "./logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 print:hidden border-b border-stone-200/80 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav className="flex items-center gap-1 text-sm font-semibold text-stone-600">
          <Link href="/how-it-works" className="hidden rounded-xl px-3 py-2 hover:bg-stone-100/60 sm:block">How it works</Link>
          <Link href="/faq" className="hidden rounded-xl px-3 py-2 hover:bg-stone-100/60 sm:block">FAQs</Link>
          <Link href="/login" className="chip ml-1 sm:hidden">Coach login</Link>
          <Link href="/login" className="btn-primary ml-1 hidden px-4 py-2 sm:inline-flex">Coach login</Link>
        </nav>
      </div>
    </header>
  );
}
