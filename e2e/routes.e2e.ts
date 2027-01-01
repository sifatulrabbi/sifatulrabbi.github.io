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
  page.evaluate(async () => {
    await document.fonts.ready;
    // Smooth scrolling comes on a frame after the page does.
    while (!("settled" in document.documentElement.dataset))
      await new Promise(requestAnimationFrame);
    return [
      document.documentElement,
      ...document.querySelectorAll("body, body *"),
    ]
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
      });
  });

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

const landmarks: Record<string, string> = {
  "/": "#subject",
  "/blogs": ".post-sheet",
  "/terminal": "#terminal-command-input",
  "/live-apps/html-viewer": "textarea",
};

const pageFrame = async (page: Page, path: string) => {
  await expect(page.locator(landmarks[path]).first()).toBeVisible();
  return {
    root: await page.evaluate(() => [...document.documentElement.classList]),
    body: await page.evaluate(() =>
      Array.from(document.body.attributes, (a) => `${a.name}=${a.value}`),
    ),
    look: await pageLook(page),
  };
};

test.describe("moving between routes", () => {
  test.use({ reducedMotion: "reduce" });

  test("leaves nothing behind, whichever way it goes", async ({ page }) => {
    await page.clock.setFixedTime("2027-01-01T06:00:00Z"); // The terminal's clock changes its width.
    const [home, blog, terminal, tool] = Object.keys(landmarks);
    const direct: Record<string, unknown> = {};
    for (const path of [tool, terminal, blog, home]) {
      await page.goto(path);
      direct[path] = await pageFrame(page, path);
    }

    // Every page follows every other page once.
    // prettier-ignore
    const walk = [
      blog, terminal, tool, home, terminal, blog,
      tool, blog, home, tool, terminal, home,
    ];
    let from = home;
    for (const to of walk) {
      await page.evaluate((path) => {
        history.pushState(null, "", path);
        dispatchEvent(new PopStateEvent("popstate"));
      }, to);
      expect(await pageFrame(page, to), `${from} to ${to}`).toEqual(direct[to]);
      from = to;
    }
  });
});

test("the live apps' index leads to each tool, and out again", async ({
  page,
}) => {
  await page.goto("/live-apps");
  await expect(page).toHaveTitle("Live apps · Sifatul Rabbi");
  for (const [name, path] of [
    ["HTML viewer", "/live-apps/html-viewer"],
    ["HTML to Markdown", "/live-apps/html-to-markdown"],
  ]) {
    await page.getByRole("link", { name }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("textbox")).toBeVisible();
    await page.goBack();
  }
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("#subject")).toBeVisible();
});

test("the list and a post leave no styles on each other", async ({ page }) => {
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
  expect(await pageLook(page)).toEqual(directPost);

  await page.getByRole("link", { name: "Field notes" }).press("Enter");
  await expect(list).toBeVisible();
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
    level: 1,
    name: "NATS JetStream between the parts",
  });
  await page.goto("/");
  await page
    .getByRole("link", { name: "NATS JetStream between the parts" })
    .click();
  await expect(heading).toBeVisible();
  await page.getByRole("link", { name: "Field notes" }).click();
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

test("the Markdown converter copies its result and says so for a moment", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/live-apps/html-to-markdown");
  await page.getByRole("textbox").fill("<h2>Title</h2><ul><li>One</li></ul>");
  const copy = page.getByRole("button");
  await copy.click();
  await expect(copy).toHaveText("Copied!");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "## Title\n\n-   One",
  );
  await expect(copy).toHaveText("Copy");
});
