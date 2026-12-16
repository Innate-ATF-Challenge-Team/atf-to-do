// Security rules tests. Run with `npm run test:rules`, which starts the
// Firestore emulator, runs these, and stops it.
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import { addItem, createList, tearOffItems, deleteList, editItem, renameList, setItemDone, setItemDue, setListInk } from "../lib/db";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-atf-todo",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
afterAll(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const alice = () => env.authenticatedContext("alice").firestore() as unknown as Firestore;
const bob = () => env.authenticatedContext("bob").firestore() as unknown as Firestore;
const anon = () => env.unauthenticatedContext().firestore() as unknown as Firestore;

/** Alice's list with one item, created through the app's own functions. */
async function aliceList() {
  const listId = await createList(alice(), "alice", "Groceries");
  const itemId = await addItem(alice(), listId, "Milk");
  return { listId, itemId };
}

describe("signed-out visitors", () => {
  it("can't read or write any list or item", async () => {
    const { listId, itemId } = await aliceList();
    await assertFails(getDoc(doc(anon(), "lists", listId)));
    await assertFails(getDocs(query(collection(anon(), "lists"), where("ownerId", "==", "alice"))));
    await assertFails(getDoc(doc(anon(), "lists", listId, "items", itemId)));
    await assertFails(addDoc(collection(anon(), "lists"), { ownerId: "alice", name: "x", createdAt: serverTimestamp() }));
    await assertFails(addDoc(collection(anon(), "lists", listId, "items"), { text: "x", done: false, createdAt: serverTimestamp() }));
  });
});

describe("the owner", () => {
  it("can create, read, rename and delete their own list", async () => {
    const { listId } = await aliceList();
    await assertSucceeds(getDoc(doc(alice(), "lists", listId)));
    await assertSucceeds(getDocs(query(collection(alice(), "lists"), where("ownerId", "==", "alice"))));
    await assertSucceeds(renameList(alice(), listId, "Shopping"));
    await assertSucceeds(deleteList(alice(), listId));
  });

  it("can add, edit, tick and delete items", async () => {
    const { listId, itemId } = await aliceList();
    await assertSucceeds(editItem(alice(), listId, itemId, "Oat milk"));
    await assertSucceeds(setItemDone(alice(), listId, itemId, true));
    await assertSucceeds(getDocs(query(collection(alice(), "lists", listId, "items"), where("done", "==", false))));
    await assertSucceeds(deleteDoc(doc(alice(), "lists", listId, "items", itemId)));
  });

  it("deletes a list with many items in several batches", async () => {
    const { listId } = await aliceList();
    await env.withSecurityRulesDisabled(async (ctx) => {
      const batch = writeBatch(ctx.firestore());
      for (let i = 0; i < 230; i++) {
        batch.set(doc(ctx.firestore(), "lists", listId, "items", `i${i}`), { text: `Item ${i}`, done: false, createdAt: new Date() });
      }
      await batch.commit();
    });
    await assertSucceeds(deleteList(alice(), listId));
    let left = -1;
    await env.withSecurityRulesDisabled(async (ctx) => {
      left = (await getDocs(collection(ctx.firestore(), "lists", listId, "items"))).size;
    });
    if (left !== 0) throw new Error(`${left} items left behind`);
  }, 60_000);

  it("can't query all lists without filtering to their own", async () => {
    await aliceList();
    await assertFails(getDocs(collection(alice(), "lists")));
  });
});

describe("another signed-in user", () => {
  it("can't read, rename or delete someone else's list, even with its ID", async () => {
    const { listId } = await aliceList();
    await assertFails(getDoc(doc(bob(), "lists", listId)));
    await assertFails(getDocs(query(collection(bob(), "lists"), where("ownerId", "==", "alice"))));
    await assertFails(updateDoc(doc(bob(), "lists", listId), { name: "Mine now" }));
    await assertFails(deleteDoc(doc(bob(), "lists", listId)));
  });

  it("can't read, add, edit or delete items in someone else's list", async () => {
    const { listId, itemId } = await aliceList();
    await assertFails(getDoc(doc(bob(), "lists", listId, "items", itemId)));
    await assertFails(getDocs(collection(bob(), "lists", listId, "items")));
    await assertFails(addItem(bob(), listId, "Sneaky"));
    await assertFails(setItemDone(bob(), listId, itemId, true));
    await assertFails(deleteDoc(doc(bob(), "lists", listId, "items", itemId)));
  });
});

describe("ownership can't be faked", () => {
  it("rejects a list created with someone else's ownerId", async () => {
    await assertFails(createList(bob(), "alice", "Planted"));
  });

  it("rejects changing ownerId or createdAt", async () => {
    const { listId } = await aliceList();
    await assertFails(updateDoc(doc(alice(), "lists", listId), { ownerId: "bob" }));
    await assertFails(updateDoc(doc(alice(), "lists", listId), { createdAt: serverTimestamp() }));
  });
});

describe("validation", () => {
  // Writes go straight to Firestore here, skipping lib/db's own checks, to
  // prove the rules catch what a modified client could send.
  const listDoc = (name: unknown) => ({ ownerId: "alice", name, createdAt: serverTimestamp() });

  it("rejects empty, blank or oversized list names", async () => {
    await assertFails(addDoc(collection(alice(), "lists"), listDoc("")));
    await assertFails(addDoc(collection(alice(), "lists"), listDoc("   ")));
    await assertFails(addDoc(collection(alice(), "lists"), listDoc("x".repeat(101))));
    await assertSucceeds(addDoc(collection(alice(), "lists"), listDoc("x".repeat(100))));
  });

  it("rejects empty, blank or oversized item text, and non-boolean done", async () => {
    const { listId } = await aliceList();
    const items = collection(alice(), "lists", listId, "items");
    const item = (text: unknown, done: unknown = false) => ({ text, done, createdAt: serverTimestamp() });
    await assertFails(addDoc(items, item("")));
    await assertFails(addDoc(items, item("  ")));
    await assertFails(addDoc(items, item("x".repeat(501))));
    await assertFails(addDoc(items, item("Milk", "yes")));
    await assertSucceeds(addDoc(items, item("x".repeat(500))));
  });

  it("rejects extra fields, missing fields and client-made timestamps", async () => {
    await assertFails(addDoc(collection(alice(), "lists"), { ...listDoc("Groceries"), admin: true }));
    await assertFails(addDoc(collection(alice(), "lists"), { ownerId: "alice", name: "Groceries" }));
    await assertFails(addDoc(collection(alice(), "lists"), { ownerId: "alice", name: "Groceries", createdAt: new Date(0) }));
  });
});

describe("due dates and clearing done items", () => {
  it("lets the owner add, change and remove a due date", async () => {
    const { listId } = await aliceList();
    const itemId = await addItem(alice(), listId, "Pay rent", "2026-12-31");
    await assertSucceeds(setItemDue(alice(), listId, itemId, "2027-01-02"));
    await assertSucceeds(setItemDue(alice(), listId, itemId, ""));
  });

  it("rejects badly formatted due dates", async () => {
    const { listId, itemId } = await aliceList();
    const items = collection(alice(), "lists", listId, "items");
    await assertFails(addDoc(items, { text: "x", done: false, createdAt: serverTimestamp(), due: "tomorrow" }));
    await assertFails(addDoc(items, { text: "x", done: false, createdAt: serverTimestamp(), due: 20261231 }));
    await assertFails(updateDoc(doc(alice(), "lists", listId, "items", itemId), { due: "31/12/2026" }));
  });

  it("doesn't let another user set a due date", async () => {
    const { listId, itemId } = await aliceList();
    await assertFails(setItemDue(bob(), listId, itemId, "2026-12-31"));
  });

  it("lets only the owner tear off done items", async () => {
    const { listId, itemId } = await aliceList();
    await setItemDone(alice(), listId, itemId, true);
    await assertFails(tearOffItems(bob(), listId, [itemId]));
    await assertSucceeds(tearOffItems(alice(), listId, [itemId]));
  });
});

describe("ticket colours", () => {
  it("lets the owner pick one of the five inks, and nobody else", async () => {
    const listId = await createList(alice(), "alice", "Groceries", "cyan");
    await assertSucceeds(setListInk(alice(), listId, "violet"));
    await assertFails(updateDoc(doc(alice(), "lists", listId), { ink: "gold" }));
    await assertFails(setListInk(bob(), listId, "rose"));
    await assertFails(addDoc(collection(alice(), "lists"), { ownerId: "alice", name: "x", createdAt: serverTimestamp(), ink: "#ff0000" }));
  });
});

describe("stubs: doneAt and tearing off", () => {
  const item = (db: Firestore, listId: string, itemId: string) => doc(db, "lists", listId, "items", itemId);

  it("records doneAt with server time when punched, and removes it when un-punched", async () => {
    const { listId, itemId } = await aliceList();
    await assertSucceeds(setItemDone(alice(), listId, itemId, true));
    await assertSucceeds(editItem(alice(), listId, itemId, "Oat milk")); // keeps doneAt
    await assertSucceeds(setItemDone(alice(), listId, itemId, false));
  });

  it("rejects a backdated or missing-done doneAt", async () => {
    const { listId, itemId } = await aliceList();
    await assertFails(updateDoc(item(alice(), listId, itemId), { done: true, doneAt: new Date(0) }));
    await assertFails(updateDoc(item(alice(), listId, itemId), { doneAt: serverTimestamp() })); // still open
  });

  it("only lets done items be torn off", async () => {
    const { listId, itemId } = await aliceList();
    await assertFails(updateDoc(item(alice(), listId, itemId), { archived: true }));
    await setItemDone(alice(), listId, itemId, true);
    await assertSucceeds(updateDoc(item(alice(), listId, itemId), { archived: true }));
    await assertFails(updateDoc(item(alice(), listId, itemId), { archived: "yes" }));
  });
});
