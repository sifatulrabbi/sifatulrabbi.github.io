import type { MetaDescriptor } from "react-router";

export type PageMeta = { title: string; description: string };

/** The tags a route's `meta` returns. */
export function pageMeta({ title, description }: PageMeta): MetaDescriptor[] {
  return [{ title }, { name: "description", content: description }];
}
