import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { whatsappLink } from "@/lib/format";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  const hasAny = CONTACT.email || CONTACT.whatsapp;
  return (
    <InfoPage emoji="👋" title="Contact us" intro="Questions, feedback, or want to bring Society Kids to your society? We'd love to hear from you.">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {CONTACT.whatsapp && (
            <a href={whatsappLink("Hi Society Kids team! ", CONTACT.whatsapp)} target="_blank" rel="noreferrer" className="card block space-y-2 transition hover:-translate-y-0.5">
              <span className="grid size-12 place-items-center rounded-2xl bg-green-100 text-2xl">💬</span>
              <p className="font-display text-lg font-semibold">WhatsApp us</p>
              <p className="text-sm font-semibold text-green-700">+91 {CONTACT.whatsapp.replace(/(\d{5})(\d{5})/, "$1 $2")}</p>
              <p className="text-sm text-stone-600">The quickest way to reach us.</p>
            </a>
          )}
          {CONTACT.email && (
            <a href={`mailto:${CONTACT.email}`} className="card block space-y-2 transition hover:-translate-y-0.5">
              <span className="grid size-12 place-items-center rounded-2xl bg-amber-100 text-2xl">✉️</span>
              <p className="font-display text-lg font-semibold">Email us</p>
              <p className="text-sm font-semibold break-all text-brand-700">{CONTACT.email}</p>
            </a>
          )}
          {!hasAny && (
            <div className="card sm:col-span-2">
              <p className="font-display text-lg font-semibold">We&apos;re setting up our contact details</p>
              <p className="mt-1 text-sm text-stone-600">Check back soon. If you&apos;re a parent, your coach is the fastest way to get help with a registration.</p>
            </div>
          )}
        </div>
        <div className="card space-y-3">
          <p className="font-display text-lg font-semibold">Parents, a quick tip</p>
          <p className="text-sm text-stone-600">
            For anything about a class, such as timings, fees or a missed payment, please message your coach directly. You&apos;ll
            find a WhatsApp button on your registration page.
          </p>
          <p className="text-sm text-stone-600">
            Many questions are answered in our <Link href="/faq" className="link">FAQs</Link>.
          </p>
        </div>
      </div>
    </InfoPage>
  );
}
