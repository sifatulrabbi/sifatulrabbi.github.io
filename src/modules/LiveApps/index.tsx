import React from "react";
import { Link } from "react-router";

const tools = [
  {
    path: "html-viewer",
    name: "HTML viewer",
    text: "Paste HTML and see how it looks on a page.",
  },
  {
    path: "html-to-markdown",
    name: "HTML to Markdown",
    text: "Paste HTML and copy it out as Markdown.",
  },
];

const LiveAppsPage: React.FC = () => (
  <>
    <h1 className="text-lg font-bold">Live apps</h1>
    <p>Two small tools that run in your browser.</p>
    <ul className="border rounded-lg bg-white divide-y">
      {tools.map((tool) => (
        <li key={tool.path} className="p-4">
          <Link
            to={tool.path}
            className="font-bold text-blue-600 underline underline-offset-4"
          >
            {tool.name}
          </Link>
          <p className="text-sm mt-1">{tool.text}</p>
        </li>
      ))}
    </ul>
  </>
);

export default LiveAppsPage;
