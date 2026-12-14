import { BookOpen, HandHeart, MapPin, School } from "lucide-react";
import { Link } from "react-router-dom";
import { Gate } from "../components/Gate";
import { TeachingRow } from "../components/TeachingRow";
import { VideoPlayer } from "../components/Video";
import { formatDate } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useCollection, useSettings } from "../hooks/useData";
import { church } from "../lib/church";
import { isMember } from "../lib/types";
import { liveEmbed, youtubeId } from "../lib/youtube";

export default function Home() {
  const { profile } = useAuth();
  const { settings } = useSettings();
  const member = isMember(profile?.role);
  const services = useCollection("services");
  const teachings = useCollection("teachings", { where: member ? [] : [["visibility", "public"]] });
  const announcements = useCollection("announcements");

  const latest = services.rows.find((s) => s.featured) ?? services.rows[0];
  const latestId = latest ? youtubeId(latest.youtubeUrl) : null;
  const pinned = announcements.rows.filter((a) => a.pinned).slice(0, 2);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="wrap grid items-center gap-14 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <p className="text-[17px] text-gold-soft">{church.name}</p>
            <h1 className="mt-4 text-[44px] leading-[1.04] sm:text-6xl lg:text-[76px]">A household of faith in Durban.</h1>
            <p className="mt-6 max-w-[34rem] text-lg text-white/75">
              Family-centred and rooted in the teaching of God's Word. We gather on Sundays at{" "}
              {church.service.time} on the Howard College campus, and in homes across the city every second Wednesday.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/visit" className="btn-gold px-6 py-3 text-base">
                Plan your Sunday
              </Link>
              <Link to="/watch" className="btn-line px-6 py-3 text-base text-white">
                Watch a service
              </Link>
            </div>
          </div>
          <Gate />
        </div>

        {/* This Sunday */}
        <div className="border-t border-white/10 bg-ink-2/60">
          <div className="wrap grid gap-y-4 py-6 text-[15px] sm:grid-cols-3 sm:divide-x sm:divide-gold/30">
            <div className="sm:pr-6">
              <p className="text-white/55">Sunday service</p>
              <p className="font-display text-xl">Sundays, {church.service.time}</p>
            </div>
            <div className="sm:px-6">
              <p className="text-white/55">Where</p>
              <p className="font-display text-xl">
                {church.service.venue}, UKZN Howard College
              </p>
            </div>
            <div className="flex items-center sm:pl-6">
              <a href={church.service.directionsPdf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-gold hover:text-gold-soft">
                <MapPin className="h-5 w-5" aria-hidden /> Get directions (PDF)
              </a>
            </div>
          </div>
        </div>
      </section>

      {pinned.length > 0 && (
        <section className="border-b border-line bg-white">
          <div className="wrap grid gap-6 py-8 md:grid-cols-2">
            {pinned.map((a) => (
              <article key={a.id} className="border-l-2 border-gold pl-5">
                <p className="text-sm text-muted">{formatDate(a.date)}</p>
                <h2 className="mt-1 text-2xl text-ink">{a.title}</h2>
                <p className="mt-1.5 text-muted">{a.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Latest service */}
      <section className="wrap py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="section-title">{settings.liveNow ? "Live now" : "The latest service"}</h2>
          <Link to="/watch" className="link">
            All services
          </Link>
        </div>
        <div className="mt-8">
          {settings.liveNow && settings.youtubeChannelId ? (
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
              <iframe className="absolute inset-0 h-full w-full" src={liveEmbed(settings.youtubeChannelId)} title="Live service" allowFullScreen />
            </div>
          ) : latestId && latest ? (
            <div className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:items-end">
              <VideoPlayer id={latestId} title={latest.title} />
              <div>
                <p className="text-muted">{formatDate(latest.date)}</p>
                <h3 className="mt-1 text-3xl text-ink">{latest.title}</h3>
                {latest.speaker && <p className="mt-2 text-lg text-muted">{latest.speaker}</p>}
              </div>
            </div>
          ) : (
            <div className="grid place-items-center rounded-2xl bg-ink-2 px-6 py-16 text-center text-white">
              <p className="font-display text-2xl">Services will appear here</p>
              <p className="mt-2 max-w-md text-white/70">
                Once the team adds a YouTube link in Admin, the most recent Sunday plays right here.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* For the household */}
      <section className="border-y border-line bg-white">
        <div className="wrap py-16 sm:py-20">
          <h2 className="section-title max-w-xl">Everything the household needs, in one place</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            <Door
              icon={<HandHeart className="h-6 w-6" />}
              title="Ask for prayer"
              text="Send a request to the pastors, or to the prayer team as well. You choose who sees it."
              to="/prayer"
              action="Send a prayer request"
            />
            <Door
              icon={<BookOpen className="h-6 w-6" />}
              title="Teachings and study"
              text="Sunday messages, series and study manuals from Pastor Randolph and visiting ministers."
              to="/teachings"
              action="Browse teachings"
            />
            <Door
              icon={<School className="h-6 w-6" />}
              title="Sunday School for parents"
              text="This week's lessons, memory verses, take-home sheets and notices for each class."
              to="/members/sunday-school"
              action="Open Sunday School"
            />
          </div>
        </div>
      </section>

      {/* Recent teachings */}
      <section className="wrap py-16 sm:py-20">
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
      <section className="bg-ink-2 text-white">
        <div className="wrap grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-3xl sm:text-4xl">Midweek, in each other's homes</h2>
            <p className="mt-4 max-w-md text-white/75">
              House churches meet in homes: {church.houseChurches.rhythm}. It's the easiest way to get to know the
              family. {church.houseChurches.note}
            </p>
            <Link to="/visit#house-churches" className="btn-gold mt-6">
              Find a house church
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-5 self-center sm:grid-cols-3">
            {church.houseChurches.areas.map((a) => (
              <li key={a} className="border-t border-gold/40 pt-3 font-display text-xl">
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Door({ icon, title, text, to, action }: { icon: React.ReactNode; title: string; text: string; to: string; action: string }) {
  return (
    <div>
      <span className="grid h-12 w-12 place-items-center rounded-arch bg-sea-soft text-sea" aria-hidden>
        {icon}
      </span>
      <h3 className="mt-4 text-2xl text-ink">{title}</h3>
      <p className="mt-2 text-muted">{text}</p>
      <Link to={to} className="link mt-3 inline-block">
        {action}
      </Link>
    </div>
  );
}
