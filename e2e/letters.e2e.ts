import { expect, test, type Locator, type Page } from "@playwright/test";
import { join, resolve } from "node:path";

const shots = resolve(import.meta.dirname, "../.e2e/screenshots/letters");

const letters = {
  evrard: {
    author: "Evrard t’Serstevens",
    unique: "He worked Belgian business hours from Bangladesh",
  },
  paul: {
    author: "Paul Thompson",
    unique: "He is an exceptional talent with a bright future ahead.",
  },
};
type Author = keyof typeof letters;
const other = (author: Author): Author =>
  author === "evrard" ? "paul" : "evrard";

const errorsOf = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const errors: string[] = [];
  errorsOf.set(page, errors);
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
});

test.afterEach(({ page }) => {
  expect(errorsOf.get(page)).toEqual([]);
});

const dialog = (page: Page) => page.locator("dialog.letter-dialog");
const sheet = (page: Page) => dialog(page).locator(".fold-sheet");
const chip = (page: Page, author: Author) =>
  page.getByRole("link", {
    name: `Open the letter from ${letters[author].author}`,
    exact: false,
  });
const recordRow = (page: Page, org: string) =>
  page.locator("#record .register > li", {
    has: page.locator(".rg-org", { hasText: org }),
  });

async function settled(page: Page) {
  await page.waitForFunction(
    () =>
      document
        .querySelector("dialog.letter-dialog")
        ?.getAnimations({ subtree: true }).length === 0,
  );
}

async function expectLetter(page: Page, author: Author) {
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page)).toHaveAttribute(
    "aria-label",
    `Letter from ${letters[author].author}`,
  );
  await expect(sheet(page)).toContainText(letters[author].unique);
  await expect(dialog(page)).not.toContainText(letters[other(author)].unique);
  await expect(page).toHaveURL(new RegExp(`#letter-${author}$`));
  await settled(page);
  await expect(sheet(page).getByText(letters[author].unique)).toBeVisible();
}

async function expectClosed(page: Page) {
  await expect(dialog(page)).not.toHaveAttribute("open");
  await expect(dialog(page)).toBeHidden();
}

async function rotationOf(flap: Locator) {
  return flap.evaluate((el) => {
    const { transform, visibility } = getComputedStyle(el);
    const m = new DOMMatrixReadOnly(
      transform === "none" ? undefined : transform,
    );
    return {
      transform,
      visibility,
      identity: m.isIdentity,
      degrees: Math.round((Math.atan2(m.m23, m.m22) * 180) / Math.PI),
    };
  });
}

async function clickCentre(page: Page, target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error("target has no box");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

test.describe("the page flow", () => {
  test("shows one references line before Cases and no full letters", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("main .letter")).toHaveCount(0);
    for (const { unique } of Object.values(letters)) {
      await expect(page.locator("main")).not.toContainText(unique);
    }
    const band = page.locator("#references");
    await expect(band.locator(".desk-title")).toHaveText(
      "Two founders put it in writing.",
    );
    await expect(band.locator(".ref-envelope")).toHaveCount(2);
    await expect(band.locator(".env-name")).toHaveText([
      letters.evrard.author,
      letters.paul.author,
    ]);
    await expect(band.locator(".env-company")).toHaveText([
      "SEQUESTO BV",
      "HelloScribe AI",
    ]);
    expect(
      await page
        .locator("#cases")
        .evaluate((el) => el.previousElementSibling?.id),
    ).toBe("references");
    const height = await band.evaluate(
      (el) => el.getBoundingClientRect().height,
    );
    expect(height).toBeLessThan(420);
    await expect(page.locator(".sticky-note")).toHaveCount(0);
  });

  test("the References divider points at the line", async ({ page }) => {
    await page.goto("/");
    await page.locator(".divider", { hasText: "References" }).click();
    await expect(page).toHaveURL(/#references$/);
    await expect(
      page.locator("#references .ref-envelope").first(),
    ).toBeInViewport();
    await expect(dialog(page)).toBeHidden();
  });
});

test.describe("every entry point opens the right letter", () => {
  // A click can land on the folder's cover while it is still opening.
  test.use({ reducedMotion: "reduce" });

  const entries: [string, Author, (page: Page) => Promise<unknown>][] = [
    ["Evrard's envelope", "evrard", (page) => chip(page, "evrard").click()],
    ["Paul's envelope", "paul", (page) => chip(page, "paul").click()],
    [
      "Case A's read-the-letter link",
      "evrard",
      (page) =>
        page
          .locator("#case-a")
          .getByRole("link", { name: /Read the full letter/ })
          .click(),
    ],
    [
      "Case C's quote itself",
      "paul",
      async (page) => {
        await page.locator("#tab-c").click();
        await clickCentre(page, page.locator("#case-c .quote-slip blockquote"));
      },
    ],
    [
      "the hero's reference card",
      "evrard",
      (page) => page.locator(".ref-slip").click(),
    ],
    [
      "the Sequesto record quote",
      "evrard",
      (page) =>
        recordRow(page, "SEQUESTO BV")
          .getByRole("link", { name: /Read the full letter/ })
          .click(),
    ],
    [
      "the HelloScribe record quote",
      "paul",
      (page) =>
        recordRow(page, "HelloScribe AI")
          .getByRole("link", { name: /Read the full letter/ })
          .click(),
    ],
  ];

  for (const [name, author, openFrom] of entries) {
    test(`${name} opens ${author}'s letter`, async ({ page }) => {
      await page.goto("/");
      await openFrom(page);
      await expectLetter(page, author);
    });
  }

  test("record quotes appear only on Sequesto and HelloScribe", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#record .rg-quote")).toHaveCount(2);
    await expect(
      recordRow(page, "SEQUESTO BV").locator(".rg-quote"),
    ).toContainText("I would bring him a product need");
    await expect(
      recordRow(page, "HelloScribe AI").locator(".rg-quote"),
    ).toContainText("He was a proactive problem-solver");
  });
});

test.describe("the unfold", () => {
  test("starts folded in thirds and settles flat", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await chip(page, "evrard").click();
    const top = dialog(page).locator(".fold-top");
    const bottom = dialog(page).locator(".fold-bottom");

    const earlyTop = await rotationOf(top);
    const earlyBottom = await rotationOf(bottom);
    expect(earlyTop.visibility).toBe("visible");
    expect(earlyTop.identity).toBe(false);
    expect(Math.abs(earlyTop.degrees)).toBeGreaterThan(90);
    expect(earlyBottom.visibility).toBe("visible");
    expect(Math.abs(earlyBottom.degrees)).toBeGreaterThan(150);
    expect(
      await sheet(page).evaluate((el) => getComputedStyle(el).clipPath),
    ).toMatch(/^inset\(/);

    await settled(page);
    for (const flap of [top, bottom]) {
      const flat = await rotationOf(flap);
      expect(flat.transform).toBe("none");
      expect(flat.visibility).toBe("hidden");
    }
    expect(
      await sheet(page).evaluate((el) => getComputedStyle(el).clipPath),
    ).toBe("none");
  });

  test("unfolds the top panel before the bottom one", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await chip(page, "paul").click();
    await dialog(page).evaluate((el) => {
      for (const a of el.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = 540;
      }
    });
    const top = await rotationOf(dialog(page).locator(".fold-top"));
    const bottom = await rotationOf(dialog(page).locator(".fold-bottom"));
    expect(Math.abs(top.degrees)).toBeGreaterThan(10);
    expect(Math.abs(top.degrees)).toBeLessThan(170);
    expect(Math.abs(bottom.degrees)).toBe(180);
    await page.screenshot({ path: join(shots, "letter-mid-unfold-1440.png") });
  });

  for (const width of [375, 768, 1440]) {
    test(`the open letter fits a ${width}px viewport`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await chip(page, "evrard").click();
      await expectLetter(page, "evrard");
      for (const box of [
        await dialog(page).boundingBox(),
        await sheet(page).boundingBox(),
      ]) {
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      }
      const scroll = dialog(page).locator(".letter-scroll");
      const box = await scroll.boundingBox();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(900);
      await page.screenshot({ path: join(shots, `letter-open-${width}.png`) });
    });
  }

  test("a tall letter scrolls inside the dialog at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto("/");
    await chip(page, "evrard").click();
    await settled(page);
    const scroll = dialog(page).locator(".letter-scroll");
    const { scrollHeight, clientHeight } = await scroll.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }));
    expect(scrollHeight).toBeGreaterThan(clientHeight);
    await scroll.hover();
    await page.mouse.wheel(0, 4000);
    await expect(sheet(page).locator(".letter-sign")).toBeInViewport();
  });

  test("closing refolds before the dialog closes", async ({ page }) => {
    await page.goto("/");
    await chip(page, "paul").click();
    await settled(page);
    await dialog(page).getByRole("button", { name: "Close" }).click();
    await expect(dialog(page)).toHaveClass(/is-closing/);
    await expect(dialog(page)).toHaveAttribute("open");
    const top = await rotationOf(dialog(page).locator(".fold-top"));
    expect(top.visibility).toBe("visible");
    await expectClosed(page);
    await expect(dialog(page)).not.toHaveClass(/is-closing/);
  });
});

test.describe("dialog behaviour", () => {
  test("focus moves in on open and back to the opener on Esc", async ({
    page,
  }) => {
    await page.goto("/");
    const opener = chip(page, "evrard");
    await opener.click();
    await expect(dialog(page)).toBeVisible();
    expect(
      await dialog(page).evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
    await settled(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(opener).toBeFocused();
    await expect(page).toHaveURL(/\/$/);
  });

  test("a click on the backdrop closes and returns focus", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const opener = recordRow(page, "HelloScribe AI").getByRole("link", {
      name: /Read the full letter/,
    });
    await opener.click();
    await settled(page);
    await sheet(page).click();
    await expect(dialog(page)).toHaveAttribute("open");
    await page.mouse.click(20, 450);
    await expectClosed(page);
    await expect(opener).toBeFocused();
  });

  test("keyboard users open from Enter and close with Esc", async ({
    page,
  }) => {
    await page.goto("/");
    const opener = chip(page, "paul");
    await opener.focus();
    await page.keyboard.press("Enter");
    await expectLetter(page, "paul");
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(opener).toBeFocused();
  });

  test("the Close button returns focus to the opener", async ({ page }) => {
    await page.goto("/");
    const opener = page.locator(".ref-slip");
    await opener.click();
    await settled(page);
    await dialog(page).getByRole("button", { name: "Close" }).click();
    await expectClosed(page);
    await expect(opener).toBeFocused();
  });

  test("a second letter opens at its top, with its own text", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto("/");
    await chip(page, "evrard").click();
    await settled(page);
    const scroll = dialog(page).locator(".letter-scroll");
    await scroll.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await chip(page, "paul").click();
    await expectLetter(page, "paul");
    expect(await scroll.evaluate((el) => el.scrollTop)).toBe(0);
  });

  test("page scroll is locked while open and released after", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await chip(page, "evrard").scrollIntoViewIfNeeded();
    await chip(page, "evrard").click();
    await settled(page);
    const before = await page.evaluate(() => window.scrollY);
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    await page.mouse.move(10, 10);
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    await page.mouse.wheel(0, 1500);
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(before);
  });
});

test.describe("deep links", () => {
  for (const author of ["evrard", "paul"] as const) {
    test(`/#letter-${author} opens on load`, async ({ page }) => {
      await page.goto(`/#letter-${author}`);
      await expectLetter(page, author);
      await dialog(page).getByRole("button", { name: "Close" }).click();
      await expectClosed(page);
      await expect(page).toHaveURL(/\/$/);
    });
  }

  test("/#case-c still opens its case, and a letter keeps it on close", async ({
    page,
  }) => {
    await page.goto("/#case-c");
    await expect(page.locator("#tab-c")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("#case-c")).toBeInViewport();
    await expect(dialog(page)).toBeHidden();
    await page
      .locator("#case-c")
      .getByRole("link", { name: /Read the full letter/ })
      .click();
    await expectLetter(page, "paul");
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(page).toHaveURL(/#case-c$/);
  });

  test("closing keeps the query and adds nothing to the history", async ({
    page,
  }) => {
    await page.goto("/?from=mail#letter-paul");
    await expectLetter(page, "paul");
    const entries = await page.evaluate(() => history.length);
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(page).toHaveURL(/\/\?from=mail$/);
    expect(await page.evaluate(() => history.length)).toBe(entries);
  });

  test("typing a letter hash opens it", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      window.location.hash = "letter-paul";
    });
    await expectLetter(page, "paul");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("fades the letter in with no 3D fold", async ({ page }) => {
    await page.goto("/");
    await chip(page, "evrard").click();
    for (const flap of ["top", "bottom"]) {
      const style = await dialog(page)
        .locator(`.fold-${flap}`)
        .evaluate((el) => getComputedStyle(el).display);
      expect(style).toBe("none");
    }
    expect(
      await sheet(page).evaluate((el) => {
        const s = getComputedStyle(el);
        return [s.clipPath, s.transform];
      }),
    ).toEqual(["none", "none"]);
    const names = await dialog(page).evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .map((a) => (a as CSSAnimation).animationName),
    );
    expect(names).toContain("letter-fade");
    for (const fold of [
      "unfold-top",
      "unfold-bottom",
      "fold-hold",
      "letter-arrive",
    ]) {
      expect(names).not.toContain(fold);
    }
    await expectLetter(page, "evrard");
    await expect(dialog(page)).toHaveCSS("opacity", "1");
    await page.keyboard.press("Escape");
    await expectClosed(page);
  });
});

test.describe("screenshots", () => {
  test.use({ reducedMotion: "reduce" });

  for (const width of [375, 768, 1440]) {
    test(`the page at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: join(shots, `page-${width}.png`),
        fullPage: true,
      });
      await page.locator("#references").scrollIntoViewIfNeeded();
      await page.locator("#references").screenshot({
        path: join(shots, `references-line-${width}.png`),
      });
      await page.locator("#case-a .quote-slip").screenshot({
        path: join(shots, `case-quote-${width}.png`),
      });
      await recordRow(page, "SEQUESTO BV").screenshot({
        path: join(shots, `record-quote-${width}.png`),
      });
    });
  }
});
