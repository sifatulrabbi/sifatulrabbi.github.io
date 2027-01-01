import { canonicalUrl } from "@/canonicalUrl";
import { postPath, type Post } from "@/content/posts";
import { profile } from "@/content/profile";

// What search engines are told a page is about, in schema.org's words.
// It may only state what the site already shows.

const context = { "@context": "https://schema.org" };

/** The `@id` tells search engines that every page means the same person. */
const identity = {
  "@type": "Person",
  "@id": canonicalUrl("/#person"),
  name: profile.name,
  url: canonicalUrl("/"),
};

/** The homepage, in the form Google documents for a page about one person. */
export const profilePage = {
  ...context,
  "@type": "ProfilePage",
  mainEntity: {
    ...identity,
    jobTitle: profile.hero.title,
    sameAs: profile.contact.socials.map(({ url }) => url),
  },
};

export function blogPosting(post: Post) {
  return {
    ...context,
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.publishedOn,
    url: canonicalUrl(postPath(post)),
    author: identity,
  };
}
