import clsx from "clsx";
import { BookOpen, Download, HandHeart, School } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import sundaySchoolPhoto from "../../assets/photos/sunday-school.webp";
import { TeachingRow } from "../../components/TeachingRow";
import { Badge, Empty, ErrorNote, PageHeader, Spinner, formatDate } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useCollection } from "../../hooks/useData";
import { CLASS_GROUPS, ROLE_LABELS, isMember, type ClassGroup, type PrayerStatus } from "../../lib/types";

export function MembersHub() {
  const { profile } = useAuth();
  const member = isMember(profile?.role);
  const first = profile?.displayName?.split(" ")[0] || "friend";
  const notices = useCollection("sundaySchool", { where: [["kind", "notice"]], enabled: member });

  return (
    <>
      <PageHeader title={`Welcome, ${first}`} intro={profile ? `Signed in as ${profile.email}. Access: ${ROLE_LABELS[profile.role]}.` : undefined} />
      <div className="wrap py-12">
        {!member ? (
          <div className="panel max-w-2xl p-8">
            <h2 className="text-2xl text-ink">Your account is waiting for approval</h2>
            <p className="mt-2 text-muted">
              A pastor will confirm your membership soon. Until then you can still{" "}
              <Link to="/prayer" className="link">send a prayer request</Link> and{" "}
              <Link to="/teachings" className="link">browse public teachings</Link>.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-3">
              <Tile to="/members/sunday-school" icon={<School />} title="Sunday School" text="Lessons, memory verses and take-home sheets for each class." />
              <Tile to="/members/study" icon={<BookOpen />} title="Study material" text="Study manuals, notes and members' teachings from the pastors." />
              <Tile to="/members/prayers" icon={<HandHeart />} title="My prayer requests" text="See your requests and when they're marked as answered." />
            </div>
            {notices.rows.length > 0 && (
              <section className="mt-14">
                <h2 className="section-title">Notices for parents</h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {notices.rows.slice(0, 4).map((n) => (
                    <article key={n.id} className="border-l-2 border-blue pl-5">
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

function Tile({ to, icon, title, text }: { to: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="group panel block p-6 transition-colors hover:border-blue">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-soft text-blue [&>svg]:h-6 [&>svg]:w-6" aria-hidden>
        {icon}
      </span>
      <h2 className="mt-4 text-2xl text-ink group-hover:text-blue">{title}</h2>
      <p className="mt-1 text-muted">{text}</p>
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
        intro="What your children are learning, what to bring, and how to keep the conversation going at home."
        image={sundaySchoolPhoto}
        imageAlt="Sunday School children singing with actions"
      />
      <div className="wrap py-12">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by class">
          {(["", ...Object.keys(CLASS_GROUPS).filter((k) => k !== "all")] as (ClassGroup | "")[]).map((g) => (
            <button
              key={g || "every"}
              onClick={() => setGroup(g)}
              aria-pressed={group === g}
              className={clsx(
                "rounded-full border px-4 py-2 text-[15px] font-semibold",
                group === g ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
              )}
            >
              {g ? CLASS_GROUPS[g] : "Every class"}
            </button>
          ))}
        </div>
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
                  <Badge tone={item.kind === "notice" ? "blue" : item.kind === "lesson" ? "sea" : "muted"}>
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
                        <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[15px] font-semibold text-ink hover:border-blue hover:text-blue">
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
      <PageHeader title="Study material" intro="Study manuals, notes and teachings shared with the household." />
      <div className="wrap py-12">
        {error && <ErrorNote>{error}</ErrorNote>}
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <Empty title="No study material yet">When the pastors share manuals or notes with members, they'll be here.</Empty>
        ) : (
          <div className="divide-y divide-line border-y border-line">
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
  const { rows, loading, error } = useCollection("prayerRequests", { where: [["uid", user?.uid ?? "_"]], enabled: !!user });
  return (
    <>
      <PageHeader title="My prayer requests" intro="Requests you've sent while signed in." />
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
                <p className="mt-3 text-sm text-muted">{p.sharing === "pastors" ? "Shared with the pastors only" : "Shared with the pastors and prayer team"}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </>
  );
}
