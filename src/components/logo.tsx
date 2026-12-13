import Link from "next/link";

export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="128" fill="var(--color-brand-600)" />
      <circle cx="388" cy="126" r="46" fill="#fcd34d" />
      <circle cx="210" cy="214" r="62" fill="#fff" />
      <path d="M106 410c0-58 47-104 104-104s104 46 104 104z" fill="#fff" />
      <circle cx="330" cy="262" r="44" fill="var(--color-brand-100)" />
      <path d="M256 410c0-41 33-74 74-74s74 33 74 74z" fill="var(--color-brand-100)" />
    </svg>
  );
}

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2" aria-label="Society Kids home">
      <LogoMark className={`size-9 ${light ? "rounded-[10px] ring-2 ring-white/90" : ""}`} />
      <span className={`font-display text-xl font-bold tracking-tight ${light ? "text-white" : "text-stone-900"}`}>
        Society<span className={light ? "text-brand-200" : "text-brand-500"}>Kids</span>
      </span>
    </Link>
  );
}
