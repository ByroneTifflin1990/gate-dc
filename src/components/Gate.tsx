import { useEffect, useState } from "react";
import { church } from "../lib/church";

/**
 * The signature element: an arched gateway whose two doors open once on load,
 * letting light through. Pass `image` (a church photo) to show it behind the doors.
 */
export function Gate({ image }: { image?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 60);
    return () => clearTimeout(t);
  }, []);

  return (
    <figure
      className={`relative mx-auto aspect-[3/4] w-full max-w-[320px] sm:max-w-[420px] ${open ? "gate-open" : ""}`}
      aria-label="An arched gate opening onto morning light"
    >
      {/* Frame */}
      <div className="absolute -inset-3 rounded-arch border border-gold/40 sm:-inset-4" aria-hidden />
      <div className="absolute inset-0 overflow-hidden rounded-arch border border-gold/60 bg-ink-2">
        {/* What lies beyond the gate */}
        {image ? (
          <img src={image} alt="" className="gate-light absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div
            className="gate-light absolute inset-0"
            style={{
              background:
                "radial-gradient(130% 75% at 50% 72%, #F6E7B8 0%, #DDBB62 16%, #5E9590 42%, #2F5A7A 70%, #22416A 100%)",
            }}
          >
            {/* Horizon and sea */}
            <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-[#2b5f66] via-[#1C3150] to-[#13233A]" />
            <div className="absolute inset-x-0 bottom-[34%] h-px bg-gold-soft/80" />
            <div className="absolute bottom-[34%] left-1/2 h-[18%] w-[38%] -translate-x-1/2 rounded-t-full bg-gold-soft/25 blur-2xl" />
          </div>
        )}

        <blockquote className="absolute inset-x-6 bottom-8 text-center text-white sm:inset-x-10">
          <p className="font-display text-xl leading-snug drop-shadow sm:text-2xl">“{church.scripture.text}”</p>
          <footer className="mt-2 text-sm text-white/75">{church.scripture.ref}</footer>
        </blockquote>

        {/* Doors */}
        <div className="gate-door gate-door-left absolute inset-y-0 left-0 w-1/2 border-r border-gold/50 bg-ink-2" aria-hidden>
          <DoorPattern />
        </div>
        <div className="gate-door gate-door-right absolute inset-y-0 right-0 w-1/2 border-l border-gold/50 bg-ink-2" aria-hidden>
          <DoorPattern />
        </div>
      </div>
    </figure>
  );
}

function DoorPattern() {
  return (
    <div className="absolute inset-0 flex justify-evenly opacity-60">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-full w-px bg-gradient-to-b from-transparent via-gold/50 to-gold/20" />
      ))}
    </div>
  );
}
