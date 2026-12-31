import { useState } from "react";
import type { TerminalHistory } from "@/types";

/** What the prompt shows: the unfinished draft, or an earlier command. */
export function useCommandRecall(history: TerminalHistory[]) {
  const [draft, setDraft] = useState("");
  const [stepsBack, setStepsBack] = useState(0);

  return {
    command: history[history.length - stepsBack]?.cmd ?? draft,
    edit(text: string) {
      setStepsBack(0);
      setDraft(text);
    },
    older: () => setStepsBack(Math.min(history.length, stepsBack + 1)),
    newer: () => setStepsBack(Math.max(0, stepsBack - 1)),
    backToDraft: () => setStepsBack(0),
  };
}
