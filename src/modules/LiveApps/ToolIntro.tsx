import React from "react";
import type { Tool } from "./tools";

/** In the page's HTML before the tool starts, and above the tool after. */
const ToolIntro: React.FC<{ tool: Tool }> = ({ tool }) => (
  <header>
    <h1 className="text-lg font-bold">{tool.name}</h1>
    <p>{tool.text}</p>
  </header>
);

export default ToolIntro;
