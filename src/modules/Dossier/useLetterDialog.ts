import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
import type { Reference } from "@/content/references";
import { creaseAtFolds, foldInThirds } from "./letterFold";
import { addressWithoutLetter, letterFromHash, letterHash } from "./letters";

export type OpenLetter = (
  reference: Reference,
  opener: HTMLElement | null,
) => void;

type Opened = { reference: Reference; at: number };

/**
 * Opens a letter from a link or from the address, and folds it away again.
 * While a letter is open the address names it. Closing puts the address and
 * the focus back where they were.
 */
export function useLetterDialog() {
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

  const requestClose = () => {
    if (dialog.current?.open) setClosing(true);
  };

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!opened || !el || el.open || !scroller.current || !fold.current) return;
    returnTo.current = addressWithoutLetter(window.location);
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

  const onCancel = (e: SyntheticEvent) => {
    e.preventDefault();
    requestClose();
  };

  const onClose = () => {
    setClosing(false);
    history.replaceState(history.state, "", returnTo.current);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  };

  const onBackdropClick = (e: MouseEvent) => {
    if (e.target === e.currentTarget) requestClose();
  };

  return {
    opened,
    closing,
    open,
    requestClose,
    scroller,
    fold,
    dialogProps: { ref: dialog, onCancel, onClose, onClick: onBackdropClick },
  };
}
