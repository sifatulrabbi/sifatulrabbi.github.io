import { expect, test } from "@playwright/test";
import { postPath, posts } from "../src/content/posts";
import { builtPages } from "./builtPages";

const sitemapUrl = "https://sifatulrabbi.com/sitemap.xml";

test("the sitemap lists every built page once, and nothing else", async ({
  page,
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots.trim().split(/\n+/)).toEqual([
    "User-agent: *",
    "Allow: /",
    `Sitemap: ${sitemapUrl}`,
  ]);

  const response = await request.get(new URL(sitemapUrl).pathname);
  expect(response.status()).toBe(200);
  const { root, entries } = await page.evaluate(
    (xml) => {
      const { documentElement } = new DOMParser().parseFromString(
        xml,
        "application/xml",
      );
      const entries = [...documentElement.children].map((entry) =>
        [...entry.children].map((el) => [el.localName, el.textContent]),
      );
      return {
        root: [documentElement.namespaceURI, documentElement.localName],
        entries: entries.map((fields) => Object.fromEntries(fields)),
      };
    },
    await response.text(),
  );

  expect(root).toEqual([
    "http://www.sitemaps.org/schemas/sitemap/0.9",
    "urlset",
  ]);
  const byAddress = (a: { loc: string }, b: { loc: string }) =>
    a.loc.localeCompare(b.loc);
  const expected = builtPages().map((path) => {
    const post = posts.find((p) => postPath(p) === path);
    const loc = `https://sifatulrabbi.com${path}`;
    return post ? { loc, lastmod: post.publishedOn } : { loc };
  });
  expect(entries.sort(byAddress)).toEqual(expected.sort(byAddress));
});
