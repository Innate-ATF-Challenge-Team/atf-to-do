// Creates the demo account with a few lists in the LOCAL EMULATORS only.
// Run `npm run emulators` first, then `npm run seed`. Safe to run again: it
// replaces the demo user's lists each time.
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

// Point the Admin SDK at the emulators before it connects. A "demo-" project
// ID can never reach a real Firebase project.
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099";
process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";

const EMAIL = "demo@example.com";
const PASSWORD = "demo-password";

// Due dates relative to today, so the demo always has something overdue and due soon.
const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const LISTS: { name: string; items: [string, boolean, string?][] }[] = [
  {
    name: "Groceries",
    items: [
      ["Milk", true],
      ["Eggs", false, day(0)],
      ["Bread", false],
      ["Tomatoes", true],
      ["Coffee beans", false],
    ],
  },
  {
    name: "Weekend chores",
    items: [
      ["Water the plants", true],
      ["Fix the squeaky door", false, day(-2)],
      ["Take the recycling out", false],
    ],
  },
  { name: "Gift ideas", items: [["Board game for Sam", false, day(5)]] },
  {
    name: "Trip prep",
    items: [
      ["Renew passport", true],
      ["Book the flights", true],
    ],
  },
];

initializeApp({ projectId: "demo-atf-todo" });
const auth = getAuth();
const db = getFirestore();

async function main() {
  const user = await auth.getUserByEmail(EMAIL).catch(() => auth.createUser({ email: EMAIL, password: PASSWORD }));

  const old = await db.collection("lists").where("ownerId", "==", user.uid).get();
  for (const list of old.docs) await db.recursiveDelete(list.ref);

  const INKS = ["tangerine", "cyan", "rose", "lime", "violet"];
  for (const [i, { name, items }] of LISTS.entries()) {
    const list = await db.collection("lists").add({ ownerId: user.uid, name, ink: INKS[i % INKS.length], createdAt: FieldValue.serverTimestamp() });
    for (const [text, done, due] of items) {
      await list.collection("items").add({ text, done, createdAt: FieldValue.serverTimestamp(), ...(due ? { due } : {}) });
    }
  }

  console.log(`Seeded ${LISTS.length} lists for ${EMAIL} (password: ${PASSWORD}).`);
}

main().catch((err) => {
  console.error("Seeding failed. Are the emulators running? (npm run emulators)\n", err);
  process.exit(1);
});
