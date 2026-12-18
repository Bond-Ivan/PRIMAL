import { test as base, type Page } from "@playwright/test";

export * from "@playwright/test";

// The expedition route is code-split. Waiting for DOMContentLoaded alone can
// race its chunk and make a scene test inspect an unmounted page.
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);
    page.goto = async (...args: Parameters<Page["goto"]>) => {
      const response = await goto(...args);
      if (new URL(page.url()).pathname === "/") {
        await page.locator("#dawn-of-titans").waitFor({ state: "attached" });
        await page.locator(".expedition-loader").waitFor({ state: "detached" });
      }
      return response;
    };
    const reload = page.reload.bind(page);
    page.reload = async (...args: Parameters<Page["reload"]>) => {
      const response = await reload(...args);
      if (new URL(page.url()).pathname === "/") {
        await page.locator("#dawn-of-titans").waitFor({ state: "attached" });
        await page.locator(".expedition-loader").waitFor({ state: "detached" });
      }
      return response;
    };
    // Playwright's fixture callback is named `use`; it is not a React hook.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    await use(page);
  },
});
