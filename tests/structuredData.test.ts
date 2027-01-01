import type { Post } from "../src/content/posts";
import { blogPosting, person } from "../src/structuredData";

const tea: Post = {
  id: "tea",
  title: "Tea",
  summary: "How I make tea.",
  category: "Guide",
  tags: ["Water"],
  publishedOn: "2026-12-30",
};

test("the person has a name, a job title and the profiles on file", () => {
  expect(person).toEqual({
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": "https://sifatulrabbi.com/#person",
    name: "Sifatul Rabbi",
    url: "https://sifatulrabbi.com/",
    jobTitle: "Software Engineer (AI & Full-stack)",
    sameAs: [
      "https://github.com/sifatulrabbi",
      "https://www.linkedin.com/in/sifatulrabbi/",
      "https://x.com/temujin_h",
    ],
  });
});

test("a post is a blog post by that same person", () => {
  expect(blogPosting(tea)).toEqual({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: "Tea",
    description: "How I make tea.",
    datePublished: "2026-12-30",
    url: "https://sifatulrabbi.com/blogs/read/tea",
    author: {
      "@type": "Person",
      "@id": "https://sifatulrabbi.com/#person",
      name: "Sifatul Rabbi",
      url: "https://sifatulrabbi.com/",
    },
  });
});
