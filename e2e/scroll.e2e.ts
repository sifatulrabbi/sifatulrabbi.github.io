import { expect, test, type Page } from "@playwright/test";
import { postPath, posts } from "../src/content/posts";

const post = postPath(posts[0]);

const scrollTo = (page: Page, top: number) =>
  page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), top);

/** Where the page is at each scroll from now on. */
async function watchScroll(page: Page) {
  await page.evaluate(() => {
    const seen: number[] = [];
    Object.assign(window, { seen });
    addEventListener("scroll", () => seen.push(Math.round(window.scrollY)));
  });
  return () =>
    page.evaluate(() => (window as unknown as { seen: number[] }).seen);
}

/** Clicks without moving the page to the link first. */
const follow = (page: Page, href: string) =>
  page
    .locator(`a[href="${href}"]`)
    .first()
    .evaluate((link: HTMLElement) => link.click());

for (const [path, sections] of [
  ["/", ["cases", "now", "references"]],
  [post, ["the-rule", "what-it-costs", "how-it-is-tested"]],
] as const) {
  test(`every section link on ${path} works, one after another`, async ({
    page,
  }) => {
    await page.goto(path);
    for (const id of [...sections, sections[0]]) {
      await follow(page, `#${id}`);
      await expect
        .poll(() =>
          page
            .locator(`#${id}`)
            .evaluate((el) => Math.abs(el.getBoundingClientRect().top)),
        )
        .toBeLessThan(100);
    }
  });
}

for (const [from, to] of [
  ["/", post],
  [post, "/"],
]) {
  test(`${to} opens at the top at once, coming from far down ${from}`, async ({
    page,
  }) => {
    await page.goto(from, { waitUntil: "networkidle" });
    await scrollTo(page, 3000);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(3000);
    const seen = await watchScroll(page);
    await follow(page, to);
    await expect(page).toHaveURL(to);
    await expect.poll(async () => (await seen()).at(-1)).toBe(0);
    expect((await seen()).filter((y) => y > 0 && y < 2900)).toEqual([]);
  });
}

test("Back returns to the same place, even from a page shorter than that", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await scrollTo(page, 4000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(4000);
  await follow(page, "/terminal");
  await expect(page.getByRole("textbox")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#subject")).toBeAttached();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(4000);
});

test("Back to a case's address returns to where the reader was, not to the case", async ({
  page,
}) => {
  await page.goto("/#case-b", { waitUntil: "networkidle" });
  await expect(page.locator("#case-b")).toBeInViewport();
  await scrollTo(page, 4000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(4000);
  await follow(page, post);
  await expect(page).toHaveURL(post);
  await page.goBack();
  await expect(page.locator("#case-b")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(4000);
});
