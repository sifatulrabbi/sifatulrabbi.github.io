import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { postPath, posts } from "../src/content/posts";

const build = resolve(import.meta.dirname, "../.e2e/build/client");

/** The address of every HTML page in the build, so a new page is checked too. */
const builtPages = () =>
  readdirSync(build, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith("index.html"))
    .map((file) => join("/", dirname(file)));

/** Every tag in the head that describes the page, as `[name, value]`, sorted. */
const pageTags = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll(
        "title, meta[name]:not([name=viewport]), meta[property], link[rel=canonical]",
      ),
    ]
      .map((el) => [
        el.getAttribute("name") ??
          el.getAttribute("property") ??
          el.getAttribute("rel") ??
          "title",
        el.getAttribute("content") ?? el.getAttribute("href") ?? el.textContent,
      ])
      .sort(([a], [b]) => a!.localeCompare(b!)),
  );

test.describe("in the built HTML", () => {
  test.use({ javaScriptEnabled: false });

  test("every page describes itself, and no two the same way", async ({
    page,
  }) => {
    const pages = builtPages();
    expect(pages).toEqual(
      expect.arrayContaining(["/", "/blogs", "/terminal", "/live-apps"]),
    );
    const seen: Record<string, string[]> = {};
    for (const path of pages) {
      await page.goto(path);
      const list = await pageTags(page);
      const tags = Object.fromEntries(list);
      expect(list, `${path} repeats a tag`).toHaveLength(
        Object.keys(tags).length,
      );

      const post = posts.find((p) => postPath(p) === path);
      const card = post ? `posts/${post.id}` : "home";
      const url = `https://sifatulrabbi.com${path}`;
      const image = `https://sifatulrabbi.com/share-cards/${card}.jpg`;
      expect(tags, path).toMatchObject({
        canonical: url,
        "og:url": url,
        "og:type": post ? "article" : "website",
        "og:title": tags.title,
        "og:description": tags.description,
        "og:image": image,
        "og:image:width": "1200",
        "og:image:height": "630",
        "og:image:alt": expect.stringMatching(/\w/),
        "twitter:card": "summary_large_image",
        "twitter:title": tags.title,
        "twitter:description": tags.description,
        "twitter:image": image,
        "twitter:image:alt": tags["og:image:alt"],
      });
      expect(tags["article:published_time"], path).toBe(post?.publishedOn);
      if (post) {
        expect(tags.title).toContain(post.title);
        expect(tags.description).toBe(post.summary);
      }

      const { width, height } = await page.evaluate(async (src) => {
        const picture = new Image();
        picture.src = src;
        await picture.decode();
        return { width: picture.naturalWidth, height: picture.naturalHeight };
      }, new URL(image).pathname);
      expect([width, height], image).toEqual([1200, 630]);

      for (const name of ["title", "description", "canonical"])
        (seen[name] ??= []).push(tags[name]!);
    }
    for (const [name, values] of Object.entries(seen))
      expect(new Set(values).size, `two pages share a ${name}`).toBe(
        pages.length,
      );
  });
});

const unknownPost = "/blogs/read/not-a-post";

test("an unknown page or post claims no address", async ({ page }) => {
  for (const path of ["/not-a-page", unknownPost]) {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("title")).toHaveCount(1);
    await expect(
      page.locator("link[rel=canonical], meta[property='og:url']"),
    ).toHaveCount(0);
  }
});

test("the tags follow the reader from page to page", async ({ page }) => {
  const [post] = posts.map(postPath);
  const walk = [
    "/blogs",
    post,
    unknownPost,
    "/",
    post,
    "/terminal",
    "/live-apps",
    "/live-apps/html-viewer",
    "/live-apps/html-to-markdown",
    "/blogs",
    "/",
  ];
  const direct: Record<string, unknown> = {};
  for (const path of new Set(walk)) {
    await page.goto(path, { waitUntil: "networkidle" });
    direct[path] = await pageTags(page);
  }
  for (const path of walk) {
    await page.evaluate((to) => {
      history.pushState(null, "", to);
      dispatchEvent(new PopStateEvent("popstate"));
    }, path);
    await expect.poll(() => pageTags(page), path).toEqual(direct[path]);
  }
});
