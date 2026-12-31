import { expect, test, type Page } from "@playwright/test";

test("/terminal loads and help prints the command list", async ({ page }) => {
  await page.goto("/terminal");
  await expect(page).toHaveTitle("Terminal · Sifatul Rabbi");
  const helpLines = page.getByText("See all the available command list");
  const before = await helpLines.count();
  await page.locator("#terminal-command-input").fill("help");
  await page.locator("#terminal-command-input").press("Enter");
  await expect(helpLines).toHaveCount(before + 1);
});

const pageLook = (page: Page) =>
  page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll("body, body *")]
      .filter((el) => !el.closest("svg, script, .shell-clock"))
      .map((el) => {
        const css = getComputedStyle(el);
        return [
          el.tagName,
          css.color,
          css.background,
          css.font,
          css.margin,
          css.padding,
          css.border,
          css.scrollBehavior,
        ].join(" | ");
      }),
  );

test("the terminal keeps its own styles after the homepage", async ({
  page,
}) => {
  const input = page.locator("#terminal-command-input");
  await page.goto("/terminal");
  await expect(input).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/desk|dossier/);
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(3, 7, 18)",
  );
  const direct = await pageLook(page);

  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/desk/);
  await page.getByRole("link", { name: /open the terminal/i }).press("Enter");
  await expect(input).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/desk|dossier/);
  expect(await pageLook(page)).toEqual(direct);
});

for (const path of ["/live-apps/html-viewer", "/live-apps/html-to-markdown"]) {
  test(`${path} keeps its own styles after the homepage`, async ({ page }) => {
    const input = page.getByRole("textbox");
    await page.goto(path);
    await expect(input).toBeVisible();
    const direct = await pageLook(page);

    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/desk/);
    await page.evaluate((to) => {
      history.pushState(null, "", to);
      dispatchEvent(new PopStateEvent("popstate"));
    }, path);
    await expect(input).toBeVisible();
    await expect(page.locator("html")).not.toHaveClass(/desk|dossier/);
    expect(await pageLook(page)).toEqual(direct);
  });
}

test("the list and the old post page leave no styles on each other", async ({
  page,
}) => {
  const list = page.getByRole("heading", { level: 1, name: "Field notes" });
  const post = page.getByRole("table");
  await page.goto("/blogs/read/nats-jetstream-and-temporal");
  await expect(post).toBeVisible();
  const directPost = await pageLook(page);

  await page.goto("/blogs");
  await expect(list).toBeVisible();
  const directList = await pageLook(page);

  await page.getByRole("link", { name: "NATS JetStream" }).press("Enter");
  await expect(post).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/desk|field-notes/);
  expect(await pageLook(page)).toEqual(directPost);

  await page.getByRole("link", { name: "All blogs" }).press("Enter");
  await expect(list).toBeVisible();
  await expect(page.locator("body")).not.toHaveAttribute("data-theme");
  expect(await pageLook(page)).toEqual(directList);
});

test("a direct article link renders the post with its picture", async ({
  page,
}) => {
  await page.goto("/blogs/read/nats-jetstream-and-temporal");
  const title = "NATS JetStream between the parts, Temporal inside them";
  await expect(page).toHaveTitle(`${title} · Sifatul Rabbi`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
  const picture = page.getByRole("img", { name: /exchange events/ });
  await expect
    .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("a post opens from the homepage and from the list of posts", async ({
  page,
}) => {
  const heading = page.getByRole("heading", {
    level: 2,
    name: "NATS JetStream between the parts",
  });
  await page.goto("/");
  await page
    .getByRole("link", { name: "NATS JetStream between the parts" })
    .click();
  await expect(heading).toBeVisible();
  await page.getByRole("link", { name: "All blogs" }).click();
  await expect(page).toHaveTitle("Blog · Sifatul Rabbi");
  await page
    .getByRole("link", { name: "NATS JetStream between the parts" })
    .click();
  await expect(heading).toBeVisible();
});

test("post text downloads with the blog, not with the homepage", async ({
  page,
}) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text());
    }
  });
  const postText = "the failures it is tested against";
  await page.goto("/", { waitUntil: "networkidle" });
  expect(scripts).not.toHaveLength(0);
  expect((await Promise.all(scripts)).join()).not.toContain(postText);
  await page
    .getByRole("link", { name: "NATS JetStream between the parts" })
    .click();
  await expect(page.getByText(postText)).toBeVisible();
  expect((await Promise.all(scripts)).join()).toContain(postText);
});

test("an unknown article says so", async ({ page }) => {
  await page.goto("/blogs/read/no-such-post");
  await expect(page.getByText("No article found!")).toBeVisible();
});

test("a post does not scroll sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/blogs/read/nats-jetstream-and-temporal");
  await expect(page.getByRole("table")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the HTML viewer renders pasted HTML on direct entry", async ({
  page,
}) => {
  await page.goto("/live-apps/html-viewer");
  await page.getByRole("textbox").fill("<strong>Preview</strong>");
  await expect(page.getByText("Preview", { exact: true })).toBeVisible();
});

test("the Markdown converter works on direct entry", async ({ page }) => {
  await page.goto("/live-apps/html-to-markdown");
  await page.getByRole("textbox").fill("<strong>Preview</strong>");
  await expect(page.getByText("**Preview**", { exact: true })).toBeVisible();
});
