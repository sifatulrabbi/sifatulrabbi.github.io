# 0003: Every page is static HTML

- Status: accepted
- Date: 2027-01-01
- Decided by: Sifatul Rabbi

## Context

The site was a single-page app. Every address got the same empty `index.html`, and the page appeared once its scripts had run. Search engines, link previews and other readers that do not run JavaScript saw nothing, neither the homepage nor the posts.

## Decision

The app uses React Router's framework mode with `ssr: false` and `prerender`. The build renders each address to its own HTML file, and the scripts take over in the browser. There is still no server to run.

- `react-router.config.ts` works out the addresses from the routes and from the list of posts, so a new post gets its page with no extra step.
- The build writes to `build/`, and the site is `build/client`. The framework empties its output folder first, so `bun run deploy` builds elsewhere and then moves the result in. The live site stays on its last release, in `dist/`, until the nginx config in `nginx/` is applied.
- The terminal and the live apps are tools, so their HTML holds a short description and the tool starts in the browser.
- The homepage's letters and folded cases open with scripts. With JavaScript off, both lie open.
- Titles and descriptions come from each route's `meta`.

## Consequences

- Rendering runs in Node too, so it cannot read the window, the address or the clock.
- Pages are written as `blogs/index.html`. The web server has to look for `index.html` in the matching folder, and serve `__spa-fallback.html`, with a 404, for an address with no page. That file shows the "Not on file" sheet. A 404 page built like the others would not do: its scripts expect the address it was built for.
- Content on screen at load must not be hidden and animated in again by a script. Entrance animations at the top of the homepage are CSS only. Scripts animate only what is still below the screen.
- Scroll positions come from React Router's `ScrollRestoration`. `src/ScrollPosition.tsx` corrects three things about it: it broke links to sections of the same page, it lost the place that Back returns to after such a link in Safari with reduced motion, and it made new pages glide to the top.
- The root `index.html` is gone, and so is the empty copy of the site that GitHub Pages published from it. Pages shows the README instead.
