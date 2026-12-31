import type { Post } from "./posts";

export const shareCardSize = { width: 1200, height: 630 };

/** Pages other than posts share the homepage's card. */
export function shareCardPath(post?: Post): string {
  return post ? `/share-cards/posts/${post.id}.jpg` : "/share-cards/home.jpg";
}
