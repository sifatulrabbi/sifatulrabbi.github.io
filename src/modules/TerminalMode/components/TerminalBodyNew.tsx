import { memo, useEffect, useRef } from "react";
import DOMPurify from "dompurify";
import { CornerDownLeft } from "lucide-react";
import { useStore } from "zustand";
import { aboutMe, profile } from "@/content/profile";
import type { TerminalHistory } from "@/types";
import { ASCII_ART, AVAILABLE_COMMANDS } from "../data/aboutMe";
import { useCommandRecall } from "../hooks/useCommandRecall";
import { useFollowLog } from "../hooks/useFollowLog";
import type { TerminalSessionStore } from "../terminalSession";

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

type Props = {
  session: TerminalSessionStore;
};

export default function TerminalBody({ session }: Props) {
  const { runCommand, history, currentDir } = useStore(session);
  const input = useRef<HTMLInputElement>(null);
  const log = useFollowLog(history);
  const prompt = useCommandRecall(history);

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
  }, []);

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
          if (!prompt.command.trim()) return;
          prompt.edit("");
          input.current?.focus();
          runCommand(prompt.command);
        }}
      >
        <Prompt pwd={currentDir.pwd} />
        <input
          ref={input}
          id="terminal-command-input"
          aria-label="Terminal command"
          value={prompt.command}
          onChange={(event) => prompt.edit(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            if (event.key === "ArrowUp") prompt.older();
            else prompt.newer();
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
          <CornerDownLeft size="1em" aria-hidden="true" />
        </button>
      </form>
      <nav className="shell-shortcuts" aria-label="Quick commands">
        {AVAILABLE_COMMANDS.map(({ id, label, command, icon, description }) => (
          <button
            key={id}
            type="button"
            title={`${description} ($ ${command})`}
            onClick={() => {
              prompt.backToDraft();
              runCommand(command);
            }}
          >
            {icon}
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
