import type { Config } from "@react-router/dev/config";
import { postPath, posts } from "./src/content/posts";

export default {
  appDirectory: "src",
  // The build empties this folder first, and nginx serves `build/` live, so
  // `bun run deploy` builds elsewhere and moves the result in.
  buildDirectory: process.env.BUILD_DIRECTORY ?? "build",
  ssr: false,
  prerender: ({ getStaticPaths }) => [
    ...getStaticPaths(),
    ...posts.map(postPath),
  ],
} satisfies Config;
