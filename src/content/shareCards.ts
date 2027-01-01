import type { Post } from "./posts";
import { profile } from "./profile";

export const shareCardSize = { width: 1200, height: 630 };

/** Pages other than posts share the homepage's card. */
export function shareCardPath(post?: Post): string {
  return post ? `/share-cards/posts/${post.id}.jpg` : "/share-cards/home.jpg";
}

/** What the card shows, for people who cannot see it. */
export function shareCardAlt(post?: Post): string {
  return post
    ? `A sheet filed under ${post.category}, titled “${post.title}” and signed ${profile.name}`
    : `An open case file with a portrait of ${profile.name}, ${profile.hero.title}`;
}
