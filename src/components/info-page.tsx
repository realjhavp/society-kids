export function InfoPage({ emoji, title, intro, children }: { emoji: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-orange-100 bg-gradient-to-b from-brand-50 to-cream">
        <div className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-4 py-12 text-center">
          <p className="text-5xl">{emoji}</p>
          <h1 className="mt-3 text-4xl font-bold">{title}</h1>
          {intro && <p className="mx-auto mt-3 max-w-xl text-lg text-stone-600">{intro}</p>}
        </div>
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
