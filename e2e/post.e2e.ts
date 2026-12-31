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

const contents = (page: Page) =>
  page.getByRole("navigation", { name: "Contents" });

const headingTop = (page: Page, name: string) =>
  page
    .getByRole("heading", { name })
    .evaluate((el) => el.getBoundingClientRect().top);

for (const width of [375, 1440]) {
  test(`a link to a section lands on it on a direct visit at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${natsPost}#how-it-is-tested`);
    await page.waitForLoadState("networkidle");
    const tabs = (await page
      .getByRole("navigation", { name: "Parts of the file" })
      .boundingBox())!;
    const covered = width < 1024 ? tabs.y + tabs.height : 0;
    const top = await headingTop(page, "How it is tested");
    expect(top).toBeGreaterThan(covered);
    expect(top).toBeLessThan(covered + 80);
  });
}

test("an address with a broken section still opens the post", async ({
  page,
}) => {
  await page.goto(`${natsPost}#%`);
  await expect(page.getByRole("table")).toBeVisible();
  expect(await scrollY(page)).toBe(0);
});

test("the contents card stays in view and jumps by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(natsPost);
  const link = contents(page).getByRole("link", { name: "What it costs" });
  await link.focus();
  await expect(link).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#what-it-costs$/);
  await expect(
    page.getByRole("heading", { name: "What it costs" }),
  ).toBeInViewport();
  await expect(contents(page)).toBeInViewport({ ratio: 1 });
});

test("on a phone the contents are folded above the text", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(natsPost);
  await expect(contents(page)).toHaveCount(1);
  await expect(contents(page).getByRole("link")).toHaveCount(0);
  await contents(page).getByText("Contents").focus();
  await page.keyboard.press("Enter");
  await contents(page).getByRole("link", { name: "The rule" }).click();
  await expect(page).toHaveURL(/#the-rule$/);
  await expect(
    page.getByRole("heading", { name: "The rule" }),
  ).toBeInViewport();
});

for (const [reducedMotion, behavior] of [
  ["no-preference", "smooth"],
  ["reduce", "auto"],
] as const) {
  test(`jumps are ${behavior} when motion is "${reducedMotion}"`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto(natsPost);
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", behavior);
  });
}
