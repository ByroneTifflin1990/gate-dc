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

export function TeachingRow({ t, locked }: { t: Teaching; locked: boolean }) {
  return (
    <Link
      to={locked ? "/account/sign-in" : `/teachings/${t.id}`}
      className="group grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-1 py-5 sm:grid-cols-[9rem_auto_1fr_auto] sm:items-center"
    >
      <span className="col-span-2 text-sm text-muted sm:col-span-1 sm:text-[15px]">
        {formatDate(t.date, { day: "numeric", month: "short", year: "numeric" })}
      </span>
      <span className="mt-0.5 text-blue sm:mt-0">
        <KindIcon kind={t.kind} />
      </span>
      <span>
        <span className="block font-display text-xl leading-snug text-ink group-hover:text-blue">{t.title}</span>
        <span className="text-[15px] text-muted">
          {t.speaker}
          {t.series ? `, ${t.series}` : ""}
        </span>
      </span>
      {(t.visibility === "members" || locked) && (
        <span className="col-start-2 inline-flex items-center gap-1 text-sm text-muted sm:col-start-auto">
          <Lock className="h-4 w-4" aria-hidden /> {locked ? "Sign in to open" : "Members"}
        </span>
      )}
    </Link>
  );
}
