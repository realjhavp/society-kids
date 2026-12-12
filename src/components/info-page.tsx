import { SocietyScene } from "./society-scene";

export function InfoPage({ emoji, title, intro, children }: { emoji: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-brand-50 to-cream">
        <div className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="dots pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="relative mx-auto max-w-3xl px-4 pt-12 pb-28 text-center sm:pb-36">
          <span className="float inline-grid size-20 -rotate-6 place-items-center rounded-3xl bg-gradient-to-br from-brand-500 to-pine-700 text-5xl shadow-lg shadow-brand-900/25 ring-8 ring-white">{emoji}</span>
          <h1 className="mt-5 text-4xl font-bold text-balance sm:text-5xl">{title}</h1>
          {intro && <p className="mx-auto mt-3 max-w-xl text-lg text-stone-600">{intro}</p>}
        </div>
        <SocietyScene className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-80 sm:h-32" />
      </section>
      <div className="mx-auto max-w-3xl px-4 py-10">{children}</div>
    </div>
  );
}

export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-4 leading-relaxed text-stone-700 [&_a]:font-bold [&_a]:text-brand-600 [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-stone-900 [&_li]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1">
      {children}
    </div>
  );
}
