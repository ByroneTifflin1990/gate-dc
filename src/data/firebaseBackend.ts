import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  addDoc,
  type DocumentData,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  writeBatch,
  updateDoc,
  where as fwhere,
} from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage";
import { defaultSettings } from "../lib/church";
import { CONSENT_VERSION, type Profile, type SiteSettings } from "../lib/types";
import type { Backend } from "./backend";

export function createFirebaseBackend(): Backend {
  const env = import.meta.env;
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  });
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = env.VITE_FIREBASE_STORAGE_BUCKET ? getStorage(app) : null;

  async function ensureProfile(uid: string, name: string, email: string, phone?: string, consent = false) {
    const r = doc(db, "users", uid);
    const snap = await getDoc(r);
    if (!snap.exists()) {
      const p: Omit<Profile, "id"> = {
        displayName: name,
        email,
        ...(phone ? { phone } : {}),
        role: "pending",
        notify: { sundaySchool: false, events: false },
        ...(consent ? { consentAt: Date.now(), consentVersion: CONSENT_VERSION } : {}),
        createdAt: Date.now(),
      };
      await setDoc(r, p);
    }
  }

  return {
    mode: "firebase",
    canUpload: !!storage,

    async list(col, opts) {
      const constraints = (opts?.where ?? []).map(([f, v]) => fwhere(f, "==", v));
      const snap = await getDocs(query(collection(db, col), ...constraints));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as never;
    },
    async get(col, id) {
      const snap = await getDoc(doc(db, col, id));
      return snap.exists() ? ({ id: snap.id, ...snap.data() } as never) : null;
    },
    async create(col, data) {
      const r = await addDoc(collection(db, col), stripUndefined(data));
      return r.id;
    },
    async update(col, id, patch) {
      await updateDoc(doc(db, col, id), stripUndefined(patch as Record<string, unknown>) as DocumentData);
    },
    async remove(col, id) {
      await deleteDoc(doc(db, col, id));
    },

    async getSettings() {
      const snap = await getDoc(doc(db, "settings", "site"));
      return { ...defaultSettings, ...(snap.exists() ? snap.data() : {}) } as SiteSettings;
    },
    async saveSettings(s) {
      await setDoc(doc(db, "settings", "site"), s);
    },

    upload(folder, file, onProgress) {
      if (!storage) return Promise.reject(new Error("File uploads need Firebase Storage. Paste a link instead."));
      const safe = file.name.replace(/[^\w.-]+/g, "-");
      const r = ref(storage, `${folder}/${Date.now()}-${safe}`);
      const task = uploadBytesResumable(r, file, { contentType: file.type });
      return new Promise((resolve, reject) => {
        task.on(
          "state_changed",
          (s) => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
          reject,
          async () => resolve(await getDownloadURL(task.snapshot.ref)),
        );
      });
    },

    onAuth(cb) {
      return onAuthStateChanged(auth, (u) =>
        cb(u ? { uid: u.uid, email: u.email, displayName: u.displayName } : null),
      );
    },
    async getProfile(uid) {
      const snap = await getDoc(doc(db, "users", uid));
      return snap.exists() ? ({ id: snap.id, ...snap.data() } as Profile) : null;
    },
    async signIn(email, password) {
      await signInWithEmailAndPassword(auth, email, password);
    },
    async signUp(name, email, password, phone, consent) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await ensureProfile(cred.user.uid, name, email, phone, consent);
    },
    async signInWithGoogle(consent) {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      await ensureProfile(cred.user.uid, cred.user.displayName ?? "", cred.user.email ?? "", undefined, consent);
    },
    async deleteAccount() {
      const u = auth.currentUser;
      if (!u) throw new Error("Sign in first.");
      const mine = await getDocs(query(collection(db, "prayerRequests"), fwhere("uid", "==", u.uid)));
      const batch = writeBatch(db);
      mine.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(doc(db, "users", u.uid));
      await batch.commit();
      try {
        await deleteUser(u);
      } catch (e) {
        if (String(e).includes("requires-recent-login"))
          throw new Error("Your details have been removed. To finish deleting your login, sign out, sign in again and choose Delete my account once more.");
        throw e;
      }
    },
    async resetPassword(email) {
      await sendPasswordResetEmail(auth, email);
    },
    async signOut() {
      await signOut(auth);
    },
  };
}

function stripUndefined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}
