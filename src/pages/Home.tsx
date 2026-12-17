import clsx from "clsx";
import { BlocksGlyph, CalendarGlyph, GiveGlyph, PinGlyph, PrayerGlyph, WatchGlyph } from "../components/Glyphs";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import congregation from "../assets/photos/congregation.webp";
import fellowship from "../assets/photos/fellowship.webp";
import pastorsPhoto from "../assets/photos/pastors-21.webp";
import preaching from "../assets/photos/pastor-preaching.webp";
import sundaySchool from "../assets/photos/sunday-school.webp";
import { Aperture } from "../components/Brand";
import { TeachingRow } from "../components/TeachingRow";
import { VideoPlayer } from "../components/Video";
import { MoreLink, SectionHead, formatDate } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useCollection, useSettings } from "../hooks/useData";
import { church } from "../lib/church";
import { TONES, type Tone } from "../lib/tones";
import { canEditContent, isMember } from "../lib/types";
import { useServices } from "../lib/services";
import { liveEmbed } from "../lib/youtube";
import { AgendaRow, useUpcomingEvents } from "./Events";

/** The next Sunday gathering in Durban time, with a friendly "when". */
function nextSunday(now = new Date()) {
  const sast = new Date(now.getTime() + 2 * 3_600_000); // UTC+2, no DST
  const dow = sast.getUTCDay();
  const minutes = sast.getUTCHours() * 60 + sast.getUTCMinutes();
  let add = (7 - dow) % 7;
  const during = dow === 0 && minutes >= 9 * 60 && minutes < 11 * 60;
  if (dow === 0 && minutes >= 11 * 60) add = 7;
  const d = new Date(Date.UTC(sast.getUTCFullYear(), sast.getUTCMonth(), sast.getUTCDate() + add));
  const label = d.toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const when = during ? "Happening now" : add === 0 ? "Today" : add === 1 ? "Tomorrow" : `In ${add} days`;
  return { label, when, during };
}

export default function Home() {
  const { profile } = useAuth();
  const { settings } = useSettings();
  const member = isMember(profile?.role);
  const staff = canEditContent(profile?.role);
  const services = useServices();
  const teachings = useCollection("teachings", { where: member ? [] : [["visibility", "public"]] });
  const announcements = useCollection("announcements");
  const events = useUpcomingEvents();

  const latest = services.latest;
  const pinned = announcements.rows.filter((a) => a.pinned).slice(0, 2);
  const next = nextSunday();
  const live = settings.liveNow && !!settings.youtubeChannelId;

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="bg-white">
        <div className="wrap grid items-center gap-x-10 gap-y-12 pb-12 pt-10 sm:pt-14 lg:grid-cols-12 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <h1 className="display text-[3rem] leading-[0.98] text-ink sm:text-[4.25rem] xl:text-[5.1rem]">
              A household of faith in Durban.
            </h1>
            <p className="mt-7 max-w-[33rem] text-lg leading-relaxed text-muted sm:text-xl">
              Family-centred and rooted in the teaching of God's Word. We gather on Sunday mornings at Howard College, and in
              homes across the city during the week.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/visit" className="btn-blue h-12 px-6 text-base">
                Plan your first visit
              </Link>
              <Link to="/watch" className="btn-line h-12 px-6 text-base">
                <WatchGlyph size={20} /> Watch online
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <Aperture alt="Pastor Randolph Barnwell preaching at Gate Durban Central" />
          </div>
        </div>

        {/* Next gathering: one panel, three facts */}
        <div className="wrap pb-14">
          <div className="grid overflow-hidden rounded-card border border-ink/10 bg-paper sm:grid-cols-3">
            <Fact label="Next gathering">
              <p className="display text-xl text-ink">{next.label}</p>
              <p className="mt-1 flex items-center gap-2 text-[15px] text-ink/75">
                <span className="tabular-nums">9:00am</span>
                <span className={clsx("inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[13px] font-semibold", next.during ? "bg-hibiscus text-white" : "bg-sun-soft text-sun-deep")}>
                  {next.during && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden />}
                  {next.when}
                </span>
              </p>
            </Fact>
            <Fact label="Where">
              <p className="display text-xl text-ink">{church.service.venue}</p>
              <p className="mt-1 text-[15px] text-ink/75">
                UKZN Howard College.{" "}
                <a href={church.service.directionsPdf} target="_blank" rel="noreferrer" className="link font-medium">
                  Directions
                </a>
              </p>
            </Fact>
            <Fact label={live ? "Streaming now" : "Can't make it in person?"}>
              <Link to="/watch" className="group inline-flex items-center gap-3">
                <WatchGlyph size={36} accent={live ? "hibiscus" : "blue"} className="shrink-0 text-ink" />
                <span>
                  <span className="display block text-xl text-ink">{live ? "Join the live stream" : "Watch the latest service"}</span>
                </span>
              </Link>
            </Fact>
          </div>

          {pinned.length > 0 && (
            <ul className="mt-4 space-y-2">
              {pinned.map((a) => (
                <li key={a.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-ctl border border-ink/10 bg-white px-4 py-3 text-[15px]">
                  <span className="text-sm font-semibold text-hibiscus">{formatDate(a.date, { day: "numeric", month: "short" })}</span>
                  <span className="font-semibold text-ink">{a.title}</span>
                  <span className="text-muted">{a.body}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ---------- Ways in ---------- */}
      <section className="border-y border-ink/10 bg-paper">
        <div className="mx-auto grid max-w-site grid-cols-2 gap-px bg-ink/10 lg:grid-cols-4">
          <WayIn to="/prayer" icon={<PrayerGlyph size={34} accent="hibiscus" />} title="Ask for prayer" text="Pastors only, or the prayer team too" />
          <WayIn to="/members/sunday-school" icon={<BlocksGlyph size={34} accent="sun" />} title="Sunday School" text={member ? "This week's lessons and notices" : "For parents, after signing in"} />
          <WayIn to="/events" icon={<CalendarGlyph size={34} accent="lagoon" />} title="Events" text="What's on, with calendar links" />
          <WayIn to="/give" icon={<GiveGlyph size={34} accent="blue" />} title="Give" text="Tithes and offerings by EFT" />
        </div>
      </section>

      {/* ---------- Watch and listen ---------- */}
      <section className="bg-ink">
        <div className="wrap section">
          <SectionHead dark title="Watch and listen" intro="Sunday services and teaching from Pastor Randolph and visiting ministers." action={<MoreLink dark to="/teachings">All teachings</MoreLink>} />
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {live ? (
                <div className="relative aspect-video overflow-hidden rounded-media bg-ink-2">
                  <iframe className="absolute inset-0 h-full w-full" src={liveEmbed(settings.youtubeChannelId)} title="Live service" allowFullScreen />
                </div>
              ) : latest ? (
                <>
                  <VideoPlayer id={latest.id} title={latest.title} className="rounded-media" />
                  <div className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-[1fr_auto] sm:items-end">
                    <div>
                      <p className="text-sm text-white/55">
                        {[latest.series, formatDate(latest.date), latest.speaker].filter(Boolean).join(", ")}
                      </p>
                      <p className="display mt-1.5 text-2xl leading-snug text-white sm:text-[1.7rem]">{latest.title}</p>
                    </div>
                    <MoreLink dark to={`/watch?v=${latest.id}`}>
                      {latest.chapters.length ? "Notes and chapters" : "More services"}
                    </MoreLink>
                  </div>
                  {latest.summary[0] && <p className="mt-3 line-clamp-3 max-w-[42rem] text-[15px] leading-relaxed text-white/70">{latest.summary[0]}</p>}
                </>
              ) : (
                <div className="relative grid aspect-video place-items-center overflow-hidden rounded-media bg-ink-2">
                  <img src={congregation} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
                  <div className="relative px-6 text-center">
                    <WatchGlyph size={52} accent="sun" className="mx-auto text-white" />
                    <p className="display mt-4 text-xl text-white">Recorded services appear here</p>
                    {staff ? (
                      <Link to="/admin/services" className="btn mt-5 bg-white text-ink hover:bg-white/90">
                        Add this Sunday's service
                      </Link>
                    ) : (
                      <p className="mx-auto mt-1 max-w-sm text-[15px] text-white/65">Each Sunday's service is added here after the gathering.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="lg:col-span-4">
              <p className="mb-2 text-sm font-semibold text-white/50">Recent messages</p>
              <div className="divide-y divide-white/10">
                {teachings.rows.slice(0, 5).map((t) => (
                  <TeachingRow key={t.id} t={t} dark dense />
                ))}
                {!teachings.loading && teachings.rows.length === 0 && <p className="py-4 text-[15px] text-white/55">Messages added in Admin appear here.</p>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="bg-white" aria-labelledby="home-about">
        <div className="wrap section grid gap-x-14 gap-y-10 lg:grid-cols-12 lg:items-center">
          <figure className="relative lg:col-span-5">
            <img
              src={pastorsPhoto}
              alt="Pastors Randolph and Rene Barnwell celebrating the church's 21st anniversary"
              className="aspect-[4/3] w-full rounded-media object-cover"
              loading="lazy"
            />
            <figcaption className="absolute bottom-4 left-4 rounded-ctl bg-white/95 px-3.5 py-2 text-sm shadow-lift">
              <span className="font-semibold text-ink">Randolph and Rene Barnwell</span>
              <span className="block text-muted">Planted the church in {church.founded.split(" ")[1]}</span>
            </figcaption>
          </figure>
          <div className="lg:col-span-7">
            <h2 id="home-about" className="display text-[2.2rem] leading-tight text-ink sm:text-5xl">
              About Gate DC
            </h2>
            <p className="mt-4 max-w-[36rem] text-lg leading-relaxed text-muted">
              A family-centred church with an apostolic-prophetic emphasis, planted in Durban in {church.founded} and part of the
              wider Gate Ministries family. God's Word sits at the centre, alongside worship and song.
            </p>
            <ul className="mt-8 grid max-w-[36rem] grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {church.values.map((v, i) => (
                <li key={v.name} className={clsx("border-t-[3px] pt-3", ["border-blue", "border-hibiscus", "border-sun", "border-lagoon"][i % 4])}>
                  <span className="display text-lg text-ink">{v.name}</span>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link to="/about" className="btn-ink">
                Our story and leadership
              </Link>
              <MoreLink to="/visit">Plan your first Sunday</MoreLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Coming up ---------- */}
      <section className="border-t border-ink/10">
        <div className="wrap section">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead title="Coming up" intro="Sundays, house churches and special gatherings." />
            <div className="mt-6">
              <MoreLink to="/events">Full calendar</MoreLink>
            </div>
          </div>
          <div className="lg:col-span-8">
            {events.rows.length > 0 ? (
              events.rows.slice(0, 3).map((e) => <AgendaRow key={e.id} e={e} compact />)
            ) : (
              <p className="border-t border-ink/10 py-6 text-muted">
                {events.loading ? "Loading events" : "New events appear here as they're planned."}
                {!events.loading && staff && (
                  <>
                    {" "}
                    <Link to="/admin/events" className="link">
                      Add an event
                    </Link>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
        </div>
      </section>

      {/* ---------- Life at Gate ---------- */}
      <section className="border-t border-ink/10 bg-white">
        <div className="wrap section">
          <SectionHead title="Life at Gate" intro="Church is more than a Sunday. Here's where you'll find the family during the week." />
          <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
            <Story img={fellowship} tone="hibiscus" title="We pray for one another" text="Send a request to the pastors, or share it with the prayer team as well. You choose who sees it." to="/prayer" action="Ask for prayer" />
            <Story img={preaching} tone="blue" title="We're rooted in the Word" text="Teaching series, Sunday messages and study manuals for growing in maturity together." to="/teachings" action="Browse teachings" />
            <Story img={sundaySchool} tone="sun" title="Children belong here too" text="Sunday School lessons, memory verses and notices, so parents can keep the conversation going at home." to="/members/sunday-school" action="Sunday School for parents" />
          </div>
        </div>
      </section>

      {/* ---------- House churches ---------- */}
      <section className="bg-lagoon-soft">
        <div className="wrap section grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <SectionHead title="Midweek, in each other's homes" intro={`House churches meet every second Wednesday at 7pm. It's the easiest way to get to know the family. ${church.houseChurches.note}`} />
            <Link to="/visit#house-churches" className="btn-ink mt-8">
              Find a house church
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-lagoon/30 bg-lagoon/30 sm:grid-cols-3 lg:col-span-7">
            {church.houseChurches.areas.map((a) => (
              <li key={a} className="flex min-h-[6.5rem] flex-col justify-between bg-white p-5">
                <PinGlyph size={24} accent="lagoon" className="text-ink" />
                <span className="display text-lg leading-tight text-ink">{a}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-ink/10 p-6 first:border-t-0 sm:border-l sm:border-t-0 sm:first:border-l-0">
      <p className="mb-2 text-sm font-medium text-muted">{label}</p>
      {children}
    </div>
  );
}

function WayIn({ to, icon, title, text }: { to: string; icon: ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="group flex items-center gap-4 bg-paper px-5 py-6 text-ink transition-colors hover:bg-white sm:px-8">
      <span className="shrink-0">{icon}</span>
      <span className="nudge min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="hidden text-sm text-muted sm:block">{text}</span>
      </span>
    </Link>
  );
}

function Story({ img, tone, title, text, to, action }: { img: string; tone: Tone; title: string; text: string; to: string; action: string }) {
  const t = TONES[tone];
  return (
    <article className="group">
      <Link to={to} className="relative block overflow-hidden rounded-media" tabIndex={-1} aria-hidden>
        <img src={img} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" loading="lazy" />
        <span className={clsx("absolute inset-x-0 bottom-0 h-1.5", t.solid)} />
      </Link>
      <h3 className="display mt-6 text-2xl text-ink">{title}</h3>
      <p className="mt-2 text-[16px] leading-relaxed text-muted">{text}</p>
      <div className="mt-4">
        <MoreLink to={to}>{action}</MoreLink>
      </div>
    </article>
  );
}
