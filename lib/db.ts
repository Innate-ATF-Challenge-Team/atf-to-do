// Every read and write of lists and items goes through this file.
//
// The field names and shapes here must match firestore.rules: the rules reject
// any write with extra fields, missing fields, empty text or a client-made
// createdAt. tests/firestore.rules.test.ts runs these functions against the
// rules in the emulator.
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import type { Firestore, Timestamp } from "firebase/firestore";
import type { Ink } from "./ticket";

export const NAME_MAX = 100;
export const TEXT_MAX = 500;

// Deletes per batch when removing a list. Each item delete is checked by the
// rules with a get() of the parent list, and Firestore caps rule lookups per
// batch, so keep batches small.
const DELETE_BATCH_SIZE = 100;

export type List = { id: string; ownerId: string; name: string; createdAt: Timestamp | null; ink?: Ink };
/**
 * `due` is an optional calendar date, "YYYY-MM-DD". `doneAt` is when it was
 * punched. `archived` items were torn off: hidden from the list, kept as stubs.
 */
export type Item = {
  id: string;
  text: string;
  done: boolean;
  createdAt: Timestamp | null;
  due?: string;
  doneAt?: Timestamp | null;
  archived?: boolean;
};

/** Trims and checks a list name or item text. Throws a user-facing message. */
function clean(value: string, max: number, what: string): string {
  const v = value.trim();
  if (!v) throw new Error(`${what} can't be empty.`);
  if (v.length > max) throw new Error(`${what} must be ${max} characters or fewer.`);
  return v;
}

const listsCol = (db: Firestore) => collection(db, "lists");
const itemsCol = (db: Firestore, listId: string) => collection(db, "lists", listId, "items");

// ---------- Lists ----------

/** The signed-in user's lists, oldest first. Use with onSnapshot for live updates. */
export function listsQuery(db: Firestore, uid: string) {
  return query(listsCol(db), where("ownerId", "==", uid), orderBy("createdAt"));
}

export async function createList(db: Firestore, uid: string, name: string, ink?: Ink): Promise<string> {
  const ref = await addDoc(listsCol(db), {
    ownerId: uid,
    name: clean(name, NAME_MAX, "List name"),
    createdAt: serverTimestamp(),
    ...(ink ? { ink } : {}),
  });
  return ref.id;
}

export async function setListInk(db: Firestore, listId: string, ink: Ink): Promise<void> {
  await updateDoc(doc(db, "lists", listId), { ink });
}

export async function renameList(db: Firestore, listId: string, name: string): Promise<void> {
  await updateDoc(doc(db, "lists", listId), { name: clean(name, NAME_MAX, "List name") });
}

/**
 * Deletes a list and all of its items. Firestore doesn't delete subcollections
 * on its own, so the items are deleted first, then the list in the last batch.
 * If this fails partway, the list still exists with some items gone; it never
 * leaves orphaned items behind a deleted list.
 */
export async function deleteList(db: Firestore, listId: string): Promise<void> {
  const items = await getDocs(itemsCol(db, listId));
  const refs = items.docs.map((d) => d.ref);
  do {
    const chunk = refs.splice(0, DELETE_BATCH_SIZE);
    const batch = writeBatch(db);
    chunk.forEach((ref) => batch.delete(ref));
    if (refs.length === 0) batch.delete(doc(db, "lists", listId));
    await batch.commit();
  } while (refs.length > 0);
}

// ---------- Items ----------

/** A list's items, oldest first. Pass the results through sortItems for display. */
export function itemsQuery(db: Firestore, listId: string) {
  return query(itemsCol(db, listId), orderBy("createdAt"));
}

export async function addItem(db: Firestore, listId: string, text: string, due?: string): Promise<string> {
  const ref = await addDoc(itemsCol(db, listId), {
    text: clean(text, TEXT_MAX, "Item"),
    done: false,
    createdAt: serverTimestamp(),
    ...(due ? { due } : {}),
  });
  return ref.id;
}

/** Sets the due date ("YYYY-MM-DD"), or removes it when `due` is empty. */
export async function setItemDue(db: Firestore, listId: string, itemId: string, due: string): Promise<void> {
  await updateDoc(doc(db, "lists", listId, "items", itemId), { due: due || deleteField() });
}

/** Tears off done items: they leave the list but stay in the stub box. */
export async function tearOffItems(db: Firestore, listId: string, itemIds: string[]): Promise<void> {
  for (let i = 0; i < itemIds.length; i += DELETE_BATCH_SIZE) {
    const batch = writeBatch(db);
    itemIds.slice(i, i + DELETE_BATCH_SIZE).forEach((id) => batch.update(doc(db, "lists", listId, "items", id), { archived: true }));
    await batch.commit();
  }
}

export async function editItem(db: Firestore, listId: string, itemId: string, text: string): Promise<void> {
  await updateDoc(doc(db, "lists", listId, "items", itemId), { text: clean(text, TEXT_MAX, "Item") });
}

/** Punches (done) or un-punches an item, recording when it was done. */
export async function setItemDone(db: Firestore, listId: string, itemId: string, done: boolean): Promise<void> {
  await updateDoc(doc(db, "lists", listId, "items", itemId), {
    done,
    doneAt: done ? serverTimestamp() : deleteField(),
    ...(done ? {} : { archived: deleteField() }),
  });
}

export async function deleteItem(db: Firestore, listId: string, itemId: string): Promise<void> {
  await deleteDoc(doc(db, "lists", listId, "items", itemId));
}

/**
 * Display order: open items first, done items at the bottom, each group oldest
 * first. An item that was just added has createdAt === null until the server
 * confirms it, so it sorts as the newest.
 */
export function sortItems(items: Item[]): Item[] {
  const time = (i: Item) => i.createdAt?.toMillis() ?? Number.MAX_SAFE_INTEGER;
  return [...items].sort((a, b) => Number(a.done) - Number(b.done) || time(a) - time(b));
}
