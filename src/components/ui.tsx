import clsx from "clsx";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export function ArchMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className} fill="none" stroke="currentColor">
      <path d="M7 29V15a9 9 0 0 1 18 0v14" strokeWidth="2.6" />
      <path d="M16 29V9.5" strokeWidth="1.6" />
    </svg>
  );
}

export function PageHeader({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="bg-ink text-white">
      <div className="wrap pb-12 pt-14 sm:pb-16 sm:pt-20">
        <h1 className="max-w-3xl text-4xl sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-prose text-lg text-white/75">{intro}</p>}
        {children}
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
      <ArchMark className="mx-auto mb-3 h-8 w-8 text-gold" />
      <p className="font-display text-xl text-ink">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800">{children}</p>;
}

export function Badge({ children, tone = "ink" }: { children: ReactNode; tone?: "ink" | "gold" | "sea" | "muted" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold",
        tone === "ink" && "bg-ink/10 text-ink",
        tone === "gold" && "bg-gold-soft text-ink",
        tone === "sea" && "bg-sea-soft text-sea",
        tone === "muted" && "bg-line/60 text-muted",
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
