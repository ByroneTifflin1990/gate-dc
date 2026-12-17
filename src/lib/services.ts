import { useMemo } from "react";
import channel from "../data/channel-services.json";
import { useCollection } from "../hooks/useData";
import type { Chapter, ServiceVideo } from "./types";
import { youtubeId } from "./youtube";

const synced = channel as ServiceVideo[];

/**
 * Every service the site can show, newest first. Services synced from the church's YouTube channel are the base;
 * anything the team adds or edits in Admin wins for the same video (title, notes, "feature on the home page").
 */
export function useServices() {
  const manual = useCollection("services");
  const rows = useMemo<ServiceVideo[]>(() => {
    const byId = new Map(synced.map((s) => [s.id, s]));
    for (const m of manual.rows) {
      const id = youtubeId(m.youtubeUrl);
      if (!id) continue;
      const base = byId.get(id);
      const notes = m.summary?.trim() ? m.summary.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : undefined;
      byId.set(id, {
        id,
        title: m.title || base?.title || "Sunday service",
        date: m.date || base?.date || "",
        series: m.series || base?.series,
        speaker: m.speaker || base?.speaker,
        durationSec: base?.durationSec,
        summary: notes ?? base?.summary ?? [],
        chapters: base?.chapters ?? [],
        featured: m.featured,
      });
    }
    return [...byId.values()].sort((a, b) => b.date.localeCompare(a.date));
  }, [manual.rows]);

  const latest = rows.find((r) => r.featured) ?? rows[0];
  return { rows, latest, loading: manual.loading && rows.length === 0 };
}

export function clock(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

/** "1 hr 13 min", "53 min" */
export function runtime(sec?: number) {
  if (!sec) return "";
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h ? `${h} hr ${m} min` : `${m} min`;
}

/** Chapters grouped by the sermon's own numbered parts. */
export function chapterGroups(chapters: Chapter[]) {
  const groups: { part?: number; items: Chapter[] }[] = [];
  for (const c of chapters) {
    const g = groups[groups.length - 1];
    if (g && g.part === c.part) g.items.push(c);
    else groups.push({ part: c.part, items: [c] });
  }
  return groups;
}
