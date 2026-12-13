export function InfoPage({ title, intro, children }: { emoji?: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <section className="border-b border-stone-200/70 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:py-20">
          <h1 className="text-4xl text-balance sm:text-5xl">{title}</h1>
          {intro && <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-stone-600">{intro}</p>}
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-12">{children}</div>
    </div>
  );
}

export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-4 leading-relaxed text-stone-700 [&_a]:font-semibold [&_a]:text-link [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:text-stone-900 [&_li]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1">
      {children}
    </div>
  );
}
