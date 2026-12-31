# 0001: Dossier v2 is the final portfolio redesign

- Status: accepted
- Date: 2026-12-03
- Decided by: Sifatul Rabbi

## Decision

Sifatul chose `redesigns/finalists/v2-dossier-v2` (the story-led case file built on `redesigns/content.md` v2) as the final design for sifatulrabbi.com. In his words to Claude: "the dossier v2 is the final version for sure."

Follow-up choices made the same day:

- Palette: **Blueprint** ships. The palette picker was a comparison tool and does not ship.
- The terminal experience stays, on its own page at `/terminal`. The dossier takes `/`.
- `/blogs` and `/live-apps` stay as they are. (Replaced for `/blogs` by [0002](0002-the-blog-joins-the-dossier.md).)
- The rebuild moves to the latest React and the latest Vite.

## Consequences

- The other finalists (`v2-dossier`, `v2-dossier-palettes`, `v2-dossier-responsive`, `v7-exploded-assembly`, `v8-expedition`) are no longer candidates. They stay in `redesigns/` as reference until Sifatul decides to delete them.
- `src/content/` stays the single source of truth; the dossier renders from it rather than from hard-coded HTML.
