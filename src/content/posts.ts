export type Post = {
  id: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  publishedOn: string;
};

export function newestFirst(posts: readonly Post[]): Post[] {
  return [...posts].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
}

export function postPath(post: Post): string {
  return `/blogs/read/${post.id}`;
}

export function postNeighbours(
  newestFirst: readonly Post[],
  post: Post,
): { previous?: Post; next?: Post } {
  const at = newestFirst.findIndex((p) => p.id === post.id);
  return { previous: newestFirst[at + 1], next: newestFirst[at - 1] };
}

const wordsPerMinute = 200;

export function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/!\[[^\]]*\]/g, "")
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word));
  return Math.max(1, Math.round(words.length / wordsPerMinute));
}

export const posts: Post[] = newestFirst([
  {
    id: "nats-jetstream-and-temporal",
    title: "NATS JetStream between the parts, Temporal inside them",
    summary:
      "A case study from a product I'm building: how events and durable workflows share the work, and what keeps a crash from losing it or doing it twice.",
    category: "Case study",
    tags: ["NATS JetStream", "Temporal", "PostgreSQL", "Python"],
    publishedOn: "2026-12-30",
  },
]);
