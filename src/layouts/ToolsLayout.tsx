import React from "react";
import { Link, Outlet } from "react-router";
import { usePageMeta } from "@/hooks/usePageMeta";
import type { RouteHandle } from "@/routeTheme";

export const handle: RouteHandle = { theme: "light" };

const ToolsLayout: React.FC = () => {
  usePageMeta({ title: "Live apps · Sifatul Rabbi" });

  return (
    <>
      <nav className="z-[10] fixed top-0 left-0 right-0 flex items-center justify-between bg-white border-b border-gray-200 py-2 px-4">
        <Link to="/" className="text-lg font-bold">
          ← Back
        </Link>
      </nav>
      <main className="w-full flex flex-col gap-4 p-4 mt-[60px]">
        <Outlet />
      </main>
    </>
  );
};

export default ToolsLayout;
