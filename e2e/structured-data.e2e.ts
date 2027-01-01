import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createRoutesStub, Meta } from "react-router";
import { postPath, posts } from "../src/content/posts";
import { pageMeta } from "../src/pageMeta";
import { builtPages } from "./builtPages";

/** The text of every structured data script in this HTML, as it was written. */
const dataIn = (html: string) =>
  [
    ...html.matchAll(
      /<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs,
    ),
  ].map(([, text]) => text);

const sifatul = {
  "@type": "Person",
  "@id": "https://sifatulrabbi.com/#person",
  name: "Sifatul Rabbi",
  url: "https://sifatulrabbi.com/",
};

test("the homepage is about the person, each post is a blog post by them, and no other page has data", async ({
  request,
}) => {
  const expected: Record<string, object> = {
    "/": {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      mainEntity: {
        ...sifatul,
        jobTitle: "Software Engineer (AI & Full-stack)",
        sameAs: [
          "https://github.com/sifatulrabbi",
          "https://www.linkedin.com/in/sifatulrabbi/",
          "https://x.com/temujin_h",
        ],
      },
    },
  };
  for (const post of posts)
    expected[postPath(post)] = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.summary,
      datePublished: post.publishedOn,
      url: `https://sifatulrabbi.com${postPath(post)}`,
      author: sifatul,
    };

  const found: Record<string, unknown> = {};
  for (const path of [...builtPages(), "/__spa-fallback.html"])
    for (const text of dataIn(await (await request.get(path)).text())) {
      expect(found, `${path} has data twice`).not.toHaveProperty([path]);
      found[path] = JSON.parse(text);
    }
  expect(found).toEqual(expected);
});

test("text in the data cannot close its script", () => {
  const name = "</script><script>alert(1)</script><!-- & -->";
  const Page = createRoutesStub([
    {
      path: "/",
      Component: Meta,
      meta: () =>
        pageMeta({ title: "", description: "", structuredData: { name } }),
    },
  ]);
  const [text, ...others] = dataIn(renderToString(createElement(Page)));
  expect(others).toEqual([]);
  expect(text).not.toMatch(/[<>]/);
  expect(JSON.parse(text)).toEqual({ name });
});
