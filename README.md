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
| 🌐 **Live app** | **https://YOUR-PROJECT.web.app** |
| 📦 **Repository** | **https://github.com/YOUR-ORG/atf-to-do** |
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
5. Click the checkbox. The item is **struck through**, moves to the bottom, and the **open count** goes down.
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
| Delete with confirmation | A confirm dialog, then a **batched write** deletes the list's items and the list together |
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
| Done items look different | ~~Struck through~~, dimmed, and sorted below open items |
| Delete an item | Delete button on each row |
| Open count per list | A Firestore `count()` query on `done == false`, shown as a badge on each list |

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
        timestamp createdAt
    }
    ITEM {
        string id PK
        string text "1-500 chars"
        boolean done
        timestamp createdAt
    }
```

```text
firestore
└── lists/{listId}                  { ownerId, name, createdAt }
    └── items/{itemId}              { text, done, createdAt }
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
| Styling | CSS Modules / Tailwind, mobile-first | Works on phone and desktop |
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
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn()      { return request.auth != null; }
    function isOwner(uid)    { return signedIn() && request.auth.uid == uid; }
    function ownsList(id)    {
      return isOwner(get(/databases/$(database)/documents/lists/$(id)).data.ownerId);
    }
    function validName(n)    { return n is string && n.size() > 0 && n.size() <= 100; }
    function validText(t)    { return t is string && t.size() > 0 && t.size() <= 500; }

    match /lists/{listId} {
      allow read, delete: if isOwner(resource.data.ownerId);

      allow create: if isOwner(request.resource.data.ownerId)
        && request.resource.data.keys().hasOnly(['ownerId', 'name', 'createdAt'])
        && validName(request.resource.data.name);

      // Only the name can change, never the owner.
      allow update: if isOwner(resource.data.ownerId)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name'])
        && validName(request.resource.data.name);

      match /items/{itemId} {
        allow read, delete: if ownsList(listId);

        allow create: if ownsList(listId)
          && request.resource.data.keys().hasOnly(['text', 'done', 'createdAt'])
          && validText(request.resource.data.text)
          && request.resource.data.done is bool;

        allow update: if ownsList(listId)
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['text', 'done'])
          && validText(request.resource.data.text)
          && request.resource.data.done is bool;
      }
    }

    // Anything not matched above is denied by default.
  }
}
```

</details>

**What the tests prove** (`tests/firestore.rules.test.ts`, run against the emulator):

- [ ] A signed-out visitor can't read or write any list or item
- [ ] User A can create, read, rename and delete their own lists
- [ ] User B can't read, rename or delete User A's list, even with its exact ID
- [ ] User B can't read, add, edit or delete items in User A's list
- [ ] Nobody can create a list with someone else's `ownerId`, or change `ownerId` afterwards
- [ ] Empty or oversized names and item text are rejected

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
git clone https://github.com/YOUR-ORG/atf-to-do.git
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

For local development the defaults in `.env.example` already point at the emulators, so you don't need to change anything.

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

In a second terminal, seed the demo account (a list with done and open items), then start the app:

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
| `npm run seed` | Creates the demo user, a list and sample items in the emulators |
| `npm run test:rules` | Security rules tests against the emulator |
| `npm run build` | Static export to `out/` |
| `npm run deploy` | Builds, then deploys Hosting and Firestore rules |

</details>

<details>
<summary><b>🗂️ Project structure</b></summary>

```text
atf-to-do/
├── app/
│   ├── login/page.tsx          # log in
│   ├── signup/page.tsx         # sign up
│   ├── list/page.tsx           # one list's items (?id=…)
│   ├── page.tsx                # all lists + open counts
│   └── layout.tsx
├── components/
│   ├── AuthGuard.tsx           # redirects signed-out visitors to /login
│   ├── ListCard.tsx
│   ├── ItemRow.tsx
│   └── ConfirmDialog.tsx
├── lib/
│   ├── firebase.ts             # init + emulator wiring
│   ├── auth-errors.ts          # Firebase codes → friendly messages
│   └── db.ts                   # list & item reads/writes
├── scripts/seed.ts             # demo account for the emulators
├── tests/firestore.rules.test.ts
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── next.config.ts              # output: "export"
└── .env.example
```

</details>

---

## 🚢 Deploy

<details>
<summary><b>One-time setup in the Firebase console</b></summary>

<br/>

1. Create a Firebase project (the free **Spark** plan is enough).
2. **Authentication → Sign-in method** → enable **Email/Password**.
3. **Firestore Database** → create a database in production mode.
4. **Project settings → Your apps** → add a **Web app**, and copy its config into `.env.local` with `NEXT_PUBLIC_USE_EMULATORS=false`.

</details>

```bash
npx firebase login
```

```bash
npx firebase use --add
```

```bash
npm run deploy
```

`firebase.json` serves the static export and deploys the rules together:

```json
{
  "hosting": {
    "public": "out",
    "cleanUrls": true,
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

The app is live at `https://YOUR-PROJECT.web.app`. Firebase Hosting serves HTTPS only, and `*.web.app` / `*.firebaseapp.com` are already authorized domains for Auth.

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
- Changes appear instantly, because Firestore updates the UI locally and then syncs

---

## 🌟 Stretch goals

Only attempted once every required feature worked. Tick them off as they land:

- [ ] 📅 Due dates on items, with overdue items highlighted
- [ ] ↕️ Reorder items by drag and drop
- [ ] 🔍 Filter by **All / Open / Done** and a **Clear completed** button
- [ ] ✉️ Password reset by email (`sendPasswordResetEmail`) or Google sign-in. Both are built into Firebase Auth
- [ ] 🤝 Share a list with another user
- [ ] 🧪 Rules tests on every push with GitHub Actions
- [ ] ♿ Full keyboard use and screen-reader labels
- [ ] 🌙 Dark mode

---

## 🐞 Known issues

> [!WARNING]
> Known limitations of the current design. Judges prefer an honest list to a surprise.

| Issue | Impact | Mitigation |
|---|---|---|
| Deleting a list deletes its items from the client | Firestore doesn't delete subcollections automatically | Items and list go in one batched write (chunked for lists over ~450 items) |
| Redirect for signed-out users happens in the browser | A brief loading state before the redirect to `/login` | No data is exposed: the rules return nothing without a signed-in user |
| Open counts use `count()` queries | One extra small read per list on the overview page | Fine at this scale. An `openCount` field could replace it later |
| *Add any bugs found during testing here* | | |

---

## 📦 Deliverables checklist

- [ ] 🌐 **Live URL** of the deployed app
- [ ] 📁 **Repository link**, shared with the judges if private
- [ ] 📖 **README** covering what was built, the stack and hosting, how to run it locally, and known issues
- [ ] 👤 **Test account** with at least one list and a mix of done and open items
- [ ] 🎬 *(Optional)* **Demo video** of 3 minutes or less

---

<div align="center">

<sub>Built for the <b>Warm Up Exercise: To-Do List Web App</b> brief · December 2026</sub>

<br/>

**[⬆ Back to top](#-atf-to-do)**

</div>
