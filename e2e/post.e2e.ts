import { expect, test, type Locator, type Page } from "@playwright/test";
import { postPath, posts } from "../src/content/posts";

const natsPost = "/blogs/read/nats-jetstream-and-temporal";

const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

const scrollsInside = (locator: Locator) =>
  locator.evaluate((el) => {
    el.scrollLeft = 40;
    return el.scrollLeft > 0;
  });

test("a post shows its facts above the text and an address to write to below", async ({
  page,
}) => {
  const [post] = posts;
  await page.goto(postPath(post));
  const sheet = page.getByRole("article");
  await expect(sheet).toContainText(post.category);
  await expect(sheet.locator("time")).toHaveAttribute(
    "datetime",
    post.publishedOn,
  );
  await expect(sheet).toContainText(/\d+ min read/);
  await expect(
    sheet.getByRole("list", { name: "Tags" }).getByRole("listitem"),
  ).toHaveText(post.tags);
  await expect(
    sheet.getByRole("link", { name: "hello@sifatulrabbi.com" }),
  ).toHaveAttribute("href", "mailto:hello@sifatulrabbi.com");
});

test("a post opens at the top, coming from far down the homepage", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "NATS JetStream between the parts" })
    .click();
  await expect(page).toHaveTitle(/^NATS JetStream/);
  expect(await scrollY(page)).toBe(0);
});

test("the homepage gets its own look back after a post", async ({ page }) => {
  await page.goto(natsPost);
  await page.getByRole("link", { name: "Personal file" }).click();
  await expect(page).toHaveTitle("Sifatul Rabbi, personal file");
  await expect(page.locator("html")).toHaveClass("desk dossier reveal");
});

test("an address with no post says so and leads back to the list", async ({
  page,
}) => {
  await page.goto("/blogs/read/no-such-post");
  await expect(page).toHaveTitle("Not on file · Sifatul Rabbi");
  await expect(
    page.getByRole("heading", { level: 1, name: "Not on file" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "See all field notes" }).click();
  await expect(page).toHaveURL(/\/blogs$/);
  await expect(page).toHaveTitle("Blog · Sifatul Rabbi");
});

test("a post does not scroll sideways, its wide code and table do", async ({
  page,
}) => {
  await page.goto(natsPost);
  await expect(page.getByRole("table")).toBeVisible();
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 375, height: 800 });
  expect(await scrollsInside(page.getByRole("group", { name: "Table" }))).toBe(
    true,
  );
  expect(await scrollsInside(page.locator("pre").first())).toBe(true);
});

test("a post prints as dark text on a bare page", async ({ page }) => {
  await page.goto(natsPost);
  await expect(page.getByRole("table")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.locator("body")).toHaveCSS("background-image", "none");
  await expect(page.locator("body")).toHaveCSS("color", "rgb(0, 0, 0)");
  await expect(page.getByRole("article")).toHaveCSS("box-shadow", "none");
  await expect(page.locator("pre").first()).toHaveCSS(
    "white-space",
    "pre-wrap",
  );
});
