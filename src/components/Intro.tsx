import { useCallback, useEffect, useId, useState } from "react";
import { INTRO_SKIP_EVENT, intro } from "../lib/intro";
import { DASHES, LOGO_G } from "./Brand";

/*
 * Landing animation, shown once per browser session on the first page someone lands on.
 * The Gate logo builds itself on the brand blue (ring draws, dashes slide out, G appears,
 * wordmark settles), then the view zooms through the ring into the site.
 * Skippable by click, tap or Esc; never shown with reduced motion.
 */

const KEY = "gatedc-intro-seen";
const LENGTH_MS = 3100; // matches the CSS timeline in index.css
const HERO_START_MS = 2500; // when the blue has mostly lifted

/** Decide before the first render so the hero can hold its own animation until the intro ends. */
export function shouldPlayIntro(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* storage blocked: play it */
  }
  intro.endsAt = performance.now() + HERO_START_MS;
  return true;
}

export function Intro() {
  const [phase, setPhase] = useState<"playing" | "skipping" | "done">("playing");
  const id = `intro${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const finish = useCallback(() => setPhase("done"), []);

  const skip = useCallback(() => {
    setPhase((p) => (p === "playing" ? "skipping" : p));
    intro.endsAt = performance.now() + 200;
    window.dispatchEvent(new Event(INTRO_SKIP_EVENT));
    setTimeout(finish, 450);
  }, [finish]);

  useEffect(() => {
    const t = setTimeout(finish, LENGTH_MS);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish, skip]);

  // Lock page scrolling only while the intro is on screen, and always release it when it ends.
  useEffect(() => {
    if (phase === "done") return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div className={`intro ${phase === "skipping" ? "intro-skip" : ""}`} onClick={skip} role="presentation">
      <div className="intro-stage" aria-hidden>
        <div className="intro-zoom">
          <svg viewBox="-380 -380 760 760" className="intro-mark">
            <defs>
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
              <circle className="intro-ring" pathLength={1000} r="338" fill="none" stroke="currentColor" strokeWidth="72" transform="rotate(32)" />
            </g>
            {DASHES.map((_, i) => (
              <g key={i} mask={`url(#${id}-d${i})`}>
                <circle className="intro-dash" style={{ animationDelay: `${0.95 + i * 0.12}s` }} r="338" fill="none" stroke="currentColor" strokeWidth="72" />
              </g>
            ))}
            <path className="intro-g" d={LOGO_G} fill="currentColor" />
          </svg>
        </div>
        <p className="intro-word">
          <span className="intro-gate">GATE</span>
          <span className="intro-dc">DURBAN CENTRAL</span>
        </p>
      </div>
      <button
        type="button"
        className="intro-skipbtn"
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
