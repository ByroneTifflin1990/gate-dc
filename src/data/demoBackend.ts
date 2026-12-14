import { church, defaultSettings } from "../lib/church";
import type { CollectionMap, CollectionName, Profile, Role, SiteSettings } from "../lib/types";
import type { AuthUser, Backend } from "./backend";

// Demo mode: everything is stored in this browser's localStorage so the platform
// can be explored before Firebase is connected.

const KEY = "gatedc-demo-v1";
const AUTH_KEY = "gatedc-demo-user";

type Store = { [K in CollectionName]: CollectionMap[K][] } & { settings: SiteSettings };

const store_ = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage blocked: the demo keeps working for this visit */
    }
  },
  del: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  },
};
let memoryUser: string | null = null;

const now = Date.now();
const day = 86_400_000;
const iso = (offsetDays: number) => new Date(now + offsetDays * day).toISOString().slice(0, 10);

function seed(): Store {
  // The sermon list is the real "Latest sermons" list from the Gate resources page.
  const sermons: [string, string, string][] = [
    ["The Framework Pattern of God", "Bradley Harlem", "2026-09-06"],
    ["The House that God Builds", "Quinton Adams", "2026-08-23"],
    ["God-Conscious in a Distracted World", "Mark Pillay", "2026-08-16"],
    ["Walking By Divine Design", "Jeremy Moonsamy", "2026-08-02"],
    ["Vessels of Honour", "Selwyn Young", "2026-06-21"],
    ["Faithful Living in a Culture That Seeks to Redefine", "Dr Caswell Ntseno", "2026-06-07"],
    ["Sons of Light", "Quinton Adams", "2026-05-31"],
  ];
  return {
    settings: { ...defaultSettings },
    teachings: [
      ...sermons.map(([title, speaker, date], i) => ({
        id: `t${i}`,
        title,
        speaker,
        date,
        kind: "audio" as const,
        mediaUrl: church.social.resources,
        summary: "Sunday message at Gate Ministries Durban Central.",
        visibility: "public" as const,
        createdAt: now - i * day,
      })),
      {
        id: "t-study-1",
        title: "Foundations: the household of faith",
        speaker: "Randolph Barnwell",
        date: iso(-10),
        series: "Foundations",
        scripture: "Ephesians 2:19–22",
        kind: "study" as const,
        summary: "Sample members-only study. Replace with the real study manual from Admin › Teachings.",
        visibility: "members" as const,
        attachments: [],
        createdAt: now - 10 * day,
      },
    ],
    services: [],
    sundaySchool: [
      {
        id: "s1",
        title: "Sample lesson: Jesus calms the storm",
        kind: "lesson",
        classGroup: "juniors",
        date: iso(6),
        memoryVerse: "Mark 4:39",
        body: "This is example content for demo mode. Teachers add the real lesson, a take-home sheet and anything parents should prepare.",
        createdAt: now,
      },
      {
        id: "s2",
        title: "Sample notice: end-of-year concert practice",
        kind: "notice",
        classGroup: "all",
        date: iso(3),
        body: "Example notice for parents. Edit or delete it in Admin › Sunday School.",
        createdAt: now - day,
      },
    ],
    prayerRequests: [
      {
        id: "p1",
        name: "Sample request",
        request: "This is an example prayer request so the pastoral inbox has something to show in demo mode.",
        sharing: "prayer-team",
        wantsContact: false,
        status: "new",
        uid: "demo-member",
        createdAt: now - 2 * 3_600_000,
      },
    ],
    announcements: [
      {
        id: "a1",
        title: "Sample announcement",
        body: "Announcements show on the home page. Add real ones in Admin › Announcements.",
        date: iso(0),
        pinned: true,
        createdAt: now,
      },
    ],
    users: (["admin", "team", "teacher", "member", "pending"] as Role[]).map((role) => ({
      id: `demo-${role}`,
      displayName: `Demo ${role}`,
      email: `${role}@demo.gatedc`,
      role,
      createdAt: now,
    })),
  };
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* fall through to seed */
  }
  const s = seed();
  save(s);
  return s;
}
function save(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: demo continues in memory */
  }
}

export function createDemoBackend(): Backend {
  let store = load();
  const listeners = new Set<(u: AuthUser | null) => void>();
  const currentUser = (): AuthUser | null => {
    const id = store_.get(AUTH_KEY) ?? memoryUser;
    const p = id ? store.users.find((u) => u.id === id) : null;
    return p ? { uid: p.id, email: p.email, displayName: p.displayName } : null;
  };
  const emit = () => listeners.forEach((l) => l(currentUser()));
  const commit = () => save(store);
  const setUser = (id: string | null) => {
    memoryUser = id;
    if (id) store_.set(AUTH_KEY, id);
    else store_.del(AUTH_KEY);
    emit();
  };
  const wait = () => new Promise((r) => setTimeout(r, 120));

  return {
    mode: "demo",
    canUpload: true,

    async list(col, opts) {
      await wait();
      let rows = [...(store[col] as unknown as Record<string, unknown>[])];
      for (const [f, v] of opts?.where ?? []) rows = rows.filter((r) => r[f] === v);
      return rows as never;
    },
    async get(col, id) {
      return ((store[col] as { id: string }[]).find((r) => r.id === id) ?? null) as never;
    },
    async create(col, data) {
      const id = Math.random().toString(36).slice(2, 10);
      (store[col] as unknown[]).push({ ...data, id });
      commit();
      return id;
    },
    async update(col, id, patch) {
      const rows = store[col] as { id: string }[];
      const i = rows.findIndex((r) => r.id === id);
      if (i >= 0) rows[i] = { ...rows[i], ...patch };
      commit();
    },
    async remove(col, id) {
      (store as Record<string, unknown>)[col] = (store[col] as { id: string }[]).filter((r) => r.id !== id);
      commit();
    },

    async getSettings() {
      return { ...defaultSettings, ...store.settings };
    },
    async saveSettings(s) {
      store.settings = s;
      commit();
    },

    async upload(_folder, file, onProgress) {
      onProgress?.(100);
      return URL.createObjectURL(file);
    },

    onAuth(cb) {
      listeners.add(cb);
      cb(currentUser());
      return () => listeners.delete(cb);
    },
    async getProfile(uid) {
      return (store.users.find((u) => u.id === uid) as Profile) ?? null;
    },
    async signIn(email) {
      const p = store.users.find((u) => u.email === email);
      if (!p) throw new Error("No demo account with that email. Use one of the demo buttons below.");
      setUser(p.id);
    },
    async signUp(name, email, _pw, phone) {
      const id = `u-${Math.random().toString(36).slice(2, 8)}`;
      store.users.push({ id, displayName: name, email, phone, role: "pending", createdAt: Date.now() });
      commit();
      setUser(id);
    },
    async signInWithGoogle() {
      throw new Error("Google sign-in works once Firebase is connected.");
    },
    async resetPassword() {
      await wait();
    },
    async signOut() {
      setUser(null);
    },
    async demoSignIn(role) {
      setUser(`demo-${role}`);
    },
  };
}

export function resetDemo() {
  store_.del(KEY);
  store_.del(AUTH_KEY);
  location.reload();
}
