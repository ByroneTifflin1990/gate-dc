// Adds the starting content: recent sermons from randolphbarnwell.com/gate-resources and the giving defaults.
// Safe to run more than once (uses fixed document IDs).
//   cd functions && GOOGLE_APPLICATION_CREDENTIALS=path/to/key.json node scripts/seed.mjs
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

initializeApp();
const db = getFirestore();
const resources = "https://randolphbarnwell.com/gate-resources/";
const sermons = [
  ["The Framework Pattern of God", "Bradley Harlem", "2026-09-06"],
  ["The House that God Builds", "Quinton Adams", "2026-08-23"],
  ["God-Conscious in a Distracted World", "Mark Pillay", "2026-08-16"],
  ["Walking By Divine Design", "Jeremy Moonsamy", "2026-08-02"],
  ["Vessels of Honour", "Selwyn Young", "2026-06-21"],
  ["Faithful Living in a Culture That Seeks to Redefine", "Dr Caswell Ntseno", "2026-06-07"],
  ["Sons of Light", "Quinton Adams", "2026-05-31"],
];
const batch = db.batch();
sermons.forEach(([title, speaker, date], i) => {
  batch.set(db.doc(`teachings/seed-${date}`), {
    title,
    speaker,
    date,
    kind: "audio",
    mediaUrl: resources,
    summary: "Sunday message at Gate Ministries Durban Central.",
    visibility: "public",
    attachments: [],
    createdAt: Date.now() - i * 1000,
  });
});
batch.set(
  db.doc("settings/site"),
  {
    givingBank: "ABSA, Bluff Hillside Mall",
    givingAccountName: "Gate Ministries Durban Central",
    givingAccountNumber: "4064526307",
    givingBranchCode: "632005",
    givingSwiftCode: "ABSAZAJJ",
    givingReference: "Your name",
    paypalUrl: "https://paypal.me/RandolphBarnwell",
  },
  { merge: true },
);
await batch.commit();
console.log(`Added ${sermons.length} teachings and the giving defaults.`);
