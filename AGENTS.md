# AGENTS.md

Personal portfolio at sifatulrabbi.com: a React + Vite + Tailwind SPA that simulates a Unix terminal (`ls`, `cd`, `cat`, …) over a virtual file system of experiences, projects, and contact info.

## Tooling

- Bun is the package manager and runner: `bun install`, `bun run build`, `bun run test`, `bun run lint`. The lockfile is `bun.lock`; keep npm and `package-lock.json` out.
- The user runs the dev server (`bun run dev`, port 3000); leave it to them.
- Tests live in `tests/` and run under Jest via Bun.

## Hosting

- The site is self-hosted on the user's Mac: Homebrew nginx serves `dist/` straight from this repo (`/opt/homebrew/etc/nginx/servers/sifatulrabbi.com.conf`), exposed to the internet through a Cloudflare Tunnel (`cloudflared`).
- Deploying is local and manual: get the change onto `main`, pull, then `bun run build`. nginx picks up the new `dist/` without a restart. There is no CI/CD.
- When the live site looks stale, compare what `main` contains with what was built before touching nginx, Cloudflare, or the tunnel.
- GitHub Pages stays on because this is a `<user>.github.io` repo; it publishes the raw repo at sifatulrabbi.github.io and has nothing to do with the live domain.

## Where things live

- Profile, experiences, and skills: `src/content/` is the single source of truth; edit content there.
- Blog posts: the list in `src/content/posts.ts`, with each body in `src/content/posts/<id>.md`. To publish one, add the Markdown file and one entry with the same `id`; the homepage's Field notes card, the order and the reading time follow from those. If the post covers one of the upcoming `topics` in `src/content/dossier.ts`, take that topic off. The page's contents card is built from the post's `##` and `###` headings, once there are three.
- Share cards (the picture a shared link shows): after adding a post, or changing a title, a category, the name, the role or the photo, run `bun run share-cards` (needs Chrome and a connection) and commit `public/share-cards/`. Get a card's path from `src/content/shareCards.ts`.
- Post bodies load through `src/content/postBodies.ts`, which only the blog's lazy routes import. The homepage reads `posts.ts` alone, so its bundle stays free of post text.
- Layouts: every route sits in one from `src/layouts/`: `DeskLayout` (homepage and blog, with the blog's `FieldNotesLayout` inside it), `TerminalLayout` or `ToolsLayout` (live apps). `src/Router.tsx` puts them together.
- Themes: a route module exports `handle = { theme }`, a class for `<html>` that nested routes add to. `useRouteTheme` in `src/App.tsx` is the only place that applies it; pages and layouts leave `<html>` and `<body>` themes alone.
- Projects: `src/modules/TerminalMode/data/projectsData.ts`.
- Terminal commands: one class per command in `src/modules/TerminalMode/terminalService.ts`, chosen from the typed text in `src/modules/TerminalMode/identifyCommand.ts`, and listed in the `Help` command. A new command touches all three, plus a case in `tests/terminalSession.test.ts`.
- Terminal session: `src/modules/TerminalMode/terminalSession.ts` is a Zustand store for the history, the current folder and running a command. The route creates one per visit. A command that acts on the session or the page gets a callback, passed through `identifyCommand`.
- Virtual file system: `src/modules/TerminalMode/directories.ts`; names are matched fuzzily (lowercased, spaces stripped, prefix match).
- Command output is markdown or HTML, rendered with `marked`.
