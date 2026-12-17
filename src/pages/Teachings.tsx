import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import preaching from "../assets/photos/pastor-preaching.webp";
import { KIND_LABEL, TeachingRow } from "../components/TeachingRow";
import { Empty, ErrorNote, PageHeader, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useCollection } from "../hooks/useData";
import { church } from "../lib/church";
import { isMember, type Teaching } from "../lib/types";

export default function Teachings() {
  const { profile } = useAuth();
  const member = isMember(profile?.role);
  const { rows, loading, error } = useCollection("teachings", { where: member ? [] : [["visibility", "public"]] });
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Teaching["kind"] | "">("");
  const [speaker, setSpeaker] = useState("");

  const speakers = useMemo(() => [...new Set(rows.map((r) => r.speaker))].sort(), [rows]);
  const kinds = useMemo(() => [...new Set(rows.map((r) => r.kind))], [rows]);
  const filtered = rows.filter(
    (r) =>
      (!kind || r.kind === kind) &&
      (!speaker || r.speaker === speaker) &&
      (!q || `${r.title} ${r.series ?? ""} ${r.scripture ?? ""} ${r.summary ?? ""}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      <PageHeader
        title="Teachings"
        tone="blue"
        intro="Sunday messages, teaching series and study material. Members can also open study manuals and notes after signing in."
        image={preaching}
        imageAlt="Pastor Randolph Barnwell teaching at the podium"
      />
      <div className="wrap py-12">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <label className="relative">
            <span className="sr-only">Search teachings</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
            <input className="field pl-11" placeholder="Search by title, series or scripture" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label>
            <span className="sr-only">Type</span>
            <select className="field" value={kind} onChange={(e) => setKind(e.target.value as Teaching["kind"] | "")}>
              <option value="">All types</option>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Speaker</span>
            <select className="field" value={speaker} onChange={(e) => setSpeaker(e.target.value)}>
              <option value="">All speakers</option>
              {speakers.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>

        {!member && (
          <p className="mt-5 text-[15px] text-muted">
            Study manuals and members' notes are hidden.{" "}
            <Link to="/account/sign-in" className="link">
              Sign in to see them
            </Link>
          </p>
        )}

        <div className="mt-8">
          {error && <ErrorNote>{error}</ErrorNote>}
          {loading ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <Empty title={rows.length ? "Nothing matches those filters" : "No teachings yet"}>
              {rows.length ? "Clear the search or pick another speaker." : "Teachings added in Admin will be listed here."}
            </Empty>
          ) : (
            <div className="divide-y divide-line border-y border-line">
              {filtered.map((t) => (
                <TeachingRow key={t.id} t={t} locked={false} />
              ))}
            </div>
          )}
        </div>

        <p className="mt-10 text-[15px] text-muted">
          Looking for older audio, books or Bible reading plans? They're on{" "}
          <a className="link" href={church.social.resources} target="_blank" rel="noreferrer">
            Pastor Randolph's resources page
          </a>
          .
        </p>
      </div>
    </>
  );
}
