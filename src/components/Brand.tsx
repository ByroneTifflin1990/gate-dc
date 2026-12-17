import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { INTRO_SKIP_EVENT, intro } from "../lib/intro";
import photo from "../assets/photos/hero-pastor.webp";

/*
 * The Gate DC logo, rebuilt as vectors from the official artwork (matches it to within a pixel at 800px).
 * Geometry, in a 760-unit box centred on 0,0: a ring of radius 338 and width 72, cut on the right by four
 * parallel slashes at 30°, leaving three dashes; the G is traced from the original.
 */
export const LOGO_G = "M-67,-88 L-81,-74 L-87,-66 L-97,-47 L-103,-28 L-106,-6 L-105,19 L-100,41 L-91,61 L-79,78 L-59,96 L-39,107 L-25,112 L1,117 L33,117 L55,114 L86,105 L100,98 L100,-18 L10,-18 L10,24 L51,24 L52,25 L52,64 L50,66 L40,69 L27,71 L10,71 L-5,68 L-19,62 L-26,57 L-36,47 L-44,33 L-49,15 L-49,-12 L-44,-30 L-35,-45 L-21,-58 L-2,-67 L9,-69 L23,-69 L41,-65 L56,-57 L66,-49 L98,-85 L98,-87 L85,-97 L67,-106 L47,-112 L28,-115 L0,-115 L-22,-111 L-48,-101Z";
export const SLASHES: [number, number][] = [
  [-27, 35.4],
  [57.6, 35.9],
  [143.2, 35.2],
  [228.3, 35.7],
];
// Bands (in the slash frame) that hold the three dashes.
export const DASHES: [number, number][] = [
  [8.4, 49.2],
  [93.5, 49.7],
  [178.4, 49.9],
];

const useSvgId = () => `gate${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

export function GateMark({ className, letter = true, title }: { className?: string; letter?: boolean; title?: string }) {
  const id = useSvgId();
  return (
    <svg viewBox="-380 -380 760 760" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800">
          <rect x="-400" y="-400" width="800" height="800" fill="#fff" />
          <g transform="rotate(-30)" fill="#000">
            {SLASHES.map(([y, h]) => (
              <rect key={y} x="100" y={y} width="400" height={h} />
            ))}
          </g>
        </mask>
      </defs>
      <circle r="338" fill="none" stroke="currentColor" strokeWidth="72" mask={`url(#${id})`} />
      {letter && <path d={LOGO_G} fill="currentColor" />}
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
 * Hero signature: a circular photograph held inside the Gate logo's ring.
 * The ring draws itself on load, then the three dashes arrive one after another.
 */
export function Aperture({ src = photo, alt }: { src?: string; alt: string }) {
  const id = useSvgId();
  // Hold the hero's own animation until the landing intro lifts. Set once at mount (and on skip)
  // so the animations never jump.
  const mounted = useRef(performance.now());
  const [delay, setDelay] = useState(() => Math.max(0, intro.endsAt - performance.now()));
  useEffect(() => {
    const onSkip = () => setDelay(Math.max(0, intro.endsAt - mounted.current));
    window.addEventListener(INTRO_SKIP_EVENT, onSkip);
    return () => window.removeEventListener(INTRO_SKIP_EVENT, onSkip);
  }, []);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[520px]" style={{ "--intro-delay": `${Math.round(delay)}ms` } as CSSProperties}>
      <div className="absolute inset-[12.6%] overflow-hidden rounded-full bg-ink">
        <img src={src} alt={alt} className="aperture-photo h-full w-full object-cover" />
      </div>
      <svg viewBox="-380 -380 760 760" className="absolute inset-0 h-full w-full text-blue" aria-hidden>
        <defs>
          {/* Everything except the slashed zone on the right */}
          <mask id={`${id}-ring`} maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800">
            <rect x="-400" y="-400" width="800" height="800" fill="#fff" />
            <rect x="100" y="-27" width="400" height="291" fill="#000" transform="rotate(-30)" />
          </mask>
          {DASHES.map(([y, h], i) => (
            <mask key={i} id={`${id}-d${i}`} maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800">
              <rect x="100" y={y} width="400" height={h} fill="#fff" transform="rotate(-30)" />
            </mask>
          ))}
        </defs>
        <g mask={`url(#${id}-ring)`}>
          <circle className="aperture-ring" pathLength={1000} r="338" fill="none" stroke="currentColor" strokeWidth="72" transform="rotate(32)" />
        </g>
        {DASHES.map((_, i) => (
          <g key={i} mask={`url(#${id}-d${i})`} className={["text-sun", "text-hibiscus", "text-lagoon"][i]}>
            <circle className="aperture-line" style={{ animationDelay: `calc(var(--intro-delay, 0s) + ${1.35 + i * 0.14}s)` }} r="338" fill="none" stroke="currentColor" strokeWidth="72" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** The ring alone, large and faint, for inner page headers. */
export function RingArc({ className }: { className?: string }) {
  return <GateMark letter={false} className={className} />;
}
