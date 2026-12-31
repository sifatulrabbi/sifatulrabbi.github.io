import React from "react";
import { Outlet } from "react-router";
import { useStartAtTop } from "@/hooks/useStartAtTop";
import type { RouteHandle } from "@/routeTheme";
import "@/modules/Desk/desk.css";

export const handle: RouteHandle = { theme: "desk" };

/** What the homepage and the blog share. Each brings its own tabs and `<main>`. */
const DeskLayout: React.FC = () => {
  useStartAtTop();
  return <Outlet />;
};

export default DeskLayout;
