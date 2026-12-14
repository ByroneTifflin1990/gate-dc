import clsx from "clsx";
import { LogOut, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api, hasFirebase } from "../data";
import { resetDemo } from "../data/demoBackend";
import { useAuth } from "../hooks/useAuth";
import { useSettings } from "../hooks/useData";
import { church } from "../lib/church";
import { canEditContent, canEditSundaySchool } from "../lib/types";
import { ArchMark } from "./ui";

const NAV = [
  { to: "/watch", label: "Watch" },
  { to: "/teachings", label: "Teachings" },
  { to: "/prayer", label: "Prayer" },
  { to: "/visit", label: "Visit" },
  { to: "/about", label: "About" },
  { to: "/give", label: "Give" },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { profile } = useAuth();
  const { settings } = useSettings();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const staff = canEditContent(profile?.role) || canEditSundaySchool(profile?.role);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-gold">
        Skip to content
      </a>
      {!hasFirebase && (
        <div className="bg-gold-soft text-[14px] text-ink">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5">
            <span>Demo mode: changes are saved in this browser only until Firebase is connected.</span>
            <button onClick={resetDemo} className="font-semibold underline underline-offset-2">
              Reset demo
            </button>
          </div>
        </div>
      )}
      {settings.noticeBanner && (
        <div className="bg-sea text-[15px] text-white">
          <div className="wrap py-2">{settings.noticeBanner}</div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label={`${church.name}, home`}>
            <ArchMark className="h-7 w-7 text-gold" />
            <span className="font-display text-xl leading-none">
              Gate <span className="text-gold">DC</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  clsx(
                    "rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors",
                    isActive ? "bg-white/10 text-gold" : "text-white/80 hover:text-white",
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {staff && (
              <Link to="/admin" className="btn-quiet text-white/80 hover:bg-white/10 hover:text-white">
                Admin
              </Link>
            )}
            {profile ? (
              <Link to="/members" className="btn-gold py-2">
                Members
              </Link>
            ) : (
              <Link to="/account/sign-in" className="btn-line py-2 text-white/90">
                Member sign-in
              </Link>
            )}
          </div>

          <button
            className="rounded-full p-2 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav id="mobile-nav" className="border-t border-white/10 lg:hidden" aria-label="Main">
            <div className="wrap flex flex-col py-3">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  className={({ isActive }) =>
                    clsx("py-3 font-display text-2xl", isActive ? "text-gold" : "text-white")
                  }
                >
                  {n.label}
                </NavLink>
              ))}
              <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                {profile ? (
                  <Link to="/members" className="btn-gold">
                    Members
                  </Link>
                ) : (
                  <Link to="/account/sign-in" className="btn-gold">
                    Member sign-in
                  </Link>
                )}
                {staff && (
                  <Link to="/admin" className="btn-line">
                    Admin
                  </Link>
                )}
              </div>
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

function Footer() {
  const { profile } = useAuth();
  return (
    <footer className="bg-ink text-white/75">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5 text-white">
            <ArchMark className="h-8 w-8 text-gold" />
            <span className="font-display text-2xl">{church.name}</span>
          </div>
          <p className="mt-4 max-w-sm">
            Sundays at {church.service.time}, {church.service.venue}, {church.service.place}.
          </p>
          <p className="mt-4 max-w-sm font-display text-lg text-gold-soft">
            “{church.scripture.text}”
            <span className="mt-1 block font-sans text-sm text-white/55">{church.scripture.ref}</span>
          </p>
        </div>
        <div>
          <p className="font-semibold text-white">Contact</p>
          <ul className="mt-3 space-y-1.5">
            {church.contact.phones.map((p) => (
              <li key={p}>
                <a className="hover:text-white" href={`tel:${p.replace(/\s/g, "")}`}>
                  {p}
                </a>
              </li>
            ))}
            <li>
              <a className="hover:text-white" href={`mailto:${church.contact.email}`}>
                {church.contact.email}
              </a>
            </li>
            <li className="text-white/55">{church.contact.postal}</li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Elsewhere</p>
          <ul className="mt-3 space-y-1.5">
            <li>
              <a className="hover:text-white" href={church.social.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            </li>
            <li>
              <a className="hover:text-white" href={church.social.pastorSite} target="_blank" rel="noreferrer">
                randolphbarnwell.com
              </a>
            </li>
            <li>
              <a className="hover:text-white" href={church.oversight.url} target="_blank" rel="noreferrer">
                {church.oversight.church}
              </a>
            </li>
            {profile && (
              <li>
                <button className="inline-flex items-center gap-1.5 hover:text-white" onClick={() => api.signOut()}>
                  <LogOut className="h-4 w-4" aria-hidden /> Sign out
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap py-5 text-sm text-white/50">© {new Date().getFullYear()} {church.name}</div>
      </div>
    </footer>
  );
}
