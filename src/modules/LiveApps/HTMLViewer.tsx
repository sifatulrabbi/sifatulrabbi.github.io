import React, { useState } from "react";
import { sanitizeForPreview } from "./pastedHtml";
import ToolIntro from "./ToolIntro";
import { htmlViewer, toolMeta } from "./tools";

export const meta = () => toolMeta(htmlViewer);

/** Keeps the tool out of the page's HTML: a route with only a client loader renders in the browser. */
export const clientLoader = () => null;

export const HydrateFallback: React.FC = () => <ToolIntro tool={htmlViewer} />;

const HTMLViewer: React.FC = () => {
  const [htmlContent, setHtmlContent] = useState("");

  const sanitizedContent = sanitizeForPreview(htmlContent);

  return (
    <>
      <ToolIntro tool={htmlViewer} />
      <textarea
        value={htmlContent}
        onChange={(e) => setHtmlContent(e.target.value)}
        className="w-full min-h-[100px] md:min-h-[200px] p-4 border rounded-lg font-mono text-sm max-h-[400px]"
        placeholder="Paste your HTML here..."
      />

      <div
        className="w-full min-h-[200px] p-4 border rounded-lg bg-white display-content display-content-large display-content-white"
        dangerouslySetInnerHTML={{
          __html:
            sanitizedContent ||
            "<i>Paste your <strong>HTML</strong> in the text box above to preview it here.</i>",
        }}
      />
    </>
  );
};

export default HTMLViewer;
