import clsx from "clsx";
import { CalendarPlus, Lock, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Empty, ErrorNote, PageHeader, Segmented, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useCollection } from "../hooks/useData";
import { dayParts, downloadIcs, googleCalendarUrl, isUpcoming, toDate } from "../lib/calendar";
import { church } from "../lib/church";
import { TONES, type Tone } from "../lib/tones";
import { EVENT_CATEGORIES, isMember, type ChurchEvent, type EventCategory } from "../lib/types";

export const CATEGORY_TONE: Record<EventCategory, Tone> = {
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

const time = (local: string) =>
  toDate(local).toLocaleTimeString("en-ZA", { timeZone: "Africa/Johannesburg", hour: "2-digit", minute: "2-digit", hour12: false });

export default function Events() {
  const { profile } = useAuth();
  const member = isMember(profile?.role);
  const { rows, loading, error } = useUpcomingEvents();
  const [cat, setCat] = useState<EventCategory | "">("");
  const list = rows.filter((e) => !cat || e.category === cat);
  const cats = [...new Set(rows.map((e) => e.category))];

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
        intro={`Sundays are at ${church.service.time} at the ${church.service.venue}. House churches meet every second Wednesday at 7pm. Everything else that's coming up is here.`}
      />
      <div className="wrap section pt-10">
        {cats.length > 1 && (
          <div className="mb-10">
            <Segmented
              label="Filter events"
              value={cat}
              onChange={setCat}
              options={[["", "Everything"], ...cats.map((c) => [c, EVENT_CATEGORIES[c]] as [EventCategory, string])]}
            />
          </div>
        )}

        {error && <ErrorNote>{error}</ErrorNote>}
        {loading ? (
          <Spinner />
        ) : groups.length === 0 ? (
          <Empty title="No events coming up">New events appear here as they're planned.</Empty>
        ) : (
          <div className="space-y-14">
            {groups.map(([month, evs]) => (
              <section key={month} className="grid gap-4 lg:grid-cols-12">
                <h2 className="display text-2xl text-ink lg:sticky lg:top-24 lg:col-span-3 lg:self-start">{month}</h2>
                <div className="lg:col-span-9">
                  {evs.map((e) => (
                    <AgendaRow key={e.id} e={e} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {!member && (
          <p className="mt-12 text-[15px] text-muted">
            House-church evenings and some events are listed for members only.{" "}
            <Link to="/account/sign-in" className="link">
              Sign in to see them
            </Link>
          </p>
        )}
      </div>
    </>
  );
}

/** One line in the agenda: date block, details, add-to-calendar. */
export function AgendaRow({ e, compact }: { e: ChurchEvent; compact?: boolean }) {
  const d = dayParts(e);
  const t = TONES[CATEGORY_TONE[e.category]];
  return (
    <article className="grid grid-cols-[3.75rem_1fr] gap-x-5 gap-y-3 border-t border-ink/10 py-5 first:border-t-0 sm:grid-cols-[4.5rem_1fr_auto] sm:items-start">
      <div className="text-center leading-none">
        <p className="text-[13px] font-medium text-muted">{d.weekday}</p>
        <p className="display mt-1 text-[2.1rem] tabular-nums text-ink">{d.day}</p>
        <p className="mt-1 text-[13px] font-medium text-muted">{d.month}</p>
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink/80">
            <span className={clsx("h-2 w-2 rounded-full", t.solid)} aria-hidden />
            {EVENT_CATEGORIES[e.category]}
          </span>
          <span className="tabular-nums">
            {time(e.start)}
            {e.end ? `–${time(e.end)}` : ""}
          </span>
          {e.visibility === "members" && (
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" aria-hidden /> Members
            </span>
          )}
        </p>
        <h3 className="mt-1.5 text-xl leading-snug text-ink">{e.title}</h3>
        <p className="mt-1 flex items-start gap-1.5 text-[15px] text-muted">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {e.location}
        </p>
        {!compact && e.description && <p className="mt-3 max-w-prose whitespace-pre-line text-[15px] leading-relaxed text-ink/75">{e.description}</p>}
      </div>
      <div className="col-start-2 sm:col-start-auto">
        <AddToCalendar e={e} />
      </div>
    </article>
  );
}

function AddToCalendar({ e }: { e: ChurchEvent }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (ev: MouseEvent) => ref.current && !ref.current.contains(ev.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button className="btn-line btn-sm" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        <CalendarPlus className="h-4 w-4" aria-hidden /> Add to calendar
      </button>
      {open && (
        <div role="menu" className="absolute left-0 z-10 mt-2 w-52 overflow-hidden rounded-card border border-ink/10 bg-white py-1.5 shadow-lift sm:left-auto sm:right-0">
          <a role="menuitem" href={googleCalendarUrl(e)} target="_blank" rel="noreferrer" className="block px-3.5 py-2 text-[15px] hover:bg-paper" onClick={() => setOpen(false)}>
            Google Calendar
          </a>
          <button
            role="menuitem"
            className="block w-full px-3.5 py-2 text-left text-[15px] hover:bg-paper"
            onClick={() => {
              downloadIcs(e);
              setOpen(false);
            }}
          >
            Apple or Outlook (.ics)
          </button>
        </div>
      )}
    </div>
  );
}
