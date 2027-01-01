import React from "react";
import { Link } from "react-router";
import NotOnFile from "./NotOnFile";
import "@/modules/Desk/desk.css";
import "@/modules/Blogs/fieldNotes.css";

/** The theme that `DeskLayout` and `FieldNotesLayout` give the page once it starts. */
export const fallbackTheme = "desk field-notes";

/**
 * The sheet in the frame of `FieldNotesLayout`, so nothing moves when the page
 * replaces it. One file serves every address, so neither tab can be the open one.
 */
const NotOnFileFallback: React.FC = () => (
  <>
    <nav className="dividers" aria-label="Parts of the file">
      <Link to="/" className="divider">
        Personal file
      </Link>
      <Link to="/blogs" className="divider">
        Field notes
      </Link>
    </nav>
    <main>
      <NotOnFile />
    </main>
  </>
);

export default NotOnFileFallback;
