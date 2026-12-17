import { useEffect, useMemo, useState } from "react";
import congregation from "../assets/photos/congregation.webp";
import { VideoPlayer, VideoTile } from "../components/Video";
import { Empty, PageHeader, Spinner, formatDate } from "../components/ui";
import { useCollection, useSettings } from "../hooks/useData";
import { church } from "../lib/church";
import { fetchChannelUploads, liveEmbed, youtubeId, type ChannelVideo } from "../lib/youtube";

interface Item {
  id: string;
  title: string;
  date: string;
  speaker?: string;
}

export default function Watch() {
  const { settings } = useSettings();
  const services = useCollection("services");
  const [channel, setChannel] = useState<ChannelVideo[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (settings.youtubeChannelId) fetchChannelUploads(settings.youtubeChannelId).then(setChannel).catch(() => {});
  }, [settings.youtubeChannelId]);

  // Services the team added by hand come first; channel uploads fill in the rest.
  const items = useMemo<Item[]>(() => {
    const manual = services.rows
      .map((s) => ({ id: youtubeId(s.youtubeUrl) ?? "", title: s.title, date: s.date, speaker: s.speaker }))
      .filter((s) => s.id);
    const seen = new Set(manual.map((m) => m.id));
    return [...manual, ...channel.filter((c) => !seen.has(c.id))].sort((a, b) => b.date.localeCompare(a.date));
  }, [services.rows, channel]);

  const current = items.find((i) => i.id === selected) ?? items[0];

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

        {services.loading ? (
          <Spinner />
        ) : !current ? (
          <Empty title="No services added yet">
            The team can add Sunday services in Admin by pasting a YouTube link, or by adding the church's YouTube channel in
            Settings.
          </Empty>
        ) : (
          <>
            <section className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-end">
              <VideoPlayer key={current.id} id={current.id} title={current.title} />
              <div>
                <p className="text-muted">{formatDate(current.date)}</p>
                <h2 className="mt-1 text-3xl text-ink sm:text-4xl">{current.title}</h2>
                {current.speaker && <p className="mt-2 text-lg text-muted">{current.speaker}</p>}
              </div>
            </section>

            {items.length > 1 && (
              <section className="mt-16">
                <h2 className="section-title">Earlier services</h2>
                <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((i) => (
                    <VideoTile
                      key={i.id}
                      {...i}
                      active={i.id === current.id}
                      onSelect={() => {
                        setSelected(i.id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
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
