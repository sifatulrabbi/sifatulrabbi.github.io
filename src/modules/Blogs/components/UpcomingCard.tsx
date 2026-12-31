import React from "react";
import { fieldNotes } from "@/content/dossier";

const UpcomingCard: React.FC = () => (
  <aside className="index-card upcoming" aria-labelledby="upcoming-title">
    <h2 id="upcoming-title">Likely next topics</h2>
    <ul>
      {fieldNotes.topics.map((topic) => (
        <li key={topic}>{topic}</li>
      ))}
    </ul>
    <p className="pen">{fieldNotes.note}</p>
  </aside>
);

export default UpcomingCard;
