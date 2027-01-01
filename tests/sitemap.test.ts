import type { Post } from "../src/content/posts";
import { sitemap } from "../src/sitemap";

const tea: Post = {
  id: "tea",
  title: "Tea",
  summary: "How I make tea.",
  category: "Guide",
  tags: [],
  publishedOn: "2026-12-30",
};

test("lists each page at its full address, and dates only the posts", () => {
  expect(sitemap(["/", "/blogs", "/blogs/read/tea"], [tea])).toBe(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://sifatulrabbi.com/</loc></url>
  <url><loc>https://sifatulrabbi.com/blogs</loc></url>
  <url><loc>https://sifatulrabbi.com/blogs/read/tea</loc><lastmod>2026-12-30</lastmod></url>
</urlset>
`,
  );
});
