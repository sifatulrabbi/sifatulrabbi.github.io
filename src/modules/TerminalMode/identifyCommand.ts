import type { FileEntry, TerminalHistory } from "@/types";
import {
  cat,
  cd,
  Clear,
  Echo,
  Exit,
  Help,
  InvalidCommand,
  ListExp,
  ListProjects,
  ls,
  PrintContact,
  PrintExperiences,
  PrintProjects,
  PrintSkills,
  Time,
} from "./terminalService";

export type CommandContext = {
  currentDir: FileEntry;
  changeDir: (dir: FileEntry) => void;
  clear: () => void;
  exit: () => void;
  reload: () => void;
};

export function identifyCommand(
  text: string,
  { currentDir, changeDir, clear, exit, reload }: CommandContext,
): TerminalHistory {
  const { pwd } = currentDir;

  switch (text.toLowerCase()) {
    case "print experiences":
      return new PrintExperiences(pwd);
    case "print projects":
      return new PrintProjects(pwd);
    case "print skills":
      return new PrintSkills(pwd);
    case "print contact":
      return new PrintContact(pwd);
  }

  switch (text.split(" ")[0].toLowerCase()) {
    case "ls":
    case "la":
    case "l":
      return new ls(text, pwd, currentDir);
    case "cd":
      return new cd(text, pwd, currentDir, changeDir);
    case "cat":
      return new cat(text, pwd, currentDir);
    case "clear":
      return new Clear(pwd, clear);
    case "help":
    case "h":
      return new Help(pwd);
    case "time":
      return new Time(text, pwd);
    case "echo":
      return new Echo(text, pwd);
    case "list_proj":
      return new ListProjects(text, pwd);
    case "list_exp":
      return new ListExp(text, pwd);
    case "exit":
      return new Exit(pwd, exit);
    case "reload":
      return new Exit(pwd, reload);
    default:
      return new InvalidCommand(text, pwd);
  }
}
