import React from "react";
import type { ContentsEntry } from "../renderPost";

type ContentsProps = { entries: readonly ContentsEntry[] };

const Entries: React.FC<ContentsProps> = ({ entries }) => (
  <ol>
    {entries.map(({ id, text, level }) => (
      <li key={id} className={level > 2 ? "is-subsection" : undefined}>
        <a href={`#${id}`}>{text}</a>
      </li>
    ))}
  </ol>
);

/** Beside the sheet, on screens with room for it. */
export const ContentsCard: React.FC<ContentsProps> = ({ entries }) => (
  <nav className="index-card contents-card" aria-label="Contents">
    <p>Contents</p>
    <Entries entries={entries} />
  </nav>
);

/** Folded above the text, on screens without. */
export const FoldedContents: React.FC<ContentsProps> = ({ entries }) => (
  <nav className="contents-fold" aria-label="Contents">
    <details>
      <summary>Contents</summary>
      <Entries entries={entries} />
    </details>
  </nav>
);
