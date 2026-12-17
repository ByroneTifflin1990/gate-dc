import clsx from "clsx";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { TONES, type Tone } from "../lib/tones";
import { GateMark, RingArc } from "./Brand";

export function PageHeader({
  title,
  intro,
  image,
  imageAlt = "",
  tone = "ink",
  children,
}: {
  title: string;
  intro?: ReactNode;
  image?: string;
  imageAlt?: string;
  tone?: Tone;
  children?: ReactNode;
}) {
  const t = TONES[tone];
  return (
    <header className={clsx("relative overflow-hidden border-b border-line", t.soft)}>
      <RingArc className={clsx("pointer-events-none absolute -top-16 right-[-6rem] hidden h-[30rem] w-[30rem] md:block xl:right-[2%]", t.arc)} />
      <div className={clsx("wrap relative grid items-end gap-10 pb-12 pt-14 sm:pb-14 sm:pt-20", image && "lg:grid-cols-[1.3fr_1fr]")}>
        <div>
          <h1 className="max-w-3xl text-[2.75rem] text-ink sm:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-prose text-lg text-muted">{intro}</p>}
          {children}
        </div>
        {image && (
          <div className="relative">
            <span className={clsx("absolute -bottom-3 -right-3 h-full w-full rounded-[2rem]", t.solid)} aria-hidden />
            <img src={image} alt={imageAlt} className="relative aspect-[4/3] w-full rounded-[2rem] object-cover lg:aspect-[5/4]" />
          </div>
        )}
      </div>
    </header>
  );
}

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
    <div className="rounded-2xl border border-dashed border-line bg-white/60 px-6 py-10 text-center">
      <GateMark letter={false} className="mx-auto mb-3 h-10 w-10 text-blue" />
      <p className="font-display text-xl font-semibold text-ink">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800">{children}</p>;
}

export function Badge({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "blue" | "sea" | "muted" | "hibiscus" | "sun" | "lagoon" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold",
        tone === "ink" && "bg-ink/10 text-ink",
        tone === "blue" && "bg-blue-soft text-blue-deep",
        tone === "sea" && "bg-sea-glass text-sea",
        tone === "muted" && "bg-line/60 text-muted",
        tone === "hibiscus" && TONES.hibiscus.chip,
        tone === "sun" && TONES.sun.chip,
        tone === "lagoon" && TONES.lagoon.chip,
      )}
    >
      {children}
    </span>
  );
}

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
