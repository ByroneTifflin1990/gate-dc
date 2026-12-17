import { Play } from "lucide-react";
import clsx from "clsx";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { embed, thumb } from "../lib/youtube";
import { formatDate } from "./ui";

export interface PlayerHandle {
  /** Jump to a moment in the video and play from there. */
  seek: (seconds: number) => void;
}

/** Loads the YouTube player only when someone presses play. */
export const VideoPlayer = forwardRef<PlayerHandle, { id: string; title: string; className?: string }>(function VideoPlayer(
  { id, title, className },
  ref,
) {
  const [start, setStart] = useState<number | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useImperativeHandle(ref, () => ({
    seek(seconds) {
      const win = frame.current?.contentWindow;
      if (start === null || !win) {
        setStart(Math.floor(seconds));
        return;
      }
      const send = (func: string, args: unknown[] = []) => win.postMessage(JSON.stringify({ event: "command", func, args }), "*");
      send("seekTo", [seconds, true]);
      send("playVideo");
    },
  }));

  return (
    <div className={clsx("relative aspect-video w-full overflow-hidden rounded-card bg-ink", className)}>
      {start !== null ? (
        <iframe
          ref={frame}
          className="absolute inset-0 h-full w-full"
          src={`${embed(id)}&autoplay=1&enablejsapi=1&start=${start}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button onClick={() => setStart(0)} className="group absolute inset-0" aria-label={`Play ${title}`}>
          <img src={thumb(id)} alt="" className="h-full w-full object-cover opacity-90" loading="lazy" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-blue text-white shadow-lg transition-transform group-hover:scale-105">
            <Play className="ml-1 h-8 w-8 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
});

export function VideoTile({
  id,
  title,
  date,
  speaker,
  series,
  duration,
  onSelect,
  active,
}: {
  id: string;
  title: string;
  date?: string;
  speaker?: string;
  series?: string;
  duration?: string;
  onSelect: () => void;
  active?: boolean;
}) {
  return (
    <button onClick={onSelect} className="group flex flex-col self-start text-left" aria-current={active ? "true" : undefined}>
      <div className={`relative aspect-video overflow-hidden rounded-xl bg-ink ${active ? "ring-2 ring-blue ring-offset-2 ring-offset-paper" : ""}`}>
        <img src={thumb(id)} alt="" className="h-full w-full object-cover transition-opacity group-hover:opacity-85" loading="lazy" />
        {active && <span className="absolute left-2.5 top-2.5 rounded-md bg-blue px-2 py-0.5 text-xs font-semibold text-white">Playing</span>}
        {duration && <span className="absolute bottom-2.5 right-2.5 rounded-md bg-ink/80 px-1.5 py-0.5 text-xs font-medium text-white">{duration}</span>}
      </div>
      {series && <p className="mt-3 text-sm font-medium text-blue">{series}</p>}
      <p className={clsx("font-semibold leading-snug text-ink group-hover:text-blue", series ? "mt-0.5" : "mt-3")}>{title}</p>
      <p className="text-sm text-muted">
        {[date && formatDate(date), speaker].filter(Boolean).join(", ")}
      </p>
    </button>
  );
}
