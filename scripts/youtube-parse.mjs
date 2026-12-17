// Turns a YouTube upload (title + description) into a tidy service record.
// Shared by the sync script and kept dependency-free so it also runs in a browser console.

const SPEAKERS = { "R. Barnwell": "Randolph Barnwell", "R.Barnwell": "Randolph Barnwell", "Randolph Barnwell": "Randolph Barnwell", "Randolph & Rene": "Randolph & Rene Barnwell", "Randolph and Rene": "Randolph & Rene Barnwell", "Randolph 'n Rene": "Randolph & Rene Barnwell" };

export function isLiveCopy(title) {
  return /\|\s*live\s*$/i.test(title.trim());
}

// Ministers who preach at Gate DC; a title part that starts with one of these names is the speaker.
const KNOWN = /^(Randolph (?:&|and|'n) Rene|Randolph Barnwell|R\.\s?Barnwell|Rene Barnwell|Dr\.? [A-Z][a-z]+ [A-Z][a-z]+|Bradley Harlem|Quinton Adams|Mark Pillay|Jeremy Moonsamy|Selwyn Young)\b/;
const NAME = /^[A-Z][a-z']*\.?\s?[A-Z][a-z']+(\s[A-Z][a-z']+)?$/; // "R. Barnwell", "Jeremy Moonsamy"

/** "Series | Title | Speaker | extra" → parts. The part just before the speaker is the message title. */
export function parseTitle(raw) {
  const parts = raw.split("|").map((p) => p.replace(/\s+_\s+/g, ": ").trim()).filter((p) => p && !/^live$/i.test(p) && p !== p.toUpperCase());
  let si = parts.findIndex((p, i) => i > 0 && (KNOWN.test(p) || NAME.test(p)));
  let speaker = "";
  if (si > 0) {
    const m = parts[si].match(KNOWN);
    speaker = SPEAKERS[parts[si]] ?? (m ? SPEAKERS[m[1]] ?? m[1] : parts[si]);
  } else si = parts.length;
  const title = parts[si - 1] ?? raw;
  let series = parts.slice(0, si - 1).join(", ");
  if (!series) series = parts.slice(si + 1).join(", ");
  series = series
    .replace(/\s+-\s+(Pt\.?|Part)\s*(\d+)/i, ", Part $2")
    .replace(/^(Season of Unrestraint)/i, "The $1");
  return { title, series, speaker };
}

/** Splits a description into the message summary and its chapter list, dropping the channel's standard footer. */
export function parseDescription(desc = "") {
  const text = desc.replace(/\r/g, "");
  const footerAt = text.search(/\n\s*Website\s*:/i);
  const body = (footerAt >= 0 ? text.slice(0, footerAt) : text)
    .split("\n")
    .filter((l) => !/^\s*(#\w+\s*)+$/.test(l)) // hashtag lines
    .join("\n");
  // Descriptions are hard-wrapped in places; rejoin lines inside a paragraph.
  const summary = body
    .split(/\n\s*\n/)
    .map((p) => p.split("\n").map((l) => l.trim()).join(" ").replace(/\s{2,}/g, " ").replace(/,(?=\S)/g, ", ").trim())
    .filter(Boolean);

  const chapters = [];
  for (const line of text.split("\n")) {
    const m = line.trim().match(/^(\d{1,2}(?::\d{2}){1,2})\s+(.+)$/);
    if (!m) continue;
    const at = m[1].split(":").reduce((s, n) => s * 60 + Number(n), 0);
    const c = m[2].match(/^Chapter\s+(\d+)\s*[:.—–-]\s*(.+)$/i);
    chapters.push({ at, part: c ? Number(c[1]) : undefined, label: (c ? c[2] : m[2]).trim() });
  }
  return { summary, chapters };
}

/** The day of the gathering in Durban time. Edits uploaded overnight count for the Sunday before. */
export function serviceDate(published) {
  const sast = new Date(new Date(published).getTime() + 2 * 3_600_000);
  if (sast.getUTCDay() === 1 && sast.getUTCHours() < 12) sast.setUTCDate(sast.getUTCDate() - 1);
  return sast.toISOString().slice(0, 10);
}

export function toService({ id, title, published, description, durationSec }) {
  const t = parseTitle(title);
  const d = parseDescription(description);
  return {
    id,
    title: t.title,
    series: t.series || undefined,
    speaker: t.speaker || undefined,
    date: serviceDate(published),
    durationSec: durationSec || undefined,
    summary: d.summary,
    chapters: d.chapters,
  };
}
