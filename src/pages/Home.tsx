import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import congregation from "../assets/photos/congregation.webp";
import fellowship from "../assets/photos/fellowship.webp";
import preaching from "../assets/photos/pastor-preaching.webp";
import sundaySchool from "../assets/photos/sunday-school.webp";
import { Aperture } from "../components/Brand";
import { TeachingRow } from "../components/TeachingRow";
import { EventCard, useUpcomingEvents } from "./Events";
import { VideoPlayer } from "../components/Video";
import { formatDate } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useCollection, useSettings } from "../hooks/useData";
import { church } from "../lib/church";
import { isMember } from "../lib/types";
import { liveEmbed, youtubeId } from "../lib/youtube";
import { TONES, type Tone } from "../lib/tones";

export default function Home() {
  const { profile } = useAuth();
  const { settings } = useSettings();
  const member = isMember(profile?.role);
  const services = useCollection("services");
  const teachings = useCollection("teachings", { where: member ? [] : [["visibility", "public"]] });
  const announcements = useCollection("announcements");
  const events = useUpcomingEvents();

  const latest = services.rows.find((s) => s.featured) ?? services.rows[0];
  const latestId = latest ? youtubeId(latest.youtubeUrl) : null;
  const pinned = announcements.rows.filter((a) => a.pinned).slice(0, 2);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="wrap grid items-center gap-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.15fr_1fr] lg:pb-20 lg:pt-16">
          <div>
            <h1 className="text-[2.9rem] leading-[1.02] text-ink sm:text-6xl lg:text-[4.4rem]">A household of faith in Durban.</h1>
            <p className="mt-7 max-w-[34rem] text-lg text-muted sm:text-xl">
              Family-centred and rooted in the teaching of God's Word. We gather on Sundays at {church.service.time} on the
              Howard College campus, and in homes across the city every second Wednesday.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/visit" className="btn-blue px-6 py-3 text-base">
                Plan your Sunday
              </Link>
              <Link to="/watch" className="btn-line px-6 py-3 text-base text-ink">
                Watch a service
              </Link>
            </div>
          </div>
          <Aperture alt="Pastor Randolph Barnwell preaching at Gate Durban Central" />
        </div>

        {/* This Sunday */}
        <div className="bg-sun">
          <div className="wrap grid gap-y-5 py-6 sm:grid-cols-[1fr_1.4fr_auto] sm:gap-x-10">
            <div>
              <p className="text-sm text-ink/70">Sunday service</p>
              <p className="text-xl font-display tracking-tight">Every Sunday, {church.service.time}</p>
            </div>
            <div>
              <p className="text-sm text-ink/70">Where</p>
              <p className="text-xl font-display tracking-tight">{church.service.venue}, UKZN Howard College</p>
            </div>
            <a href={church.service.directionsPdf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 self-center rounded-full bg-ink px-4 py-2 font-semibold text-white hover:bg-ink-2">
              <MapPin className="h-5 w-5" aria-hidden /> Directions (PDF)
            </a>
          </div>
        </div>
      </section>

      {pinned.length > 0 && (
        <section className="wrap pt-10">
          <div className="grid gap-4 md:grid-cols-2">
            {pinned.map((a) => (
              <article key={a.id} className="rounded-2xl border-l-4 border-hibiscus bg-hibiscus-soft px-6 py-5">
                <p className="text-sm text-hibiscus-deep">{formatDate(a.date)}</p>
                <h2 className="mt-1 text-2xl text-ink">{a.title}</h2>
                <p className="mt-1.5 text-ink/75">{a.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Latest service */}
      <section className="mt-10 bg-ink text-white">
        <div className="wrap py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="section-title text-white">{settings.liveNow ? "Live now" : "The latest service"}</h2>
            <Link to="/watch" className="font-semibold text-blue-light underline decoration-blue-light/40 underline-offset-4 hover:decoration-blue-light">
              All services
            </Link>
          </div>
          <div className="mt-8">
            {settings.liveNow && settings.youtubeChannelId ? (
              <div className="relative aspect-video overflow-hidden rounded-[1.75rem] bg-ink-2">
                <iframe className="absolute inset-0 h-full w-full" src={liveEmbed(settings.youtubeChannelId)} title="Live service" allowFullScreen />
              </div>
            ) : latestId && latest ? (
              <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-end">
                <VideoPlayer id={latestId} title={latest.title} />
                <div>
                  <p className="text-white/60">{formatDate(latest.date)}</p>
                  <h3 className="mt-1 text-3xl">{latest.title}</h3>
                  {latest.speaker && <p className="mt-2 text-lg text-white/70">{latest.speaker}</p>}
                </div>
              </div>
            ) : (
              <div className="relative grid min-h-[16rem] place-items-center overflow-hidden rounded-[1.75rem] px-6 py-16 text-center sm:aspect-[16/7]">
                <img src={congregation} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
                <div className="relative">
                  <p className="text-2xl font-display tracking-tight sm:text-3xl">Sunday services will play here</p>
                  <p className="mx-auto mt-2 max-w-md text-white/75">
                    When the team adds a YouTube link in Admin, the most recent service appears in this spot.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* For the household */}
      <section className="wrap py-16 sm:py-24">
        <h2 className="section-title max-w-2xl">Everything the household needs, in one place</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-2 lg:grid-rows-2">
          <Feature
            big
            tone="hibiscus"
            img={fellowship}
            alt="The church family praying together at their tables"
            title="Ask for prayer"
            text="Send a request to the pastors, or to the prayer team as well. You choose who sees it."
            to="/prayer"
            action="Send a prayer request"
          />
          <Feature
            tone="blue"
            img={preaching}
            alt="Pastor Randolph teaching from the pulpit"
            title="Teachings and study"
            text="Sunday messages, teaching series and study manuals."
            to="/teachings"
            action="Browse teachings"
          />
          <Feature
            tone="sun"
            img={sundaySchool}
            alt="Sunday School children performing a song with actions"
            title="Sunday School for parents"
            text="This week's lessons, memory verses and notices for each class."
            to="/members/sunday-school"
            action="Open Sunday School"
          />
        </div>
      </section>

      {/* Coming up */}
      {events.rows.length > 0 && (
        <section className="wrap pb-16 sm:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="section-title">Coming up</h2>
            <Link to="/events" className="link">
              All events
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {events.rows.slice(0, 3).map((e) => (
              <li key={e.id}>
                <Link to="/events" className="block h-full rounded-2xl transition-shadow hover:shadow-[0_0_0_2px_#2B3BD8]">
                  <EventCard e={e} compact />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Recent teachings */}
      <section className="wrap pb-16 sm:pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="section-title">Recent messages</h2>
          <Link to="/teachings" className="link">
            All teachings
          </Link>
        </div>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {teachings.rows.slice(0, 4).map((t) => (
            <TeachingRow key={t.id} t={t} locked={false} />
          ))}
          {!teachings.loading && teachings.rows.length === 0 && <p className="py-6 text-muted">No teachings yet.</p>}
        </div>
      </section>

      {/* House churches */}
      <section className="bg-lagoon text-ink">
        <div className="wrap grid gap-12 py-16 sm:py-20 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-4xl sm:text-5xl">Midweek, in each other's homes</h2>
            <p className="mt-5 max-w-md text-lg text-ink/80">
              House churches meet {church.houseChurches.rhythm.replace("Every", "every")}. It's the easiest way to get to know
              the family. {church.houseChurches.note}
            </p>
            <Link to="/visit#house-churches" className="btn-ink mt-7">
              Find a house church
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-6 self-center sm:grid-cols-3">
            {church.houseChurches.areas.map((a) => (
              <li key={a} className="border-t-2 border-ink/25 pt-3 text-xl font-display tracking-tight sm:text-2xl">
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Feature({
  img,
  alt,
  title,
  text,
  to,
  action,
  big,
  tone,
}: {
  img: string;
  alt: string;
  title: string;
  text: string;
  to: string;
  action: string;
  big?: boolean;
  tone: Tone;
}) {
  const t = TONES[tone];
  return (
    <Link
      to={to}
      className={`group flex flex-col overflow-hidden rounded-[1.75rem] ${t.solid} ${t.on} ${big ? "lg:row-span-2" : ""}`}
    >
      <span className={`relative block overflow-hidden ${big ? "aspect-[4/3] lg:aspect-auto lg:flex-1" : "aspect-[16/9]"}`}>
        <img src={img} alt={alt} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" loading="lazy" />
      </span>
      <span className="block p-6 sm:p-7">
        <span className={`block font-display tracking-tight ${big ? "text-4xl" : "text-3xl"}`}>{title}</span>
        <span className="mt-2 block max-w-md opacity-85">{text}</span>
        <span className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-[15px] font-semibold text-ink transition-colors group-hover:bg-ink group-hover:text-white">
          {action}
        </span>
      </span>
    </Link>
  );
}
