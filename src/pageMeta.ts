import type { MetaDescriptor } from "react-router";
import { canonicalUrl } from "@/canonicalUrl";
import type { Post } from "@/content/posts";
import {
  shareCardAlt,
  shareCardPath,
  shareCardSize,
} from "@/content/shareCards";

export type PageMeta = {
  title: string;
  description: string;
  /** Leave it out when there is no page at the address, such as an unknown post. */
  path?: string;
  /** Marks the page as this post's article, with its own share card. */
  post?: Post;
  /** Who or what the page is about, from `structuredData.ts`. */
  structuredData?: object;
};

/**
 * The tags a route's `meta` returns: all that search engines and link previews
 * read. React Router uses only the deepest route's list, so each has every tag.
 */
export function pageMeta({
  title,
  description,
  path,
  post,
  structuredData,
}: PageMeta): MetaDescriptor[] {
  const url = path && canonicalUrl(path);
  const image = canonicalUrl(shareCardPath(post));
  const imageAlt = shareCardAlt(post);

  return [
    { title },
    { name: "description", content: description },
    { name: "robots", content: url ? "index, follow" : "noindex" },
    ...(url
      ? [
          { tagName: "link", rel: "canonical", href: url },
          { property: "og:url", content: url },
        ]
      : []),

    ...(post
      ? [
          { property: "og:type", content: "article" },
          { property: "article:published_time", content: post.publishedOn },
        ]
      : [{ property: "og:type", content: "website" }]),
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(shareCardSize.width) },
    { property: "og:image:height", content: String(shareCardSize.height) },
    { property: "og:image:alt", content: imageAlt },

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@temujin_h" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: imageAlt },

    ...(structuredData ? [{ "script:ld+json": structuredData }] : []),
  ];
}
