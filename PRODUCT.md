# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router, `output: "export"`), TypeScript, CSS Modules. Firebase Auth (email + password), Cloud Firestore, Firebase Hosting on the free Spark plan. No custom backend: Firestore Security Rules are the access-control boundary.

## Users

The general public: anyone who signs up, with no context or instructions. They arrive on a phone or a desktop browser, make a few lists (groceries, chores, work), and tick things off over days, often switching devices.

## Product Purpose

A small multi-user to-do list: sign up, create lists, add/edit/tick/delete items, see open counts, and have every change appear on every device in real time. Success: a first-time visitor can sign up, create a list and tick off an item without help, and their data is private to them.

## Positioning

Deliberately small. The effort goes into doing a few things carefully: real-time sync, server-enforced privacy, and a calm, crafted interface, rather than a long feature list.

## Capabilities and Constraints

- Auth: sign up, log in, log out; session persists across refreshes. Clear plain-language errors.
- Lists: create, rename, delete (with confirmation). Each shows its open-item count.
- Items: add, edit inline (Enter saves, Esc cancels), mark done/not done, delete. Done items are struck through, dimmed, and sorted below open ones.
- Routes: `/login`, `/signup`, `/` (lists), `/list?id=…` (one list). Static export, so no dynamic route segments.
- Limits enforced by the rules: list name 1–100 chars, item text 1–500 chars.
- Stretch goals (due dates, filters, sharing, etc.) are out of scope until the core works.

## Brand Commitments

Name: "ATF To-Do". No logo, colours or fonts are mandated.

## Evidence on Hand

No testimonials, users, metrics or press. None may be invented.

## Product Principles

1. A stranger succeeds on first visit without instructions.
2. Every change is visible immediately and everywhere.
3. Privacy is enforced by the server, never by hiding UI.
4. Small and finished beats large and partial.

## Accessibility & Inclusion

Works on phone and desktop, fully usable by keyboard, labelled for screen readers, respects reduced-motion preferences, and readable in light and dark.
