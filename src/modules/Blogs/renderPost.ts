import { Marked, Renderer } from "marked";

export type ContentsEntry = { id: string; text: string; level: number };

const fewestForContents = 3;

const htmlPieces =
  /<!--[\s\S]*?-->|<\/?([a-z][\w-]*)(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</gi;
const codeTag = /^(?:pre|code|kbd|samp|script|style)$/i;
const inlineTag =
  /^(?:a|abbr|b|code|del|em|i|img|input|kbd|mark|s|samp|small|span|strong|sub|sup|u)$/i;
const apostropheFirst = /^(?:\d|(?:n|til|tis|twas|em|cause|round)\b)/i;

function curlyText(text: string, before: string): string {
  const parts = text.split(/(&quot;|&#39;|["'])/); // Every second part is a quote.
  let curled = "";
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      curled += part;
      return;
    }
    const previous = curled.slice(-1) || before;
    const rest = parts[i + 1];
    const opens =
      /^$|[\s([{“‘]/.test(previous) ||
      (/[-–—/]/.test(previous) && /^[\p{L}\p{N}]/u.test(rest));
    if (part === '"' || part === "&quot;") curled += opens ? "“" : "”";
    else curled += opens && !apostropheFirst.test(rest) ? "‘" : "’";
  });
  return curled;
}

/** Curls the quotes in the text of rendered HTML. Tags, code and bare URLs stay as typed. */
function curlyQuotes(html: string): string {
  let codeDepth = 0;
  let before = ""; // The character before this piece; empty at the start of a block.
  let afterLinkTag = false;
  return html.replace(htmlPieces, (piece: string, tag?: string) => {
    if (piece.startsWith("<")) {
      if (tag && codeTag.test(tag)) codeDepth += piece[1] === "/" ? -1 : 1;
      if (tag && !inlineTag.test(tag)) before = "";
      afterLinkTag = /^<a\s/i.test(piece);
      return piece;
    }
    const asTyped =
      codeDepth > 0 || (afterLinkTag && /^(?:https?:\/\/|www\.)/i.test(piece));
    const text = asTyped ? piece : curlyText(piece, before);
    before = text.slice(-1);
    afterLinkTag = false;
    return text;
  });
}

// Marked can hand over a heading's plain text, but it drops "&" and quotes from it.
function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function slug(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}_\s-]/gu, "")
      .replace(/[\s-]+/g, "-")
      .replace(/^-|-$/g, "") || "section"
  );
}

class PostRenderer extends Renderer {
  readonly headings: ContentsEntry[] = [];

  private unusedId(text: string): string {
    const base = slug(text);
    let id = base;
    // "root" is the id of the app's own container in index.html.
    const taken = new Set(["root", ...this.headings.map((h) => h.id)]);
    for (let n = 2; taken.has(id); n++) {
      id = `${base}-${n}`;
    }
    return id;
  }

  heading(html: string, level: number) {
    const text = plainText(curlyQuotes(html));
    const id = this.unusedId(text);
    this.headings.push({ id, text, level });
    return `<h${level} id="${id}">${html}</h${level}>\n`;
  }

  // Wide code and tables scroll inside themselves, so the keyboard must reach them.
  code(code: string, language: string | undefined, escaped: boolean) {
    return super
      .code(code, language, escaped)
      .replace("<pre>", '<pre tabindex="0">');
  }

  table(header: string, body: string) {
    return `<div class="table-scroll" role="group" aria-label="Table" tabindex="0">${super.table(header, body)}</div>\n`;
  }
}

export function renderPost(markdown: string) {
  const renderer = new PostRenderer();
  const html = new Marked().parse(markdown, {
    renderer,
    async: false,
  }) as string;
  const sections = renderer.headings.filter((h) => h.level <= 3);
  return {
    html: curlyQuotes(html),
    contents: sections.length < fewestForContents ? [] : sections,
  };
}
