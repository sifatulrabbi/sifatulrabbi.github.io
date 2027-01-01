import { expect, test, type Page } from "@playwright/test";

const addresses = [
  "/no-such-page",
  "/live-apps/no/such/tool",
  "/blogs/read/no-such-post",
  "/blogs/read/NATS-jetstream-and-temporal",
];
const sheet = (page: Page) =>
  page.getByRole("heading", { level: 1, name: "Not on file" });

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  for (const address of addresses)
    test(`${address} shows the sheet and both ways back`, async ({ page }) => {
      const response = await page.goto(address);
      expect(response?.status()).toBe(404);
      await expect(sheet(page)).toBeVisible();
      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        "rgb(18, 59, 58)",
      );
      await page.getByRole("link", { name: "See all field notes" }).click();
      await expect(page).toHaveURL("/blogs");
      await page.goBack();
      await page.getByRole("link", { name: "Open the personal file" }).click();
      await expect(page).toHaveURL("/");
    });
});

for (const address of addresses)
  for (const width of [375, 1440])
    test(`scripts take over ${address} at ${width}px and nothing moves`, async ({
      page,
    }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        // Chrome reports the 404 of the page itself as an error.
        const isPage = message.location().url.endsWith(address);
        if (message.type() === "error" && !isPage)
          problems.push(message.text());
      });
      let release = () => {};
      const released = new Promise<void>((resolve) => (release = resolve));
      await page.route("**/*.js", async (route) => {
        await released;
        await route.continue();
      });

      await page.setViewportSize({ width, height: 800 });
      await page.goto(address, { waitUntil: "commit" });
      await expect(sheet(page)).toBeVisible();
      await page.waitForFunction(() =>
        [...document.fonts].some(
          ({ family, weight, status }) =>
            family.includes("IBM Plex") &&
            weight === "700" &&
            status === "loaded",
        ),
      );
      await page.evaluate(() => document.fonts.ready);
      const look = () =>
        page.evaluate(() => [
          document.documentElement.className,
          ...Array.from(document.querySelectorAll("main, main *"), (el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return [el.tagName, el.textContent, x, y, width, height].join();
          }),
        ]);
      const before = await look();

      release();
      await expect(page).toHaveTitle("Not on file · Sifatul Rabbi");
      await page.waitForLoadState("networkidle");
      expect(await look()).toEqual(before);
      expect(problems).toEqual([]);

      await page.getByRole("link", { name: "Open the personal file" }).click();
      await expect(page).toHaveTitle("Sifatul Rabbi, personal file");
      await expect(page.locator("html")).toHaveClass(/dossier/);
    });
