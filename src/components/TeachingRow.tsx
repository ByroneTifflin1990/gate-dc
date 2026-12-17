import clsx from "clsx";
import { FileText, Headphones, Lock, NotebookPen, PlayCircle } from "lucide-react";
import { Link } from "react-router-dom";
import type { Teaching } from "../lib/types";
import { formatDate } from "./ui";

export const KIND_LABEL: Record<Teaching["kind"], string> = {
  audio: "Audio",
  video: "Video",
  study: "Study material",
  notes: "Notes",
};

export function KindIcon({ kind, className = "h-5 w-5" }: { kind: Teaching["kind"]; className?: string }) {
  const Icon = kind === "audio" ? Headphones : kind === "video" ? PlayCircle : kind === "study" ? NotebookPen : FileText;
  return <Icon className={className} aria-hidden />;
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
          "grid h-10 w-10 place-items-center rounded-ctl transition-colors",
          dark ? "bg-white/10 text-white group-hover:bg-blue" : "bg-blue-soft text-blue group-hover:bg-blue group-hover:text-white",
        )}
      >
        <KindIcon kind={t.kind} className="h-[18px] w-[18px]" />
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
