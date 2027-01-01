import type { Post } from "../src/content/posts";
import { pageMeta } from "../src/pageMeta";

const page = {
  title: "Tea · Sifatul Rabbi",
  description: "How he makes tea.",
};

const post: Post = {
  id: "tea",
  title: "Tea",
  summary: "How I make tea.",
  category: "Guide",
  tags: [],
  publishedOn: "2026-12-30",
};

test("a page carries its title, description and address to every reader", () => {
  const tags = pageMeta({ ...page, path: "/tea/" });
  for (const tag of [
    { title: page.title },
    { name: "description", content: page.description },
    { name: "robots", content: "index, follow" },
    { tagName: "link", rel: "canonical", href: "https://sifatulrabbi.com/tea" },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://sifatulrabbi.com/tea" },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    { name: "twitter:title", content: page.title },
    { name: "twitter:description", content: page.description },
  ])
    expect(tags).toContainEqual(tag);
});

test("a page without a post shows the homepage's card", () => {
  const image = "https://sifatulrabbi.com/share-cards/home.jpg";
  const alt =
    "An open case file with a portrait of Sifatul Rabbi, Software Engineer (AI & Full-stack)";
  const tags = pageMeta({ ...page, path: "/tea" });
  for (const tag of [
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: alt },
  ])
    expect(tags).toContainEqual(tag);
});

test("a post is an article with its publish date and its own card", () => {
  const image = "https://sifatulrabbi.com/share-cards/posts/tea.jpg";
  const alt =
    "A sheet filed under Guide, titled “Tea” and signed Sifatul Rabbi";
  const tags = pageMeta({ ...page, path: "/blogs/read/tea", post });
  for (const tag of [
    { property: "og:type", content: "article" },
    { property: "article:published_time", content: "2026-12-30" },
    { property: "og:image", content: image },
    { property: "og:image:alt", content: alt },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: alt },
  ])
    expect(tags).toContainEqual(tag);
  expect(tags).not.toContainEqual({ property: "og:type", content: "website" });
});

test("only a post has a publish date", () => {
  expect(JSON.stringify(pageMeta({ ...page, path: "/tea" }))).not.toContain(
    "article",
  );
});

test("an address with no page claims no address and stays out of searches", () => {
  const tags = pageMeta(page);
  expect(tags).toContainEqual({ title: page.title });
  expect(tags).toContainEqual({ name: "robots", content: "noindex" });
  expect(JSON.stringify(tags)).not.toMatch(/canonical|og:url/);
});
