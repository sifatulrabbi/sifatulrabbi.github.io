import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Config } from "@react-router/dev/config";
import { postPath, posts } from "./src/content/posts";
import { sitemap } from "./src/sitemap";

/** The pages this build writes. `prerender` fills it in, and the sitemap lists the same ones. */
let pages: string[] = [];

export default {
  appDirectory: "src",
  // The build empties this folder first. Never point it at `dist/`, which nginx serves live.
  buildDirectory: process.env.BUILD_DIRECTORY ?? "build",
  ssr: false,
  prerender: ({ getStaticPaths }) =>
    (pages = [...getStaticPaths(), ...posts.map(postPath)]),
  buildEnd: ({ reactRouterConfig }) =>
    writeFile(
      join(reactRouterConfig.buildDirectory, "client/sitemap.xml"),
      sitemap(pages, posts),
    ),
} satisfies Config;
