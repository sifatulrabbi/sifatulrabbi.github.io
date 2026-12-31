import { createTerminalSession } from "../src/modules/TerminalMode/terminalSession";

function start() {
  const actions = { exit: jest.fn(), reload: jest.fn() };
  const session = createTerminalSession(actions);
  return {
    ...actions,
    run: (text: string) => session.getState().runCommand(text),
    history: () => session.getState().history,
    last: () => session.getState().history.at(-1)!,
    folder: () => session.getState().currentDir.name,
  };
}

test("ls lists the current folder", () => {
  const terminal = start();
  terminal.run("ls");
  expect(terminal.history()).toHaveLength(1);
  expect(terminal.last()).toMatchObject({ cmd: "ls", exitCode: 0 });
  expect(terminal.last().output).toContain("Experiences/");
  expect(terminal.last().output).toContain("Projects/");
});

test("cd moves the session, and the entry keeps the folder it ran in", () => {
  const terminal = start();
  terminal.run("cd exp");
  expect(terminal.folder()).toBe("Experiences");
  expect(terminal.last()).toMatchObject({
    output: "Moved to Experiences",
    pwd: "Sifatul's Portfolio: ~",
  });
  terminal.run("ls");
  expect(terminal.last().pwd).toBe("Sifatul's Portfolio: ~/Experiences");
  expect(terminal.last().output).not.toContain("Projects/");
  terminal.run("cd ..");
  expect(terminal.folder()).toBe("");
});

test("cd to a missing folder fails and stays put", () => {
  const logged = jest.spyOn(console, "error").mockImplementation(() => {});
  const terminal = start();
  terminal.run("cd projects");
  terminal.run("cd nowhere");
  expect(terminal.last()).toMatchObject({
    exitCode: 1,
    output: '"nowhere" directory not found!',
  });
  expect(terminal.folder()).toBe("Projects");
  logged.mockRestore();
});

test("cat prints a file from the current folder", () => {
  const terminal = start();
  terminal.run("cat myrunner");
  expect(terminal.last().exitCode).toBe(1);
  terminal.run("cd projects");
  terminal.run("cat myrunner");
  expect(terminal.last().exitCode).toBe(0);
  expect(terminal.last().output).toContain("<strong>myrunner</strong>");
});

test("clear empties the history and keeps the folder", () => {
  const terminal = start();
  terminal.run("cd projects");
  terminal.run("Clear");
  expect(terminal.history()).toEqual([]);
  expect(terminal.folder()).toBe("Projects");
});

test("exit leaves the terminal without reloading", () => {
  const terminal = start();
  terminal.run("exit");
  expect(terminal.exit).toHaveBeenCalledTimes(1);
  expect(terminal.reload).not.toHaveBeenCalled();
  expect(terminal.last().output).toBe("Quitting terminal mode.");
});

test("reload reloads the page without leaving the terminal", () => {
  const terminal = start();
  terminal.run("reload");
  expect(terminal.reload).toHaveBeenCalledTimes(1);
  expect(terminal.exit).not.toHaveBeenCalled();
});

test("an unknown command is recorded as an error", () => {
  const terminal = start();
  terminal.run("sudo rm");
  expect(terminal.last()).toMatchObject({
    cmd: "sudo rm",
    exitCode: 1,
    output: "Command not available!",
  });
});

test.each([
  ["print experiences", "Work Experience"],
  ["print projects", "Projects"],
  ["print skills", "Technical Skills"],
  ["print contact", "Get In Touch"],
])("%s prints its section in any letter case", (text, heading) => {
  const terminal = start();
  terminal.run(text.toUpperCase());
  expect(terminal.last()).toMatchObject({ cmd: text, exitCode: 0 });
  expect(terminal.last().output).toMatch(new RegExp(`<h2[^>]*>\\s*${heading}`));
});

test.each(["print", "print resume", "print skills now"])(
  "%s is not a print command",
  (text) => {
    const terminal = start();
    terminal.run(text);
    expect(terminal.last().output).toBe("Command not available!");
  },
);

test("text is trimmed, and blank text runs nothing", () => {
  const terminal = start();
  terminal.run("   ");
  expect(terminal.history()).toEqual([]);
  terminal.run("  echo hi  ");
  expect(terminal.last()).toMatchObject({ cmd: "echo hi", output: "hi" });
});

test("each session starts clean", () => {
  start().run("cd projects");
  const next = start();
  expect(next.history()).toEqual([]);
  expect(next.folder()).toBe("");
});
