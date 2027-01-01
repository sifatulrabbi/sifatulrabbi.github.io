import { canonicalUrl } from "../src/canonicalUrl";

test.each([
  ["/", "https://sifatulrabbi.com/"],
  ["/blogs", "https://sifatulrabbi.com/blogs"],
  ["/blogs/", "https://sifatulrabbi.com/blogs"],
  ["/live-apps/html-viewer", "https://sifatulrabbi.com/live-apps/html-viewer"],
  ["/share-cards/home.jpg", "https://sifatulrabbi.com/share-cards/home.jpg"],
])("%s is known as %s", (path, url) => {
  expect(canonicalUrl(path)).toBe(url);
});
