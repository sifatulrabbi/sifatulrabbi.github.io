import { foldLines } from "../src/modules/Dossier/letterFold";

describe("foldLines", () => {
  test("folds a short letter at the thirds of its sheet", () => {
    expect(
      foldLines({ scrolled: 0, viewHeight: 900, sheetHeight: 600 }),
    ).toEqual([0, 200, 400, 600]);
  });

  test("folds a tall letter at the thirds of the part in view", () => {
    expect(
      foldLines({ scrolled: 0, viewHeight: 600, sheetHeight: 1500 }),
    ).toEqual([0, 200, 400, 600]);
  });

  test("follows the scroll position", () => {
    expect(
      foldLines({ scrolled: 100, viewHeight: 600, sheetHeight: 1500 }),
    ).toEqual([100, 300, 500, 700]);
  });

  test("stops at the end of the sheet when the note below it is in view", () => {
    expect(
      foldLines({ scrolled: 1200, viewHeight: 600, sheetHeight: 1500 }),
    ).toEqual([1200, 1300, 1400, 1500]);
  });
});
