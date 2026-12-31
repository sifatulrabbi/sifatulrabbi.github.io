import { Marked, Renderer } from "marked";

export type ContentsEntry = { id: string; text: string; level: number };

const fewestForContents = 3;

function curlyQuotes(text: string): string {
  return text
    .replace(/&#39;|'/g, "’")
    .replace(/(^|[\s([])(?:&quot;|")/g, "$1“")
    .replace(/&quot;|"/g, "”");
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
    for (let n = 2; this.headings.some((h) => h.id === id); n++) {
      id = `${base}-${n}`;
    }
    return id;
  }

  heading(html: string, level: number) {
    const text = plainText(html);
    const id = this.unusedId(text);
    this.headings.push({ id, text, level });
    return `<h${level} id="${id}">${html}</h${level}>\n`;
  }

  text(text: string) {
    return curlyQuotes(text);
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
    html,
    contents: sections.length < fewestForContents ? [] : sections,
  };
}
