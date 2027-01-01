import React from "react";
import { Link } from "react-router";
import { about, htmlViewer, markdownConverter } from "./tools";

const tools = [htmlViewer, markdownConverter];

const LiveAppsPage: React.FC = () => (
  <>
    <h1 className="text-lg font-bold">Live apps</h1>
    <p>{about}</p>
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
