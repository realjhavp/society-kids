import Link from "next/link";
import { whatsappLink } from "@/lib/format";
import { CONTACT, INFO_LINKS } from "@/lib/site";
import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-pine-900 text-pine-100">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="col-span-2 space-y-3 sm:col-span-1">
          <div className="flex items-center gap-2">
            <LogoMark className="size-8" />
            <span className="font-display text-lg font-semibold text-white">Society<span className="text-brand-400">Kids</span></span>
          </div>
          <p className="max-w-xs text-sm text-pine-200">
            The free back office for independent coaches who teach inside societies. You keep your parents and 100% of your fees.
          </p>
          {CONTACT.email && (
            <a href={`mailto:${CONTACT.email}`} className="block py-1 text-sm font-bold text-brand-300 hover:text-white">✉️ {CONTACT.email}</a>
          )}
          {CONTACT.whatsapp && (
            <a href={whatsappLink("Hi Society Kids team! ", CONTACT.whatsapp)} target="_blank" rel="noreferrer" className="block py-1 text-sm font-bold text-green-400 hover:text-white">💬 WhatsApp +91 {CONTACT.whatsapp.replace(/(\d{5})(\d{5})/, "$1 $2")}</a>
          )}
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-pine-300">Learn</p>
          <ul className="space-y-1 text-sm">
            {INFO_LINKS.slice(0, 3).map((l) => (
              <li key={l.href}><Link href={l.href} className="inline-block py-1.5 hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-pine-300">Help</p>
          <ul className="space-y-1 text-sm">
            {INFO_LINKS.slice(3).map((l) => (
              <li key={l.href}><Link href={l.href} className="inline-block py-1.5 hover:text-white">{l.label}</Link></li>
            ))}
            <li><Link href="/login" className="inline-block py-1.5 hover:text-white">Coach login</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-pine-800">
        <p className="mx-auto max-w-5xl px-4 py-4 text-xs text-pine-300">
          © 2026 Society Kids · Made with 🧡 in Bengaluru
        </p>
      </div>
    </footer>
  );
}
