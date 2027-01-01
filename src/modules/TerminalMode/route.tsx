import React, { useState } from "react";
import { useNavigate } from "react-router";
import { pageMeta } from "@/pageMeta";
import TerminalBody from "./components/TerminalBodyNew";
import Welcome from "./components/Welcome";
import { createTerminalSession } from "./terminalSession";

const about =
  "Sifatul Rabbi's personal file, read through a small shell. Commands such as ls, cd and cat open his experience, projects, skills and contact details.";

export const meta = () =>
  pageMeta({
    title: "Terminal · Sifatul Rabbi",
    description: about,
    path: "/terminal",
  });

/** Keeps the shell out of the page's HTML: a route with only a client loader renders in the browser. */
export const clientLoader = () => null;

export const HydrateFallback: React.FC = () => (
  <div className="shell-log">
    <Welcome
      about={`${about} It starts in the browser and needs JavaScript.`}
    />
  </div>
);

const TerminalRoute: React.FC = () => {
  const navigate = useNavigate();
  const [session] = useState(() =>
    createTerminalSession({
      exit: () => navigate("/"),
      reload: () => window.location.reload(),
    }),
  );

  return <TerminalBody session={session} />;
};

export default TerminalRoute;
