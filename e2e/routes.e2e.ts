import { expect, test } from "@playwright/test";

test("/terminal loads and help prints the command list", async ({ page }) => {
  await page.goto("/terminal");
  await expect(page).toHaveTitle("Terminal · Sifatul Rabbi");
  const helpLines = page.getByText("See all the available command list");
  const before = await helpLines.count();
  await page.locator("#terminal-command-input").fill("help");
  await page.locator("#terminal-command-input").press("Enter");
  await expect(helpLines).toHaveCount(before + 1);
});

test("the terminal keeps its own styles", async ({ page }) => {
  await page.goto("/terminal");
  await expect(page.locator("html")).not.toHaveClass(/dossier/);
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(3, 7, 18)",
  );
});

test("/blogs loads", async ({ page }) => {
  await page.goto("/blogs");
  await expect(page).toHaveTitle("Blog · Sifatul Rabbi");
  await expect(page.getByRole("link", { name: "Portfolio" })).toBeVisible();
});

test("a direct article link renders the requested post", async ({ page }) => {
  await page.route("**/api/v1/blogs/articles/single/example", (route) =>
    route.fulfill({
      json: { data: { title: "Example post", tags: [], body: [] } },
    }),
  );
  await page.goto("/blogs/read/example");
  await expect(
    page.getByRole("heading", { name: "Example post" }),
  ).toBeVisible();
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
