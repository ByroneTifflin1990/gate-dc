import type { CollectionMap, CollectionName, Profile, Role, SiteSettings } from "../lib/types";

export type Where = [field: string, value: unknown];

export interface ListOptions {
  where?: Where[];
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface Backend {
  mode: "firebase" | "demo";
  canUpload: boolean;

  list<K extends CollectionName>(col: K, opts?: ListOptions): Promise<CollectionMap[K][]>;
  get<K extends CollectionName>(col: K, id: string): Promise<CollectionMap[K] | null>;
  create<K extends CollectionName>(col: K, data: Omit<CollectionMap[K], "id">): Promise<string>;
  update<K extends CollectionName>(col: K, id: string, patch: Partial<CollectionMap[K]>): Promise<void>;
  remove(col: CollectionName, id: string): Promise<void>;

  getSettings(): Promise<SiteSettings>;
  saveSettings(s: SiteSettings): Promise<void>;

  upload(folder: "public" | "members", file: File, onProgress?: (pct: number) => void): Promise<string>;

  onAuth(cb: (user: AuthUser | null) => void): () => void;
  getProfile(uid: string): Promise<Profile | null>;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string, phone?: string, consent?: boolean): Promise<void>;
  signInWithGoogle(consent?: boolean): Promise<void>;
  /** Deletes the signed-in person's prayer requests, profile and login. */
  deleteAccount(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  signOut(): Promise<void>;
  demoSignIn?(role: Role): Promise<void>;
}
