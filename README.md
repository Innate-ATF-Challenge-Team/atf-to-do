<div align="center">

# ✅ ATF To-Do

### A small to-do app, built properly and running live.

*Sign up · make lists · tick things off · see them on any device.*

<br/>

[![Live](https://img.shields.io/badge/▶_Live_App-Open-22c55e?style=for-the-badge)](https://atf-to-do.web.app)
[![Next.js](https://img.shields.io/badge/Next.js-static_export-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](#-stack--hosting)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_·_Firestore_·_Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](#-stack--hosting)
[![HTTPS](https://img.shields.io/badge/HTTPS-enforced-0ea5e9?style=for-the-badge&logo=letsencrypt&logoColor=white)](#-security)

<br/>

**[🚀 Try it](#-try-it-in-30-seconds)** ·
**[✨ Features](#-features)** ·
**[🏗️ Architecture](#%EF%B8%8F-architecture)** ·
**[🛡️ Security rules](#%EF%B8%8F-firestore-security-rules)** ·
**[💻 Run locally](#-run-it-locally)** ·
**[🚢 Deploy](#-deploy)** ·
**[🐞 Known issues](#-known-issues)**

</div>

---

## 🎬 Demo video

https://github.com/user-attachments/assets/f6767a5e-43d1-44a2-af5f-bcc6215f9db7

---

## 🧭 What this is

A **multi-user to-do list web app**, taken from an empty repo to a public HTTPS URL.
The feature set is deliberately small, so the work went into **building it carefully, securing it, and shipping it**.

It has **no custom backend**. The browser talks directly to **Firebase Auth** and **Cloud Firestore**, and **Firestore Security Rules** enforce on Google's servers that every user can only ever touch their own data.

> [!NOTE]
> Every feature below works on the **live URL**. A feature that only exists in the code doesn't count.

<table>
<tr>
<td align="center" width="25%">🔑<br/><b>Accounts</b><br/><sub>Email + password via Firebase Auth</sub></td>
<td align="center" width="25%">🗂️<br/><b>Lists</b><br/><sub>Create, rename, delete with confirmation</sub></td>
<td align="center" width="25%">☑️<br/><b>Items</b><br/><sub>Add, edit, tick, untick, delete</sub></td>
<td align="center" width="25%">⚡<br/><b>Live sync</b><br/><sub>Changes show on every device in real time</sub></td>
</tr>
</table>

---

## 🚀 Try it in 30 seconds

| | |
|---|---|
| 🌐 **Live app** | **https://atf-to-do.web.app** |
| 📦 **Repository** | **https://github.com/Innate-ATF-Challenge-Team/atf-to-do** |
| 📧 **Test email** | `demo@example.com` |
| 🔒 **Test password** | *Shared with the judges separately* |

The test account already has **at least one list** with a mix of **✅ done** and **⬜ open** items, so you can start straight away.

<details>
<summary><b>👣 First-time walkthrough (click to expand)</b></summary>

<br/>

```mermaid
journey
    title A first-time user, no instructions needed
    section Get in
      Open the live URL: 5: Visitor
      Sent to the login page: 4: Visitor
      Sign up with email + password: 5: Visitor
    section Get organised
      Create a list called "Groceries": 5: User
      Add "Milk", "Eggs", "Bread": 5: User
    section Get it done
      Tick off "Milk" (struck through): 5: User
      Open count drops from 3 to 2: 5: User
      Open on your phone and see the same list: 5: User
```

1. Open the live URL. Signed-out visitors land on **Log in**.
2. Click **Sign up** and enter an email and password.
3. Click **New list** and give it a name.
4. Type an item and press <kbd>Enter</kbd>.
5. Click the circle next to an item. It gets **punched**, the item is **struck through** and drops into **Done**, and the list's **open count** rolls down.
6. Open the app on another device. The change is already there.

</details>

---

## ✨ Features

Every requirement in the brief, and how the app meets it. Click a section to expand it.

<details open>
<summary><b>🔑 Authentication</b> &nbsp;<code>5 requirements</code></summary>

<br/>

| Requirement | How it works |
|---|---|
| Sign up with email + password | `createUserWithEmailAndPassword` (Firebase Auth) |
| Log in and log out | `signInWithEmailAndPassword` / `signOut` |
| Session persists across refreshes | Firebase Auth's `browserLocalPersistence` keeps the user signed in until they log out or the session is revoked |
| Signed-out visitors can't reach list data | An `<AuthGuard>` redirects to `/login` before rendering, and **Security Rules reject every read without a valid user**, even if the guard were bypassed |
| Clear errors | Firebase error codes are mapped to plain messages (below). Empty fields are caught before any request is made |
| Forgot password *(extra)* | `sendPasswordResetEmail`. The message is the same whether or not the account exists, so it can't be used to find out who has one |

| Situation | Firebase code | What the user sees |
|---|---|---|
| Empty email or password | *(checked in the form)* | *"Email and password are required."* |
| Email already registered | `auth/email-already-in-use` | *"An account with this email already exists."* |
| Wrong email or password | `auth/invalid-credential` | *"Incorrect email or password."* |
| Password too short | `auth/weak-password` | *"Password must be at least 6 characters."* |
| Badly formatted email | `auth/invalid-email` | *"Enter a valid email address."* |

</details>

<details>
<summary><b>🗂️ Lists</b> &nbsp;<code>4 requirements</code></summary>

<br/>

| Requirement | How it works |
|---|---|
| Create a list with a name | Adds a `lists/{listId}` document with `ownerId = uid` |
| Rename a list | Updates `name`. The rules allow changing **only** `name` |
| Delete with confirmation | A confirm dialog, then **batched writes** delete the list's items and finally the list itself |
| See all of your lists, and only yours | The query is `where("ownerId", "==", uid)`, and the rules reject any query that isn't limited to your own lists |

</details>

<details>
<summary><b>☑️ Items</b> &nbsp;<code>6 requirements</code></summary>

<br/>

| Requirement | How it works |
|---|---|
| Add an item | Adds a `lists/{listId}/items/{itemId}` document |
| Edit an item's text | Inline edit. <kbd>Enter</kbd> saves, <kbd>Esc</kbd> cancels |
| Mark done / not done | Toggles the `done` boolean |
| Done items look different | ~~Struck through~~, dimmed, and moved into a separate **Done** section below open items |
| Delete an item | Delete button on each row |
| Due dates *(extra)* | Optional calendar date per item. Overdue items are flagged in red on the item, on their list's ticket and in the overview total |
| Filter and tear off *(extra)* | **All / Open / Done** filter and a **Tear off done** button: done items leave the list but their stubs stay in the stub box |
| Open count per list | A live Firestore query on `done == false`; the number of results is shown on each list's ticket and updates in real time |

```
🛒 Groceries                              2 open
 ─────────────────────────────────────────────
 ⬜ Eggs
 ⬜ Bread
 ✅ ̶M̶i̶l̶k̶
```

</details>

<details>
<summary><b>☁️ Data</b> &nbsp;<code>3 requirements</code></summary>

<br/>

| Requirement | How it works |
|---|---|
| Stored on the server, not only in the browser | Everything lives in **Cloud Firestore** |
| Same data on every browser or device | Firestore `onSnapshot` listeners push changes to every open session in real time |
| Users can't read or change each other's data, even by editing URLs or requests | Enforced by **[Security Rules](#%EF%B8%8F-firestore-security-rules)** on Google's servers. The client is never trusted |

</details>

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U(["👤 User<br/>phone or desktop"]) -- HTTPS --> H["🌐 Firebase Hosting<br/>static Next.js export (CDN)"]
    U -- "sign up / log in" --> A["🔑 Firebase Auth"]
    U -- "reads & writes<br/>+ ID token" --> R{"🛡️ Security Rules"}
    R -- "allowed: owner only" --> F[("🗄️ Cloud Firestore")]
    R -. "denied" .-x X["⛔ PERMISSION_DENIED"]
    A -. "verifies token" .-> R
```

There is **no server code to write, run or keep awake**. Hosting, Auth and Firestore are managed by Firebase and **don't pause when idle**, so the app stays up through judging.

### Data model

```mermaid
erDiagram
    FIREBASE_AUTH_USER ||--o{ LIST : owns
    LIST ||--o{ ITEM : "items subcollection"

    FIREBASE_AUTH_USER {
        string uid PK
        string email
    }
    LIST {
        string id PK
        string ownerId FK "= auth uid"
        string name "1-100 chars"
        string ink "optional ticket colour"
        timestamp createdAt
    }
    ITEM {
        string id PK
        string text "1-500 chars"
        boolean done
        string due "optional, YYYY-MM-DD"
        timestamp doneAt "when it was punched"
        boolean archived "torn off, kept as a stub"
        timestamp createdAt
    }
```

```text
firestore
└── lists/{listId}                  { ownerId, name, createdAt, ink? }
    └── items/{itemId}              { text, done, createdAt, due?, doneAt?, archived? }
```

### What happens when someone tampers with a request

```mermaid
sequenceDiagram
    autonumber
    actor M as Mallory (signed in)
    participant F as Firestore + Rules
    M->>F: update lists/ALICE_LIST/items/42 { done: true }
    F->>F: get(lists/ALICE_LIST).ownerId == request.auth.uid ?
    F-->>M: ❌ PERMISSION_DENIED
    actor S as Signed-out visitor
    S->>F: read lists where ownerId == ALICE
    F->>F: request.auth == null
    F-->>S: ❌ PERMISSION_DENIED
```

> [!IMPORTANT]
> Hiding a button in the UI is not a security control. **The rules are the security boundary**, and they're tested automatically (see [Run the rules tests](#5--run-the-security-rules-tests)).

### 🧰 Stack & hosting

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js** (App Router, `output: "export"`), TypeScript | Static files only, so it runs on free Firebase Hosting with no server |
| Styling | **CSS Modules**, mobile-first, light and dark mode | Built into Next.js, no extra dependency |
| Auth | **Firebase Authentication** (email + password) | Passwords are hashed and stored by Google, never by us |
| Database | **Cloud Firestore** | Server-side storage, real-time sync, per-document access rules |
| Access control | **Firestore Security Rules** | Ownership is enforced server-side on every read and write |
| Hosting | **Firebase Hosting** | Global CDN, automatic HTTPS, never sleeps |
| Local dev | **Firebase Emulator Suite** | Full app offline, no real project needed |
| Plan | Firebase **Spark (free)** | No billing account required |

### 🗺️ Routes

| Route | Who | What |
|---|---|---|
| `/login` | Signed out | Log in form |
| `/signup` | Signed out | Sign-up form |
| `/` | Signed in | All your lists, each with its open count |
| `/list?id=…` | Signed in | One list's items |

> [!NOTE]
> A list page uses `?id=` rather than `/lists/[id]` because a static export can't pre-build a page for every user's list.

---

## 🛡️ Firestore security rules

<details>
<summary><b>📜 <code>firestore.rules</code> (click to expand)</b></summary>

```js
rules_version = '2';

// Data model
//   lists/{listId}                { ownerId, name, createdAt, ink? }
//   lists/{listId}/items/{itemId} { text, done, createdAt, due?, doneAt?, archived? }
//
// Every list belongs to exactly one user (ownerId == their Firebase Auth uid).
// Only that user can read or write the list and its items. Anything not
// explicitly allowed below is denied.
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() {
      return request.auth != null;
    }

    function isOwner(uid) {
      return signedIn() && request.auth.uid == uid;
    }

    // True if the signed-in user owns lists/{listId}. Denies if the list
    // doesn't exist (get() returns null, so .data fails).
    function ownsList(listId) {
      return isOwner(get(/databases/$(database)/documents/lists/$(listId)).data.ownerId);
    }

    // Only these fields differ from the stored document.
    function changesOnly(fields) {
      return request.resource.data.diff(resource.data).affectedKeys().hasOnly(fields);
    }

    function validName(n) {
      return n is string && n.trim().size() > 0 && n.size() <= 100;
    }

    function validText(t) {
      return t is string && t.trim().size() > 0 && t.size() <= 500;
    }

    // When an item is punched, doneAt records the moment. Open items never
    // carry one, and a new doneAt must be the server's time, so it can't be
    // backdated. (Items done before doneAt existed simply don't have one.)
    function validDoneAt() {
      let next = request.resource.data;
      let changed = next.get('doneAt', null) != resource.data.get('doneAt', null);
      return (next.done || !('doneAt' in next))
        && (!changed || !('doneAt' in next) || next.doneAt == request.time);
    }

    // A torn-off item leaves its list but stays in the owner's stub box.
    // Only done items can be torn off.
    function validArchived(data) {
      return !('archived' in data) || (data.archived is bool && (data.archived == false || data.done == true));
    }

    // Optional ticket colour, one of the app's five inks.
    function validInk(data) {
      return !('ink' in data) || data.ink in ['tangerine', 'cyan', 'rose', 'lime', 'violet'];
    }

    // Optional due date, stored as a calendar date "YYYY-MM-DD" (no time zone).
    function validDue(data) {
      return !('due' in data) || (data.due is string && data.due.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$'));
    }

    match /lists/{listId} {
      // Covers get() and queries. A query must filter on ownerId == your uid,
      // otherwise it could return someone else's list and is rejected.
      allow read, delete: if isOwner(resource.data.ownerId);

      allow create: if isOwner(request.resource.data.ownerId)
        && request.resource.data.keys().hasAll(['ownerId', 'name', 'createdAt'])
        && request.resource.data.keys().hasOnly(['ownerId', 'name', 'createdAt', 'ink'])
        && validName(request.resource.data.name)
        && validInk(request.resource.data)
        && request.resource.data.createdAt == request.time;

      // Rename or recolour. The owner and creation time can never change.
      allow update: if isOwner(resource.data.ownerId)
        && changesOnly(['name', 'ink'])
        && validName(request.resource.data.name)
        && validInk(request.resource.data);

      match /items/{itemId} {
        allow read, delete: if ownsList(listId);

        allow create: if ownsList(listId)
          && request.resource.data.keys().hasAll(['text', 'done', 'createdAt'])
          && request.resource.data.keys().hasOnly(['text', 'done', 'createdAt', 'due'])
          && validText(request.resource.data.text)
          && request.resource.data.done is bool
          && validDue(request.resource.data)
          && request.resource.data.createdAt == request.time;

        // Edit text, punch / unpunch, set or clear the due date, tear off.
        // createdAt can never change.
        allow update: if ownsList(listId)
          && changesOnly(['text', 'done', 'due', 'doneAt', 'archived'])
          && validText(request.resource.data.text)
          && request.resource.data.done is bool
          && validDue(request.resource.data)
          && validDoneAt()
          && validArchived(request.resource.data);
      }
    }
  }
}
```

</details>

**What the tests prove** (`tests/firestore.rules.test.ts`, run against the emulator):

- [x] A signed-out visitor can't read or write any list or item
- [x] User A can create, read, rename and delete their own lists, and add, edit, tick and delete items
- [x] Deleting a list with hundreds of items removes every item (tested with 230)
- [x] Even User A can't query all lists without filtering to their own
- [x] User B can't read, rename or delete User A's list, even with its exact ID
- [x] User B can't read, add, edit or delete items in User A's list
- [x] Nobody can create a list with someone else's `ownerId`, or change `ownerId` or `createdAt` afterwards
- [x] Empty, blank (spaces only) or oversized names and item text are rejected, and `done` must be a boolean
- [x] Extra fields, missing fields and client-made `createdAt` timestamps are rejected
- [x] Due dates must be `YYYY-MM-DD`; only the owner can set them or clear done items
- [x] Ticket colour must be one of the five inks; only the owner can change it
- [x] `doneAt` is server time only (no backdating) and only on done items; only done items can be torn off

---

## 💻 Run it locally

> [!TIP]
> Local development runs entirely on the **Firebase Emulator Suite**. You don't need a real Firebase project, an internet connection to Google, or any secrets.

<details open>
<summary><b>1 · Prerequisites</b></summary>

<br/>

| Tool | Version | Check |
|---|---|---|
| Node.js | 20+ | `node -v` |
| Java JDK | 21+ (needed by the Firestore emulator) | `java -version` |
| Firebase CLI | latest | `npx firebase --version` |

</details>

<details open>
<summary><b>2 · Clone & install</b></summary>

```bash
git clone https://github.com/Innate-ATF-Challenge-Team/atf-to-do.git
```

```bash
cd atf-to-do && npm install
```

</details>

<details open>
<summary><b>3 · Configure environment</b></summary>

```bash
cp .env.example .env.local
```

For local development the defaults in `.env.example` already point at the emulators, so you don't need to change anything. `npm run dev` reads `.env.local`.

`npm run build` (and so `npm run deploy`) also reads `.env.production.local`, which holds the real project's web config with `NEXT_PUBLIC_USE_EMULATORS=false`. Both files are git-ignored.

| Variable | Purpose | Secret? |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web config | No, it's public by design |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase web config | No |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID (`demo-atf-todo` locally) | No |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web config | No |
| `NEXT_PUBLIC_USE_EMULATORS` | `true` connects to the local emulators | No |

> [!NOTE]
> The Firebase **web config is not a secret**. It only identifies the project, and the Security Rules decide who can do what. Real secrets (a CI deploy token, if used) belong in GitHub Actions secrets and never in the repo.

</details>

<details open>
<summary><b>4 · Start the emulators and the app</b></summary>

In one terminal:

```bash
npm run emulators
```

In a second terminal, seed the demo account (`demo@example.com` / `demo-password`, emulators only) with four lists of done and open items, plus a month of done history for the stub box, then start the app:

```bash
npm run seed
```

```bash
npm run dev
```

| URL | What |
|---|---|
| http://localhost:3000 | The app |
| http://localhost:4000 | Emulator UI (browse users and Firestore data) |

</details>

<details>
<summary><b>5 · Run the security rules tests</b></summary>

```bash
npm run test:rules
```

This starts a Firestore emulator, loads `firestore.rules`, and runs the cross-user and signed-out tests listed in [Firestore security rules](#%EF%B8%8F-firestore-security-rules).

</details>

<details>
<summary><b>📜 All npm scripts</b></summary>

<br/>

| Script | Does |
|---|---|
| `npm run dev` | Next.js dev server on `:3000` |
| `npm run emulators` | Auth + Firestore emulators with the Emulator UI |
| `npm run seed` | Creates the demo user, three lists and sample items in the emulators (safe to rerun) |
| `npm run test:rules` | Security rules tests against the emulator (stop `npm run emulators` first: both use port 8080) |
| `npm run build` | Static export to `out/` |
| `npm run deploy` | Builds, then deploys Hosting plus Firestore rules and indexes |
| `npm run typecheck` | TypeScript check with no output |

</details>

<details>
<summary><b>🗂️ Project structure</b></summary>

```text
atf-to-do/
├── app/
│   ├── login/page.tsx          # log in
│   ├── signup/page.tsx         # sign up
│   ├── list/page.tsx           # one list's items (?id=…)
│   ├── stubs/page.tsx          # the stub box: everything you have done
│   ├── page.tsx                # all lists + live open counts
│   ├── layout.tsx              # wraps every page in the auth guard
│   └── globals.css             # colour tokens (light + dark), fonts, shared controls
├── components/
│   ├── AuthProvider.tsx        # AuthGuard: sends signed-out visitors to /login
│   ├── AuthForm.tsx            # shared log in / sign up form
│   ├── hooks.ts                # live Firestore subscriptions (lists, items, open counts)
│   ├── Ticket.tsx              # a list drawn as a raffle ticket
│   ├── ItemRow.tsx             # punch to tick, inline edit, delete
│   ├── RollingNumber.tsx       # counter whose digits roll when they change
│   ├── PunchStrip.tsx          # progress as a row of punch holes
│   ├── Stamp.tsx               # "All done" rubber stamp
│   ├── DemoTicket.tsx          # looping punch demo on the log-in screen
│   ├── ThemeSwitch.tsx         # Auto / Light / Dark
│   ├── TheDraw.tsx             # raffle drum that picks your next task
│   └── ConfirmDialog.tsx       # native <dialog> for deleting a list
├── lib/
│   ├── firebase.ts             # init + emulator wiring
│   ├── auth-errors.ts          # Firebase codes → friendly messages
│   ├── db.ts                   # every list & item read/write
│   ├── ticket.ts               # ticket colours and numbers
│   ├── dates.ts                # due-date labels and overdue logic (local calendar dates)
│   ├── theme.ts                # theme choice, applied before first paint
│   ├── draw.ts                 # weighted pick for the Draw
│   └── stubs.ts                # stub box: grouping, punch card weeks, streak
├── public/fonts/               # Barlow + Barlow Condensed, self-hosted
├── scripts/seed.ts             # demo account for the emulators
├── tests/firestore.rules.test.ts
├── .github/workflows/rules-tests.yml
├── firestore.rules
├── firestore.indexes.json      # lists by ownerId + createdAt
├── firebase.json               # hosting, rules, emulator ports
├── .firebaserc                 # default project: atf-to-do
├── next.config.ts              # output: "export"
└── .env.example
```

</details>

---

## 🚢 Deploy

<details>
<summary><b>One-time setup (already done for <code>atf-to-do</code>)</b></summary>

<br/>

1. Create a Firebase project (the free **Spark** plan is enough).
2. **Authentication → Sign-in method** → enable **Email/Password**.
3. **Firestore Database** → create a database (this project uses `eur3`, Europe).
4. **Project settings → Your apps** → add a **Web app**, and copy its config into `.env.production.local` with `NEXT_PUBLIC_USE_EMULATORS=false`.
5. Put the project ID in `.firebaserc` (`npx firebase use --add`).

</details>

```bash
npx firebase login
```

```bash
npm run deploy
```

`firebase.json` serves the static export (pages are never cached, so a deploy shows up on the next load; build files are cached forever because their names change every build), deploys the rules and indexes together, and sets the emulator ports:

```json
{
  "hosting": {
    "public": "out",
    "cleanUrls": true,
    "trailingSlash": false,
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "headers": [
      {
        "source": "**",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache"
          }
        ]
      },
      {
        "source": "/_next/static/**",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=31536000, immutable"
          }
        ]
      }
    ]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "emulators": {
    "singleProjectMode": true,
    "auth": {
      "port": 9099
    },
    "firestore": {
      "port": 8080
    },
    "ui": {
      "enabled": true,
      "port": 4000
    }
  }
}
```

The app is live at `https://atf-to-do.web.app`. Firebase Hosting serves HTTPS only, and `*.web.app` / `*.firebaseapp.com` are already authorized domains for Auth.

The seed script only touches the emulators. For the judges' test account on the live app, sign up as `demo@example.com` on the live URL and create a list with a few done and open items.

---

## 🔐 Security

| | Requirement | How |
|---|---|---|
| 🔒 | Passwords never stored in plain text | Firebase Auth hashes them (scrypt). The app never sees or stores them |
| 🗝️ | Secrets kept out of the repo | No server secrets exist. `.env.local` is git-ignored, and the web config is public by design |
| 🌐 | All traffic over HTTPS | Firebase Hosting, Auth and Firestore are HTTPS-only |
| 🧱 | No cross-user access | Security Rules check ownership on **every** read and write, on Google's servers |
| 🧾 | Input validation | Rules enforce field names, types and lengths, so a modified client can't write junk |
| 🚪 | Protected pages | `AuthGuard` redirects to `/login`, and the rules return no data to signed-out users anyway |

---

## 📱 Usability & responsiveness

- Mobile-first layout that works on a **phone screen** and a **desktop browser**
- A first-time user can **sign up → create a list → tick off an item** without instructions
- Clear empty states ("No lists yet. Create your first one"), inline errors, and a confirmation before deleting a list
- **Raffle-ticket design:** every list is a ticket in its own colour (you can change it), with a ticket number, a row of punch holes showing progress, and its open count on the tear-off stub. Finished lists get an **All done** stamp
- **Log-in screen:** a looping demo of items being punched off, with tickets fanned behind the form
- **Motion worth watching:** ticking an item punches a hole and drops the paper chad, the row glides into **Done** (View Transitions), and the open count rolls like a ticket counter. Changes from another device animate the same way. Everything is turned down when the system asks for reduced motion
- Light and dark mode follow the device setting by default, and anyone can pin Light or Dark from the switch in the top bar; fully usable by keyboard, with labelled controls for screen readers
- Changes appear instantly, because Firestore updates the UI locally and then syncs

---

## 🌟 Stretch goals

Only attempted once every required feature worked. Tick them off as they land:

- [x] 📅 Due dates on items, with overdue items highlighted (on the item, its ticket and the overview total)
- [ ] ↕️ Reorder items by drag and drop
- [x] 🔍 Filter by **All / Open / Done** and a **Tear off done** button (with confirmation)
- [x] ✉️ Password reset by email (`sendPasswordResetEmail`), from **Forgot password?** on the log-in form
- [ ] 🤝 Share a list with another user
- [x] 🧪 Rules tests and type check on every push with GitHub Actions (`.github/workflows/rules-tests.yml`)
- [x] ♿ Full keyboard use and screen-reader labels (press <kbd>N</kbd> to jump to the new list / new item field)
- [x] 🌙 Dark mode: follows the device by default, with an **Auto / Light / Dark** switch that's remembered on that device
- [x] 🎨 Pick a colour for each list's ticket; new lists rotate through the five colours
- [x] 🎡 **The Draw:** can't decide what to do next? A raffle drum draws one open item from all your lists. Overdue and due-today items get three tickets in the drum, due-soon two. **Do this one** opens the list with the item highlighted
- [x] 📦 **The stub box** (`/stubs`): every punched item keeps its stub, grouped by day, with a five-week punch card, this week's total and your streak
- [x] 👁️ Show / hide password, live overview of open and overdue items across all lists

---

## 🐞 Known issues

> [!WARNING]
> Known limitations of the current design. Judges prefer an honest list to a surprise.

| Issue | Impact | Mitigation |
|---|---|---|
| Deleting a list deletes its items from the client | Firestore doesn't delete subcollections automatically | Items are deleted in batches of 100 and the list goes in the last batch, so a failure part-way never leaves items behind a deleted list (tested with 230 items) |
| Redirect for signed-out users happens in the browser | A brief loading state before the redirect to `/login` | No data is exposed: the rules return nothing without a signed-in user |
| The overview listens to every item of every list | Open counts, the Draw and the stub box all read every item, including torn-off ones, so reads grow with history | Fine at this scale. A stored count, or paging old stubs, could replace it later |
| Items finished before the stub box existed have no "done at" time | They show under **Earlier** in the stub box and are not on the punch card | None needed; every item punched since records its time |

---

## 📦 Deliverables checklist

- [ ] 🌐 **Live URL** of the deployed app
- [ ] 📁 **Repository link**, shared with the judges if private
- [ ] 📖 **README** covering what was built, the stack and hosting, how to run it locally, and known issues
- [ ] 👤 **Test account** with at least one list and a mix of done and open items
- [x] 🎬 *(Optional)* **Demo video** of 3 minutes or less: [docs/demo.mp4](docs/demo.mp4)

---

<div align="center">

<sub>Built for the <b>Warm Up Exercise: To-Do List Web App</b> brief · December 2026</sub>

<br/>

**[⬆ Back to top](#-atf-to-do)**

</div>
