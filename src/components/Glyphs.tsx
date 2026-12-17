import type { CSSProperties, ReactNode } from "react";

/*
 * Gate glyphs: the platform's own icon set.
 * Drawn on a 24px grid with a 1.75 stroke and rounded joins, in two tones: an ink outline,
 * plus one filled accent shape in the area's colour (pass `accent`). Several borrow the
 * logo's open ring and its three dashes, so they read as part of the same family.
 */

const ACCENTS = {
  blue: "#2B3BD8",
  hibiscus: "#C8325F",
  sun: "#FFB81C",
  lagoon: "#0E9F94",
  ink: "#0C1A24",
  white: "#FFFFFF",
} as const;
export type GlyphAccent = keyof typeof ACCENTS;

function Glyph({ children, size = 24, accent = "blue", className, title }: GlyphProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ "--g-accent": ACCENTS[accent] } as CSSProperties}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {children}
    </svg>
  );
}

export interface GlyphProps {
  size?: number;
  accent?: GlyphAccent;
  className?: string;
  title?: string;
}

/** Accent shapes are filled with the area colour and have no outline. */
const A = { fill: "var(--g-accent)", stroke: "none", className: "glyph-accent" } as const;

/** Prayer: what's on your heart, said out loud. A speech bubble carrying a heart. */
export function PrayerGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M12 3.8c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-1 0-2-.1-2.9-.4L4.5 20l1.2-3.9C4.3 14.8 3.5 13 3.5 11c0-4 3.8-7.2 8.5-7.2z" />
      <path {...A} d="M12 14.3c-2.4-1.5-3.5-2.8-3.5-4.1a1.8 1.8 0 0 1 3.5-.7 1.8 1.8 0 0 1 3.5.7c0 1.3-1.1 2.6-3.5 4.1z" />
    </Glyph>
  );
}

/** Sunday School: stacked toy blocks, one lettered A. */
export function BlocksGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <rect {...A} x="13.25" y="3.25" width="7.5" height="7.5" rx="1.5" />
      <rect x="3.5" y="9.5" width="11" height="11" rx="2" />
      <path d="M6.6 17.6 9 11.9l2.4 5.7M7.5 15.6h3" />
      <rect x="13.25" y="3.25" width="7.5" height="7.5" rx="1.5" />
    </Glyph>
  );
}

/** Events: a calendar page with one day ringed by the logo's open circle. */
export function CalendarGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <circle {...A} cx="14.5" cy="15" r="1.6" />
      <path d="M16.9 12.9a3.2 3.2 0 1 0 .5 3" />
    </Glyph>
  );
}

/** Give: an open hand offering a heart. */
export function GiveGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path {...A} d="M12 11.3c-2.5-1.6-3.6-2.9-3.6-4.3a1.9 1.9 0 0 1 3.6-.8 1.9 1.9 0 0 1 3.6.8c0 1.4-1.1 2.7-3.6 4.3z" />
      <path d="M12 11.3c-2.5-1.6-3.6-2.9-3.6-4.3a1.9 1.9 0 0 1 3.6-.8 1.9 1.9 0 0 1 3.6.8c0 1.4-1.1 2.7-3.6 4.3z" />
      <path d="M3 14.2h2.6l3.6 1.3h3.2a1.3 1.3 0 0 1 0 2.6H9.6" />
      <path d="M5.6 20.2h6.6l7.5-4.3a1.2 1.2 0 0 0-1.2-2.1l-4.4 2.1" />
      <path d="M3 13v8" />
    </Glyph>
  );
}

/** Watch: a play mark inside the logo's open ring, its three dashes in the accent. */
export function WatchGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M18.4 6.6A8.5 8.5 0 1 0 20.5 12" />
      <path {...A} d="M10 8.9v6.2a.6.6 0 0 0 .9.5l4.9-3.1a.6.6 0 0 0 0-1L10.9 8.4a.6.6 0 0 0-.9.5z" />
      <path d="M10 8.9v6.2a.6.6 0 0 0 .9.5l4.9-3.1a.6.6 0 0 0 0-1L10.9 8.4a.6.6 0 0 0-.9.5z" />
      <path stroke="var(--g-accent)" d="M19 4.2l2 0M20.1 7l1.4 0M20.8 9.6h.8" />
    </Glyph>
  );
}

/** Listen: headphones, the band drawn as the open ring. */
export function ListenGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M4.5 15v-3a7.5 7.5 0 0 1 13.7-4.2" />
      <path d="M19.5 15v-3c0-.7-.1-1.4-.3-2" />
      <rect {...A} x="3.5" y="13.5" width="4" height="6.5" rx="1.6" />
      <rect {...A} x="16.5" y="13.5" width="4" height="6.5" rx="1.6" />
      <rect x="3.5" y="13.5" width="4" height="6.5" rx="1.6" />
      <rect x="16.5" y="13.5" width="4" height="6.5" rx="1.6" />
    </Glyph>
  );
}

/** Teaching and study: an open book with a ribbon marker. */
export function BookGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M12 6.5C10.2 5.2 7.4 4.6 3.5 4.8v13.4c3.9-.2 6.7.4 8.5 1.8 1.8-1.4 4.6-2 8.5-1.8V4.8c-3.9-.2-6.7.4-8.5 1.7z" />
      <path d="M12 6.5V20" />
      <path {...A} d="M15 4.9h3v7l-1.5-1.2L15 11.9z" />
    </Glyph>
  );
}

/** Notes: a page with a folded corner and written lines. */
export function NotesGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path {...A} d="M14 3.5v4.2c0 .4.4.8.8.8H19" />
      <path d="M14 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8L14 3.5z" />
      <path d="M8.75 12h6.5M8.75 15h6.5M8.75 18h4" />
    </Glyph>
  );
}

/** Overview: the household, a house whose door is the logo's open ring. */
export function HouseholdGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M3.5 10.5 12 3.8l8.5 6.7" />
      <path d="M5.5 9v10.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9" />
      <path {...A} d="M12 13.2a2.6 2.6 0 0 1 2.6 2.6v4.7H9.4v-4.7a2.6 2.6 0 0 1 2.6-2.6z" />
    </Glyph>
  );
}

/** Announcements: a speech bubble carrying the three dashes. */
export function AnnounceGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7.5L7 20.5v-4H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z" />
      <path stroke="var(--g-accent)" strokeWidth={2.25} d="M7.5 8.5h9M7.5 11h6.5M7.5 13.5h4" />
    </Glyph>
  );
}

/** People: two figures, one in front of the other. */
export function PeopleGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <circle {...A} cx="16" cy="8" r="2.6" />
      <path d="M14.6 14.2c.5-.1 1-.2 1.4-.2 2.6 0 4.5 1.7 4.5 4.3v.7" />
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.5 20v-1c0-3 2.4-4.9 5.5-4.9s5.5 1.9 5.5 4.9v1" />
    </Glyph>
  );
}

/** Settings: three sliders, the handles in the accent. */
export function SlidersGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M4 7h16M4 12h16M4 17h16" />
      <circle {...A} cx="9" cy="7" r="2.1" />
      <circle {...A} cx="15.5" cy="12" r="2.1" />
      <circle {...A} cx="7" cy="17" r="2.1" />
      <circle cx="9" cy="7" r="2.1" />
      <circle cx="15.5" cy="12" r="2.1" />
      <circle cx="7" cy="17" r="2.1" />
    </Glyph>
  );
}

/** Visit: a map pin whose head is the open ring. */
export function PinGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M17.9 6.3A6.7 6.7 0 0 0 5.3 9.9C5.3 14.6 12 20.5 12 20.5s6.7-5.9 6.7-10.6c0-.5 0-1-.1-1.4" />
      <circle {...A} cx="12" cy="10" r="2.4" />
    </Glyph>
  );
}

/** Time: a clock face drawn as the open ring, the hands meeting at the hour. */
export function ClockGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M18.4 6.6A8.5 8.5 0 1 0 20.5 12" />
      <path {...A} d="M12 7.2a.9.9 0 0 1 .9.9V12a.9.9 0 0 1-1.8 0V8.1a.9.9 0 0 1 .9-.9z" />
      <path d="M12 8v4l3 1.8" />
      <path stroke="var(--g-accent)" d="M19 4.2h2M20.1 7h1.4M20.8 9.6h.8" />
    </Glyph>
  );
}

/** Phone: a handset with the three dashes as its ring. */
export function PhoneGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path d="M6.4 3.8h2.4l1.5 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.5v2.4a2 2 0 0 1-2.2 2A16.2 16.2 0 0 1 4.4 6a2 2 0 0 1 2-2.2z" />
      <path stroke="var(--g-accent)" d="M14.5 3.5c2.9.4 5.4 2.9 5.9 5.9M14.3 6.6c1.5.3 2.8 1.5 3.1 3.1" />
    </Glyph>
  );
}

/** Email: an envelope whose flap is lit in the accent. */
export function MailGlyph(p: GlyphProps) {
  return (
    <Glyph {...p}>
      <path {...A} d="M4.5 6.6 12 12.4l7.5-5.8z" opacity=".35" />
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 6.6 7.5 5.8 7.5-5.8" />
    </Glyph>
  );
}
