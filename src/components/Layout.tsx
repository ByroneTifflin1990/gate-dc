import clsx from "clsx";
import { LogOut, Menu, X } from "lucide-react";
import { HouseholdGlyph, PeopleGlyph, SlidersGlyph } from "./Glyphs";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDismiss } from "../hooks/useDismiss";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api, hasFirebase } from "../data";
import { resetDemo } from "../data/demoBackend";
import { useAuth } from "../hooks/useAuth";
import { useSettings } from "../hooks/useData";
import { church } from "../lib/church";
import { canEditContent, canEditSundaySchool } from "../lib/types";
import { GateMark, Lockup } from "./Brand";
import { Intro, shouldPlayIntro } from "./Intro";

const playIntro = shouldPlayIntro();

export const NAV = [
  { to: "/watch", label: "Watch" },
  { to: "/teachings", label: "Teachings" },
  { to: "/events", label: "Events" },
  { to: "/prayer", label: "Prayer" },
  { to: "/about", label: "About" },
  { to: "/give", label: "Give" },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { settings } = useSettings();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {playIntro && <Intro />}
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-blue">
        Skip to content
      </a>
      {!hasFirebase && (
        <div className="bg-ink text-[13px] text-white/80">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5">
            <span>Demo mode. Changes stay in this browser.</span>
            <button onClick={resetDemo} className="font-semibold text-white underline underline-offset-2">
              Reset demo
            </button>
          </div>
        </div>
      )}
      {settings.noticeBanner && (
        <div className="bg-blue text-[15px] text-white">
          <div className="wrap py-2">{settings.noticeBanner}</div>
        </div>
      )}

      <header
        className={clsx(
          "sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-[box-shadow,border-color] duration-200",
          scrolled ? "border-transparent shadow-bar" : "border-ink/10",
        )}
      >
        <div className={clsx("wrap flex items-center justify-between gap-6 transition-[height] duration-200", scrolled ? "h-16" : "h-[72px]")}>
          <Link to="/" aria-label={`${church.name}, home`} className="shrink-0">
            <Lockup />
          </Link>

          <nav className="hidden h-full items-stretch lg:flex" aria-label="Main">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  clsx(
                    "relative flex items-center px-3.5 text-[15px] font-medium transition-colors",
                    "after:absolute after:inset-x-3.5 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors",
                    isActive ? "text-ink after:bg-blue" : "text-ink/65 after:bg-transparent hover:text-ink",
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <AccountControl />
            <Link to="/visit" className="btn-blue btn-sm">
              Plan a visit
            </Link>
          </div>

          <button
            className="grid h-10 w-10 place-items-center rounded-ctl hover:bg-ink/5 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && <MobileNav />}
      </header>

      <main id="main" className="flex-1">
        <div key={pathname} className="anim-page">
          <Outlet />
        </div>
      </main>

      <Footer />
    </div>
  );
}

/** Signed out: a quiet "Sign in" link. Signed in: an account menu. */
function AccountControl() {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useDismiss(open, useCallback(() => setOpen(false), []), ref, btn);

  if (!profile)
    return (
      <Link to="/account/sign-in" className="btn-quiet text-[15px] font-medium">
        Sign in
      </Link>
    );

  const staff = canEditContent(profile.role) || canEditSundaySchool(profile.role);
  const initials = (profile.displayName || profile.email)
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        ref={btn}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-9 items-center gap-2 rounded-ctl pl-1 pr-2.5 text-[15px] font-medium text-ink hover:bg-ink/5"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">{initials}</span>
        {profile.displayName.split(" ")[0] || "Account"}
      </button>
      {open && (
        <div role="menu" className="anim-pop absolute right-0 top-11 w-56 origin-top-right overflow-hidden rounded-card border border-ink/10 bg-white py-1.5 shadow-lift">
          <MenuLink to="/members" icon={<PeopleGlyph size={18} accent="lagoon" />}>
            Members' area
          </MenuLink>
          {staff && (
            <MenuLink to="/admin" icon={<HouseholdGlyph size={18} accent="blue" />}>
              Admin
            </MenuLink>
          )}
          <MenuLink to="/members/account" icon={<SlidersGlyph size={18} accent="sun" />}>
            My account
          </MenuLink>
          <div className="my-1.5 h-px bg-ink/10" />
          <button role="menuitem" onClick={() => api.signOut()} className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[15px] text-ink hover:bg-paper">
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({ to, icon, children }: { to: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link role="menuitem" to={to} className="group flex items-center gap-2.5 px-3.5 py-2 text-[15px] text-ink hover:bg-paper">
      <span aria-hidden className="text-ink">
        {icon}
      </span>
      {children}
    </Link>
  );
}

function MobileNav() {
  const { profile } = useAuth();
  const staff = canEditContent(profile?.role) || canEditSundaySchool(profile?.role);
  return (
    <nav id="mobile-nav" className="anim-drop border-t border-ink/10 bg-white lg:hidden" aria-label="Main">
      <div className="wrap py-4">
        <ul className="divide-y divide-ink/5">
          {[...NAV, { to: "/visit", label: "Plan a visit" }].map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                className={({ isActive }) => clsx("flex items-center justify-between py-3.5 font-display text-xl", isActive ? "text-blue" : "text-ink")}
              >
                {n.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {profile ? (
            <>
              <Link to="/members" className="btn-line">
                Members' area
              </Link>
              {staff ? (
                <Link to="/admin" className="btn-ink">
                  Admin
                </Link>
              ) : (
                <button className="btn-line" onClick={() => api.signOut()}>
                  Sign out
                </button>
              )}
            </>
          ) : (
            <>
              <Link to="/account/sign-in" className="btn-line">
                Sign in
              </Link>
              <Link to="/account/join" className="btn-blue">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function Footer() {
  const { profile } = useAuth();
  const cols: { title: string; links: { label: string; to?: string; href?: string }[] }[] = [
    {
      title: "Sundays",
      links: [
        { label: "Plan a visit", to: "/visit" },
        { label: "Watch online", to: "/watch" },
        { label: "Events", to: "/events" },
        { label: "House churches", to: "/visit#house-churches" },
      ],
    },
    {
      title: "Grow",
      links: [
        { label: "Teachings", to: "/teachings" },
        { label: "Ask for prayer", to: "/prayer" },
        { label: "Give", to: "/give" },
        { label: profile ? "Members' area" : "Member sign-in", to: profile ? "/members" : "/account/sign-in" },
      ],
    },
    {
      title: "Contact",
      links: [
        ...church.contact.phones.map((p) => ({ label: p, href: `tel:${p.replace(/\s/g, "")}` })),
        { label: church.contact.email, href: `mailto:${church.contact.email}` },
        { label: "Facebook", href: church.social.facebook },
      ],
    },
  ];
  return (
    <footer className="bg-ink text-white/70">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3 text-white">
            <GateMark className="h-11 w-11 text-white" />
            <span className="font-display text-xl leading-tight">
              Gate Ministries
              <br />
              Durban Central
            </span>
          </div>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed">
            Sundays at {church.service.time}, {church.service.venue}, UKZN Howard College. House churches meet every second
            Wednesday.
          </p>
          <p className="scripture mt-6 max-w-sm text-lg text-white/85">“{church.scripture.text}”</p>
          <p className="mt-1 text-sm text-white/45">{church.scripture.ref}</p>
        </div>
        {cols.map((c) => (
          <div key={c.title} className="lg:col-span-2 [&:last-child]:lg:col-span-3">
            <p className="text-sm font-semibold text-white">{c.title}</p>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {c.links.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to} className="transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  ) : (
                    <a href={l.href} className="transition-colors hover:text-white" {...(l.href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-5 text-sm text-white/45">
          <span>
            © {new Date().getFullYear()} {church.name}
          </span>
          <span className="flex gap-5">
            <Link to="/privacy" className="hover:text-white">
              Privacy notice
            </Link>
            <a href={church.oversight.url} target="_blank" rel="noreferrer" className="hover:text-white">
              Part of the Gate Ministries family
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
