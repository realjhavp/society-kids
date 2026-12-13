import Link from "next/link";

export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="128" fill="#1f4e79" />
      <circle cx="388" cy="126" r="46" fill="#fcd34d" />
      <circle cx="210" cy="214" r="62" fill="#fff" />
      <path d="M106 410c0-58 47-104 104-104s104 46 104 104z" fill="#fff" />
      <circle cx="330" cy="262" r="44" fill="#dbe7f3" />
      <path d="M256 410c0-41 33-74 74-74s74 33 74 74z" fill="#dbe7f3" />
    </svg>
  );
}

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-2" aria-label="Society Kids home">
      <LogoMark className={`size-9 shrink-0 ${light ? "rounded-[10px] ring-2 ring-white/90" : ""}`} />
      <span className={`truncate font-display text-lg font-bold tracking-tight min-[380px]:text-xl ${light ? "text-white" : "text-stone-900"}`}>
        Society<span className={light ? "text-[#b8cfe6]" : "text-brand-500"}>Kids</span>
      </span>
    </Link>
  );
}
