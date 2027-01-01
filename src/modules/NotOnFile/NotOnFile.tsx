import React from "react";
import { Link } from "react-router";
import { notOnFile } from "@/content/notOnFile";
import "./notOnFile.css";

const { title, text, toPersonalFile, toFieldNotes } = notOnFile;

const NotOnFile: React.FC = () => {
  return (
    <section className="sheet not-on-file">
      <h1>{title}</h1>
      <p>{text}</p>
      <div className="ways-back">
        <Link to="/" className="btn-ink">
          {toPersonalFile}
        </Link>
        <Link to="/blogs" className="btn-plain">
          {toFieldNotes}
        </Link>
      </div>
    </section>
  );
};

export default NotOnFile;
