import { test, type Page } from "@playwright/test";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const shots = resolve(import.meta.dirname, "../.e2e/screenshots");
const prototype = pathToFileURL(
  resolve(
    import.meta.dirname,
    "../redesigns/finalists/v2-dossier-v2/index.html",
  ),
).href;

test.use({ reducedMotion: "reduce" });

async function capture(page: Page, url: string, file: string) {
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: ".pal-switch { display: none !important; }",
  });
  await page.screenshot({ path: file, fullPage: true });
}

for (const width of [375, 768, 1440]) {
  test(`dossier at ${width}px, build and prototype`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await capture(page, "/", join(shots, "build", `dossier-${width}.png`));
    await capture(
      page,
      prototype,
      join(shots, "prototype", `dossier-${width}.png`),
    );
  });
}
