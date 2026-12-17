import clsx from "clsx";
import { CalendarPlus, Lock, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Empty, ErrorNote, PageHeader, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useCollection } from "../hooks/useData";
import { dayParts, downloadIcs, googleCalendarUrl, isUpcoming, whenText } from "../lib/calendar";
import { church } from "../lib/church";
import { EVENT_CATEGORIES, isMember, type ChurchEvent, type EventCategory } from "../lib/types";
import { TONES, type Tone } from "../lib/tones";

const CATEGORY_TONE: Record<EventCategory, Tone> = {
  service: "blue",
  "house-church": "lagoon",
  conference: "hibiscus",
  youth: "sun",
  "sunday-school": "sun",
  other: "ink",
};

const byStart = (a: ChurchEvent, b: ChurchEvent) => a.start.localeCompare(b.start);

export function useUpcomingEvents() {
  const { profile } = useAuth();
  const member = isMember(profile?.role);
  const q = useCollection("events", { where: member ? [] : [["visibility", "public"]], sort: byStart });
  return { ...q, rows: q.rows.filter(isUpcoming) };
}

export default function Events() {
  const { profile } = useAuth();
  const member = isMember(profile?.role);
  const { rows, loading, error } = useUpcomingEvents();
  const [cat, setCat] = useState<EventCategory | "">("");
  const list = rows.filter((e) => !cat || e.category === cat);
  const cats = [...new Set(rows.map((e) => e.category))];

  // Group by month
  const groups: [string, ChurchEvent[]][] = [];
  for (const e of list) {
    const k = dayParts(e).monthKey;
    const g = groups.find(([m]) => m === k);
    if (g) g[1].push(e);
    else groups.push([k, [e]]);
  }

  return (
    <>
      <PageHeader
        title="Events"
        tone="lagoon"
        intro={`What's coming up at Gate DC. Sundays are at ${church.service.time}, and house churches meet ${church.houseChurches.rhythm.toLowerCase().replace("wednesday", "Wednesday")}.`}
      />
      <div className="wrap py-12">
        {cats.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter events">
            {(["", ...cats] as (EventCategory | "")[]).map((c) => (
              <button
                key={c || "all"}
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={clsx(
                  "rounded-full border px-4 py-2 text-[15px] font-semibold",
                  cat === c ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
                )}
              >
                {c ? EVENT_CATEGORIES[c] : "Everything"}
              </button>
            ))}
          </div>
        )}

        {error && <ErrorNote>{error}</ErrorNote>}
        {loading ? (
          <Spinner />
        ) : groups.length === 0 ? (
          <Empty title="No events coming up">New events are added here as they're planned.</Empty>
        ) : (
          <div className="space-y-12">
            {groups.map(([month, evs]) => (
              <section key={month}>
                <h2 className="text-2xl text-ink">{month}</h2>
                <ul className="mt-4 space-y-4">
                  {evs.map((e) => (
                    <li key={e.id}>
                      <EventCard e={e} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        {!member && (
          <p className="mt-10 text-[15px] text-muted">
            Some events, like house-church evenings, are only listed for members.{" "}
            <Link to="/account/sign-in" className="link">
              Sign in to see them
            </Link>
          </p>
        )}
      </div>
    </>
  );
}

export function EventCard({ e, compact }: { e: ChurchEvent; compact?: boolean }) {
  const d = dayParts(e);
  const t = TONES[CATEGORY_TONE[e.category]];
  return (
    <article className={clsx("panel grid grid-cols-[auto_1fr] gap-5 p-5 sm:p-6", !compact && "sm:grid-cols-[auto_1fr_auto] sm:items-center")}>
      <div className={`grid h-[4.5rem] w-[4.5rem] place-content-center rounded-full text-center ${t.solid} ${t.on}`} aria-hidden>
        <span className="font-display text-2xl leading-none">{d.day}</span>
        <span className="mt-0.5 text-[14px] font-medium opacity-85">{d.month}</span>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${t.chip}`}>{EVENT_CATEGORIES[e.category]}</span>
          {e.visibility === "members" && (
            <Badge tone="blue">
              <Lock className="h-3.5 w-3.5" aria-hidden /> Members
            </Badge>
          )}
        </div>
        <h3 className="mt-2 text-xl text-ink sm:text-2xl">{e.title}</h3>
        <p className="mt-1 text-[15px] text-ink/80">{whenText(e)}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden /> {e.location}
        </p>
        {!compact && e.description && <p className="mt-3 max-w-prose whitespace-pre-line text-muted">{e.description}</p>}
      </div>
      {!compact && (
        <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:flex-col">
          <a href={googleCalendarUrl(e)} target="_blank" rel="noreferrer" className="btn border border-line py-2 text-sm text-ink hover:border-blue hover:text-blue">
            <CalendarPlus className="h-4 w-4" aria-hidden /> Google Calendar
          </a>
          <button onClick={() => downloadIcs(e)} className="btn border border-line py-2 text-sm text-ink hover:border-blue hover:text-blue">
            <CalendarPlus className="h-4 w-4" aria-hidden /> Apple / Outlook
          </button>
        </div>
      )}
    </article>
  );
}
