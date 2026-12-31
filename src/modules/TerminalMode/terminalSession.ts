import { createStore, type StoreApi } from "zustand/vanilla";
import type { TerminalSession } from "@/types";
import { rootDirectory } from "./directories";
import { identifyCommand } from "./identifyCommand";

export type TerminalSessionStore = StoreApi<TerminalSession>;

type PageActions = {
  exit: () => void;
  reload: () => void;
};

export function createTerminalSession({
  exit,
  reload,
}: PageActions): TerminalSessionStore {
  return createStore<TerminalSession>()((set, get) => ({
    history: [],
    currentDir: rootDirectory,
    runCommand(typed) {
      const text = typed.trim();
      if (!text) return;
      const command = identifyCommand(text, {
        currentDir: get().currentDir,
        changeDir: (currentDir) => set({ currentDir }),
        clear: () => set({ history: [] }),
        exit,
        reload,
      });
      command.exec();
      if (command.cmd) {
        set(({ history }) => ({ history: [...history, command] }));
      }
    },
  }));
}
