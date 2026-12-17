import clsx from "clsx";
import { ExternalLink } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import congregation from "../assets/photos/congregation.webp";
import { type PlayerHandle, VideoPlayer, VideoTile } from "../components/Video";
import { Empty, PageHeader, Spinner, formatDate } from "../components/ui";
import { useSettings } from "../hooks/useData";
import { church } from "../lib/church";
import { chapterGroups, clock, runtime, useServices } from "../lib/services";
import type { ServiceVideo } from "../lib/types";
import { liveEmbed } from "../lib/youtube";

export default function Watch() {
  const { settings } = useSettings();
  const { rows, latest, loading } = useServices();
  const [params, setParams] = useSearchParams();
  const feature = useRef<HTMLElement>(null);
  const player = useRef<PlayerHandle>(null);

  const current = rows.find((r) => r.id === params.get("v")) ?? latest;

  const choose = (id: string) => {
    setParams({ v: id }, { replace: true });
    const top = feature.current ? feature.current.getBoundingClientRect().top + window.scrollY - 96 : 0;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const playFrom = (seconds: number) => {
    player.current?.seek(seconds);
    // On narrow screens the chapters sit below the player; bring it back into view.
    if (window.innerWidth < 1024) choose(current!.id);
  };

  return (
    <>
      <PageHeader
        title="Watch a service"
        tone="blue"
        intro={`Missed a Sunday, or joining from further away? Watch Gate DC services here. We meet live on Sundays at ${church.service.time}.`}
        image={congregation}
        imageAlt="The congregation listening during a Sunday service"
      />
      <div className="wrap py-12 sm:py-16">
        {settings.liveNow && settings.youtubeChannelId && (
          <section className="mb-14">
            <h2 className="section-title">Live now</h2>
            <div className="relative mt-6 aspect-video overflow-hidden rounded-card bg-ink">
              <iframe className="absolute inset-0 h-full w-full" src={liveEmbed(settings.youtubeChannelId)} title="Live service" allowFullScreen />
            </div>
          </section>
        )}

        {loading ? (
          <Spinner />
        ) : !current ? (
          <Empty title="No services yet">Services from the church's YouTube channel appear here after each Sunday.</Empty>
        ) : (
          <>
            <section ref={feature} aria-labelledby="service-title" key={current.id} className="anim-page">
              <ServiceHeading s={current} />
              <div className="mt-8 grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <VideoPlayer ref={player} key={current.id} id={current.id} title={current.title} className="rounded-media" />
                  {current.summary.length > 0 && <Notes paragraphs={current.summary} />}
                </div>
                {current.chapters.length > 0 && (
                  <aside className="lg:col-span-4" aria-label="Chapters">
                    <Chapters s={current} onPick={playFrom} />
                  </aside>
                )}
              </div>
            </section>

            {rows.length > 1 && (
              <section className="mt-20 border-t border-ink/10 pt-12">
                <h2 className="section-title">More services</h2>
                <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {rows.map((r) => (
                    <VideoTile
                      key={r.id}
                      id={r.id}
                      title={r.title}
                      series={r.series}
                      date={r.date}
                      speaker={r.speaker}
                      duration={r.durationSec ? clock(r.durationSec) : undefined}
                      active={r.id === current.id}
                      onSelect={() => choose(r.id)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}

function ServiceHeading({ s }: { s: ServiceVideo }) {
  const meta = [formatDate(s.date), s.speaker, runtime(s.durationSec)].filter(Boolean).join(", ");
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
      <div className="max-w-3xl">
        {s.series && <p className="font-medium text-blue">{s.series}</p>}
        <h2 id="service-title" className="display mt-1 text-3xl leading-tight text-ink sm:text-[2.6rem]">
          {s.title}
        </h2>
        <p className="mt-3 text-muted">{meta}</p>
      </div>
      <a href={`https://www.youtube.com/watch?v=${s.id}`} target="_blank" rel="noreferrer" className="btn-line btn-sm">
        Watch on YouTube <ExternalLink className="h-4 w-4" aria-hidden />
      </a>
    </div>
  );
}

/** Message notes from the YouTube description. Long notes open on request. */
function Notes({ paragraphs }: { paragraphs: string[] }) {
  const [open, setOpen] = useState(false);
  const long = paragraphs.join(" ").length > 520;
  const shown = open || !long ? paragraphs : paragraphs.slice(0, 1);
  return (
    <div className="mt-10 max-w-[40rem]">
      <h3 className="text-lg font-semibold text-ink">About this message</h3>
      <div className="mt-3 space-y-4 text-[17px] leading-relaxed text-ink/80">
        {shown.map((p, i) => (
          <p key={i} className={i > 0 && open ? "anim-drop" : undefined}>
            {p}
          </p>
        ))}
      </div>
      {long && (
        <button onClick={() => setOpen((o) => !o)} className="mt-3 font-semibold text-blue hover:text-blue-deep" aria-expanded={open}>
          {open ? "Show less" : "Read the full notes"}
        </button>
      )}
    </div>
  );
}

/** The sermon outline. Each line jumps the player to that moment. */
function Chapters({ s, onPick }: { s: ServiceVideo; onPick: (seconds: number) => void }) {
  const groups = useMemo(() => chapterGroups(s.chapters), [s.chapters]);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [s.id]);
  return (
    <div className="rounded-card border border-ink/10 bg-white lg:sticky lg:top-24">
      <div className="border-b border-ink/10 px-5 py-4">
        <h3 className="font-semibold text-ink">In this message</h3>
        <p className="text-sm text-muted">Pick a point to play from there.</p>
      </div>
      <ol className="max-h-[32rem] overflow-y-auto overscroll-contain px-2 py-2">
        {groups.map((g, gi) => (
          <li key={gi} className={gi > 0 ? "mt-1 border-t border-ink/5 pt-1" : undefined}>
            {g.part !== undefined && <p className="px-3 pb-0.5 pt-2.5 text-xs font-semibold text-muted">Part {g.part}</p>}
            <ol>
              {g.items.map((c) => (
                <li key={c.at}>
                  <button
                    onClick={() => {
                      setPicked(c.at);
                      onPick(c.at);
                    }}
                    className={clsx(
                      "group flex w-full gap-3 rounded-ctl px-3 py-2 text-left text-[15px] leading-snug transition-colors",
                      picked === c.at ? "bg-blue-soft text-ink" : "text-ink/80 hover:bg-paper",
                    )}
                  >
                    <span className="w-14 shrink-0 font-medium tabular-nums text-blue">{clock(c.at)}</span>
                    <span className="group-hover:text-ink">{c.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}
