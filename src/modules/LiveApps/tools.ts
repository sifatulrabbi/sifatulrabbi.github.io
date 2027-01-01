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
