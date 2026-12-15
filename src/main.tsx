import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { localeReady } from "./i18n";
import "./styles/global.scss";

// Static hosts redirect directory routes to a trailing slash. Keep the
// browser address in the same form used by the app's route metadata.
const pathname = window.location.pathname;
if (
  pathname.startsWith(import.meta.env.BASE_URL) &&
  pathname !== import.meta.env.BASE_URL &&
  pathname.endsWith("/")
)
  window.history.replaceState(
    window.history.state,
    "",
    `${pathname.slice(0, -1)}${window.location.search}${window.location.hash}`,
  );

void localeReady.then(() =>
  createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  ),
);
