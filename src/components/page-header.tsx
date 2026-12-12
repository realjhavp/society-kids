import Link from "next/link";

// Soft coloured header band used at the top of coach screens.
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
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-50 via-white to-amber-50 p-5 shadow-sm ring-1 ring-brand-100 sm:p-6">
      <div className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 size-40 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="dots pointer-events-none absolute inset-0 text-brand-300 opacity-30" />
      <div className="relative">
        {back && (
          <Link href={back.href} className="back-link">
            ← {back.label}
          </Link>
        )}
        <div className={`flex items-center gap-3 sm:gap-4 ${back ? "mt-2" : ""}`}>
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-pine-700 text-3xl shadow-md shadow-brand-900/20 ring-4 ring-white sm:size-16 sm:text-4xl">
            {icon}
          </span>
          <div className="min-w-0">
            {eyebrow && <p className="text-xs font-bold tracking-wide text-brand-700 uppercase">{eyebrow}</p>}
            <h1 className="text-2xl leading-tight font-bold text-balance sm:text-3xl">{title}</h1>
          </div>
        </div>
        {subtitle && <p className="mt-3 text-sm text-stone-600 sm:text-base">{subtitle}</p>}
        {children && <div className="mt-4">{children}</div>}
      </div>
    </section>
  );
}
