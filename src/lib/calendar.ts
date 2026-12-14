import type { ChurchEvent } from "./types";

// Event times are stored as Durban local time ("yyyy-mm-ddThh:mm"). South Africa has no
// daylight saving, so local time is always UTC+02:00.
export const toDate = (local: string) => new Date(`${local}:00+02:00`);

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function endOf(e: ChurchEvent) {
  return e.end ? toDate(e.end) : new Date(toDate(e.start).getTime() + 90 * 60_000);
}

export function googleCalendarUrl(e: ChurchEvent, pageUrl?: string) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${stamp(toDate(e.start))}/${stamp(endOf(e))}`,
    details: [e.description, pageUrl].filter(Boolean).join("\n\n"),
    location: e.location,
    ctz: "Africa/Johannesburg",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

const esc = (s = "") => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** An .ics file that Apple Calendar, Outlook and Google all accept. */
export function icsFile(e: ChurchEvent) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gate Ministries Durban Central//Website//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${e.id}@gatedc.co.za`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(toDate(e.start))}`,
    `DTEND:${stamp(endOf(e))}`,
    `SUMMARY:${esc(e.title)}`,
    `LOCATION:${esc(e.location)}`,
    `DESCRIPTION:${esc(e.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function downloadIcs(e: ChurchEvent) {
  const url = URL.createObjectURL(new Blob([icsFile(e)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${e.title.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "event"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg", ...o });

export function whenText(e: ChurchEvent) {
  const s = toDate(e.start);
  const day = fmt(s, { weekday: "long", day: "numeric", month: "long" });
  const t = (d: Date) => fmt(d, { hour: "2-digit", minute: "2-digit", hour12: false });
  return e.end ? `${day}, ${t(s)}–${t(toDate(e.end))}` : `${day}, ${t(s)}`;
}

export function dayParts(e: ChurchEvent) {
  const s = toDate(e.start);
  return {
    day: fmt(s, { day: "numeric" }),
    month: fmt(s, { month: "short" }),
    weekday: fmt(s, { weekday: "short" }),
    monthKey: fmt(s, { month: "long", year: "numeric" }),
  };
}

export const isUpcoming = (e: ChurchEvent) => endOf(e).getTime() >= Date.now();
