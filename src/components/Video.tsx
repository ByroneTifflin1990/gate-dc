import { Play } from "lucide-react";
import { useState } from "react";
import { embed, thumb } from "../lib/youtube";
import { formatDate } from "./ui";

/** Loads the YouTube player only when someone presses play. */
export function VideoPlayer({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-card bg-ink">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`${embed(id)}&autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Play ${title}`}>
          <img src={thumb(id)} alt="" className="h-full w-full object-cover opacity-90" loading="lazy" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-blue text-white shadow-lg transition-transform group-hover:scale-105">
            <Play className="ml-1 h-8 w-8 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}

export function VideoTile({
  id,
  title,
  date,
  speaker,
  onSelect,
  active,
}: {
  id: string;
  title: string;
  date?: string;
  speaker?: string;
  onSelect: () => void;
  active?: boolean;
}) {
  return (
    <button onClick={onSelect} className="group text-left" aria-current={active ? "true" : undefined}>
      <div className={`relative aspect-video overflow-hidden rounded-xl bg-ink ${active ? "ring-2 ring-blue ring-offset-2 ring-offset-paper" : ""}`}>
        <img src={thumb(id)} alt="" className="h-full w-full object-cover transition-opacity group-hover:opacity-85" loading="lazy" />
      </div>
      <p className="mt-2.5 font-semibold leading-snug text-ink group-hover:text-blue">{title}</p>
      <p className="text-sm text-muted">
        {[date && formatDate(date), speaker].filter(Boolean).join(", ")}
      </p>
    </button>
  );
}
