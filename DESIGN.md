# Design

World: raffle / cloakroom ticket roll, applied to a working to-do app (Operate mode).
Direction contract: `.impeccable/surfaces/app.md`.

## Colour

- Theme: follows the device by default; an Auto / Light / Dark switch pins it per device (`data-theme` on `<html>`, set before paint).
- Ground and surfaces are cool neutrals, never cream: light `--ground #e9edf3`, `--surface #fff`; dark `--ground #0e1117`, `--surface #171b23`.
- Five ticket inks, one per list, stored on the list (new lists rotate; the owner can change it; old lists fall back to one derived from the id, `lib/ticket.ts`): tangerine `#ff8a3d`, cyan `#3cc8e6`, rose `#ff7aa6`, lime `#b6e03a`, violet `#b09cff`. Text on an ink is always `--on-ink #15171c` (≥ 6:1). The inks stay the same in dark mode.
- Tangerine is the brand ink (wordmark, sign-in stub, selection). Cyan is the focus ring.
- Danger red only for destructive actions and errors.

## Type

- Display: Barlow Condensed 800, uppercase, for headings, list names and counts; 600 with wide tracking (0.14–0.2em) for ticket numbers and small labels.
- Body: Barlow 400/500/600. Self-hosted in `public/fonts`.
- Numbers are tabular.

## Shapes

- Tickets: two halves (body + stub) joined by a 2px dashed perforation, with half-circle notches cut at the perforation (radial-gradient masks), soft offset drop-shadow.
- Controls: pill buttons (ink on ground), 12px-radius fields, 40px round icon buttons. Item rows sit on one hairline grid; done rows sit in a dashed-border "Done" section.
- Icons: one authored 2px-stroke set in `components/Icon.tsx`.

## Motion

One signature moment: the punch. Ticking slams the hole, a ring shocks out, the paper chad drops, then the row glides to Done via View Transitions and the count rolls (`RollingNumber`). Supporting motion: the **All done** rubber stamp slams onto finished tickets, progress shows as punch holes on each ticket, the log-in stub loops a small punch demo, tickets fan out behind the log-in card, tickets dealt in on load, the sign-in ticket issued in, dialog pop. All eased with `--ease-out`; all reduced under `prefers-reduced-motion`.
