/** @jest-environment jsdom */
import { htmlToMarkdown } from "../src/modules/LiveApps/markdownFromHtml";
import { sanitizeForPreview } from "../src/modules/LiveApps/pastedHtml";

describe("sanitizeForPreview", () => {
  test("drops a script and keeps the text around it", () => {
    expect(
      sanitizeForPreview("<p>Before</p><script>alert(1)</script><p>After</p>"),
    ).toBe("<p>Before</p><p>After</p>");
  });

  test.each([
    ['<img src="x.png" onerror="alert(1)">', '<img src="x.png">'],
    ['<p onclick="alert(1)">Hi</p>', "<p>Hi</p>"],
    ['<p onmouseover="alert(1)">Hi</p>', "<p>Hi</p>"],
    ['<a href="javascript:alert(1)">Hi</a>', "<a>Hi</a>"],
  ])("makes %j harmless", (pasted, clean) => {
    expect(sanitizeForPreview(pasted)).toBe(clean);
  });

  test("drops a style sheet but keeps inline styles", () => {
    expect(
      sanitizeForPreview(
        '<p style="color: red">Hi</p><style>body { display: none }</style>',
      ),
    ).toBe('<p style="color: red">Hi</p>');
  });

  test("nothing pasted gives nothing", () => {
    expect(sanitizeForPreview("")).toBe("");
  });
});

describe("htmlToMarkdown", () => {
  test.each([
    ["<h2>Title</h2>", "## Title"],
    ["<ul><li>One</li><li>Two</li></ul>", "-   One\n-   Two"],
    ["<p><strong>Bold</strong> and <em>soft</em></p>", "**Bold** and *soft*"],
    [
      '<a href="https://example.com">A link</a>',
      "[A link](https://example.com)",
    ],
    [
      '<pre><code class="language-js">let a = 1;</code></pre>',
      "```js\nlet a = 1;\n```",
    ],
    ["", ""],
  ])("turns %j into Markdown", (html, markdown) => {
    expect(htmlToMarkdown(html)).toBe(markdown);
  });

  test("leaves a script, an event handler and the page's head out", () => {
    expect(
      htmlToMarkdown(
        "<html><head><title>Tab name</title><style>p { color: red }</style></head>" +
          '<body><p onclick="alert(1)">Kept</p><script>alert(2)</script></body></html>',
      ),
    ).toBe("Kept");
  });

  test("a script link keeps only its text", () => {
    expect(htmlToMarkdown('<a href="javascript:alert(1)">Click</a>')).toBe(
      "Click",
    );
  });

  test("one conversion leaves nothing behind for the next", () => {
    htmlToMarkdown('<a href="https://example.com">A link</a>');
    expect(htmlToMarkdown("<p>Plain</p>")).toBe("Plain");
  });
});
