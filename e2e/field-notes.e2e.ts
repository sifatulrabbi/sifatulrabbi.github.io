import { expect, test, type Page } from "@playwright/test";
import { postPath, posts } from "../src/content/posts";

const sheets = (page: Page) => page.locator(".post-sheet");

test("the list is titled Field notes and leads back to the personal file", async ({
  page,
}) => {
  await page.goto("/blogs");
  await expect(page).toHaveTitle("Blog · Sifatul Rabbi");
  await expect(
    page.getByRole("heading", { level: 1, name: "Field notes" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Personal file" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page).toHaveTitle("Sifatul Rabbi, personal file");
  await expect(page.locator("html")).toHaveClass("desk dossier reveal");
});

test("each post is a sheet with one link", async ({ page }) => {
  await page.goto("/blogs");
  await expect(sheets(page)).toHaveCount(posts.length);
  for (const [i, post] of posts.entries()) {
    const sheet = sheets(page).nth(i);
    await expect(sheet.getByRole("link")).toHaveCount(1);
    await expect(sheet).toContainText(post.category);
    await expect(sheet.locator("time")).toHaveAttribute(
      "datetime",
      post.publishedOn,
    );
    await expect(sheet).toContainText(/\d+ min read/);
    await expect(sheet.getByRole("listitem")).toHaveText(post.tags);
  }
});

test("a click anywhere on a sheet opens its post", async ({ page }) => {
  for (const corner of ["top left", "bottom right"]) {
    await page.goto("/blogs");
    const sheet = sheets(page).first();
    const { width, height } = (await sheet.boundingBox())!;
    await sheet.click({
      position:
        corner === "top left"
          ? { x: 12, y: 12 }
          : { x: width - 12, y: height - 12 },
    });
    await expect(page, corner).toHaveURL(/\/blogs\/read\/[a-z0-9-]+$/);
  }
});

test("a post opens with the keyboard, and focus shows on the sheet", async ({
  page,
}) => {
  await page.goto("/blogs");
  await expect(sheets(page).first()).toBeVisible();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  const link = sheets(page).first().getByRole("link");
  await expect(link).toBeFocused();
  expect(
    await link.evaluate((el) => getComputedStyle(el, "::after").outlineStyle),
  ).toBe("solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/blogs\/read\//);
});

test("the list opens at the top, coming from far down a post", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.goto(postPath(posts[0]));
  await expect(page.getByRole("table")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 3000));
  await page
    .getByRole("link", { name: "Field notes" })
    .evaluate((link: HTMLAnchorElement) => link.click());
  await expect(sheets(page).first()).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("the homepage opens at the top, coming from far down the list", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.goto("/blogs");
  await expect(sheets(page).first()).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 400));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.getByRole("link", { name: "Personal file" }).click();
  await expect(page).toHaveTitle("Sifatul Rabbi, personal file");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("focusing a post keeps its title clear of the sticky tabs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.goto("/blogs");
  const link = sheets(page).first().getByRole("link");
  await expect(link).toBeVisible();
  await link.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top - 5),
  );
  await link.focus();
  const title = (await link.boundingBox())!;
  const tabs = (await page.getByRole("navigation").boundingBox())!;
  expect(title.y).toBeGreaterThanOrEqual(tabs.y + tabs.height);
});

for (const path of ["/blogs", postPath(posts[0])]) {
  test(`a direct visit to ${path} is on the desk before any script runs`, async ({
    page,
  }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.goto(path);
    await expect(page.locator("#root")).toBeEmpty();
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(18, 59, 58)",
    );
  });
}

test("the list does not scroll sideways", async ({ page }) => {
  await page.goto("/blogs");
  await expect(sheets(page).first()).toBeVisible();
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
  }
});
