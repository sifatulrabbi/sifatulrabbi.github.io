import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/terminal");
});

test("Tab leaves the prompt and reaches the command controls", async ({
  page,
}) => {
  const prompt = page.locator("#terminal-command-input");
  await prompt.focus();
  await prompt.press("Tab");
  await expect(page.getByRole("button", { name: "Run command" })).toBeFocused();
});

test("arrow keys recall commands and restore the unfinished draft", async ({
  page,
}) => {
  const prompt = page.locator("#terminal-command-input");
  await prompt.fill("echo first");
  await prompt.press("Enter");
  await expect(prompt).toHaveValue("");
  await prompt.fill("ls");
  await prompt.press("Enter");
  await expect(prompt).toHaveValue("");
  await prompt.fill("cat ");
  await prompt.press("ArrowUp");
  await expect(prompt).toHaveValue("ls");
  await prompt.press("ArrowUp");
  await expect(prompt).toHaveValue("echo first");
  await prompt.press("ArrowDown");
  await prompt.press("ArrowDown");
  await expect(prompt).toHaveValue("cat ");
});

test("a long result starts at the command and keeps the prompt and shortcuts accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 690 });
  const work = page.getByRole("button", { name: "Experiences" });
  await work.click();
  await expect(
    page.getByRole("heading", { name: "Work Experience" }),
  ).toBeInViewport();
  await expect(page.locator("#terminal-command-input")).toBeInViewport();
  await expect(work).toBeInViewport();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(
    page.getByRole("heading", { name: "Work Experience" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Sifatul Rabbi" }),
  ).toBeInViewport();
});

test("the complete prompt and bottom controls fit as the mobile viewport shrinks", async ({
  page,
}) => {
  const prompt = page.locator("#terminal-command-input");
  await page.setViewportSize({ width: 320, height: 568 });
  await prompt.fill("cd experiences");
  await prompt.press("Enter");
  await expect(page.getByText("Moved to Experiences")).toBeVisible();
  for (const height of [568, 300, 640]) {
    await page.setViewportSize({ width: 320, height });
    await expect(page.getByText("Moved to Experiences")).toBeInViewport({
      ratio: 1,
    });
    await expect(prompt).toBeInViewport({ ratio: 1 });
    await expect(
      page.getByRole("button", { name: "Run command" }),
    ).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Clear" })).toBeInViewport({
      ratio: 1,
    });
    await expect(page.getByRole("link", { name: "Dossier" })).toBeInViewport({
      ratio: 1,
    });
  }
});

test("exit returns a direct visitor to the dossier", async ({ page }) => {
  const prompt = page.getByRole("textbox", { name: "Terminal command" });
  await prompt.fill("exit");
  await prompt.press("Enter");
  await expect(page).toHaveURL("/");
  await expect(page.locator("#subject")).toBeVisible();
});

test("coming back to the terminal starts a clean session", async ({ page }) => {
  const prompt = page.getByRole("textbox", { name: "Terminal command" });
  await prompt.fill("cd projects");
  await prompt.press("Enter");
  await expect(page.getByText("Moved to Projects")).toBeVisible();
  await page.getByRole("link", { name: "Dossier" }).click();
  await expect(page.locator("#subject")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".shell-input .shell-path")).toHaveText("~ $");
  await expect(page.locator(".shell-entry")).toHaveCount(0);
});

test("reload loads the page again with a clean session", async ({ page }) => {
  const prompt = page.getByRole("textbox", { name: "Terminal command" });
  await prompt.fill("cd projects");
  await prompt.press("Enter");
  await expect(page.getByText("Moved to Projects")).toBeVisible();
  const loaded = page.waitForEvent("load");
  await prompt.fill("reload");
  await prompt.press("Enter");
  await loaded;
  await expect(page).toHaveURL("/terminal");
  await expect(page.locator(".shell-input .shell-path")).toHaveText("~ $");
  await expect(page.locator(".shell-entry")).toHaveCount(0);
});
