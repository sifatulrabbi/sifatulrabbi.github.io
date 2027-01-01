import { Link, Outlet } from "react-router";
import { ArrowUpLeft, Clock, Terminal } from "lucide-react";
import { useDhakaClock } from "@/modules/TerminalMode/hooks/useDhakaClock";
import { useFitViewport } from "@/modules/TerminalMode/hooks/useFitViewport";
import type { RouteHandle } from "@/routeTheme";
import "@/modules/TerminalMode/terminal.css";

export const handle: RouteHandle = { theme: "dark" };

function DhakaClock() {
  const time = useDhakaClock();

  return (
    <span className="shell-clock">
      <Clock size="1em" aria-hidden="true" />
      Dhaka <time>{time || "\u00a0"}</time>
    </span>
  );
}

export default function TerminalLayout() {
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
        <Outlet />
      </div>
    </main>
  );
}
