import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { htmlToMarkdown } from "./markdownFromHtml";
import { useCopy } from "./useCopy";

const HTMLToMarkdown: React.FC = () => {
  const [htmlContent, setHtmlContent] = useState("");
  const { copied, copy } = useCopy();
  const markdownContent = htmlToMarkdown(htmlContent);

  useEffect(() => {
    document.body.setAttribute("data-theme", "light");
  }, []);

  return (
    <>
      <nav className="z-[10] fixed top-0 left-0 right-0 flex items-center justify-between bg-white border-b border-gray-200 py-2 px-4">
        <Link to="/" className="text-lg font-bold">
          ← Back
        </Link>
      </nav>

      <div
        id="live-apps--html-to-markdown"
        className="w-full flex flex-col gap-4 p-4 mt-[60px]"
      >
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
      </div>
    </>
  );
};

export default HTMLToMarkdown;
