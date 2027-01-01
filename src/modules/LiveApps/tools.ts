import { pageMeta } from "@/pageMeta";

export type Tool = { path: string; name: string; text: string };

export const htmlViewer: Tool = {
  path: "html-viewer",
  name: "HTML viewer",
  text: "Paste HTML and see how it looks on a page.",
};

export const markdownConverter: Tool = {
  path: "html-to-markdown",
  name: "HTML to Markdown",
  text: "Paste HTML and copy it out as Markdown.",
};

export const about = "Two small tools that run in your browser.";

export const toolMeta = ({ path, name, text }: Tool) =>
  pageMeta({
    title: `${name} · Sifatul Rabbi`,
    description: `${text} A small tool by Sifatul Rabbi that runs in the browser.`,
    path: `/live-apps/${path}`,
  });
