import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { GateMark } from "../components/Brand";
import { ErrorNote, friendlyError } from "../components/ui";
import { api, hasFirebase } from "../data";
import { useAuth } from "../hooks/useAuth";
import type { Role } from "../lib/types";
import congregation from "../assets/photos/congregation.webp";
import { ROLE_LABELS } from "../lib/types";

export function SignIn() {
  return <AuthForm mode="sign-in" />;
}
export function Join() {
  return <AuthForm mode="join" />;
}

function AuthForm({ mode }: { mode: "sign-in" | "join" }) {
  const { user } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const from = (loc.state as { from?: string } | null)?.from ?? "/members";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (user) return <Navigate to={from} replace />;

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      nav(from, { replace: true });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (mode === "join") {
      if (!name.trim()) return setError("Add your full name so the pastors know who you are.");
      if (!consent) return setError("Tick the box to agree to the privacy notice before creating your account.");
      run(() => api.signUp(name.trim(), email.trim(), password, phone.trim() || undefined, true));
    } else run(() => api.signIn(email.trim(), password));
  }

  async function reset() {
    if (!email) return setError("Type your email above first, then choose reset password.");
    try {
      await api.resetPassword(email.trim());
      setNotice(`We've sent a reset link to ${email}.`);
      setError("");
    } catch (e) {
      setError(friendlyError(e));
    }
  }

  return (
    <div className="bg-ink bg-cover bg-center" style={{ backgroundImage: `linear-gradient(rgba(12,26,36,.82), rgba(12,26,36,.82)), url(${congregation})` }}>
      <div className="wrap grid min-h-[calc(100vh-4rem)] place-items-center py-14">
        <div className="w-full max-w-md rounded-card bg-white p-6 sm:p-8">
          <GateMark className="h-11 w-11 text-blue" />
          <h1 className="mt-4 text-3xl text-ink">{mode === "join" ? "Join the members' area" : "Member sign-in"}</h1>
          {loc.state && (loc.state as { from?: string }).from && (
            <p className="mt-3 rounded-ctl border border-sun/40 bg-sun-soft px-3.5 py-2.5 text-[15px] text-sun-deep">
              {(loc.state as { from: string }).from.includes("sunday-school")
                ? "Sunday School is for church families. Sign in, or create an account for a pastor to approve."
                : "That page is for members. Sign in to continue."}
            </p>
          )}
          <p className="mt-2 text-muted">
            {mode === "join"
              ? "Create an account for Sunday School, study material and following your prayer requests. A pastor approves new accounts."
              : "Sign in for Sunday School, study material and your prayer requests."}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {mode === "join" && (
              <>
                <div>
                  <label className="label" htmlFor="name">Full name</label>
                  <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </div>
                <div>
                  <label className="label" htmlFor="phone">Cellphone <span className="font-normal text-muted">(optional)</span></label>
                  <input id="phone" className="field" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" />
                </div>
              </>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "join" ? "new-password" : "current-password"}
              />
              {mode === "join" && <p className="hint">At least 6 characters.</p>}
            </div>
            {mode === "join" && (
              <label className="flex items-start gap-2.5 text-[15px]">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#2B3BD8]" />
                <span>
                  I agree to the{" "}
                  <Link to="/privacy" className="link">
                    privacy notice
                  </Link>{" "}
                  and to Gate DC keeping my details for the members' area.
                </span>
              </label>
            )}
            {error && <ErrorNote>{error}</ErrorNote>}
            {notice && <p className="rounded-lg bg-sea-glass px-4 py-3 text-[15px] text-sea">{notice}</p>}
            <button className="btn-blue w-full py-3" disabled={busy}>
              {busy ? "One moment…" : mode === "join" ? "Create account" : "Sign in"}
            </button>
          </form>

          {hasFirebase && (
            <button className="btn mt-3 w-full border border-ink/10 py-3 text-ink hover:bg-paper" onClick={() => {
                if (mode === "join" && !consent) return setError("Tick the box to agree to the privacy notice first.");
                run(() => api.signInWithGoogle(mode === "join"));
              }}
              disabled={busy}
            >
              Continue with Google
            </button>
          )}

          <div className="mt-6 flex flex-wrap justify-between gap-2 text-[15px]">
            {mode === "sign-in" ? (
              <>
                <Link to="/account/join" state={loc.state} className="link">Create an account</Link>
                <button onClick={reset} className="link">Reset password</button>
              </>
            ) : (
              <Link to="/account/sign-in" state={loc.state} className="link">I already have an account</Link>
            )}
          </div>

          {!hasFirebase && api.demoSignIn && (
            <div className="mt-8 border-t border-ink/10 pt-6">
              <p className="text-sm font-semibold text-ink">Demo mode: try the platform as</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["admin", "team", "teacher", "member", "pending"] as Role[]).map((r) => (
                  <button key={r} className="btn-line btn-sm" onClick={() => run(() => api.demoSignIn!(r))}>
                    {ROLE_LABELS[r]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
