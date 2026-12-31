import {
  CircleQuestionMark,
  Code,
  FileText,
  Folder,
  Mail,
  Trash2,
} from "lucide-react";

export const ASCII_ART = `
███████╗ ██╗ ███████╗ █████╗ ████████╗██╗   ██╗ ██╗
██╔════╝ ██║ ██╔════╝██╔══██╗╚══██╔══╝██║   ██║ ██║
███████╗ ██║ █████╗  ███████║   ██║   ██║   ██║ ██║
╚════██║ ██║ ██╔══╝  ██╔══██║   ██║   ██║   ██║ ██║
███████║ ██║ ██║     ██║  ██║   ██║   ╚██████╔╝ ███████╗
╚══════╝ ╚═╝ ╚═╝     ╚═╝  ╚═╝   ╚═╝    ╚═════╝  ╚══════╝

██████╗   █████╗  ██████╗  ██████╗  ██╗
██╔══██╗ ██╔══██╗ ██╔══██╗ ██╔══██╗ ██║
██████╔╝ ███████║ ██████╔╝ ██████╔╝ ██║
██╔══██╗ ██╔══██║ ██╔══██╗ ██╔══██╗ ██║
██║  ██║ ██║  ██║ ██████╔╝ ██████╔╝ ██║
╚═╝  ╚═╝ ╚═╝  ╚═╝ ╚═════╝  ╚═════╝  ╚═╝
`.trim();

export type CommandButtonInfo = {
  id: string;
  command: string;
  label: string;
  icon: React.ReactNode;
  description: string;
};

export const AVAILABLE_COMMANDS: CommandButtonInfo[] = [
  {
    id: "experiences",
    command: "print experiences",
    label: "Experiences",
    icon: <Folder size="1em" />,
    description: "View my work experience",
  },
  {
    id: "projects",
    command: "print projects",
    label: "Projects",
    icon: <Code size="1em" />,
    description: "Browse my projects",
  },
  {
    id: "skills",
    command: "print skills",
    label: "Skills",
    icon: <FileText size="1em" />,
    description: "See my technical skills",
  },
  {
    id: "contact",
    command: "print contact",
    label: "Contact",
    icon: <Mail size="1em" />,
    description: "Get in touch",
  },
  {
    id: "help",
    command: "help",
    label: "Help",
    icon: <CircleQuestionMark size="1em" />,
    description: "Show all commands",
  },
  {
    id: "clear",
    command: "clear",
    label: "Clear",
    icon: <Trash2 size="1em" />,
    description: "Clear the terminal",
  },
];
