import { expect, test, type Page } from "@playwright/test";
import { sections } from "../src/content/dossier";
import { postPath, posts } from "../src/content/posts";

const tab = (page: Page, id: string) => page.locator(`#tab-${id}`);
const panel = (page: Page, id: string) => page.locator(`#case-${id}`);

async function expectOpenCase(page: Page, id: string) {
  await expect(tab(page, id)).toHaveAttribute("aria-selected", "true");
  await expect(panel(page, id)).toBeVisible();
  await expect(page.locator('#cases [role="tabpanel"]:visible')).toHaveCount(1);
}

test("renders every section in the prototype's order", async ({ page }) => {
  await page.goto("/");
  const ids = await page
    .locator("main > section")
    .evaluateAll((els) => els.map((el) => el.id));
  expect(ids).toEqual(sections.map((s) => s.id));
  for (const section of sections) {
    await expect(page.locator(`#${section.id}`)).not.toBeEmpty();
  }
  await expect(page.locator(".dividers .divider")).toHaveText([
    "Blog",
    "Subject",
    "References",
    "Cases",
    "Record",
    "Exhibits",
    "Now",
    "Contact",
  ]);
});

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [1023, 800],
  [1024, 620],
  [1440, 900],
] as const) {
  test(`the blog is one click away anywhere on the page at ${width}x${height}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const tabs = page.getByRole("navigation", { name: "Sections of the file" });
    const blog = tabs.getByRole("link", { name: "Blog" });
    for (const section of ["#subject", "#record", "#contact"]) {
      await page.locator(section).scrollIntoViewIfNeeded();
      await expect(blog).toBeInViewport({ ratio: 0.85 });
    }
    const a = (await blog.boundingBox())!;
    for (const tab of await tabs.locator("[data-target]").all()) {
      await tab.evaluate((el) =>
        el.scrollIntoView({ block: "nearest", behavior: "instant" }),
      );
      await expect(tab).toBeInViewport({ ratio: 0.85 });
      const b = (await tab.boundingBox())!;
      const apart = b.x + b.width <= a.x + 1 || b.y >= a.y + a.height;
      expect(apart, `${await tab.textContent()} is clear of Blog`).toBe(true);
    }
    await blog.click();
    await expect(page).toHaveURL(/\/blogs$/);
  });
}

for (const width of [320, 390, 768, 1100, 1200, 1440]) {
  test(`the newest post has a slip that covers nothing at ${width}px`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const slip = page.locator("#subject .latest-slip");
    await expect(slip).toHaveAttribute("href", postPath(posts[0]));
    const a = (await slip.boundingBox())!;
    for (const other of [".actions", ".clip", ".polaroid", ".ref-slip"]) {
      const b = (await page.locator(`#subject ${other}`).boundingBox())!;
      const apart =
        a.x + a.width <= b.x ||
        b.x + b.width <= a.x ||
        a.y + a.height <= b.y ||
        b.y + b.height <= a.y;
      expect(apart, other).toBe(true);
    }
  });
}

test("sets the prototype's title and description", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Sifatul Rabbi, personal file");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /^Sifatul Rabbi, Software Engineer \(AI & Full-stack\)\. Builds AI agents/,
  );
});

test("the layout is centred on wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto("/");
  for (const selector of [".folder", ".cabinet", ".now-grid"]) {
    const box = await page.locator(selector).boundingBox();
    const centre = box!.x + box!.width / 2;
    expect(Math.abs(centre - 960), selector).toBeLessThan(60);
  }
});

test("the layout keeps its left edges at 1440px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  for (const [selector, left] of [
    [".folder", 56],
    [".cabinet", 96],
  ] as const) {
    const box = await page.locator(selector).boundingBox();
    expect(box!.x, selector).toBeCloseTo(left, 0);
  }
});

test("exhibits sit two to a row on a phone and stay inside it", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [320, 375, 430]) {
    await page.setViewportSize({ width, height: 800 });
    const tags = await page.locator(".tag").evaluateAll((els) =>
      (els as HTMLElement[]).map((el) => ({
        top: el.offsetTop,
        fits: [el, ...el.children].every(
          (e) => e.scrollWidth <= e.clientWidth + 1,
        ),
      })),
    );
    expect(tags[0].top).toBe(tags[1].top);
    expect(tags.every((t) => t.fits)).toBe(true);
  }
});

test("the last exhibit fills its row in the two-column layouts", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [375, 767, 768, 1023]) {
    await page.setViewportSize({ width, height: 900 });
    const { grid, last } = await page.locator(".tags").evaluate((el) => ({
      grid: el.clientWidth,
      last: (el.lastElementChild as HTMLElement).offsetWidth,
    }));
    expect(last, `${width}px`).toBe(grid);
  }
});

test("the resume can be requested from the top and the bottom", async ({
  page,
}) => {
  await page.goto("/");
  for (const section of ["#subject", "#contact"]) {
    await expect(
      page.locator(section).getByRole("link", { name: "Request resume" }),
    ).toHaveAttribute(
      "href",
      "mailto:hello@sifatulrabbi.com?subject=Resume%20request",
    );
  }
});

test("case tabs switch by click", async ({ page }) => {
  await page.goto("/");
  await expectOpenCase(page, "a");
  await tab(page, "c").click();
  await expectOpenCase(page, "c");
  await tab(page, "b").click();
  await expectOpenCase(page, "b");
});

test("case tabs switch by arrow, Home and End keys", async ({ page }) => {
  await page.goto("/");
  await tab(page, "a").focus();
  await page.keyboard.press("ArrowDown");
  await expectOpenCase(page, "b");
  await expect(tab(page, "b")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expectOpenCase(page, "c");
  await page.keyboard.press("End");
  await expectOpenCase(page, "d");
  await page.keyboard.press("ArrowDown");
  await expectOpenCase(page, "a");
  await page.keyboard.press("ArrowUp");
  await expectOpenCase(page, "d");
  await page.keyboard.press("Home");
  await expectOpenCase(page, "a");
  await expect(tab(page, "a")).toBeFocused();
});

test("a hash deep link opens its case", async ({ page }) => {
  await page.goto("/#case-c");
  await expectOpenCase(page, "c");
  await expect(panel(page, "c")).toBeInViewport();
});

test("a record entry opens its case", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Read case D" }).click();
  await expectOpenCase(page, "d");
  await expect(page).toHaveURL(/#case-d$/);
  await expect(tab(page, "d")).toBeFocused();
  await expect(page.locator("#cases .band-head")).toBeInViewport();
});

test("loads without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.mouse.wheel(0, 20000);
  await tab(page, "b").click();
  expect(errors).toEqual([]);
});

test("loads terminal JavaScript on navigation from the dossier", async ({
  page,
  baseURL,
}) => {
  const scripts = new Set<string>();
  page.on("request", (request) => {
    if (
      request.resourceType() === "script" &&
      request.url().startsWith(baseURL + "/")
    ) {
      scripts.add(request.url());
    }
  });
  await page.goto("/");
  const initialScripts = scripts.size;
  await page.getByRole("link", { name: /open the terminal/i }).click();
  await expect(page).toHaveURL(/\/terminal$/);
  await expect(page.locator("#terminal-command-input")).toBeVisible();
  expect(scripts.size).toBeGreaterThan(initialScripts);
});

test("the terminal link takes a click while the envelope rises over it", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: /open the terminal/i });
  const envelope = page.locator(".envelope");
  await link.scrollIntoViewIfNeeded();
  await expect(envelope).toHaveClass(/is-in/);
  await envelope.evaluate(async (el) => {
    await Promise.all(document.getAnimations().map((a) => a.finished));
    el.classList.remove("is-in");
    void el.offsetTop;
    el.classList.add("is-in");
    for (const animation of el.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
  });
  await link.scrollIntoViewIfNeeded(); // The page may have grown since.
  const box = (await link.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const over = (await envelope.boundingBox())!;
  expect(over.y + over.height).toBeGreaterThan(y);
  await page.mouse.click(x, y);
  await expect(page).toHaveURL(/\/terminal$/);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  for (const [width, sheet, header] of [
    [320, ".main-sheet", ".sheet-head"],
    [1200, "#case-a", ".case-head"],
  ] as const) {
    test(`keeps the ${sheet} stamp below the header at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const paper = page.locator(sheet);
      await paper.waitFor();
      await page.evaluate(() => document.fonts.ready);
      const rule = await paper.locator(header).boundingBox();
      const stamp = await paper.locator(".stamp").boundingBox();
      expect(stamp!.y).toBeGreaterThan(rule!.y + rule!.height);
    });
  }

  test("shows everything without reveal animations", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/reveal/);
    await expect(page.locator(".envelope")).toHaveCSS("opacity", "1");
  });
});
