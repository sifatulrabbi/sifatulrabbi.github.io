import { evrard, paul, references } from "../src/content/references";
import {
  addressWithoutLetter,
  letterFromHash,
  letterHash,
} from "../src/modules/Dossier/letters";

describe("letter hashes", () => {
  test("each letter is addressed by its author's first name", () => {
    expect(letterHash(evrard)).toBe("#letter-evrard");
    expect(letterHash(paul)).toBe("#letter-paul");
  });

  test("every letter has its own hash", () => {
    const hashes = references.map(letterHash);
    expect(new Set(hashes).size).toBe(references.length);
  });

  test("a hash finds its letter", () => {
    expect(letterFromHash("#letter-evrard")).toBe(evrard);
    expect(letterFromHash("#letter-paul")).toBe(paul);
  });

  test.each(["", "#", "#case-c", "#references", "#letter-", "#letter-nobody"])(
    "%j is not a letter",
    (hash) => {
      expect(letterFromHash(hash)).toBeUndefined();
    },
  );
});

describe("addressWithoutLetter", () => {
  test.each([
    ["/", "", "#letter-paul", "/"],
    ["/", "?from=mail", "#letter-evrard", "/?from=mail"],
    ["/", "", "#case-c", "/#case-c"],
    ["/", "?from=mail", "#letter-nobody", "/?from=mail#letter-nobody"],
    ["/", "", "", "/"],
  ])("%s%s%s goes back to %s", (pathname, search, hash, address) => {
    expect(addressWithoutLetter({ pathname, search, hash })).toBe(address);
  });
});
