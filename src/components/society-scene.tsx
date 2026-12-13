// Decorative illustration: apartment towers, trees and a play area. Purely visual.
export function SocietyScene({ className = "" }: { className?: string }) {
  const towers = [
    { x: 40, w: 90, h: 170, c: "var(--color-brand-200)" },
    { x: 140, w: 70, h: 230, c: "var(--color-brand-300)" },
    { x: 220, w: 100, h: 190, c: "var(--color-brand-100)" },
    { x: 560, w: 100, h: 210, c: "var(--color-brand-200)" },
    { x: 670, w: 80, h: 250, c: "var(--color-brand-300)" },
    { x: 760, w: 90, h: 180, c: "var(--color-brand-100)" },
  ];
  const ground = 300;
  return (
    <svg viewBox="0 0 900 340" className={className} aria-hidden="true" preserveAspectRatio="xMidYMax meet" overflow="visible">
      <circle cx="450" cy="120" r="70" fill="#fde68a" opacity="0.7" />
      {towers.map((t) => (
        <g key={t.x}>
          <rect x={t.x} y={ground - t.h} width={t.w} height={t.h} rx="10" fill={t.c} />
          {Array.from({ length: Math.floor((t.h - 30) / 34) }).map((_, r) =>
            Array.from({ length: Math.floor((t.w - 16) / 24) }).map((_, c) => (
              <rect
                key={`${r}-${c}`}
                x={t.x + 12 + c * 24}
                y={ground - t.h + 18 + r * 34}
                width="12"
                height="16"
                rx="3"
                fill={(r + c + t.x) % 5 === 0 ? "#fcd34d" : "#ffffff"}
                opacity={(r + c + t.x) % 5 === 0 ? 0.95 : 0.75}
              />
            )),
          )}
        </g>
      ))}
      {/* trees */}
      {[350, 395, 510, 535].map((x, i) => (
        <g key={x}>
          <rect x={x - 3} y={ground - 30} width="6" height="30" fill="#7c5c3b" />
          <circle cx={x} cy={ground - 42} r={i % 2 ? 18 : 22} fill={i % 2 ? "var(--color-brand-500)" : "var(--color-brand-600)"} />
        </g>
      ))}
      {/* slide and swing */}
      <path d="M420 300 L440 240 L470 240 L500 300" fill="none" stroke="var(--color-pine-700)" strokeWidth="5" strokeLinecap="round" />
      <path d="M440 240 L432 300" stroke="var(--color-pine-700)" strokeWidth="5" strokeLinecap="round" />
      <path d="M470 240 Q490 270 500 300" fill="none" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" />
      {/* kids */}
      <g fill="var(--color-pine-700)">
        <circle cx="455" cy="222" r="8" />
        <rect x="449" y="230" width="12" height="16" rx="5" />
      </g>
      <g fill="#ea580c">
        <circle cx="380" cy="262" r="8" />
        <rect x="374" y="270" width="12" height="18" rx="5" />
      </g>
      <g fill="#2563eb">
        <circle cx="540" cy="266" r="7" />
        <rect x="535" y="273" width="10" height="15" rx="4" />
      </g>
      <circle cx="560" cy="290" r="9" fill="#fff" stroke="#1c1917" strokeWidth="2" />
      <rect x="-3000" y={ground} width="6900" height="40" fill="var(--color-brand-200)" />
      <rect x="-3000" y={ground} width="6900" height="6" fill="var(--color-brand-300)" />
    </svg>
  );
}
