const site = "https://sifatulrabbi.com";

/**
 * The one full address of a page or file, from its path: no `www`, and no slash
 * at the end except on the homepage.
 */
export function canonicalUrl(path: string): string {
  return site + (path.replace(/\/+$/, "") || "/");
}
