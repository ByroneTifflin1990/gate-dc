import photo from "../assets/photos/hero-pastor.webp";

/**
 * The ring mark from the Gate DC logo: a circle left open at the upper right,
 * with lines running out through the opening. Drawn from the church's podium/screen
 * branding — swap in the official SVG when it's available.
 */
export function GateMark({ className, letter = true }: { className?: string; letter?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden fill="none" stroke="currentColor">
      <path d="M38.6 13.6A18 18 0 1 0 42 24" strokeWidth="3.4" strokeLinecap="round" />
      <g strokeWidth="2" strokeLinecap="round">
        <path d="M35.5 16.2h6.5" />
        <path d="M37.2 19.4h5" />
        <path d="M38.3 22.6h3.8" />
      </g>
      {letter && (
        <text x="22.5" y="30" textAnchor="middle" fontSize="17" fontWeight="700" fill="currentColor" stroke="none" fontFamily="inherit">
          G
        </text>
      )}
    </svg>
  );
}

export function Lockup({ tone = "ink" }: { tone?: "ink" | "white" }) {
  return (
    <span className={`flex items-center gap-2.5 ${tone === "white" ? "text-white" : "text-ink"}`}>
      <GateMark className="h-9 w-9 text-blue" />
      <span className="font-display leading-none">
        <span className="block text-[19px] font-extrabold tracking-brand">GATE</span>
        <span className="mt-1 block text-[9.5px] font-semibold tracking-[0.28em] opacity-70">DURBAN CENTRAL</span>
      </span>
    </span>
  );
}

/**
 * Hero signature: a circular photograph held inside the logo's open ring.
 * The ring draws itself on load and the lines slide out through the opening.
 */
export function Aperture({ src = photo, alt }: { src?: string; alt: string }) {
  // Ring geometry (viewBox 0..100): centre 50,50, r 46; opening from -62° to -8°.
  const r = 46;
  const a0 = (-8 * Math.PI) / 180;
  const a1 = (-62 * Math.PI) / 180;
  const p = (a: number) => [50 + r * Math.cos(a), 50 + r * Math.sin(a)].map((n) => n.toFixed(2)).join(" ");
  const lines = [
    { y: 18, x1: 77, x2: 88 },
    { y: 25, x1: 82.5, x2: 93 },
    { y: 32, x1: 86.5, x2: 96 },
  ];
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[520px]">
      <div className="absolute inset-[9%] overflow-hidden rounded-full bg-ink">
        <img src={src} alt={alt} className="aperture-photo h-full w-full object-cover" />
      </div>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible text-blue" aria-hidden>
        <path
          className="aperture-ring"
          pathLength={1000}
          d={`M ${p(a1)} A ${r} ${r} 0 1 0 ${p(a0)}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {lines.map((l, i) => (
          <line
            key={i}
            className="aperture-line"
            style={{ animationDelay: `${1.4 + i * 0.12}s` }}
            x1={l.x1}
            x2={l.x2}
            y1={l.y}
            y2={l.y}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  );
}

/** A quiet, static arc of the ring for inner page headers. */
export function RingArc({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden fill="none" stroke="currentColor">
      <path d="M160.4 42.5A88 88 0 1 0 188 100" strokeWidth="2" strokeLinecap="round" />
      <g strokeWidth="2" strokeLinecap="round">
        <path d="M150 52h40" />
        <path d="M158 66h32" />
        <path d="M164 80h24" />
      </g>
    </svg>
  );
}
