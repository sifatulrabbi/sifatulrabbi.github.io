import React, { useState } from "react";
import { htmlToMarkdown } from "./markdownFromHtml";
import ToolIntro from "./ToolIntro";
import { markdownConverter, toolMeta } from "./tools";
import { useCopy } from "./useCopy";

export const meta = () => toolMeta(markdownConverter);

/** Keeps the tool out of the page's HTML: a route with only a client loader renders in the browser. */
export const clientLoader = () => null;

export const HydrateFallback: React.FC = () => (
  <ToolIntro tool={markdownConverter} />
);

const HTMLToMarkdown: React.FC = () => {
  const [htmlContent, setHtmlContent] = useState("");
  const { copied, copy } = useCopy();
  const markdownContent = htmlToMarkdown(htmlContent);

  return (
    <>
      <ToolIntro tool={markdownConverter} />
      <textarea
        value={htmlContent}
        onChange={(e) => setHtmlContent(e.target.value)}
        className="w-full min-h-[100px] md:min-h-[200px] p-4 border rounded-lg font-mono text-sm max-h-[400px]"
        placeholder="Paste your HTML here..."
      />

      <div className="relative">
        <div className="w-full min-h-[200px] p-4 border rounded-lg bg-white font-mono text-sm whitespace-pre-wrap">
          {markdownContent || "Converted markdown will appear here..."}
        </div>
        <button
          onClick={() => copy(markdownContent)}
          className="absolute top-2 right-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </>
  );
};

export default HTMLToMarkdown;
