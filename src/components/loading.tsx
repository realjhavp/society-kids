export function Loading() {
  return (
    <div className="space-y-3 pt-4" aria-busy="true">
      <div className="h-7 w-2/3 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
    </div>
  );
}
