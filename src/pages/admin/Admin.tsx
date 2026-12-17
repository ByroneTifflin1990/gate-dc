import clsx from "clsx";
import channelServices from "../../data/channel-services.json";
import { thumb, youtubeId } from "../../lib/youtube";
import { useServices } from "../../lib/services";
import { ExternalLink, LogOut, Menu, Pencil, X } from "lucide-react";
import {
  AnnounceGlyph,
  BlocksGlyph,
  BookGlyph,
  CalendarGlyph,
  HouseholdGlyph,
  PeopleGlyph,
  PrayerGlyph,
  SlidersGlyph,
  WatchGlyph,
} from "../../components/Glyphs";
import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { Lockup } from "../../components/Brand";
import { Badge, Empty, ErrorNote, Segmented, Spinner, formatDate, friendlyError } from "../../components/ui";
import { api } from "../../data";
import { useAuth } from "../../hooks/useAuth";
import { useCollection, useSettings } from "../../hooks/useData";
import { CLASS_GROUPS, EVENT_CATEGORIES, ROLE_LABELS, canEditContent, type PrayerStatus, type Role, type ServiceVideo, type SiteSettings } from "../../lib/types";
import { KIND_LABEL } from "../../components/TeachingRow";
import { ResourceManager } from "./ResourceManager";

const today = () => new Date().toISOString().slice(0, 10);

type NavItem = { to: string; label: string; icon: React.ReactNode; end?: boolean; show: boolean; badge?: number };

/** The admin is its own app: sidebar navigation, no public header or footer. */
export function AdminLayout() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const content = canEditContent(profile?.role);
  const admin = profile?.role === "admin";
  const newPrayers = useCollection("prayerRequests", { where: [...usePrayerScope(), ["status", "new"]], enabled: content });
  useEffect(() => setMenu(false), [pathname]);

  const groups: { title?: string; items: NavItem[] }[] = [
    { items: [{ to: "/admin", label: "Overview", icon: <HouseholdGlyph size={20} accent="blue" />, end: true, show: content }] },
    { title: "Care", items: [{ to: "/admin/prayers", label: "Prayer requests", icon: <PrayerGlyph size={20} accent="hibiscus" />, show: content, badge: newPrayers.rows.length }] },
    {
      title: "Content",
      items: [
        { to: "/admin/services", label: "Services", icon: <WatchGlyph size={20} accent="blue" />, show: content },
        { to: "/admin/teachings", label: "Teachings", icon: <BookGlyph size={20} accent="blue" />, show: content },
        { to: "/admin/events", label: "Events", icon: <CalendarGlyph size={20} accent="lagoon" />, show: content },
        { to: "/admin/sunday-school", label: "Sunday School", icon: <BlocksGlyph size={20} accent="sun" />, show: true },
        { to: "/admin/announcements", label: "Announcements", icon: <AnnounceGlyph size={20} accent="hibiscus" />, show: content },
      ],
    },
    {
      title: "Church",
      items: [
        { to: "/admin/people", label: "People", icon: <PeopleGlyph size={20} accent="lagoon" />, show: admin },
        { to: "/admin/settings", label: "Settings", icon: <SlidersGlyph size={20} accent="sun" />, show: admin },
      ],
    },
  ];

  const nav = (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
      {groups.map((g, i) => {
        const items = g.items.filter((it) => it.show);
        if (!items.length) return null;
        return (
          <div key={i} className={clsx(i > 0 && "mt-6")}>
            {g.title && <p className="mb-1.5 px-3 text-[13px] font-medium text-muted">{g.title}</p>}
            <ul className="space-y-0.5">
              {items.map((it) => (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    end={it.end}
                    className={({ isActive }) =>
                      clsx(
                        "group flex h-10 items-center gap-3 rounded-ctl px-3 text-[15px] font-medium transition-colors",
                        isActive ? "bg-ink text-white" : "text-ink/75 hover:bg-ink/5 hover:text-ink",
                      )
                    }
                  >
                    {it.icon}
                    <span className="flex-1">{it.label}</span>
                    {!!it.badge && <span className="rounded-md bg-hibiscus px-1.5 text-[12px] font-bold leading-5 text-white">{it.badge}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  const initials = (profile?.displayName || profile?.email || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r border-ink/10 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex h-16 items-center justify-between border-b border-ink/10 px-5">
          <Link to="/" aria-label="Back to the website">
            <Lockup />
          </Link>
        </div>
        {nav}
        <div className="border-t border-ink/10 p-3">
          <div className="flex items-center gap-3 px-2 py-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-xs font-bold text-white">{initials}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">{profile?.displayName}</span>
              <span className="block truncate text-[13px] text-muted">{profile && ROLE_LABELS[profile.role]}</span>
            </span>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            <Link to="/" className="btn-quiet justify-start text-sm">
              <ExternalLink className="h-4 w-4" aria-hidden /> View site
            </Link>
            <button onClick={() => api.signOut()} className="btn-quiet justify-start text-sm">
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 border-b border-ink/10 bg-white lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link to="/" aria-label="Back to the website">
            <Lockup />
          </Link>
          <button className="btn-line btn-sm" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
            {menu ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />} Admin menu
          </button>
        </div>
        {menu && (
          <div className="border-t border-ink/10">
            {nav}
            <div className="flex gap-2 border-t border-ink/10 p-3">
              <Link to="/" className="btn-line btn-sm flex-1">View site</Link>
              <button onClick={() => api.signOut()} className="btn-line btn-sm flex-1">Sign out</button>
            </div>
          </div>
        )}
      </div>

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

// Team members only see requests shared with the prayer team; "pastors only" stays with the admin role.
function usePrayerScope(): [string, unknown][] {
  const { profile } = useAuth();
  return profile?.role === "admin" ? [] : [["sharing", "prayer-team"]];
}

export function AdminHome() {
  const { profile } = useAuth();
  const scope = usePrayerScope();
  const content = canEditContent(profile?.role);
  const prayers = useCollection("prayerRequests", { where: [...scope, ["status", "new"]], enabled: content });
  const users = useCollection("users", { where: [["role", "pending"]], enabled: profile?.role === "admin" });
  const teachings = useCollection("teachings", { enabled: content });
  const services = useServices();
  if (!content) return <Navigate to="sunday-school" replace />;
  const stats: [string, number, string][] = [
    ["New prayer requests", prayers.rows.length, "/admin/prayers"],
    ...(profile?.role === "admin" ? ([["Accounts to approve", users.rows.length, "/admin/people"]] as [string, number, string][]) : []),
    ["Teachings", teachings.rows.length, "/admin/teachings"],
    ["Services on the site", services.rows.length, "/admin/services"],
  ];
  return (
    <div>
      <h1 className="display text-[1.75rem] text-ink sm:text-[2rem]">Good to see you, {profile?.displayName?.split(" ")[0]}</h1>
      <p className="mt-1 text-muted">Here's what needs attention.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, n, to], i) => (
          <Link key={label} to={to} className={`panel border-t-4 p-5 transition-shadow hover:shadow-lg ${["border-hibiscus", "border-sun", "border-blue", "border-lagoon"][i % 4]}`}>
            <p className="font-display text-4xl text-ink">{n}</p>
            <p className="mt-1 text-muted">{label}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-12 text-2xl text-ink">Quick actions</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/admin/teachings" className="btn-blue">Upload a teaching</Link>
        <Link to="/admin/sunday-school" className="btn border border-ink/10 text-ink hover:bg-white">Post a Sunday School lesson</Link>
      </div>
    </div>
  );
}

const STATUS_LABEL: Record<PrayerStatus, string> = { new: "New", praying: "Praying", answered: "Answered" };

export function AdminPrayers() {
  const [filter, setFilter] = useState<PrayerStatus | "">("new");
  const { rows, loading, error, reload } = useCollection("prayerRequests", { where: usePrayerScope() });
  const list = rows.filter((r) => !filter || r.status === filter);

  async function setStatus(id: string, status: PrayerStatus) {
    await api.update("prayerRequests", id, { status });
    reload();
  }
  async function saveNote(id: string, pastoralNote: string) {
    await api.update("prayerRequests", id, { pastoralNote });
  }

  return (
    <div>
      <h1 className="display text-[1.75rem] text-ink sm:text-[2rem]">Prayer requests</h1>
      <p className="mt-1 max-w-prose text-muted">
        Requests marked “pastors only” are visible to the pastor/admin role. Everything else is shared with the ministry team.
      </p>
      <div className="mt-6">
        <Segmented
          label="Filter by status"
          value={filter}
          onChange={setFilter}
          options={(["new", "praying", "answered", ""] as const).map((st) => [st, `${st ? STATUS_LABEL[st] : "All"} (${st ? rows.filter((r) => r.status === st).length : rows.length})`] as [PrayerStatus | "", string])}
        />
      </div>
      <div className="mt-6 space-y-4">
        {error && <ErrorNote>{friendlyError(error)}</ErrorNote>}
        {loading ? (
          <Spinner />
        ) : list.length === 0 ? (
          <Empty title="Nothing here">No requests with this status.</Empty>
        ) : (
          list.map((p) => (
            <article key={p.id} className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">
                  {p.name} <span className="font-normal text-muted">, {formatDate(p.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={p.sharing === "pastors" ? "ink" : "muted"}>{p.sharing === "pastors" ? "Pastors only" : "Prayer team"}</Badge>
                  {p.wantsContact && <Badge tone="blue">Wants contact</Badge>}
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line">{p.request}</p>
              {p.wantsContact && p.contact && (
                <p className="mt-2 text-[15px]">
                  Contact: <span className="font-semibold">{p.contact}</span>
                </p>
              )}
              <label className="mt-4 block">
                <span className="sr-only">Pastoral note</span>
                <input className="field text-[15px]" placeholder="Private note for the team (who's following up, etc.)" defaultValue={p.pastoralNote} onBlur={(e) => saveNote(p.id, e.target.value)} />
              </label>
              <div className="mt-4 flex flex-wrap gap-2">
                {(["new", "praying", "answered"] as PrayerStatus[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(p.id, s)}
                    disabled={p.status === s}
                    className={clsx("h-8 rounded-ctl border px-3 text-sm font-semibold transition-colors", p.status === s ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink hover:border-ink/40")}
                  >
                    {p.status === s ? STATUS_LABEL[s] : `Mark ${STATUS_LABEL[s].toLowerCase()}`}
                  </button>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminServices() {
  return (
    <ResourceManager
      col="services"
      title="Services"
      noun="Service"
      intro="Sunday services come in from the church's YouTube channel by themselves, with their notes and chapters, usually within a few hours of the edited upload. Add one here to feature it, fix its title or notes, or include a video from another channel."
      defaults={() => ({ title: "", youtubeUrl: "", date: today(), speaker: "Randolph Barnwell", series: "", summary: "", featured: false })}
      fields={[
        { name: "youtubeUrl", label: "YouTube link", type: "url", required: true, hint: "Any YouTube link works, including youtu.be and live links. For a channel video, what you fill in below replaces what came from YouTube." },
        { name: "title", label: "Title", type: "text", required: true },
        { name: "series", label: "Series", type: "text", hint: "For example: The Season of Unrestraint, Part 16" },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "speaker", label: "Speaker", type: "text" },
        { name: "summary", label: "Message notes", type: "textarea", hint: "Leave empty to keep the notes from YouTube. Leave a blank line between paragraphs." },
        { name: "featured", label: "Feature on the home page", type: "checkbox" },
      ]}
      summary={(s) => `${formatDate(s.date)}${s.speaker ? `, ${s.speaker}` : ""}${s.featured ? ", featured" : ""}`}
      emptyTitle="No edits yet"
      emptyText="The services below came in from YouTube by themselves. Choose “Edit or feature” on one to change it."
      extra={(startWith, edited) => <FromYouTube startWith={startWith} edited={edited.map((e) => youtubeId(e.youtubeUrl))} />}
    />
  );
}

/** Services the channel sync brought in. Editing one creates an override the site uses instead. */
function FromYouTube({ startWith, edited }: { startWith: (v: Record<string, unknown>) => void; edited: (string | null)[] }) {
  const synced = channelServices as ServiceVideo[];
  return (
    <section className="mt-12">
      <h2 className="text-xl text-ink">From YouTube</h2>
      <p className="mt-1 max-w-2xl text-[15px] text-muted">
        The latest services from the church's channel, with notes and chapters taken from each video's description. Live-stream copies and Shorts are left out.
      </p>
      <ul className="panel mt-5 divide-y divide-ink/10 overflow-hidden">
        {synced.map((v) => (
          <li key={v.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
            <img src={thumb(v.id)} alt="" className="hidden aspect-video w-28 shrink-0 rounded-md object-cover sm:block" loading="lazy" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{v.title}</p>
              <p className="meta mt-0.5">
                {[v.series, formatDate(v.date), `${v.chapters.length} chapters`].filter(Boolean).join(", ")}
                {edited.includes(v.id) && <span className="ml-2 font-medium text-blue">Edited above</span>}
              </p>
            </div>
            <button
              className="btn-quiet text-sm"
              onClick={() =>
                startWith({ youtubeUrl: `https://www.youtube.com/watch?v=${v.id}`, title: v.title, series: v.series ?? "", date: v.date, speaker: v.speaker ?? "", summary: v.summary.join("\n\n") })
              }
            >
              <Pencil className="h-4 w-4" aria-hidden /> Edit or feature
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AdminTeachings() {
  return (
    <ResourceManager
      col="teachings"
      title="Teachings"
      noun="Teaching"
      intro="Sermons, series and study material. Choose “Members only” for manuals and notes that shouldn't be public."
      defaults={() => ({ title: "", speaker: "Randolph Barnwell", date: today(), kind: "audio", visibility: "public", series: "", scripture: "", summary: "", mediaUrl: "", attachments: [] })}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "speaker", label: "Speaker", type: "text", required: true },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "kind", label: "Type", type: "select", options: Object.entries(KIND_LABEL) as [string, string][] },
        { name: "visibility", label: "Who can see it", type: "select", options: [["public", "Everyone"], ["members", "Members only"]] },
        { name: "series", label: "Series", type: "text" },
        { name: "scripture", label: "Main scripture", type: "text" },
        { name: "mediaUrl", label: "Audio or video", type: "url", upload: "public", hint: "A YouTube link, an MP3 link, or upload an audio file." },
        { name: "summary", label: "Summary", type: "textarea" },
        { name: "attachments", label: "Downloads (PDF manuals, notes)", type: "attachments", folder: (v) => (v.visibility === "members" ? "members" : "public") },
      ]}
      summary={(t) => `${formatDate(t.date)}, ${t.speaker}, ${KIND_LABEL[t.kind]}${t.visibility === "members" ? ", members only" : ""}`}
    />
  );
}

export function AdminSundaySchool() {
  return (
    <ResourceManager
      col="sundaySchool"
      title="Sunday School"
      noun="Post"
      intro="Lessons, notices and resources for parents. Only signed-in members can see these."
      defaults={() => ({ title: "", kind: "lesson", classGroup: "all", date: today(), memoryVerse: "", body: "", attachments: [] })}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "date", label: "For Sunday", type: "date", required: true },
        { name: "kind", label: "Type", type: "select", options: [["lesson", "Lesson"], ["notice", "Notice for parents"], ["resource", "Resource"]] },
        { name: "classGroup", label: "Class", type: "select", options: Object.entries(CLASS_GROUPS) as [string, string][] },
        { name: "memoryVerse", label: "Memory verse", type: "text" },
        { name: "body", label: "What parents should know", type: "textarea" },
        { name: "attachments", label: "Take-home sheets and files", type: "attachments", folder: () => "members" },
      ]}
      summary={(s) => `${formatDate(s.date)}, ${CLASS_GROUPS[s.classGroup]}`}
    />
  );
}

const nextSunday = () => {
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function AdminEvents() {
  return (
    <ResourceManager
      col="events"
      title="Events"
      noun="Event"
      intro="Everything that's coming up. Past events drop off the public list by themselves. Tick “Email members” to tell everyone who has event emails turned on."
      defaults={() => ({
        title: "",
        start: `${nextSunday()}T09:00`,
        end: `${nextSunday()}T11:00`,
        location: "UNITE Building, UKZN Howard College",
        description: "",
        category: "service",
        visibility: "public",
        announce: false,
      })}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "category", label: "Type", type: "select", options: Object.entries(EVENT_CATEGORIES) as [string, string][] },
        { name: "start", label: "Starts", type: "datetime", required: true },
        { name: "end", label: "Ends", type: "datetime" },
        { name: "location", label: "Where", type: "text", required: true },
        { name: "visibility", label: "Who can see it", type: "select", options: [["public", "Everyone"], ["members", "Members only"]] },
        { name: "description", label: "Details", type: "textarea" },
        { name: "announce", label: "Email members about this event", type: "checkbox", hint: "Sent once, when you publish." },
      ]}
      summary={(e) => `${e.start.replace("T", " at ")}, ${EVENT_CATEGORIES[e.category]}${e.visibility === "members" ? ", members only" : ""}`}
    />
  );
}

export function AdminAnnouncements() {
  return (
    <ResourceManager
      col="announcements"
      title="Announcements"
      noun="Announcement"
      intro="Pinned announcements show on the home page."
      defaults={() => ({ title: "", body: "", date: today(), pinned: true })}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "body", label: "Details", type: "textarea", required: true },
        { name: "pinned", label: "Show on the home page", type: "checkbox" },
      ]}
      summary={(a) => `${formatDate(a.date)}${a.pinned ? ", on the home page" : ""}`}
    />
  );
}

export function AdminPeople() {
  const { profile: me } = useAuth();
  const { rows, loading, error, reload } = useCollection("users", { sort: (a, b) => (a.role === "pending" ? -1 : 0) - (b.role === "pending" ? -1 : 0) || a.displayName.localeCompare(b.displayName) });
  const [q, setQ] = useState("");
  const list = rows.filter((u) => `${u.displayName} ${u.email}`.toLowerCase().includes(q.toLowerCase()));

  async function setRole(id: string, role: Role) {
    await api.update("users", id, { role });
    reload();
  }

  return (
    <div>
      <h1 className="display text-[1.75rem] text-ink sm:text-[2rem]">People</h1>
      <p className="mt-1 max-w-prose text-muted">Approve new members and choose what each person can do.</p>
      <dl className="mt-5 grid gap-x-6 gap-y-1 text-[15px] sm:grid-cols-2">
        <div><dt className="inline font-semibold">Member:</dt> <dd className="inline text-muted">Sunday School, study material, own prayers.</dd></div>
        <div><dt className="inline font-semibold">Sunday School teacher:</dt> <dd className="inline text-muted">Also posts Sunday School content.</dd></div>
        <div><dt className="inline font-semibold">Ministry team:</dt> <dd className="inline text-muted">Manages content and prayer-team requests.</dd></div>
        <div><dt className="inline font-semibold">Pastor / admin:</dt> <dd className="inline text-muted">Everything, including people and settings.</dd></div>
      </dl>
      <input className="field mt-6 max-w-sm" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" />
      <div className="mt-6">
        {error && <ErrorNote>{error}</ErrorNote>}
        {loading ? (
          <Spinner />
        ) : (
          <ul className="panel divide-y divide-ink/10 overflow-hidden">
            {list.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-semibold text-ink">
                    {u.displayName || "No name"} {u.role === "pending" && <Badge tone="blue">Waiting</Badge>}
                  </p>
                  <p className="text-sm text-muted">{[u.email, u.phone].filter(Boolean).join(", ")}</p>
                </div>
                <div className="flex items-center gap-2">
                  {u.role === "pending" && (
                    <button className="btn-blue py-2 text-sm" onClick={() => setRole(u.id, "member")}>Approve</button>
                  )}
                  <label>
                    <span className="sr-only">Access for {u.displayName}</span>
                    <select className="field py-2 text-[15px]" value={u.role} disabled={u.id === me?.id} onChange={(e) => setRole(u.id, e.target.value as Role)}>
                      {Object.entries(ROLE_LABELS).map(([r, l]) => (
                        <option key={r} value={r}>{l}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function AdminSettings() {
  const { settings, loading, save } = useSettings();
  const [draft, setDraft] = useState<SiteSettings | null>(null);
  const [msg, setMsg] = useState("");
  const s = draft ?? settings;
  const set = (k: keyof SiteSettings, v: string | boolean) => setDraft({ ...s, [k]: v });
  if (loading) return <Spinner />;

  const text = (k: keyof SiteSettings, label: string, hint?: string) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} className="field" value={String(s[k] ?? "")} onChange={(e) => set(k, e.target.value)} />
      {hint && <p className="hint">{hint}</p>}
    </div>
  );

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await save(s);
          setDraft(null);
          setMsg("Settings saved");
        } catch (err) {
          setMsg(friendlyError(err));
        }
      }}
      className="space-y-10"
    >
      <div>
        <h1 className="display text-[1.75rem] text-ink sm:text-[2rem]">Settings</h1>
        <p className="mt-1 text-muted">Details that change from time to time.</p>
      </div>

      <section className="panel space-y-5 p-6">
        <h2 className="text-2xl text-ink">YouTube and live streaming</h2>
        {text("youtubeChannelId", "YouTube channel ID", "Starts with UC. Find it in YouTube Studio › Settings › Channel › Advanced settings.")}
        <label className="flex items-center gap-2.5 font-semibold">
          <input type="checkbox" checked={s.liveNow} onChange={(e) => set("liveNow", e.target.checked)} className="h-4 w-4 accent-[#2B3BD8]" />
          We're live now: show the live stream on the home page
        </label>
      </section>

      <section className="panel space-y-5 p-6">
        <h2 className="text-2xl text-ink">Site notice</h2>
        {text("noticeBanner", "Notice bar", "A short line shown across the top of every page, e.g. a venue change. Leave empty to hide it.")}
      </section>

      <section className="panel grid gap-5 p-6 md:grid-cols-2">
        <h2 className="text-2xl text-ink md:col-span-2">Giving details</h2>
        {text("givingBank", "Bank and branch")}
        {text("givingAccountName", "Account name")}
        {text("givingAccountNumber", "Account number", "Leave empty to ask people to call for it.")}
        {text("givingBranchCode", "Branch code")}
        {text("givingSwiftCode", "Swift code", "For people giving from outside South Africa.")}
        {text("givingReference", "Reference to use")}
        {text("paypalUrl", "PayPal link")}
      </section>

      <div className="flex items-center gap-4">
        <button className="btn-blue" disabled={!draft}>Save settings</button>
        {msg && <span className="text-[15px] text-sea" role="status">{msg}</span>}
      </div>
    </form>
  );
}
