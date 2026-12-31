import React from "react";
import { NavLink, Outlet } from "react-router";
import { useStartAtTop } from "@/hooks/useStartAtTop";
import { useDesk } from "@/modules/Desk/useDesk";
import "@/modules/Blogs/fieldNotes.css";

const divider = ({ isActive }: { isActive: boolean }) =>
  `divider${isActive ? " is-active" : ""}`;

const FieldNotesLayout: React.FC = () => {
  useDesk("field-notes");
  useStartAtTop();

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
