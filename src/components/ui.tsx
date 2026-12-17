import clsx from "clsx";
import { ChevronRight, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { TONES, type Tone } from "../lib/tones";
import { GateMark } from "./Brand";

/* ---------- Page structure ---------- */

/**
 * Inner-page header: breadcrumb, title, intro and an optional photo.
 * The area colour appears once, as the thin rule at the top, so colour marks place without shouting.
 */
export function PageHeader({
  title,
  intro,
  image,
  imageAlt = "",
  tone = "ink",
  crumbs,
  children,
}: {
  title: string;
  intro?: ReactNode;
  image?: string;
  imageAlt?: string;
  tone?: Tone;
  crumbs?: { label: string; to?: string }[];
  children?: ReactNode;
}) {
  const t = TONES[tone];
  const trail = crumbs ?? [{ label: "Home", to: "/" }, { label: title }];
  return (
    <header className="relative border-b border-ink/10 bg-white">
      <div className={clsx("h-1 w-full", t.solid)} aria-hidden />
      <div className={clsx("wrap grid gap-10 pb-12 pt-8 sm:pb-16 sm:pt-10", image && "lg:grid-cols-12 lg:items-end")}>
        <div className={clsx(image && "lg:col-span-7")}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
              {trail.map((c, i) => (
                <li key={c.label} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden />}
                  {c.to ? (
                    <Link to={c.to} className="hover:text-ink">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-ink" aria-current="page">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="display mt-6 max-w-3xl text-[2.6rem] leading-[1.02] text-ink sm:text-[3.6rem]">{title}</h1>
          {intro && <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-muted">{intro}</p>}
          {children}
        </div>
        {image && (
          <div className="lg:col-span-5">
            <img src={image} alt={imageAlt} className="aspect-[4/3] w-full rounded-media object-cover" />
          </div>
        )}
      </div>
    </header>
  );
}

/** Section heading with an optional action aligned to the title's baseline. */
export function SectionHead({ title, intro, action, dark }: { title: string; intro?: ReactNode; action?: ReactNode; dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-2xl">
        <h2 className={clsx("display section-title", dark && "text-white")}>{title}</h2>
        {intro && <p className={clsx("mt-3 text-[17px] leading-relaxed", dark ? "text-white/70" : "text-muted")}>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

/** Text link used for "see all" style actions. */
export function MoreLink({ to, children, dark }: { to: string; children: ReactNode; dark?: boolean }) {
  return (
    <Link
      to={to}
      className={clsx(
        "group inline-flex items-center gap-1 text-[15px] font-semibold",
        dark ? "text-white hover:text-blue-light" : "text-blue hover:text-blue-deep",
      )}
    >
      {children}
      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** Segmented filter control. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: [T, string][];
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-ctl border border-ink/10 bg-white p-1">
      {options.map(([v, text]) => (
        <button
          key={v || "all"}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={clsx(
            "h-9 shrink-0 rounded-[7px] px-3.5 text-sm font-semibold transition-colors",
            value === v ? "bg-ink text-white" : "text-ink/70 hover:bg-paper hover:text-ink",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/* ---------- Feedback ---------- */

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 py-10 text-muted" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-ink/15 px-6 py-12 text-center">
      <GateMark letter={false} className="mx-auto mb-4 h-9 w-9 text-ink/25" />
      <p className="font-display text-lg text-ink">{title}</p>
      {children && <div className="mx-auto mt-1.5 max-w-md text-[15px] text-muted">{children}</div>}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p className="rounded-ctl border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800">{children}</p>;
}

type BadgeTone = "ink" | "blue" | "sea" | "muted" | "hibiscus" | "sun" | "lagoon";
const DOT: Record<BadgeTone, string> = {
  ink: "bg-ink",
  blue: "bg-blue",
  sea: "bg-sea",
  muted: "bg-muted",
  hibiscus: "bg-hibiscus",
  sun: "bg-sun",
  lagoon: "bg-lagoon",
};

/** Small status label: a coloured dot and text on a quiet background. */
export function Badge({ children, tone = "ink" }: { children: ReactNode; tone?: BadgeTone }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-ink/10 bg-white px-2 py-0.5 text-[13px] font-medium text-ink/80">
      <span className={clsx("h-1.5 w-1.5 rounded-full", DOT[tone])} aria-hidden />
      {children}
    </span>
  );
}

/* ---------- Helpers ---------- */

export function formatDate(d: string | number, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  const date = typeof d === "number" ? new Date(d) : new Date(`${d}T00:00:00`);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-ZA", opts);
}

export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (msg.includes("auth/invalid-credential") || msg.includes("auth/wrong-password"))
    return "That email and password don't match. Check them, or reset your password.";
  if (msg.includes("auth/email-already-in-use")) return "There's already an account with that email. Sign in instead.";
  if (msg.includes("auth/weak-password")) return "Use a password of at least 6 characters.";
  if (msg.includes("auth/popup-closed")) return "The Google window was closed before sign-in finished.";
  if (msg.includes("permission-denied") || msg.includes("Missing or insufficient permissions"))
    return "Your account doesn't have access to this yet. A pastor needs to approve it.";
  return msg.replace(/^Firebase: /, "");
}
