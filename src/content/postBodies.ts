import type { Post } from "./posts";

const files = import.meta.glob<string>("./posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function postBody(post: Post): string {
  return files[`./posts/${post.id}.md`];
}
