import { references, type Reference } from "@/content/references";

export function letterHash(reference: Reference): string {
  return `#letter-${reference.name.split(" ")[0].toLowerCase()}`;
}

export function letterFromHash(hash: string): Reference | undefined {
  return references.find((r) => letterHash(r) === hash);
}

/** The address to go back to when a letter closes. */
export function addressWithoutLetter({
  pathname,
  search,
  hash,
}: Pick<Location, "pathname" | "search" | "hash">): string {
  return `${pathname}${search}${letterFromHash(hash) ? "" : hash}`;
}
