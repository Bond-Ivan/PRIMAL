import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { localeReady } from "./i18n";
import "./styles/global.scss";

void localeReady.then(() =>
  createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  ),
);
