export function Loading() {
  return (
    <div className="mx-auto w-full max-w-lg space-y-3 px-4 pt-6" aria-busy="true">
      <div className="h-8 w-2/3 animate-pulse rounded-2xl bg-orange-100" />
      <div className="h-28 animate-pulse rounded-3xl bg-orange-100/70" />
      <div className="h-28 animate-pulse rounded-3xl bg-orange-100/50" />
    </div>
  );
}
