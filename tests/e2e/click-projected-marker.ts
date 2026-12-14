import { expect, type Locator, type Page } from "@playwright/test";

/** Click the current projected position without waiting for an idle camera to stop. */
export async function clickProjectedMarker(page: Page, marker: Locator) {
  await expect(marker).toBeVisible();
  const box = await marker.boundingBox();
  expect(box).not.toBeNull();
  const x = box!.x + box!.width / 2;
  const y = box!.y + box!.height / 2;
  const id = await marker.getAttribute("data-hotspot");
  const hit = await page.evaluate(
    ({ x, y }) =>
      document
        .elementFromPoint(x, y)
        ?.closest("[data-hotspot]")
        ?.getAttribute("data-hotspot"),
    { x, y },
  );
  expect(hit).toBe(id);
  await page.mouse.click(x, y);
}
