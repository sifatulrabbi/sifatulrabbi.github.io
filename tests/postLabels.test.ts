import { postLabels } from "../src/modules/Blogs/postLabels";
import type { Post } from "../src/content/posts";

const post: Post = {
  id: "sample",
  title: "What I'd keep",
  summary: "It's a summary.",
  category: "Note",
  tags: [],
  publishedOn: "2027-01-05",
};

describe("postLabels", () => {
  test("spells out the publish date, on the day it was published", () => {
    expect(postLabels(post, "Hello.").published).toBe("January 5, 2027");
  });

  test("says how long the body takes to read", () => {
    const body = Array(1200).fill("word").join(" ");
    expect(postLabels(post, body).readingTime).toBe("6 min read");
  });
});
