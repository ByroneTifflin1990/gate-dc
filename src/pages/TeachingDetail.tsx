import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { KIND_LABEL, KindIcon } from "../components/TeachingRow";
import { VideoPlayer } from "../components/Video";
import { Badge, Empty, Spinner, formatDate, friendlyError } from "../components/ui";
import { api } from "../data";
import type { Teaching } from "../lib/types";
import { youtubeId } from "../lib/youtube";

export default function TeachingDetail() {
  const { id = "" } = useParams();
  const [t, setT] = useState<Teaching | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");
  const [err, setErr] = useState("");

  useEffect(() => {
    api
      .get("teachings", id)
      .then((r) => {
        setT(r);
        setState(r ? "ok" : "missing");
      })
      .catch((e) => {
        setErr(friendlyError(e));
        setState("error");
      });
  }, [id]);

  if (state === "loading") return <div className="wrap"><Spinner /></div>;
  if (state !== "ok" || !t)
    return (
      <div className="wrap py-16">
        <Empty title={state === "missing" ? "That teaching isn't here" : "This teaching is for members"}>
          {state === "missing" ? "It may have been removed." : err}{" "}
          <Link to="/teachings" className="link">
            Back to teachings
          </Link>
        </Empty>
      </div>
    );

  const vid = t.mediaUrl ? youtubeId(t.mediaUrl) : null;
  const isAudioFile = !!t.mediaUrl && /\.(mp3|m4a|wav|ogg)(\?|$)/i.test(t.mediaUrl);

  return (
    <article>
      <header className="bg-ink text-white">
        <div className="wrap pb-12 pt-10">
          <Link to="/teachings" className="inline-flex items-center gap-1.5 text-[15px] text-white/70 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All teachings
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge tone="blue">
              <KindIcon kind={t.kind} className="h-4 w-4" /> {KIND_LABEL[t.kind]}
            </Badge>
            {t.visibility === "members" && <Badge tone="blue">Members</Badge>}
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl sm:text-5xl">{t.title}</h1>
          <p className="mt-3 text-lg text-white/75">
            {t.speaker}, {formatDate(t.date)}
            {t.series ? `. Series: ${t.series}` : ""}
          </p>
        </div>
      </header>

      <div className="wrap grid gap-12 py-12 lg:grid-cols-[2fr_1fr]">
        <div>
          {vid && <VideoPlayer id={vid} title={t.title} />}
          {isAudioFile && <audio controls src={t.mediaUrl} className="w-full" preload="none" />}
          {t.summary && <p className="mt-8 max-w-prose whitespace-pre-line text-lg">{t.summary}</p>}
          {!vid && !isAudioFile && t.mediaUrl && (
            <a href={t.mediaUrl} target="_blank" rel="noreferrer" className="btn-blue mt-8">
              <ExternalLink className="h-4 w-4" aria-hidden /> Open {t.kind === "audio" ? "the audio" : "the teaching"}
            </a>
          )}
        </div>
        <aside className="space-y-6">
          {t.scripture && (
            <div>
              <p className="text-sm text-muted">Scripture</p>
              <p className="font-display text-2xl text-ink">{t.scripture}</p>
            </div>
          )}
          {!!t.attachments?.length && (
            <div>
              <p className="text-sm text-muted">Downloads</p>
              <ul className="mt-2 space-y-2">
                {t.attachments.map((a) => (
                  <li key={a.url}>
                    <a href={a.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-4 py-3 font-semibold text-ink hover:border-blue">
                      <Download className="h-4 w-4 text-blue" aria-hidden /> {a.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
