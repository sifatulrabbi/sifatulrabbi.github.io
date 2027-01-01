import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const build = resolve(import.meta.dirname, "../.e2e/build/client");

/** The address of every HTML page in the build, so a new page is checked too. */
export const builtPages = () =>
  readdirSync(build, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith("index.html"))
    .map((file) => join("/", dirname(file)));
