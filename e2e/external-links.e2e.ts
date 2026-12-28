import { expect, test, type Locator } from "@playwright/test";
import { sideProjects } from "../src/content/dossier";
import { stories } from "../src/content/stories";

async function expectVisibleLink(link: Locator, url: string) {
  await expect(link).toHaveAttribute("href", url);
  await expect(link).not.toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
}

test("a case links to its published source", async ({ page }) => {
  const linked = stories.filter((story) => story.link);
  expect(linked).not.toHaveLength(0);
  for (const { id, link } of linked) {
    await page.goto(`/#case-${id}`);
    await expectVisibleLink(
      page.locator(`#case-${id}`).getByRole("link", { name: link!.text }),
      link!.url,
    );
  }
});

test("side projects with a public repo link to it", async ({ page }) => {
  const linked = sideProjects.filter((project) => project.url);
  expect(linked).not.toHaveLength(0);
  await page.goto("/");
  for (const { title, url } of linked) {
    await expectVisibleLink(
      page.locator("#now").getByRole("link", { name: title, exact: true }),
      url!,
    );
  }
});
