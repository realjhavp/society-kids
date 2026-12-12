export function Progress({ value, max, className = "" }: { value: number; max: number; className?: string }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className={`h-3 overflow-hidden rounded-full bg-white ring-1 ring-amber-200 ${className}`} role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-brand-500 transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}
