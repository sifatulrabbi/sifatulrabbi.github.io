import natsJetStreamAndTemporal from "./posts/nats-jetstream-and-temporal.md?raw";

export type Post = {
  id: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  publishedOn: string;
  body: string;
};

export const posts: Post[] = [
  {
    id: "nats-jetstream-and-temporal",
    title: "NATS JetStream between the parts, Temporal inside them",
    summary:
      "A case study from a product I'm building: how events and durable workflows share the work, and what keeps a crash from losing it or doing it twice.",
    category: "Case study",
    tags: ["NATS JetStream", "Temporal", "PostgreSQL", "Python"],
    publishedOn: "2026-12-30",
    body: natsJetStreamAndTemporal,
  },
];
