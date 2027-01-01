/** What a reader sees at an address with nothing behind it. */
export const notOnFile = {
  title: "Not on file",
  text: "Nothing is filed at this address. Check it for a typo, or start again from one of these.",
  toPersonalFile: "Open the personal file",
  toFieldNotes: "See all field notes",
};

/** The browser title and description of that address. */
export const notOnFileMeta = {
  title: `${notOnFile.title} · Sifatul Rabbi`,
  description: notOnFile.text,
};
