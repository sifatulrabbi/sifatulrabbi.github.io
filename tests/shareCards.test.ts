import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { posts, type Post } from "../src/content/posts";
import { shareCardPath } from "../src/content/shareCards";

const publicFolder = join(__dirname, "../public");

describe("shareCardPath", () => {
  const post = { id: "home" } as Post;

  test("a post has its own card, and every other page shares the homepage's", () => {
    expect(shareCardPath()).toBe("/share-cards/home.jpg");
    expect(shareCardPath(post)).toBe("/share-cards/posts/home.jpg");
  });
});

// When one of these fails, run `bun run share-cards` and commit the result.
describe("the share cards on file", () => {
  test("each post has a card, and each card has a post", () => {
    const cards = readdirSync(join(publicFolder, "share-cards/posts"));
    expect(cards.map((file) => `/share-cards/posts/${file}`).sort()).toEqual(
      posts.map((post) => shareCardPath(post)).sort(),
    );
  });

  test.each([shareCardPath(), ...posts.map((post) => shareCardPath(post))])(
    "%s is there, and light enough to load quickly",
    (path) => {
      const { size } = statSync(join(publicFolder, path));
      expect(size).toBeGreaterThan(0);
      expect(size).toBeLessThan(300_000);
    },
  );
});
