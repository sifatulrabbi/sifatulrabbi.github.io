import React from "react";
import { Link } from "react-router";
import { fieldNotes } from "@/content/dossier";
import { usePageMeta } from "@/hooks/usePageMeta";

const { title, text, back } = fieldNotes.notOnFile;

const NotOnFile: React.FC = () => {
  usePageMeta({ title: `${title} · Sifatul Rabbi` });

  return (
    <section className="sheet not-on-file">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/blogs" className="btn-ink">
        {back}
      </Link>
    </section>
  );
};

export default NotOnFile;
