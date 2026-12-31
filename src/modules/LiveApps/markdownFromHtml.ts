import DOMPurify from "dompurify";
import TurndownService from "turndown";

const converter = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
  emDelimiter: "*",
  strongDelimiter: "**",
  linkStyle: "inlined",
  linkReferenceStyle: "full",
});

export function htmlToMarkdown(html: string): string {
  return converter.turndown(
    DOMPurify.sanitize(html, {
      FORBID_TAGS: ["script", "style", "link", "meta", "title", "head"],
      FORBID_ATTR: ["onerror", "onload", "onclick", "onsubmit"],
    }),
  );
}
