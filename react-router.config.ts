import type { Config } from "@react-router/dev/config";
import { postPath, posts } from "./src/content/posts";

export default {
  appDirectory: "src",
  // The build empties this folder first. Never point it at `dist/`, which nginx serves live.
  buildDirectory: process.env.BUILD_DIRECTORY ?? "build",
  ssr: false,
  prerender: ({ getStaticPaths }) => [
    ...getStaticPaths(),
    ...posts.map(postPath),
  ],
} satisfies Config;
