import { caseFromHash, caseStep } from "../src/modules/Dossier/useCaseTabs";

describe("caseFromHash", () => {
  test("opens the case the hash names", () => {
    expect(caseFromHash("#case-c")).toBe("c");
  });

  test.each([[""], ["#record"], ["#case-z"]])(
    "falls back to the first case for %j",
    (hash) => {
      expect(caseFromHash(hash)).toBe("a");
    },
  );
});

describe("caseStep", () => {
  test.each([
    ["a", "ArrowDown", "b"],
    ["a", "ArrowRight", "b"],
    ["d", "ArrowDown", "a"],
    ["a", "ArrowUp", "d"],
    ["c", "ArrowLeft", "b"],
    ["c", "Home", "a"],
    ["b", "End", "d"],
  ] as const)("from %s, %s moves to %s", (from, key, to) => {
    expect(caseStep(from, key)).toBe(to);
  });

  test("other keys do not move", () => {
    expect(caseStep("b", "Enter")).toBeUndefined();
  });
});
