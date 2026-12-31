import { themeClasses } from "../src/routeTheme";

describe("themeClasses", () => {
  test("a nested route adds to the theme of its layout", () => {
    expect(
      themeClasses([
        { handle: undefined },
        { handle: { theme: "desk" } },
        { handle: { theme: "field-notes" } },
      ]),
    ).toEqual(["desk", "field-notes"]);
  });

  test("routes without a theme add nothing", () => {
    expect(themeClasses([{ handle: undefined }, { handle: {} }])).toEqual([]);
  });
});
