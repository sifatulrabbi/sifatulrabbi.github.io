import { expect, test } from "@playwright/test";
import { toptal } from "../src/content/profile";

test("the whole badge opens his Toptal profile", async ({ page }) => {
  await page.goto("/");
  const badge = page.locator("#references #toptal");
  const link = badge.getByRole("link", { name: "Hire me through Toptal" });
  await expect(link).toHaveAttribute("href", toptal.url);
  await expect(link).toHaveAttribute("target", "_blank");
  await badge.scrollIntoViewIfNeeded();
  const box = (await badge.boundingBox())!;
  for (const y of [0.2, 0.5, 0.9]) {
    const hit = await page.evaluate(
      ([px, py]) =>
        document.elementFromPoint(px, py)?.closest("a")?.getAttribute("href"),
      [box.x + box.width / 2, box.y + box.height * y],
    );
    expect(hit).toBe(toptal.url);
  }
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`#toptal lands on the full badge at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`/#${toptal.anchor}`);
    const badge = page.locator("#toptal");
    await expect(badge).toBeInViewport({ ratio: 1 });
    expect((await badge.boundingBox())!.width).toBeCloseTo(212, 0);
    const overlaps = await badge.evaluate((el) => {
      const a = el.getBoundingClientRect();
      return Array.from(
        document.querySelectorAll(
          "#references :is(.desk-title, .ref-envelope)",
        ),
        (other) => other.getBoundingClientRect(),
      ).some(
        (b) =>
          a.left < b.right &&
          b.left < a.right &&
          a.top < b.bottom &&
          b.top < a.bottom,
      );
    });
    expect(overlaps).toBe(false);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
}

test("the page source carries the Toptal link without JavaScript", async ({
  browser,
  request,
  baseURL,
}) => {
  expect(await (await request.get("/")).text()).toContain(toptal.url);
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(
    page.getByRole("link", { name: "Hire me through Toptal" }),
  ).toBeVisible();
  await context.close();
});
