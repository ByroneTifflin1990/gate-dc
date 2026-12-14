import type { Backend } from "./backend";
import { createDemoBackend } from "./demoBackend";
import { createFirebaseBackend } from "./firebaseBackend";

export const hasFirebase = !!(import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID);

export const api: Backend = hasFirebase ? createFirebaseBackend() : createDemoBackend();
