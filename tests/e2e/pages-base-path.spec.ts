import { expect, test } from "./ready";

const chapterSlugs = new Set([
  "dawn-of-titans",
  "the-ancient-forest",
  "masters-of-the-sky",
  "river-of-armor",
  "into-the-depths",
  "the-king-of-the-cretaceous",
]);

test("chapter links retain the deployed base path across site routes", async ({
  page,
  baseURL,
}) => {
  const root = new URL(baseURL!.replace(/\/?$/, "/"));
  for (const route of ["archive", "about", "archive/sauropod"]) {
    await page.goto(new URL(route, root).toString(), {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("main h1")).toBeVisible();
    const links = await page.locator("a[href*='#']").evaluateAll(
      (nodes, slugs) =>
        nodes
          .map((node) => new URL((node as HTMLAnchorElement).href))
          .filter((url) => slugs.includes(url.hash.slice(1)))
          .map((url) => ({ pathname: url.pathname, hash: url.hash })),
      [...chapterSlugs],
    );
    expect(links.length).toBeGreaterThan(0);
    expect(links.every((link) => link.pathname === root.pathname)).toBe(true);
  }

  await page.goto(new URL("archive", root).toString());
  await page
    .getByRole("link", { name: /Explore Sauropod in Chapter 01/ })
    .click();
  await expect(page).toHaveURL(new URL("#dawn-of-titans", root).toString());
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const mobileLinks = await page
    .getByRole("navigation", { name: "Mobile chapters" })
    .getByRole("link")
    .evaluateAll((nodes) =>
      nodes.map((node) => new URL((node as HTMLAnchorElement).href).pathname),
    );
  expect(mobileLinks.every((pathname) => pathname === root.pathname)).toBe(
    true,
  );
});
