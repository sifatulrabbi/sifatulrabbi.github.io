import { expect, test, type Page } from "@playwright/test";
import { sections } from "../src/content/dossier";
import { postPath, posts } from "../src/content/posts";
import { references } from "../src/content/references";
import { stories } from "../src/content/stories";

const themes: Record<string, string> = {
  "/": "desk dossier",
  "/blogs": "desk field-notes",
  ...Object.fromEntries(posts.map((p) => [postPath(p), "desk field-notes"])),
  "/terminal": "dark",
  "/live-apps": "light",
  "/live-apps/html-viewer": "light",
  "/live-apps/html-to-markdown": "light",
};
const paths = Object.keys(themes);

const curly = (text: string) => text.replace(/'/g, "’");

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("the homepage shows every section, case and letter", async ({
    page,
  }) => {
    await page.goto("/");
    for (const { id } of sections)
      await expect(page.locator(`#${id}`)).toBeVisible();
    for (const { title, situation } of stories) {
      const sheet = page.getByRole("tabpanel").filter({
        has: page.getByRole("heading", { name: curly(title) }),
      });
      await expect(sheet).toBeVisible();
      await expect(sheet).toContainText(curly(situation));
    }
    for (const { paragraphs } of references)
      for (const { text } of paragraphs.flat())
        await expect(
          page.locator(".open-letters").getByText(curly(text)),
        ).toBeVisible();
  });

  for (const width of [375, 1440]) {
    test(`nothing on the homepage waits for an animation at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await expect
        .poll(() =>
          page.evaluate(() => {
            const hidden = [];
            for (const el of document.querySelectorAll("main *"))
              if (getComputedStyle(el).opacity === "0") hidden.push(el);
            return hidden.map((el) => el.className);
          }),
        )
        .toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("the list shows every post, and each post its full text", async ({
    page,
  }) => {
    for (const post of posts) {
      await page.goto("/blogs");
      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        "rgb(18, 59, 58)",
      );
      const link = page.getByRole("link", { name: curly(post.title) });
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveTitle(`${post.title} · Sifatul Rabbi`);
      const lastParagraph = page.locator(".post-body > p").last();
      await expect(lastParagraph).toBeVisible();
      await expect(lastParagraph).not.toBeEmpty();
    }
  });

  test("the terminal and the tools say what they are", async ({ page }) => {
    for (const [path, text] of [
      ["/terminal", "read through a small shell"],
      ["/live-apps/html-viewer", "see how it looks on a page"],
      ["/live-apps/html-to-markdown", "copy it out as Markdown"],
    ]) {
      await page.goto(path);
      await expect(page.getByText(text)).toBeVisible();
      await expect(page.getByRole("textbox")).toHaveCount(0);
    }
  });
});

for (const path of paths) {
  test(`the HTML of ${path} has its theme, title and description`, async ({
    request,
  }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<html lang="en" class="${themes[path]}">`);
    expect(html.match(/<title>[^<]+<\/title>/g)).toHaveLength(1);
    expect(
      html.match(/<meta name="description" content="[^"]+"/g),
    ).toHaveLength(1);
  });
}

/** Holds the scripts back, so the page is only its HTML until `release` is called. */
async function openWithoutScripts(page: Page, path: string) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.js", async (route) => {
    await released;
    await route.continue();
  });
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto(path, { waitUntil: "commit" });
  await expect(page.locator("main")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return { release, problems };
}

for (const path of paths) {
  test(`scripts take over ${path} without an error`, async ({ page }) => {
    const { release, problems } = await openWithoutScripts(page, path);
    release();
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
  });
}

for (const [path, width] of [
  ["/", 375],
  ["/", 768],
  ["/", 1440],
  ["/#cases", 1440],
] as const) {
  test(`what ${path} already shows stays when scripts arrive at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const { release } = await openWithoutScripts(page, path);
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((a) => a.finished)),
    );
    await page.evaluate(() => {
      const shown = [...document.querySelectorAll<HTMLElement>("main *")]
        .filter((el) => {
          const { top, bottom, width } = el.getBoundingClientRect();
          return width > 0 && bottom > 0 && top < window.innerHeight;
        })
        .map((el) => ({ el, top: el.getBoundingClientRect().top }));
      const changed = new Set<string>();
      Object.assign(window, { changed });
      const watch = () => {
        for (const { el, top } of shown) {
          const moved = Math.abs(el.getBoundingClientRect().top - top) > 1;
          if (moved || getComputedStyle(el).opacity === "0")
            changed.add(`${el.tagName} ${el.className}`);
        }
        requestAnimationFrame(watch);
      };
      watch();
    });
    release();
    await expect(page.locator("html")).toHaveClass(/reveal/);
    await expect(page.locator(".rv")).not.toHaveCount(0);
    await page.waitForTimeout(500);
    expect(
      await page.evaluate(() => [
        ...(window as unknown as { changed: Set<string> }).changed,
      ]),
    ).toEqual([]);
  });
}

test("a case in the address is open and in view before scripts arrive", async ({
  page,
}) => {
  const { release } = await openWithoutScripts(page, "/#case-b");
  const top = () =>
    page
      .locator("#case-b")
      .evaluate((el) => Math.round(el.getBoundingClientRect().top));
  await expect(page.locator("#case-b")).toBeInViewport();
  await expect(page.locator("#case-a")).toBeHidden();
  const before = await top();
  release();
  await expect(page.locator("html")).toHaveAttribute("data-settled");
  await expect(page.locator("#tab-b")).toHaveAttribute("aria-selected", "true");
  expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
});

for (const [width, selector] of [
  [375, ".polaroid"],
  [1440, ".envelope"],
] as const) {
  test(`${selector} still comes in on scroll at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 600 });
    await page.goto("/");
    const sheet = page.locator(selector);
    await expect(sheet).toHaveCSS("opacity", "0");
    await sheet.scrollIntoViewIfNeeded();
    await expect(sheet).toHaveClass(/is-in/);
    await expect(sheet).toHaveCSS("animation-name", /^rv-/);
    await expect(sheet).toHaveCSS("opacity", "1");
  });
}
