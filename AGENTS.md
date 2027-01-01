# AGENTS.md

Personal portfolio at sifatulrabbi.com: a dossier homepage, a blog, a few small tools, and a simulated Unix terminal (`ls`, `cd`, `cat`, …) over a virtual file system of experiences, projects, and contact info. Built with React, Tailwind, and React Router in framework mode, which writes every page to static HTML at build time. No server runs it ([ADR 0003](docs/adr/0003-every-page-is-static-html.md)).

## Tooling

- Bun is the package manager and runner: `bun install`, `bun run build`, `bun run test`, `bun run lint`. The lockfile is `bun.lock`; keep npm and `package-lock.json` out.
- The user runs the dev server (`bun run dev`, port 3000); leave it to them.
- The build writes to `build/`, and nginx needs only `build/client`. It empties the folder first, so never point it at `dist/`, which is live. `BUILD_DIRECTORY` sends it elsewhere.
- `react-router`, `@react-router/dev` and `@react-router/node` must be the same version. Update them together.
- Unit tests live in `tests/` and run under Jest via Bun. Browser tests live in `e2e/`; `bun run e2e` builds into `.e2e/build` and serves that on port 4174, each address from its own HTML file.

## Hosting

- The site is self-hosted on the user's Mac: Homebrew nginx serves the main checkout's `dist/` (`/opt/homebrew/etc/nginx/servers/sifatulrabbi.com.conf`), exposed to the internet through a Cloudflare Tunnel (`cloudflared`).
- `dist/` holds the last release from before the move to static HTML. Nothing builds into it any more, so the live site stays on that release until the nginx config points at `build/client`. Until then, `bun run build` does not deploy. There is no CI/CD.
- When the live site looks stale, compare what `main` contains with what was built before touching nginx, Cloudflare, or the tunnel.
- GitHub Pages stays on because this is a `<user>.github.io` repo; it publishes the raw repo at sifatulrabbi.github.io, where the README is the front page, and has nothing to do with the live domain.

## Where things live

- Routes: `src/routes.ts` lists them, and `src/root.tsx` is the document around every page. Each layout and page is a route module: it exports `handle` for its theme, and each page exports `meta`. A new static route gets its HTML by itself.
- Page tags: a page's `meta` returns `pageMeta({ title, description, path })` from `src/pageMeta.ts`, which makes its title, canonical address and link preview. Each page has its own title and description, and an address with no page leaves `path` out. Take the full address of any page or file from `canonicalUrl` in `src/canonicalUrl.ts`. `e2e/page-tags.e2e.ts` checks every built page.
- Structured data: `src/structuredData.ts` tells search engines who or what a page is about, built from `src/content/`. A page passes it to `pageMeta` as `structuredData`. It may state only what the site already shows.
- Sitemap: the build writes `sitemap.xml` from the page list in `react-router.config.ts`, so a new route or post is in it by itself. Posts carry their publish date; no other page has a date.
- Every page renders in Node during the build. Keep `window`, today's date and the like out of rendering; read them in an effect. A page that cannot do that, such as the terminal and the tools, exports a `clientLoader` and a `HydrateFallback`: its HTML is the fallback, and the page starts in the browser.
- The HTML is on screen before any script runs. Nothing may hide or move what the reader already sees, and the text has to be there with JavaScript off. `e2e/static-html.e2e.ts` checks both.
- Profile, experiences, and skills: `src/content/` is the single source of truth; edit content there.
- Blog posts: the list in `src/content/posts.ts`, with each body in `src/content/posts/<id>.md`. To publish one, add the Markdown file and one entry with the same `id`; its HTML page, the homepage's Field notes card, the order and the reading time follow from those. If the post covers one of the upcoming `topics` in `src/content/dossier.ts`, take that topic off. The page's contents card is built from the post's `##` and `###` headings, once there are three.
- Share cards (the picture a shared link shows): after adding a post, or changing a title, a category, the name, the role or the photo, run `bun run share-cards` (needs Chrome and a connection) and commit `public/share-cards/`. Get a card's path from `src/content/shareCards.ts`.
- Post bodies load through `src/content/postBodies.ts`, which only the blog's routes import. The homepage reads `posts.ts` alone, so its bundle stays free of post text.
- Layouts: every route sits in one from `src/layouts/`: `DeskLayout` (homepage and blog, with the blog's `FieldNotesLayout` inside it), `TerminalLayout` or `ToolsLayout` (live apps). `src/routes.ts` puts them together.
- Themes: a route module exports `handle = { theme }`, a class for `<html>` that nested routes add to. `Layout` in `src/root.tsx` is the only place that applies it; pages and layouts leave `<html>` and `<body>` themes alone.
- Projects: `src/modules/TerminalMode/data/projectsData.ts`.
- Terminal commands: one class per command in `src/modules/TerminalMode/terminalService.ts`, chosen from the typed text in `src/modules/TerminalMode/identifyCommand.ts`, and listed in the `Help` command. A new command touches all three, plus a case in `tests/terminalSession.test.ts`.
- Terminal session: `src/modules/TerminalMode/terminalSession.ts` is a Zustand store for the history, the current folder and running a command. The route creates one per visit. A command that acts on the session or the page gets a callback, passed through `identifyCommand`.
- Virtual file system: `src/modules/TerminalMode/directories.ts`; names are matched fuzzily (lowercased, spaces stripped, prefix match).
- Command output is markdown or HTML, rendered with `marked`.
