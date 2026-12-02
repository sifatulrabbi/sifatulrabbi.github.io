import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { shortNotes } from "@/content/notes";
import {
  attribution,
  type QuoteOnFile,
  type Reference,
} from "@/content/references";
import { Letter } from "./Letter";
import { letterFromHash, letterHash } from "./letters";
import { Quoted } from "./parts";
import { typographic } from "./text";

type OpenLetter = (reference: Reference, opener: HTMLElement | null) => void;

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

type Opened = { reference: Reference; at: number };

function foldInThirds(fold: HTMLElement, scroller: HTMLElement) {
  const sheet = fold.querySelector<HTMLElement>(".fold-sheet");
  const top = scroller.scrollTop;
  const visible = Math.min(
    scroller.clientHeight,
    (sheet?.offsetHeight ?? 0) - top,
  );
  [0, 1, 2, 3].forEach((n) =>
    fold.style.setProperty(`--t${n}`, `${top + (visible * n) / 3}px`),
  );
}

function creaseAtFolds(fold: HTMLElement) {
  for (const n of [1, 2]) {
    const line = fold.style.getPropertyValue(`--t${n}`);
    fold.style.setProperty(`--crease${n}`, line);
  }
}

function withoutLetterHash(): string {
  const hash = letterFromHash(window.location.hash) ? "" : window.location.hash;
  return `${window.location.pathname}${window.location.search}${hash}`;
}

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
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const fold = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const returnTo = useRef("");
  const [opened, setOpened] = useState<Opened | null>(null);
  const [closing, setClosing] = useState(false);

  const open = useCallback<OpenLetter>((reference, from) => {
    if (dialog.current?.open) return;
    opener.current = from;
    setClosing(false);
    setOpened({ reference, at: performance.now() });
  }, []);

  const requestClose = useCallback(() => {
    if (dialog.current?.open) setClosing(true);
  }, []);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!opened || !el || el.open || !scroller.current || !fold.current) return;
    returnTo.current = withoutLetterHash();
    el.showModal();
    scroller.current.scrollTop = 0;
    foldInThirds(fold.current, scroller.current);
    creaseAtFolds(fold.current);
    history.replaceState(history.state, "", letterHash(opened.reference));
  }, [opened]);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!closing || !el || !fold.current || !scroller.current) return;
    foldInThirds(fold.current, scroller.current);
    let current = true;
    Promise.allSettled(
      el.getAnimations({ subtree: true }).map((a) => a.finished),
    ).then(() => {
      if (current && el.open) el.close();
    });
    return () => {
      current = false;
    };
  }, [closing]);

  useEffect(() => {
    const fromHash = () => {
      const reference = letterFromHash(window.location.hash);
      if (reference) open(reference, null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [open]);

  const onClose = () => {
    setClosing(false);
    history.replaceState(history.state, "", returnTo.current);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  };

  const reference = opened?.reference;

  return (
    <OpenLetterContext.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className={`letter-dialog${closing ? " is-closing" : ""}`}
        aria-label={
          reference ? `Letter from ${typographic(reference.name)}` : undefined
        }
        onCancel={(e) => {
          e.preventDefault();
          requestClose();
        }}
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) requestClose();
        }}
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
