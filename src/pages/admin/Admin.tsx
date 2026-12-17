import clsx from "clsx";
import { useState } from "react";
import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import { Badge, Empty, ErrorNote, Spinner, formatDate, friendlyError } from "../../components/ui";
import { api } from "../../data";
import { useAuth } from "../../hooks/useAuth";
import { useCollection, useSettings } from "../../hooks/useData";
import { CLASS_GROUPS, EVENT_CATEGORIES, ROLE_LABELS, canEditContent, type PrayerStatus, type Role, type SiteSettings } from "../../lib/types";
import { KIND_LABEL } from "../../components/TeachingRow";
import { ResourceManager } from "./ResourceManager";

const today = () => new Date().toISOString().slice(0, 10);

export function AdminLayout() {
  const { profile } = useAuth();
  const content = canEditContent(profile?.role);
  const links = [
    { to: "/admin", label: "Overview", end: true, show: content },
    { to: "/admin/prayers", label: "Prayer requests", show: content },
    { to: "/admin/services", label: "Services", show: content },
    { to: "/admin/teachings", label: "Teachings", show: content },
    { to: "/admin/sunday-school", label: "Sunday School", show: true },
    { to: "/admin/events", label: "Events", show: content },
    { to: "/admin/announcements", label: "Announcements", show: content },
    { to: "/admin/people", label: "People", show: profile?.role === "admin" },
    { to: "/admin/settings", label: "Settings", show: profile?.role === "admin" },
  ].filter((l) => l.show);

  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="Admin" className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 font-display text-xl text-ink">Admin</p>
        <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  clsx(
                    "block whitespace-nowrap rounded-lg px-3 py-2 text-[15px] font-medium",
                    isActive ? "bg-ink text-white" : "text-ink hover:bg-ink/5",
                  )
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">
        <Outlet />
      </div>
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
  const services = useCollection("services", { enabled: content });
  if (!content) return <Navigate to="sunday-school" replace />;
  const stats: [string, number, string][] = [
    ["New prayer requests", prayers.rows.length, "/admin/prayers"],
    ...(profile?.role === "admin" ? ([["Accounts to approve", users.rows.length, "/admin/people"]] as [string, number, string][]) : []),
    ["Teachings", teachings.rows.length, "/admin/teachings"],
    ["Services", services.rows.length, "/admin/services"],
  ];
  return (
    <div>
      <h1 className="text-3xl text-ink sm:text-4xl">Good to see you, {profile?.displayName?.split(" ")[0]}</h1>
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
        <Link to="/admin/services" className="btn-blue">Add Sunday's service</Link>
        <Link to="/admin/teachings" className="btn border border-line text-ink hover:bg-white">Upload a teaching</Link>
        <Link to="/admin/sunday-school" className="btn border border-line text-ink hover:bg-white">Post a Sunday School lesson</Link>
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
      <h1 className="text-3xl text-ink sm:text-4xl">Prayer requests</h1>
      <p className="mt-1 max-w-prose text-muted">
        Requests marked “pastors only” are visible to the pastor/admin role. Everything else is shared with the ministry team.
      </p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {(["new", "praying", "answered", ""] as const).map((s) => (
          <button
            key={s || "all"}
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
            className={clsx("rounded-full border px-4 py-1.5 text-[15px] font-semibold", filter === s ? "border-ink bg-ink text-white" : "border-line bg-white text-ink")}
          >
            {s ? STATUS_LABEL[s] : "All"} ({s ? rows.filter((r) => r.status === s).length : rows.length})
          </button>
        ))}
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
                    className={clsx("rounded-full border px-3.5 py-1.5 text-sm font-semibold", p.status === s ? "border-blue bg-blue text-white" : "border-line text-ink hover:border-blue")}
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
      intro="Paste the YouTube link for each Sunday. The newest one (or the one marked featured) plays on the home page."
      defaults={() => ({ title: "Sunday service", youtubeUrl: "", date: today(), speaker: "", featured: false })}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "date", label: "Date", type: "date", required: true },
        { name: "youtubeUrl", label: "YouTube link", type: "url", required: true, hint: "Any YouTube link works, including youtu.be and live links." },
        { name: "speaker", label: "Speaker", type: "text" },
        { name: "featured", label: "Feature on the home page", type: "checkbox" },
      ]}
      summary={(s) => `${formatDate(s.date)}${s.speaker ? `, ${s.speaker}` : ""}${s.featured ? ", featured" : ""}`}
    />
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
      <h1 className="text-3xl text-ink sm:text-4xl">People</h1>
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
          <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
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
        <h1 className="text-3xl text-ink sm:text-4xl">Settings</h1>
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
