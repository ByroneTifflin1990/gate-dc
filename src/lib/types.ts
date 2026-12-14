export type Role = "pending" | "member" | "teacher" | "team" | "admin";

export const ROLE_LABELS: Record<Role, string> = {
  pending: "Awaiting approval",
  member: "Member",
  teacher: "Sunday School teacher",
  team: "Ministry team",
  admin: "Pastor / admin",
};

export interface Profile {
  id: string;
  displayName: string;
  email: string;
  phone?: string;
  role: Role;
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
  featured?: boolean;
  createdAt: number;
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
  givingReference: string;
  paypalUrl: string;
}

export type CollectionName =
  | "teachings"
  | "services"
  | "sundaySchool"
  | "prayerRequests"
  | "announcements"
  | "users";

export type CollectionMap = {
  teachings: Teaching;
  services: Service;
  sundaySchool: SundaySchoolItem;
  prayerRequests: PrayerRequest;
  announcements: Announcement;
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
