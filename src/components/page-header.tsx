import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// Quiet page title used at the top of coach screens.
export function PageHeader({
  icon,
  title,
  subtitle,
  back,
  eyebrow,
  children,
}: {
  icon: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  back?: { href: string; label: string };
  eyebrow?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-stone-200 pb-5">
      {back && (
        <Link href={back.href} className="back-link">
          <ChevronLeft className="size-4" /> {back.label}
        </Link>
      )}
      <div className={`flex items-center gap-3 ${back ? "mt-1" : ""}`}>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface text-2xl ring-1 ring-stone-200">{icon}</span>
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="text-2xl leading-tight text-balance sm:text-3xl">{title}</h1>
        </div>
      </div>
      {subtitle && <p className="mt-3 text-sm text-stone-600 sm:text-base">{subtitle}</p>}
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}
