import clsx from "clsx";
import { Lock } from "lucide-react";
import { BookGlyph, ListenGlyph, NotesGlyph, WatchGlyph, type GlyphAccent } from "./Glyphs";
import { Link } from "react-router-dom";
import type { Teaching } from "../lib/types";
import { formatDate } from "./ui";

export const KIND_LABEL: Record<Teaching["kind"], string> = {
  audio: "Audio",
  video: "Video",
  study: "Study material",
  notes: "Notes",
};

export function KindIcon({ kind, size = 20, accent = "blue", className }: { kind: Teaching["kind"]; size?: number; accent?: GlyphAccent; className?: string }) {
  const Icon = kind === "audio" ? ListenGlyph : kind === "video" ? WatchGlyph : kind === "study" ? BookGlyph : NotesGlyph;
  return <Icon size={size} accent={accent} className={className} />;
}

/**
 * A message in a media list: type icon, title, speaker and series, date.
 * `dark` is for the media band on the home page.
 */
export function TeachingRow({ t, locked = false, dark = false, dense = false }: { t: Teaching; locked?: boolean; dark?: boolean; dense?: boolean }) {
  return (
    <Link
      to={locked ? "/account/sign-in" : `/teachings/${t.id}`}
      className={clsx(
        "group grid grid-cols-[2.5rem_1fr] items-center gap-x-4 px-3 transition-colors",
        dense ? "py-3" : "py-4 sm:grid-cols-[2.5rem_1fr_auto]",
        dark ? "hover:bg-white/5" : "hover:bg-paper",
      )}
    >
      <span
        className={clsx(
          "grid h-10 w-10 place-items-center rounded-ctl border transition-colors",
          dark ? "border-white/10 bg-white/5 text-white group-hover:border-white/30" : "border-ink/10 bg-white text-ink group-hover:border-blue/40",
        )}
      >
        <KindIcon kind={t.kind} size={22} accent={dark ? "sun" : "blue"} />
      </span>
      <span className="min-w-0">
        <span className={clsx("block truncate font-semibold leading-snug", dense ? "text-[15px]" : "text-[17px]", dark ? "text-white" : "text-ink")}>
          {t.title}
        </span>
        <span className={clsx("mt-0.5 block truncate text-sm", dark ? "text-white/55" : "text-muted")}>
          {t.speaker}
          {t.series ? `, ${t.series}` : ""}
          {dense && <span className="tabular-nums">{`, ${formatDate(t.date, { day: "numeric", month: "short" })}`}</span>}
        </span>
      </span>
      {!dense && (
        <span className="col-start-2 mt-1 flex items-center gap-3 text-sm text-muted sm:col-start-auto sm:mt-0">
          {(t.visibility === "members" || locked) && (
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" aria-hidden /> {locked ? "Sign in" : "Members"}
            </span>
          )}
          <span className="tabular-nums">{formatDate(t.date, { day: "numeric", month: "short", year: "numeric" })}</span>
        </span>
      )}
    </Link>
  );
}
