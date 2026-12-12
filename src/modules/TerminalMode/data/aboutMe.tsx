import {
  FiFolder,
  FiFileText,
  FiMail,
  FiCode,
  FiHelpCircle,
  FiTrash2,
} from "react-icons/fi";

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
    icon: <FiFolder />,
    description: "View my work experience",
  },
  {
    id: "projects",
    command: "print projects",
    label: "Projects",
    icon: <FiCode />,
    description: "Browse my projects",
  },
  {
    id: "skills",
    command: "print skills",
    label: "Skills",
    icon: <FiFileText />,
    description: "See my technical skills",
  },
  {
    id: "contact",
    command: "print contact",
    label: "Contact",
    icon: <FiMail />,
    description: "Get in touch",
  },
  {
    id: "help",
    command: "help",
    label: "Help",
    icon: <FiHelpCircle />,
    description: "Show all commands",
  },
  {
    id: "clear",
    command: "clear",
    label: "Clear",
    icon: <FiTrash2 />,
    description: "Clear the terminal",
  },
];
