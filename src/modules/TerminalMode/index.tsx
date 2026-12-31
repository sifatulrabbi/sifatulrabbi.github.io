import { Link } from "react-router";
import { ArrowUpLeft, Clock, Terminal } from "lucide-react";
import TerminalBody from "./components/TerminalBodyNew";
import { useDhakaClock } from "./hooks/useDhakaClock";
import { useFitViewport } from "./hooks/useFitViewport";
import type { TerminalSessionStore } from "./terminalSession";
import "./terminal.css";

function DhakaClock() {
  const time = useDhakaClock();

  return (
    <span className="shell-clock">
      <Clock size="1em" aria-hidden="true" />
      Dhaka <time>{time}</time>
    </span>
  );
}

type Props = {
  session: TerminalSessionStore;
};

export default function TerminalModePage({ session }: Props) {
  const terminal = useFitViewport<HTMLElement>();

  return (
    <main className="terminal" ref={terminal}>
      <div className="shell">
        <header className="shell-bar">
          <span className="shell-host">
            <Terminal size="1em" aria-hidden="true" />
            sifatul@dhaka
          </span>
          <DhakaClock />
          <Link to="/">
            <ArrowUpLeft size="1em" aria-hidden="true" />
            Dossier
          </Link>
        </header>
        <TerminalBody session={session} />
      </div>
    </main>
  );
}
