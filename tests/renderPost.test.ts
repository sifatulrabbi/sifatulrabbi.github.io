import { renderPost } from "../src/modules/Blogs/renderPost";

const ids = (markdown: string) => {
  const { html } = renderPost(markdown);
  return [...html.matchAll(/<h\d id="([^"]*)"/g)].map(([, id]) => id);
};

describe("heading addresses", () => {
  test("read like the heading", () => {
    expect(ids("## Three details that are easy to miss")).toEqual([
      "three-details-that-are-easy-to-miss",
    ]);
    expect(ids("## What's *next* for `add_to_outbox`? (Part 2)")).toEqual([
      "whats-next-for-add_to_outbox-part-2",
    ]);
  });

  test("keep letters from any script", () => {
    expect(ids("## Café société\n\n## সমস্যা")).toEqual([
      "café-société",
      "সমস্যা",
    ]);
  });

  test("differ when headings share their text", () => {
    expect(ids("## Setup\n\n### Setup\n\n## Setup")).toEqual([
      "setup",
      "setup-2",
      "setup-3",
    ]);
  });

  test("differ when a heading already reads like a numbered repeat", () => {
    expect(ids("## Setup\n\n## Setup 2\n\n## Setup")).toEqual([
      "setup",
      "setup-2",
      "setup-3",
    ]);
  });

  test("do not repeat the id of the app's own container", () => {
    expect(ids("## Root")).toEqual(["root-2"]);
  });

  test("exist for a heading with no letters in it", () => {
    expect(ids("## ???\n\n## !!!")).toEqual(["section", "section-2"]);
  });
});

describe("contents", () => {
  test("list the sections and their subsections in reading order", () => {
    const { contents } = renderPost(
      "## The rule\n\nText.\n\n### An exception\n\n#### A detail\n\n## The cost",
    );
    expect(contents).toEqual([
      { id: "the-rule", text: "The rule", level: 2 },
      { id: "an-exception", text: "An exception", level: 3 },
      { id: "the-cost", text: "The cost", level: 2 },
    ]);
  });

  test("show the heading's words, not its Markdown", () => {
    const { contents } = renderPost(
      '## Q&A: "what\'s in" `Box<T>`\n\n## A **bold** [link](/x)\n\n## Third',
    );
    expect(contents.map((c) => c.text)).toEqual([
      "Q&A: “what’s in” Box<T>",
      "A bold link",
      "Third",
    ]);
  });

  test("are left out when a post has fewer than three headings", () => {
    expect(renderPost("## One\n\n## Two").contents).toEqual([]);
    expect(renderPost("## One\n\n## Two\n\n#### Detail").contents).toEqual([]);
    expect(renderPost("Only text.").contents).toEqual([]);
  });

  test("start again for each post", () => {
    const post = "## One\n\n## Two\n\n## Three";
    expect(renderPost(post)).toEqual(renderPost(post));
  });
});

describe("quotation marks", () => {
  test("are curly in text", () => {
    expect(renderPost(`It's "not now" (or "later").`).html).toContain(
      "It’s “not now” (or “later”).",
    );
    expect(renderPost(`**"Not now" is fine.**`).html).toContain(
      "“Not now” is fine.",
    );
  });

  test("stay as typed in code", () => {
    const { html } = renderPost('Run `say "it\'s"`.\n\n```\nid="a\'b"\n```');
    expect(html).not.toMatch(/[“”’]/);
  });

  const text = (markdown: string) =>
    renderPost(markdown)
      .html.replace(/<[^>]*>/g, "")
      .trim();

  test.each([
    ['Say "**bold**" now.', "Say “bold” now."],
    ['Say "`code`" now.', "Say “code” now."],
    ['"[Link](/x)" and **"bold"**.', "“Link” and “bold”."],
    [`He said "she said 'no'".`, "He said “she said ‘no’”."],
    [`"'No' is fine"`, "“‘No’ is fine”"],
    [
      "The '90s, rock 'n' roll, the dogs' bowl",
      "The ’90s, rock ’n’ roll, the dogs’ bowl",
    ],
    ['A pause—"like this"—and on', "A pause—“like this”—and on"],
    ['"One"\n\n"Two"', "“One”\n“Two”"],
    ['A 5" disk', "A 5” disk"],
  ])("face the right way in %s", (markdown, expected) => {
    expect(text(markdown)).toBe(expected);
  });

  test.each([
    `<kbd>"</kbd> <code>a = "it's"</code>`,
    `<pre>\na = <b>"it's"</b>\n</pre>`,
    `<span title='a "b" > c' data-x="it's">x</span>`,
    `<!-- "it's" -->`,
  ])("leave raw HTML as typed: %s", (markdown) => {
    expect(renderPost(markdown).html).toContain(markdown);
  });

  test("leave addresses as typed", () => {
    const { html } = renderPost(
      `https://x.com/it's [a](/it's "it's") ![it's](/it's.png)`,
    );
    expect(html).not.toMatch(/[“”‘’]/);
  });
});
