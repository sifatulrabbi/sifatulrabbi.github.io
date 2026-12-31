import { readdirSync } from "node:fs";
import { join } from "node:path";
import {
  newestFirst,
  postNeighbours,
  posts,
  readingMinutes,
  type Post,
} from "../src/content/posts";

function samplePost(id: string, publishedOn: string): Post {
  return {
    id,
    title: `Title of ${id}`,
    summary: "A summary.",
    category: "Note",
    tags: [],
    publishedOn,
  };
}

describe("newestFirst", () => {
  test("orders posts by publish date, whatever order they are listed in", () => {
    const listed = [
      samplePost("middle", "2026-12-30"),
      samplePost("oldest", "2025-01-31"),
      samplePost("newest", "2027-02-01"),
    ];
    expect(newestFirst(listed).map((p) => p.id)).toEqual([
      "newest",
      "middle",
      "oldest",
    ]);
  });
});

describe("postNeighbours", () => {
  const newest = samplePost("newest", "2027-02-01");
  const middle = samplePost("middle", "2026-12-30");
  const oldest = samplePost("oldest", "2025-01-31");
  const listed = [newest, middle, oldest];

  test("previous is the post written before, next the one written after", () => {
    expect(postNeighbours(listed, middle)).toEqual({
      previous: oldest,
      next: newest,
    });
  });

  test("the first and last posts have one neighbour, an only post has none", () => {
    expect(postNeighbours(listed, oldest)).toEqual({ next: middle });
    expect(postNeighbours(listed, newest)).toEqual({ previous: middle });
    expect(postNeighbours([middle], middle)).toEqual({});
  });
});

describe("readingMinutes", () => {
  const words = (count: number) => Array(count).fill("word").join(" ");

  test("counts 200 words a minute, to the nearest minute", () => {
    expect(readingMinutes(words(1000))).toBe(5);
    expect(readingMinutes(words(1080))).toBe(5);
    expect(readingMinutes(words(1120))).toBe(6);
  });

  test("a very short post still takes a minute", () => {
    expect(readingMinutes("Hello.")).toBe(1);
  });

  test("counts only what is read, not the Markdown around it", () => {
    const tableRule = `| ${Array(400).fill("---").join(" | ")} |`;
    const picture = `[![${words(400)}](/a.svg)](/a.svg)`;
    expect(readingMinutes([words(400), tableRule, picture].join("\n\n"))).toBe(
      2,
    );
  });
});

describe("the posts on file", () => {
  const ids = posts.map((p) => p.id);

  test("each id is used once and fits in a URL", () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  test("each post has a Markdown file named after its id, and the reverse", () => {
    const files = readdirSync(join(__dirname, "../src/content/posts"));
    expect(files.sort()).toEqual(ids.map((id) => `${id}.md`).sort());
  });

  test.each(posts.map((p) => [p.id, p.publishedOn]))(
    "%s was published on a real date, %s",
    (_, publishedOn) => {
      expect(publishedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const date = new Date(`${publishedOn}T00:00:00Z`);
      expect(date.toJSON()?.slice(0, 10)).toBe(publishedOn);
    },
  );

  test("they are listed newest first", () => {
    const dates = posts.map((p) => p.publishedOn);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});
