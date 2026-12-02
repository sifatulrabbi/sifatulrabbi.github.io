import { references, type Reference } from "@/content/references";

export function letterHash(reference: Reference): string {
  return `#letter-${reference.name.split(" ")[0].toLowerCase()}`;
}

export function letterFromHash(hash: string): Reference | undefined {
  return references.find((r) => letterHash(r) === hash);
}
