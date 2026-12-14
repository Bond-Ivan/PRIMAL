import { expect, test } from "./ready";

test("routes, assets and settings render without console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('[data-layer="valley-base"] img')).toHaveAttribute(
    "src",
    /s01-dawn-titans-base\.png/,
  );
  await page.getByRole("button", { name: "Open settings" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await page.goto("/archive", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: /Prehistoric Archive/i }),
  ).toBeVisible();
  await page.goto("/archive/tyrannosaurus-rex", {
    waitUntil: "domcontentloaded",
  });
  await expect(
    page.getByRole("heading", { name: "tyrannosaurus rex" }),
  ).toBeVisible();
  await page.goto("/about", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: /the world before us/i }),
  ).toBeVisible();
  await page.goto("/unknown", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("This path has vanished")).toBeVisible();
  expect(errors).toEqual([]);
});
