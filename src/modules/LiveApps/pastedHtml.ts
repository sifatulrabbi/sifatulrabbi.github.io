import DOMPurify from "dompurify";

export function sanitizeForPreview(html: string): string {
  return DOMPurify.sanitize(html, {
    FORBID_TAGS: ["script", "style"],
    FORBID_ATTR: ["onerror", "onload", "onclick"],
  });
}
