import { Download } from "lucide-react";
import { BlocksGlyph, BookGlyph, PrayerGlyph } from "../../components/Glyphs";
import { useState } from "react";
import { Link } from "react-router-dom";
import sundaySchoolPhoto from "../../assets/photos/sunday-school.webp";
import { TeachingRow } from "../../components/TeachingRow";
import { Badge, Empty, ErrorNote, PageHeader, Segmented, Spinner, formatDate, friendlyError } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useCollection } from "../../hooks/useData";
import { api, hasFirebase } from "../../data";
import type { Tone } from "../../lib/tones";
import { CLASS_GROUPS, CONSENT_VERSION, ROLE_LABELS, canEditContent, isMember, wantsEmail, type ClassGroup, type NotifyPrefs, type PrayerStatus } from "../../lib/types";

export function MembersHub() {
  const { profile } = useAuth();
  const member = isMember(profile?.role);
  const first = profile?.displayName?.split(" ")[0] || "friend";
  const notices = useCollection("sundaySchool", { where: [["kind", "notice"]], enabled: member });

  return (
    <>
      <PageHeader title={`Welcome, ${first}`} crumbs={[{ label: "Home", to: "/" }, { label: "Members' area" }]} intro={profile ? `Signed in as ${profile.email}. Access: ${ROLE_LABELS[profile.role]}.` : undefined} />
      <div className="wrap py-12">
        <ConsentPrompt />
        {!member ? (
          <div className="panel max-w-2xl p-8">
            <h2 className="text-2xl text-ink">Your account is waiting for approval</h2>
            <p className="mt-2 text-muted">
              A pastor will confirm your membership soon. Until then you can still{" "}
              <Link to="/prayer" className="link">send a prayer request</Link> and{" "}
              <Link to="/teachings" className="link">browse public teachings</Link>. You can update your details in{" "}
              <Link to="/members/account" className="link">My account</Link>.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-3">
              <Tile to="/members/sunday-school" icon={<BlocksGlyph size={36} accent="sun" />} title="Sunday School"
        tone="sun" text="Lessons, memory verses and take-home sheets for each class." />
              <Tile to="/members/study" icon={<BookGlyph size={36} accent="blue" />} title="Study material"
        tone="blue" text="Study manuals, notes and members' teachings from the pastors." />
              <Tile to="/members/prayers" icon={<PrayerGlyph size={36} accent="hibiscus" />} title="My prayer requests"
        tone="hibiscus" text="See your requests and when they're marked as answered." />
            </div>
            <p className="mt-6 text-[15px] text-muted">
              Choose which emails you get, or update your details, in{" "}
              <Link to="/members/account" className="link">My account</Link>.
            </p>
            {notices.rows.length > 0 && (
              <section className="mt-14">
                <h2 className="section-title">Notices for parents</h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {notices.rows.slice(0, 4).map((n) => (
                    <article key={n.id} className="rounded-r-xl border-l-4 border-sun bg-sun-soft py-3 pl-5 pr-4">
                      <p className="text-sm text-muted">{formatDate(n.date)}, {CLASS_GROUPS[n.classGroup]}</p>
                      <h3 className="mt-1 text-xl text-ink">{n.title}</h3>
                      {n.body && <p className="mt-1 text-muted">{n.body}</p>}
                    </article>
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

function Tile({ to, icon, title, text }: { to: string; icon: React.ReactNode; title: string; text: string; tone?: Tone }) {
  return (
    <Link to={to} className="group panel flex flex-col p-6 transition-[border-color,box-shadow] hover:border-ink/20 hover:shadow-lift">
      <span className="text-ink" aria-hidden>
        {icon}
      </span>
      <h2 className="mt-5 text-xl text-ink">{title}</h2>
      <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{text}</p>
    </Link>
  );
}

export function SundaySchool() {
  const { rows, loading, error } = useCollection("sundaySchool");
  const [group, setGroup] = useState<ClassGroup | "">("");
  const filtered = rows.filter((r) => !group || r.classGroup === group || r.classGroup === "all");

  return (
    <>
      <PageHeader
        title="Sunday School"
        crumbs={[{ label: "Home", to: "/" }, { label: "Members' area", to: "/members" }, { label: "Sunday School" }]}
        tone="sun"
        intro="What your children are learning, what to bring, and how to keep the conversation going at home."
        image={sundaySchoolPhoto}
        imageAlt="Sunday School children singing with actions"
      />
      <div className="wrap py-12">
        <Segmented
          label="Filter by class"
          value={group}
          onChange={setGroup}
          options={[["", "Every class"], ...(Object.keys(CLASS_GROUPS).filter((k) => k !== "all") as ClassGroup[]).map((g) => [g, CLASS_GROUPS[g]] as [ClassGroup, string])]}
        />
        <div className="mt-8 space-y-5">
          {error && <ErrorNote>{error}</ErrorNote>}
          {loading ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <Empty title="Nothing posted for this class yet">Teachers post lessons and notices here each week.</Empty>
          ) : (
            filtered.map((item) => (
              <article key={item.id} className="panel p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={item.kind === "notice" ? "hibiscus" : item.kind === "lesson" ? "sun" : "lagoon"}>
                    {item.kind === "lesson" ? "Lesson" : item.kind === "notice" ? "Notice" : "Resource"}
                  </Badge>
                  <span className="text-sm text-muted">
                    {CLASS_GROUPS[item.classGroup]}, {formatDate(item.date)}
                  </span>
                </div>
                <h2 className="mt-3 text-2xl text-ink">{item.title}</h2>
                {item.memoryVerse && (
                  <p className="mt-2 text-[15px]">
                    <span className="text-muted">Memory verse:</span> <span className="font-semibold">{item.memoryVerse}</span>
                  </p>
                )}
                {item.body && <p className="mt-3 max-w-prose whitespace-pre-line text-muted">{item.body}</p>}
                {!!item.attachments?.length && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {item.attachments.map((a) => (
                      <li key={a.url}>
                        <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-ctl border border-ink/10 px-4 py-2 text-[15px] font-semibold text-ink hover:border-blue hover:text-blue">
                          <Download className="h-4 w-4" aria-hidden /> {a.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </>
  );
}

export function Study() {
  const { rows, loading, error } = useCollection("teachings", { where: [["visibility", "members"]] });
  return (
    <>
      <PageHeader title="Study material" crumbs={[{ label: "Home", to: "/" }, { label: "Members' area", to: "/members" }, { label: "Study material" }]} tone="blue" intro="Study manuals, notes and teachings shared with the household." />
      <div className="wrap py-12">
        {error && <ErrorNote>{error}</ErrorNote>}
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <Empty title="No study material yet">When the pastors share manuals or notes with members, they'll be here.</Empty>
        ) : (
          <div className="divide-y divide-line border-y border-ink/10">
            {rows.map((t) => (
              <TeachingRow key={t.id} t={t} locked={false} />
            ))}
          </div>
        )}
        <Link to="/teachings" className="link mt-8 inline-block">All teachings, including public messages</Link>
      </div>
    </>
  );
}

const STATUS: Record<PrayerStatus, [string, "blue" | "sea" | "muted"]> = {
  new: ["Received", "muted"],
  praying: ["Being prayed for", "blue"],
  answered: ["Answered", "sea"],
};

export function MyPrayers() {
  const { user } = useAuth();
  const { rows, loading, error, reload } = useCollection("prayerRequests", { where: [["uid", user?.uid ?? "_"]], enabled: !!user });
  const [confirmId, setConfirmId] = useState<string | null>(null);
  return (
    <>
      <PageHeader title="My prayer requests" crumbs={[{ label: "Home", to: "/" }, { label: "Members' area", to: "/members" }, { label: "My prayer requests" }]} tone="hibiscus" intro="Requests you've sent while signed in." />
      <div className="wrap py-12">
        <Link to="/prayer" className="btn-blue">Send a new request</Link>
        <div className="mt-8 space-y-4">
          {error && <ErrorNote>{error}</ErrorNote>}
          {loading ? (
            <Spinner />
          ) : rows.length === 0 ? (
            <Empty title="You haven't sent any requests yet">Requests you send while signed in will show here.</Empty>
          ) : (
            rows.map((p) => (
              <article key={p.id} className="panel p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-muted">{formatDate(p.createdAt)}</span>
                  <Badge tone={STATUS[p.status][1]}>{STATUS[p.status][0]}</Badge>
                </div>
                <p className="mt-3 whitespace-pre-line">{p.request}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-muted">{p.sharing === "pastors" ? "Shared with the pastors only" : "Shared with the pastors and prayer team"}</p>
                  {confirmId === p.id ? (
                    <span className="flex items-center gap-2">
                      <button
                        className="btn bg-red-700 py-1.5 text-sm text-white hover:bg-red-800"
                        onClick={async () => {
                          await api.remove("prayerRequests", p.id);
                          setConfirmId(null);
                          reload();
                        }}
                      >
                        Delete request
                      </button>
                      <button className="btn-quiet text-sm" onClick={() => setConfirmId(null)}>Keep it</button>
                    </span>
                  ) : (
                    <button className="btn-quiet text-sm text-red-700 hover:bg-red-50" onClick={() => setConfirmId(p.id)}>Delete</button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </>
  );
}

/** Shown in the members' area when someone hasn't agreed to the current privacy notice (e.g. Google sign-in, or a new version). */
export function ConsentPrompt() {
  const { profile, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!profile || profile.consentVersion === CONSENT_VERSION) return null;
  return (
    <div className="mb-8 rounded-card border border-blue/30 bg-blue-soft p-6">
      <h2 className="text-xl text-ink">Please read our privacy notice</h2>
      <p className="mt-1 max-w-prose text-ink/80">
        It explains how we keep your details and prayer requests. Agree to it to keep using the members' area.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          className="btn-blue"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await api.update("users", profile.id, { consentAt: Date.now(), consentVersion: CONSENT_VERSION });
            await refreshProfile();
            setBusy(false);
          }}
        >
          I agree
        </button>
        <Link to="/privacy" className="btn-quiet">
          Read the privacy notice
        </Link>
      </div>
    </div>
  );
}

export function MyAccount() {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.displayName ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [notify, setNotify] = useState<NotifyPrefs>(profile?.notify ?? {});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  if (!profile) return null;
  const role = profile.role;

  const options: { key: keyof NotifyPrefs; label: string; hint: string; show: boolean }[] = [
    { key: "sundaySchool", label: "Sunday School posts", hint: "When a teacher posts a lesson or notice for parents.", show: isMember(role) },
    { key: "events", label: "New events", hint: "When the church announces an event.", show: isMember(role) },
    { key: "prayer", label: "New prayer requests", hint: "For the pastors and prayer team.", show: canEditContent(role) },
    { key: "signups", label: "Accounts waiting for approval", hint: "When someone joins the members' area.", show: role === "admin" },
  ];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      await api.update("users", profile!.id, { displayName: name.trim(), phone: phone.trim(), notify });
      await refreshProfile();
      setMsg("Your details are saved");
    } catch (x) {
      setErr(friendlyError(x));
    }
  }

  return (
    <>
      <PageHeader title="My account" crumbs={[{ label: "Home", to: "/" }, { label: "Members' area", to: "/members" }, { label: "My account" }]} intro="Your details, the emails you get from us, and your data." />
      <div className="wrap grid gap-10 py-12 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={save} className="panel space-y-6 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="acc-name">Full name</label>
              <input id="acc-name" className="field" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="acc-phone">Cellphone</label>
              <input id="acc-phone" className="field" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
            </div>
          </div>
          {options.some((o) => o.show) && (
          <fieldset>
            <legend className="label">Email me about</legend>
            <div className="space-y-3">
              {options
                .filter((o) => o.show)
                .map((o) => (
                  <label key={o.key} className="flex items-start gap-3 rounded-ctl border border-ink/10 p-4">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-[#2B3BD8]"
                      checked={wantsEmail({ notify }, o.key)}
                      onChange={(e) => setNotify({ ...notify, [o.key]: e.target.checked })}
                    />
                    <span>
                      <span className="font-semibold">{o.label}</span>
                      <span className="block text-sm text-muted">{o.hint}</span>
                    </span>
                  </label>
                ))}
            </div>
            <p className="hint">
              Emails go to {profile.email}.{!hasFirebase && " In demo mode no emails are sent; your choices are still saved."}
            </p>
          </fieldset>
          )}
          {err && <ErrorNote>{err}</ErrorNote>}
          <div className="flex items-center gap-4">
            <button className="btn-blue">Save my details</button>
            {msg && <span className="text-[15px] text-sea" role="status">{msg}</span>}
          </div>
        </form>

        <aside className="space-y-8">
          <div>
            <h2 className="text-2xl text-ink">Your data</h2>
            <p className="mt-2 text-muted">
              {profile.consentAt ? `You agreed to the privacy notice on ${formatDate(profile.consentAt)}.` : "You haven't agreed to the privacy notice yet."}{" "}
              <Link to="/privacy" className="link">Read it</Link>
            </p>
            <Link to="/members/prayers" className="link mt-3 inline-block">See or delete my prayer requests</Link>
          </div>
          <div className="rounded-card border border-red-200 bg-red-50/60 p-5">
            <h2 className="text-xl text-ink">Delete my account</h2>
            <p className="mt-1 text-[15px] text-muted">
              Removes your details, your prayer requests and your login. You can always join again later.
            </p>
            {confirmDelete ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm">This can't be undone.</span>
                <button
                  className="btn bg-red-700 py-2 text-sm text-white hover:bg-red-800"
                  onClick={async () => {
                    try {
                      await api.deleteAccount();
                    } catch (x) {
                      setErr(friendlyError(x));
                      setConfirmDelete(false);
                    }
                  }}
                >
                  Delete everything
                </button>
                <button className="btn-quiet text-sm" onClick={() => setConfirmDelete(false)}>Keep my account</button>
              </div>
            ) : (
              <button className="btn mt-4 border border-red-300 py-2 text-sm text-red-800 hover:bg-red-100" onClick={() => setConfirmDelete(true)}>
                Delete my account
              </button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
