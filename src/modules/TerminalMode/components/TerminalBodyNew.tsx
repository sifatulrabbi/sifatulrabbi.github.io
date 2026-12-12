import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiCornerDownLeft } from "react-icons/fi";
import DOMPurify from "dompurify";
import { aboutMe, profile } from "@/content/profile";
import type { TerminalHistory } from "@/types";
import { useTerminalMode } from "../context/terminalModeContext";
import { ASCII_ART, AVAILABLE_COMMANDS } from "../data/aboutMe";

function Prompt({ pwd }: { pwd: string }) {
  return (
    <span className="shell-path">
      {pwd.slice(pwd.indexOf("~"))} <b>$</b>
    </span>
  );
}

function Welcome() {
  return (
    <div className="shell-welcome">
      <h1 aria-label={profile.name}>
        <span aria-hidden="true">{ASCII_ART}</span>
      </h1>
      <div className="shell-intro">
        <p className="shell-role">
          <strong>{profile.hero.title}</strong>
          <span>{profile.hero.focus}</span>
        </p>
        <p>{aboutMe(new Date())}</p>
        <p className="shell-availability">{profile.availability}</p>
      </div>
    </div>
  );
}

const Result = memo(function Result({ entry }: { entry: TerminalHistory }) {
  return (
    <article className="shell-entry">
      <p className="shell-command">
        <Prompt pwd={entry.pwd} /> {entry.cmd}
      </p>
      <div
        className={entry.exitCode ? "shell-error" : "shell-output"}
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(entry.output, { ADD_ATTR: ["target"] }),
        }}
      />
    </article>
  );
});

export default function TerminalBody() {
  const { runCommand, history, currentDir } = useTerminalMode();
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [recall, setRecall] = useState(0);
  const command = history[history.length - recall]?.cmd ?? draft;

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
  }, []);

  useLayoutEffect(() => {
    const pane = log.current;
    if (!pane) return;
    const latest = pane.lastElementChild;
    if (!(latest instanceof HTMLElement)) return;
    pane.scrollTop = latest.offsetTop;
    if (!history.length) return;

    let previousHeight = pane.clientHeight;
    const observer = new ResizeObserver(() => {
      const wasAtBottom =
        pane.scrollTop + previousHeight >= pane.scrollHeight - 1;
      if (wasAtBottom) pane.scrollTop = latest.offsetTop;
      previousHeight = pane.clientHeight;
    });
    observer.observe(pane);
    return () => observer.disconnect();
  }, [history]);

  function run(text: string, fromPrompt = false) {
    if (!text.trim()) return;
    if (fromPrompt) {
      setDraft("");
      input.current?.focus();
    }
    setRecall(0);
    runCommand(text.trim());
  }

  return (
    <>
      <div
        className="shell-log"
        ref={log}
        role="log"
        aria-label="Terminal history"
        tabIndex={0}
      >
        <Welcome />
        {history.map((entry, i) => (
          <Result key={i} entry={entry} />
        ))}
      </div>
      <form
        className="shell-input"
        onSubmit={(event) => {
          event.preventDefault();
          run(command, true);
        }}
      >
        <Prompt pwd={currentDir.pwd} />
        <input
          ref={input}
          id="terminal-command-input"
          aria-label="Terminal command"
          value={command}
          onChange={(event) => {
            setRecall(0);
            setDraft(event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            const step = event.key === "ArrowUp" ? 1 : -1;
            setRecall(Math.max(0, Math.min(history.length, recall + step)));
          }}
          maxLength={200}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          placeholder={
            currentDir.parent ? "Try ls or cat" : "Type a command or try help"
          }
        />
        <button type="submit" aria-label="Run command">
          <FiCornerDownLeft aria-hidden="true" />
        </button>
      </form>
      <nav className="shell-shortcuts" aria-label="Quick commands">
        {AVAILABLE_COMMANDS.map(({ id, label, command, icon, description }) => (
          <button
            key={id}
            type="button"
            title={`${description} ($ ${command})`}
            onClick={() => run(command)}
          >
            {icon}
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
