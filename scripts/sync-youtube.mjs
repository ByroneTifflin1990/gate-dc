// Pulls the newest Sunday services from the Gate DC YouTube channel into src/data/channel-services.json.
// Runs before each build on GitHub (and on a schedule), so new services appear without anyone touching Admin.
// Skips the "| LIVE" stream copies and Shorts, keeps the edited service with its summary and chapters.
// If YouTube can't be reached the existing file is left as it is, so a build never loses services.
//
//   node scripts/sync-youtube.mjs            (channel from YOUTUBE_CHANNEL_ID or the default below)

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { isLiveCopy, toService } from "./youtube-parse.mjs";

const CHANNEL = process.env.YOUTUBE_CHANNEL_ID || "UCBpQ9IAukyZlWeSV8EQlKMg";
const FILE = fileURLToPath(new URL("../src/data/channel-services.json", import.meta.url));
const KEEP = 30;
const MIN_SERVICE_SECONDS = 15 * 60; // anything shorter is a clip, not a service
const UA = { "user-agent": "Mozilla/5.0 (gate-dc site sync)", "accept-language": "en" };

const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function feed() {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`, { headers: UA });
  if (!res.ok) throw new Error(`feed ${res.status}`);
  const xml = await res.text();
  return xml
    .split("<entry>")
    .slice(1)
    .map((e) => ({
      id: e.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1],
      title: decode(e.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""),
      published: e.match(/<published>(.*?)<\/published>/)?.[1] ?? "",
      description: decode(e.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] ?? ""),
    }))
    .filter((v) => v.id && v.published);
}

/** Length in seconds from the watch page; null if YouTube didn't give it to us. */
async function duration(id) {
  try {
    const html = await fetch(`https://www.youtube.com/watch?v=${id}`, { headers: UA }).then((r) => r.text());
    const m = html.match(/"lengthSeconds":"(\d+)"/);
    if (m) return Number(m[1]);
  } catch {}
  try {
    // Fallback: Shorts answer 200 on /shorts/<id>; normal videos redirect.
    const r = await fetch(`https://www.youtube.com/shorts/${id}`, { headers: UA, redirect: "manual" });
    return r.status === 200 ? 60 : null;
  } catch {}
  return null;
}

async function main() {
  const existing = JSON.parse(await readFile(FILE, "utf8").catch(() => "[]"));
  const byId = new Map(existing.map((s) => [s.id, s]));

  let entries;
  try {
    entries = await feed();
  } catch (e) {
    console.warn(`YouTube sync skipped (${e.message}); keeping ${existing.length} saved services.`);
    return;
  }

  let added = 0;
  for (const v of entries) {
    if (isLiveCopy(v.title)) continue;
    const known = byId.get(v.id);
    const secs = known?.durationSec ?? (await duration(v.id));
    if (secs !== null && secs < MIN_SERVICE_SECONDS) continue;
    const next = toService({ ...v, durationSec: secs ?? undefined });
    if (!known) added++;
    byId.set(v.id, { ...known, ...JSON.parse(JSON.stringify(next)) }); // drop undefined keys
  }

  const all = [...byId.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, KEEP);
  const out = JSON.stringify(all, null, 0).replace(/\},\{"id"/g, '},\n{"id"') + "\n";
  if (out !== JSON.stringify(existing, null, 0).replace(/\},\{"id"/g, '},\n{"id"') + "\n") await writeFile(FILE, out);
  console.log(`YouTube sync: ${added} new, ${all.length} services saved.`);
}

main();
