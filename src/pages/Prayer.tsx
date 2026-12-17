import { PrayerGlyph } from "../components/Glyphs";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import fellowship from "../assets/photos/fellowship.webp";
import { ErrorNote, PageHeader, friendlyError } from "../components/ui";
import { api } from "../data";
import { useAuth } from "../hooks/useAuth";
import { church } from "../lib/church";
import { CONSENT_VERSION, type PrayerRequest } from "../lib/types";

export default function Prayer() {
  const { user, profile } = useAuth();
  const [name, setName] = useState("");
  const [request, setRequest] = useState("");
  const [sharing, setSharing] = useState<PrayerRequest["sharing"]>("pastors");
  const [wantsContact, setWantsContact] = useState(false);
  const [contact, setContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  useEffect(() => {
    if (profile && !name) setName(profile.displayName);
    if (profile && !contact) setContact(profile.phone || profile.email);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (request.trim().length < 5) return setError("Write a few words about what you'd like prayer for.");
    if (wantsContact && !contact.trim()) return setError("Add a phone number or email so we can reach you.");
    if (!consent) return setError("Tick the box to agree to how we keep your request, so we can receive it.");
    setBusy(true);
    setError("");
    try {
      await api.create("prayerRequests", {
        name: name.trim() || "Anonymous",
        contact: wantsContact ? contact.trim() : "",
        request: request.trim().slice(0, 4000),
        sharing,
        wantsContact,
        status: "new",
        uid: user?.uid ?? null,
        consentAt: Date.now(),
        consentVersion: CONSENT_VERSION,
        createdAt: Date.now(),
      });
      setSent(true);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Ask for prayer"
        tone="hibiscus"
        intro="Whatever you're carrying, you don't have to carry it alone. Your request goes to the pastors, and only goes further if you say so."
        image={fellowship}
        imageAlt="The church family praying together"
      />
      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1.4fr_1fr]">
        {sent ? (
          <div className="panel p-8">
            <PrayerGlyph size={48} accent="hibiscus" className="text-ink" />
            <h2 ref={doneRef} tabIndex={-1} className="mt-4 text-3xl text-ink outline-none">Your request has been sent</h2>
            <p className="mt-2 max-w-prose text-muted">
              The pastors will be praying with you.
              {wantsContact ? " Someone will be in touch on the details you gave." : ""}
              {user ? " You can follow it from your members page." : ""}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {user && (
                <Link to="/members/prayers" className="btn-blue">
                  See my requests
                </Link>
              )}
              <button
                className="btn-quiet"
                onClick={() => {
                  setSent(false);
                  setRequest("");
                  setConsent(false);
                }}
              >
                Send another request
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="panel space-y-6 p-6 sm:p-8" noValidate>
            <div>
              <label className="label" htmlFor="pr-name">
                Your name
              </label>
              <input id="pr-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              <p className="hint">Leave it blank to send anonymously.</p>
            </div>
            <div>
              <label className="label" htmlFor="pr-request">
                What would you like prayer for?
              </label>
              <textarea id="pr-request" className="field min-h-[160px]" value={request} onChange={(e) => setRequest(e.target.value)} required maxLength={4000} />
            </div>
            <fieldset>
              <legend className="label">Who can see it?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["pastors", "Pastors only", "Kept between you and the pastors."],
                    ["prayer-team", "Pastors and the prayer team", "A small, trusted team joins in prayer."],
                  ] as const
                ).map(([v, label, hint]) => (
                  <label key={v} className={`cursor-pointer rounded-ctl border p-4 ${sharing === v ? "border-blue bg-blue-soft/60" : "border-ink/10"}`}>
                    <input type="radio" name="sharing" value={v} checked={sharing === v} onChange={() => setSharing(v)} className="mr-2 accent-[#2B3BD8]" />
                    <span className="font-semibold">{label}</span>
                    <span className="mt-1 block text-sm text-muted">{hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label className="flex items-center gap-2.5 font-semibold">
                <input type="checkbox" checked={wantsContact} onChange={(e) => setWantsContact(e.target.checked)} className="h-4 w-4 accent-[#2B3BD8]" />
                I'd like someone to contact me
              </label>
              {wantsContact && (
                <div className="mt-3">
                  <label className="label" htmlFor="pr-contact">
                    Phone or email
                  </label>
                  <input id="pr-contact" className="field" value={contact} onChange={(e) => setContact(e.target.value)} />
                </div>
              )}
            </div>
            <label className="flex items-start gap-2.5 rounded-xl bg-hibiscus-soft p-4 text-[15px]">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#2B3BD8]" />
              <span>
                I agree that Gate DC may keep this request and share it only as I chose above, as set out in the{" "}
                <Link to="/privacy" className="link">
                  privacy notice
                </Link>
                .
              </span>
            </label>
            {error && <ErrorNote>{error}</ErrorNote>}
            <button className="btn-blue px-6 py-3" disabled={busy}>
              {busy ? "Sending…" : "Send prayer request"}
            </button>
          </form>
        )}

        <aside className="space-y-6 text-muted">
          <div>
            <h2 className="text-2xl text-ink">Need to talk now?</h2>
            <p className="mt-2">Call the church on:</p>
            <ul className="mt-2 space-y-1">
              {church.contact.phones.map((p) => (
                <li key={p}>
                  <a className="link" href={`tel:${p.replace(/\s/g, "")}`}>
                    {p}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {!user && (
            <p>
              <Link to="/account/sign-in" className="link">
                Sign in
              </Link>{" "}
              first if you'd like to follow your requests and see when they're marked as answered.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
