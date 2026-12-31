import type { Post } from "./posts";

const files = import.meta.glob<string>("./posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function postBody(post: Post): string {
  const path = `./posts/${post.id}.md`;
  const body = files[path];
  if (body === undefined) {
    throw new Error(`Post "${post.id}" has no Markdown file at ${path}`);
  }
  return body;
}
