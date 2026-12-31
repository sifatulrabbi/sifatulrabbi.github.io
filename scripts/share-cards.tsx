// Makes the pictures shown when a link to the site is shared. Run it with
// `bun run share-cards` and commit what it writes to public/share-cards/.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { chromium, type Page } from "@playwright/test";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { posts, type Post } from "@/content/posts";
import { profile } from "@/content/profile";
import { shareCardPath, shareCardSize } from "@/content/shareCards";
import { typographic } from "@/modules/Dossier/text";

const root = resolve(import.meta.dirname, "..");
const publicFolder = join(root, "public");

const fonts =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@600;700&family=Source+Serif+4:ital,opsz,wght@1,8..60,600&display=block";

/** Below this a title is too small to read in a chat app. */
const smallestTitle = 64;

const postCard = (post: Post) => (
  <div className="card post">
    <p className="tab">{typographic(post.category)}</p>
    <div className="under" />
    <div className="sheet">
      <h1 className="title">{typographic(post.title)}</h1>
      <p className="author pen">{profile.name}</p>
    </div>
  </div>
);

const homeCard = (portrait: string) => (
  <div className="card home">
    <p className="tab">Personal file</p>
    <div className="folder" />
    <div className="sheet">
      <h1 className="title">{profile.name}</h1>
      <p className="role">{profile.hero.title}</p>
    </div>
    <figure className="polaroid">
      <img src={portrait} />
    </figure>
  </div>
);

/** Throws unless every font the card's text asks for has arrived. */
async function loadFonts(page: Page) {
  const missing = await page.evaluate(async () => {
    const missing = new Set<string>();
    for (const element of document.querySelectorAll(".card *")) {
      const text = element.textContent;
      if (!text || element.children.length > 0) continue;
      const { fontStyle, fontWeight, fontFamily } = getComputedStyle(element);
      const font = `${fontStyle} ${fontWeight} 16px ${fontFamily.split(",")[0]}`;
      const faces = await document.fonts.load(font, text).catch(() => []);
      if (faces.length === 0) missing.add(font);
    }
    return [...missing];
  });
  if (missing.length > 0)
    throw new Error(`Fonts did not load: ${missing.join("; ")}`);
}

/** Shrinks a long title until it fits its box. */
async function fitTitle(page: Page) {
  const title = page.locator(".title");
  const size = await title.evaluate((element) => {
    let size = parseFloat(getComputedStyle(element).fontSize);
    const overflows = () =>
      element.scrollHeight > element.clientHeight ||
      element.scrollWidth > element.clientWidth;
    while (size > 1 && overflows()) {
      size -= 1;
      element.style.fontSize = `${size}px`;
    }
    return size;
  });
  if (size < smallestTitle)
    throw new Error(
      `"${await title.textContent()}" is too long for a share card: it only fits at ${size}px, and ${smallestTitle}px is the smallest that stays readable`,
    );
}

const styles = await Promise.all(
  ["src/modules/Desk/desk.css", "scripts/share-cards.css"].map((file) =>
    readFile(join(root, file), "utf8"),
  ),
);
const photo = await readFile(join(root, "src/assets/dossier/me.jpg"), "base64");

const cards = [
  {
    path: shareCardPath(),
    card: homeCard(`data:image/jpeg;base64,${photo}`),
  },
  ...posts.map((post) => ({
    path: shareCardPath(post),
    card: postCard(post),
  })),
];

async function render(page: Page, card: ReactElement): Promise<Buffer> {
  const markup = renderToStaticMarkup(
    <html className="desk" lang="en">
      <head>
        <link rel="stylesheet" href={fonts} />
        <style dangerouslySetInnerHTML={{ __html: styles.join("\n") }} />
      </head>
      <body>{card}</body>
    </html>,
  );
  await page.setContent(`<!doctype html>${markup}`);
  await loadFonts(page);
  await fitTitle(page);
  return page.screenshot({ type: "jpeg", quality: 85 });
}

const browser = await chromium.launch({ channel: "chrome" });
const pictures: { path: string; picture: Buffer }[] = [];
try {
  const page = await browser.newPage({ viewport: shareCardSize });
  for (const { path, card } of cards)
    pictures.push({ path, picture: await render(page, card) });
} finally {
  await browser.close();
}

// Every card is drawn before the old ones go, so a failed run changes nothing.
await rm(join(publicFolder, "share-cards"), { recursive: true, force: true });
for (const { path, picture } of pictures) {
  const file = join(publicFolder, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, picture);
  console.log(`public${path}  ${Math.round(picture.length / 1000)} kB`);
}
