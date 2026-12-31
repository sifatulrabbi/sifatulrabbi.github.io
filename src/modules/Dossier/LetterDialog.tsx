import React, { createContext, useContext } from "react";
import { shortNotes } from "@/content/notes";
import {
  attribution,
  type QuoteOnFile,
  type Reference,
} from "@/content/references";
import { Letter } from "./Letter";
import { letterHash } from "./letters";
import { Quoted } from "./parts";
import { typographic } from "./text";
import { useLetterDialog, type OpenLetter } from "./useLetterDialog";

const OpenLetterContext = createContext<OpenLetter>(() => {});

export const LetterLink: React.FC<{
  reference: Reference;
  className?: string;
  label?: string;
  children: React.ReactNode;
}> = ({ reference, className, label, children }) => {
  const open = useContext(OpenLetterContext);
  return (
    <a
      href={letterHash(reference)}
      className={className}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        open(reference, e.currentTarget);
      }}
    >
      {children}
    </a>
  );
};

export const LetterQuote: React.FC<{
  quote: QuoteOnFile;
  className: string;
  pinned?: boolean;
}> = ({ quote, className, pinned }) => (
  <figure className={`letter-quote ${className}`}>
    {pinned && <span className="pin" aria-hidden="true"></span>}
    <blockquote>
      <p>
        <Quoted text={quote.text} emphasis={quote.emphasis} />
      </p>
    </blockquote>
    <figcaption>{typographic(attribution(quote.reference))}</figcaption>
    <LetterLink
      reference={quote.reference}
      className="quote-open"
      label={`Read the full letter from ${typographic(quote.reference.name)}`}
    >
      Read the full letter <span aria-hidden="true">→</span>
    </LetterLink>
  </figure>
);

const Flap: React.FC<{ reference: Reference; side: "top" | "bottom" }> = ({
  reference,
  side,
}) => (
  <div className={`fold-flap fold-${side}`} aria-hidden="true" inert>
    <Letter reference={reference} className="flap-face" />
    <div className="flap-back"></div>
  </div>
);

export const LetterDialog: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { opened, closing, open, requestClose, scroller, fold, dialogProps } =
    useLetterDialog();
  const reference = opened?.reference;

  return (
    <OpenLetterContext.Provider value={open}>
      {children}
      <dialog
        {...dialogProps}
        className={`letter-dialog${closing ? " is-closing" : ""}`}
        aria-label={
          reference ? `Letter from ${typographic(reference.name)}` : undefined
        }
      >
        <div className="letter-bar">
          <button type="button" className="letter-close" onClick={requestClose}>
            Close <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="letter-scroll" ref={scroller}>
          <div className="letter-fold" ref={fold}>
            {reference && (
              <React.Fragment key={opened.at}>
                <Letter reference={reference} className="fold-sheet" />
                <Flap reference={reference} side="top" />
                <Flap reference={reference} side="bottom" />
              </React.Fragment>
            )}
          </div>
          <p className="pen letter-note">{shortNotes.lettersExcerpted}</p>
        </div>
      </dialog>
    </OpenLetterContext.Provider>
  );
};
