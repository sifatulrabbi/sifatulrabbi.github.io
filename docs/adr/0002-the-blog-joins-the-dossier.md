# 0002: The blog joins the dossier design

- Status: accepted
- Date: 2027-01-01
- Decided by: Sifatul Rabbi
- Replaces: the line in [0001](0001-dossier-v2-is-the-final-redesign.md) that says `/blogs` stays as it is

## Context

ADR 0001 made the dossier the homepage and left `/blogs` in its older dark theme. The homepage now links to the blog from its "Field notes" sheet, so a reader who followed that link landed on what looked like a different site.

## Decision

The blog is another part of the same case file. `/blogs` uses the homepage's desk, paper and type, under the heading "Field notes". `/blogs/read/:id` follows.

- The addresses stay the same, and the browser title still says "Blog".
- The look both pages share lives in `src/modules/Desk/`. The homepage and the blog each keep only their own styles.
- One route layout, `src/layouts/FieldNotesLayout.tsx`, puts the blog's pages on the desk and links them back to the personal file.
- The blog is quieter than the homepage: slight tilts, few stamps, more room for text.

## Consequences

- `/live-apps` and `/terminal` keep their own looks, as ADR 0001 says.
- A change to `src/modules/Desk/` changes the homepage and the blog, so check both.
- The post page keeps the old theme until it is rebuilt on the same layout. The old layout, sidebar and theme code go with it.
