import { resumeRequest } from "@/content/dossier";
import { profile } from "@/content/profile";

export function typographic(text: string): string {
  return text.replace(/'/g, "’");
}

function midSentence(item: string): string {
  return /^[A-Z][a-z]+ [a-z(]/.test(item)
    ? item.charAt(0).toLowerCase() + item.slice(1)
    : item;
}

export function sentenceList(items: readonly string[]): string {
  return items
    .map((item, i) => (i === 0 ? item : midSentence(item)))
    .join(", ");
}

function nameParts(name: string): { given: string; surname: string } {
  const parts = name.split(" ");
  return {
    given: parts.slice(0, -1).join(" "),
    surname: parts[parts.length - 1],
  };
}

export function fileLabel(name: string): string {
  const { given, surname } = nameParts(name);
  return `${surname}, ${given}`;
}

export function coverLabel(name: string): string {
  const { given, surname } = nameParts(name);
  return `${surname}, ${given.charAt(0)}.`;
}

export function spokenLanguages(
  languages: readonly { name: string; level: string }[],
): string {
  return languages.map((l) => `${l.name} (${l.level})`).join(", ");
}

export function splitEmphasis(
  text: string,
  emphasis?: string,
): [string, string, string] {
  const at = emphasis ? text.indexOf(emphasis) : -1;
  if (!emphasis || at < 0) return [text, "", ""];
  return [text.slice(0, at), emphasis, text.slice(at + emphasis.length)];
}

export function figureSpacing(figure: string): string {
  return figure.replace(/(\d) ([A-Za-z])/g, "$1 $2");
}

export const dossierMeta = {
  title: `${profile.name}, personal file`,
  description: `${profile.name}, ${profile.hero.title}. ${profile.oneLiner}`,
};

export function social(label: string) {
  const found = profile.contact.socials.find((s) => s.label === label);
  if (!found) throw new Error(`No ${label} link in the profile`);
  return found;
}

export const mailto = `mailto:${profile.contact.email}`;

export const resumeMailto = `${mailto}?subject=${encodeURIComponent(resumeRequest.subject)}`;
