// Make someone the pastor/admin after they've signed up on the website.
//   cd functions && GOOGLE_APPLICATION_CREDENTIALS=path/to/key.json node scripts/make-admin.mjs person@example.com
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/make-admin.mjs person@example.com");
  process.exit(1);
}
initializeApp();
const user = await getAuth().getUserByEmail(email);
await getFirestore().doc(`users/${user.uid}`).set({ role: "admin" }, { merge: true });
console.log(`${email} is now Pastor / admin.`);
