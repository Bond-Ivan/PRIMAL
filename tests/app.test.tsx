import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { App } from "../src/app/App";

// JSDOM never fetches or decodes image bytes. Real decoding is covered in
// dawn-loading.spec.ts, including delayed frames and failed requests.
beforeAll(() => {
  HTMLImageElement.prototype.decode = async () => {};
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.history.replaceState({}, "", "/");
});

// The app registers ScrollTrigger; stop its sync interval before JSDOM teardown.
afterAll(() => ScrollTrigger.disable(true));

it("renders the expedition and opens working settings", async () => {
  window.history.replaceState({}, "", "/");
  render(<App />);
  expect(
    await screen.findByRole(
      "region",
      { name: "Dawn of Titans" },
      { timeout: 5000 },
    ),
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "BeforeHumanity.",
  );
  fireEvent.click(screen.getByRole("button", { name: "Open settings" }));
  expect(
    screen.getByRole("dialog", { name: "Expedition settings" }),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
});

it("opens Field Note in static motion mode and restores focus", async () => {
  window.history.replaceState({}, "", "/");
  localStorage.setItem(
    "primal-preferences",
    JSON.stringify({ motionEnabled: false }),
  );
  render(<App />);
  const trigger = await screen.findByRole("button", { name: /field note/i });
  trigger.focus();
  fireEvent.click(trigger);
  expect(
    screen.getByRole("dialog", { name: "Field Note" }),
  ).toBeInTheDocument();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

it("shows a useful 404 for an unknown route", () => {
  window.history.replaceState({}, "", "/no-such-path");
  render(<App />);
  expect(screen.getByText("This path has vanished")).toBeInTheDocument();
});
