/**
 * Gate DC email notifications.
 *
 * Each function works out who should hear about something and writes one document per
 * person into the `mail` collection. The official "Trigger Email from Firestore" Firebase
 * extension watches that collection and sends the emails over SMTP, retrying on failure
 * and recording delivery status on each document.
 *
 * Needs the Blaze (pay-as-you-go) plan; church-sized usage stays within the free allowance.
 */
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { setGlobalOptions } from "firebase-functions/v2";
import { defineString } from "firebase-functions/params";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";

initializeApp();
const db = getFirestore();

// Keep functions next to the database. Change if Firestore was created in another region.
setGlobalOptions({ region: "africa-south1", maxInstances: 5 });

const SITE_URL = defineString("SITE_URL", {
  description: "Public address of the website, e.g. https://gatedc.co.za",
  default: "https://gatedc.co.za",
});

type Role = "pending" | "member" | "teacher" | "team" | "admin";
type NotifyKey = "sundaySchool" | "events" | "prayer" | "signups";
interface Profile {
  displayName?: string;
  email?: string;
  role: Role;
  notify?: Partial<Record<NotifyKey, boolean>>;
}

const MEMBER_ROLES: Role[] = ["member", "teacher", "team", "admin"];

// Same rule as the website: staff duties on unless turned off, member emails off unless turned on.
function wants(p: Profile, key: NotifyKey) {
  const v = p.notify?.[key];
  return typeof v === "boolean" ? v : key === "prayer" || key === "signups";
}

async function recipients(roles: Role[], key: NotifyKey, exceptUid?: string) {
  const snap = await db.collection("users").where("role", "in", roles).get();
  return snap.docs
    .filter((d) => d.id !== exceptUid)
    .map((d) => d.data() as Profile)
    .filter((p) => p.email && wants(p, key));
}

const esc = (s = "") => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(opts: { heading: string; lines: string[]; button: { label: string; path: string } }) {
  const url = `${SITE_URL.value().replace(/\/$/, "")}${opts.button.path}`;
  const body = opts.lines.map((l) => `<p style="margin:0 0 14px">${esc(l).replace(/\n/g, "<br>")}</p>`).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#F4F6F5;font-family:Roboto,Arial,sans-serif;color:#0C1A24">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:16px;border:1px solid #D6DDDA" cellpadding="0" cellspacing="0">
<tr><td style="padding:24px 28px 0;font:700 15px/1 Montserrat,Arial,sans-serif;letter-spacing:.3em;color:#2B3BD8">GATE</td></tr>
<tr><td style="padding:16px 28px 8px"><h1 style="margin:0 0 16px;font:700 24px/1.2 Montserrat,Arial,sans-serif">${esc(opts.heading)}</h1>${body}
<p style="margin:22px 0 8px"><a href="${url}" style="display:inline-block;background:#2B3BD8;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:999px">${esc(opts.button.label)}</a></p></td></tr>
<tr><td style="padding:16px 28px 24px;font-size:13px;color:#55626C">Gate Ministries Durban Central. You get this email because of your settings in <a href="${SITE_URL.value()}/members/account" style="color:#55626C">My account</a>.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${opts.heading}\n\n${opts.lines.join("\n\n")}\n\n${opts.button.label}: ${url}`;
  return { html, text };
}

async function queue(people: Profile[], subject: string, content: { html: string; text: string }) {
  if (!people.length) return;
  const batch = db.batch();
  for (const p of people) {
    batch.set(db.collection("mail").doc(), {
      to: p.email,
      message: { subject, ...content },
      createdAt: Date.now(),
    });
  }
  await batch.commit();
}

// 1. A new prayer request: pastors always (admin role); the ministry team too when it was shared with them.
export const prayerRequestCreated = onDocumentCreated("prayerRequests/{id}", async (event) => {
  const r = event.data?.data();
  if (!r) return;
  const roles: Role[] = r.sharing === "prayer-team" ? ["admin", "team"] : ["admin"];
  const people = await recipients(roles, "prayer");
  const lines = [
    `From: ${r.name || "Anonymous"}`,
    r.request,
    r.wantsContact ? `They'd like someone to contact them: ${r.contact || "no details given"}.` : "",
    r.sharing === "pastors" ? "Shared with the pastors only." : "Shared with the pastors and the prayer team.",
  ].filter(Boolean);
  await queue(people, "New prayer request", render({ heading: "A new prayer request", lines, button: { label: "Open the prayer inbox", path: "/admin/prayers" } }));
});

// 2. Someone joined the members' area and is waiting for approval.
export const accountCreated = onDocumentCreated("users/{uid}", async (event) => {
  const u = event.data?.data() as Profile | undefined;
  if (!u || u.role !== "pending") return;
  const people = await recipients(["admin"], "signups", event.params.uid);
  await queue(
    people,
    `New account to approve: ${u.displayName || u.email}`,
    render({
      heading: "Someone joined the members' area",
      lines: [`${u.displayName || "No name given"} (${u.email}) is waiting for approval.`],
      button: { label: "Review in People", path: "/admin/people" },
    }),
  );
});

// 3. A Sunday School lesson or notice was posted.
export const sundaySchoolPosted = onDocumentCreated("sundaySchool/{id}", async (event) => {
  const s = event.data?.data();
  if (!s) return;
  const people = await recipients(MEMBER_ROLES, "sundaySchool");
  const kind = s.kind === "notice" ? "Notice for parents" : s.kind === "lesson" ? "This week's lesson" : "New resource";
  await queue(
    people,
    `Sunday School: ${s.title}`,
    render({
      heading: `${kind}: ${s.title}`,
      lines: [s.memoryVerse ? `Memory verse: ${s.memoryVerse}` : "", (s.body || "").slice(0, 600)].filter(Boolean),
      button: { label: "Open Sunday School", path: "/members/sunday-school" },
    }),
  );
});

// 4. An event was published with "Email members" ticked.
export const eventAnnounced = onDocumentCreated("events/{id}", async (event) => {
  const e = event.data?.data();
  if (!e?.announce) return;
  const people = await recipients(MEMBER_ROLES, "events");
  const when = new Date(`${e.start}:00+02:00`).toLocaleString("en-ZA", {
    timeZone: "Africa/Johannesburg",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  await queue(
    people,
    `Coming up: ${e.title}`,
    render({
      heading: e.title,
      lines: [`${when}, ${e.location}`, (e.description || "").slice(0, 600)].filter(Boolean),
      button: { label: "See all events", path: "/events" },
    }),
  );
});

// 5. Retention: delete prayer requests a year after they were sent (see the privacy notice).
export const prayerRetention = onSchedule({ schedule: "every day 03:00", timeZone: "Africa/Johannesburg" }, async () => {
  const cutoff = Date.now() - 365 * 86_400_000;
  const old = await db.collection("prayerRequests").where("createdAt", "<", cutoff).limit(400).get();
  if (old.empty) return;
  const batch = db.batch();
  old.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
});
