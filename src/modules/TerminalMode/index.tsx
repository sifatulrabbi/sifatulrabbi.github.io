import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { FiArrowUpLeft, FiClock, FiTerminal } from "react-icons/fi";
import TerminalBody from "./components/TerminalBodyNew";
import "./terminal.css";

const dhakaTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  timeStyle: "medium",
});

function DhakaClock() {
  const [time, setTime] = useState(() => dhakaTime.format());
  useEffect(() => {
    const interval = setInterval(() => setTime(dhakaTime.format()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="shell-clock">
      <FiClock aria-hidden="true" />
      Dhaka <time>{time}</time>
    </span>
  );
}

export default function TerminalModePage() {
  const terminal = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const el = terminal.current;
    if (!viewport || !el) return;

    const fitViewport = () => {
      if (viewport.scale !== 1) return;
      el.style.height = `${viewport.height}px`;
      el.style.top = `${viewport.offsetTop}px`;
    };

    fitViewport();
    viewport.addEventListener("resize", fitViewport);
    viewport.addEventListener("scroll", fitViewport);
    return () => {
      viewport.removeEventListener("resize", fitViewport);
      viewport.removeEventListener("scroll", fitViewport);
    };
  }, []);

  return (
    <main className="terminal" ref={terminal}>
      <div className="shell">
        <header className="shell-bar">
          <span className="shell-host">
            <FiTerminal aria-hidden="true" />
            sifatul@dhaka
          </span>
          <DhakaClock />
          <Link to="/">
            <FiArrowUpLeft aria-hidden="true" />
            Dossier
          </Link>
        </header>
        <TerminalBody />
      </div>
    </main>
  );
}
