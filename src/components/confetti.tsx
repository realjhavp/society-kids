// A short CSS-only confetti burst. Decorative; hidden from screen readers and reduced-motion users.
const COLORS = ["#368727", "#fcd34d", "#f97316", "#0e67a9", "#ec4899", "#4b9a37"];

export function Confetti() {
  return (
    <div className="confetti pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 24 }).map((_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 8) * 0.08}s`,
            animationDuration: `${1.6 + (i % 5) * 0.25}s`,
            transform: `rotate(${i * 29}deg)`,
          }}
        />
      ))}
    </div>
  );
}
