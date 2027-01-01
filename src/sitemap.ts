import { canonicalUrl } from "./canonicalUrl";
import { postPath, type Post } from "./content/posts";

/** The XML that lists these pages for search engines. Only a post has a date we know. */
export function sitemap(
  paths: readonly string[],
  posts: readonly Post[],
): string {
  const entries = paths.map((path) => {
    const post = posts.find((p) => postPath(p) === path);
    const date = post ? `<lastmod>${post.publishedOn}</lastmod>` : "";
    return `  <url><loc>${canonicalUrl(path)}</loc>${date}</url>\n`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("")}</urlset>
`;
}
