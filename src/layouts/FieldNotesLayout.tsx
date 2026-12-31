import React from "react";
import { NavLink, Outlet } from "react-router";
import type { RouteHandle } from "@/routeTheme";
import "@/modules/Blogs/fieldNotes.css";

export const handle: RouteHandle = { theme: "field-notes" };

const divider = ({ isActive }: { isActive: boolean }) =>
  `divider${isActive ? " is-active" : ""}`;

const FieldNotesLayout: React.FC = () => {
  return (
    <>
      <nav className="dividers" aria-label="Parts of the file">
        <NavLink to="/" end className={divider}>
          Personal file
        </NavLink>
        <NavLink to="/blogs" className={divider}>
          Field notes
        </NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
};

export default FieldNotesLayout;
