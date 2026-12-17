export type Role = "pending" | "member" | "teacher" | "team" | "admin";

export const ROLE_LABELS: Record<Role, string> = {
  pending: "Awaiting approval",
  member: "Member",
  teacher: "Sunday School teacher",
  team: "Ministry team",
  admin: "Pastor / admin",
};

export interface NotifyPrefs {
  /** Sunday School lessons and notices (members) */
  sundaySchool?: boolean;
  /** New events announced (members) */
  events?: boolean;
  /** New prayer requests (team / admin) */
  prayer?: boolean;
  /** New accounts waiting for approval (admin) */
  signups?: boolean;
}

/** Staff duties (prayer, sign-ups) are on unless turned off; member emails are off unless turned on. */
export function wantsEmail(p: Pick<Profile, "notify">, key: keyof NotifyPrefs): boolean {
  const v = p.notify?.[key];
  return typeof v === "boolean" ? v : key === "prayer" || key === "signups";
}

/** Bump when the privacy notice changes in a way people should agree to again. */
export const CONSENT_VERSION = "2026-12";

export interface Profile {
  id: string;
  displayName: string;
  email: string;
  phone?: string;
  role: Role;
  notify?: NotifyPrefs;
  consentAt?: number;
  consentVersion?: string;
  createdAt: number;
}

export type Visibility = "public" | "members";

export interface Attachment {
  name: string;
  url: string;
}

export interface Teaching {
  id: string;
  title: string;
  speaker: string;
  date: string; // yyyy-mm-dd
  series?: string;
  scripture?: string;
  summary?: string;
  kind: "audio" | "video" | "study" | "notes";
  mediaUrl?: string; // YouTube link, MP3 or page link
  attachments?: Attachment[];
  visibility: Visibility;
  createdAt: number;
}

export interface Service {
  id: string;
  title: string;
  youtubeUrl: string;
  date: string;
  speaker?: string;
  series?: string;
  /** Message notes. Paragraphs are separated by a blank line. */
  summary?: string;
  featured?: boolean;
  createdAt: number;
}

export interface Chapter {
  at: number;
  part?: number;
  label: string;
}

/** A service as the site shows it: from the YouTube channel sync, or added by the team in Admin. */
export interface ServiceVideo {
  /** YouTube video id */
  id: string;
  title: string;
  date: string;
  series?: string;
  speaker?: string;
  durationSec?: number;
  summary: string[];
  chapters: Chapter[];
  featured?: boolean;
}

export type ClassGroup = "all" | "little-ones" | "juniors" | "seniors";

export const CLASS_GROUPS: Record<ClassGroup, string> = {
  all: "All classes",
  "little-ones": "Little ones (3–5)",
  juniors: "Juniors (6–9)",
  seniors: "Seniors (10–13)",
};

export interface SundaySchoolItem {
  id: string;
  title: string;
  kind: "lesson" | "notice" | "resource";
  classGroup: ClassGroup;
  date: string;
  body?: string;
  memoryVerse?: string;
  attachments?: Attachment[];
  createdAt: number;
}

export type PrayerStatus = "new" | "praying" | "answered";

export interface PrayerRequest {
  id: string;
  name: string;
  contact?: string;
  request: string;
  sharing: "pastors" | "prayer-team";
  wantsContact: boolean;
  status: PrayerStatus;
  uid?: string | null;
  pastoralNote?: string;
  consentAt: number;
  consentVersion: string;
  createdAt: number;
}

export type EventCategory = "service" | "house-church" | "conference" | "youth" | "sunday-school" | "other";

export const EVENT_CATEGORIES: Record<EventCategory, string> = {
  service: "Service",
  "house-church": "House church",
  conference: "Conference",
  youth: "Youth",
  "sunday-school": "Sunday School",
  other: "Other",
};

export interface ChurchEvent {
  id: string;
  title: string;
  /** Local Durban time, "yyyy-mm-ddThh:mm" */
  start: string;
  end?: string;
  location: string;
  description?: string;
  category: EventCategory;
  visibility: Visibility;
  /** Email members who have event notifications on */
  announce?: boolean;
  createdAt: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  pinned?: boolean;
  createdAt: number;
}

export interface SiteSettings {
  youtubeChannelId: string;
  liveNow: boolean;
  noticeBanner: string;
  givingBank: string;
  givingAccountName: string;
  givingAccountNumber: string;
  givingBranchCode: string;
  givingSwiftCode?: string;
  givingReference: string;
  paypalUrl: string;
}

export type CollectionName =
  | "teachings"
  | "services"
  | "sundaySchool"
  | "prayerRequests"
  | "announcements"
  | "events"
  | "users";

export type CollectionMap = {
  teachings: Teaching;
  services: Service;
  sundaySchool: SundaySchoolItem;
  prayerRequests: PrayerRequest;
  announcements: Announcement;
  events: ChurchEvent;
  users: Profile;
};

export function canEditContent(role?: Role) {
  return role === "team" || role === "admin";
}
export function canEditSundaySchool(role?: Role) {
  return role === "teacher" || role === "team" || role === "admin";
}
export function isMember(role?: Role) {
  return !!role && role !== "pending";
}
