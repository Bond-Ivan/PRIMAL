import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { translate } from "../i18n";

export function ExpeditionLoader({ failed = false }: { failed?: boolean }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    // Offer a way out on a stalled connection, never reveal an unfinished scene.
    const timer = window.setTimeout(() => setSlow(true), 15000);
    return () => clearTimeout(timer);
  }, []);
  useLayoutEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;
    const previous = root.inert;
    root.inert = true;
    return () => {
      root.inert = previous;
    };
  }, []);
  return createPortal(
    <div className="expedition-loader" data-lenis-prevent>
      <strong>PRIMAL</strong>
      <span role="status">
        {failed
          ? translate(
              "The expedition could not be displayed. Please reload the page.",
            )
          : translate("Preparing expedition")}
      </span>
      {(failed || slow) && (
        <button onClick={() => window.location.reload()}>
          {translate("Reload page")}
        </button>
      )}
    </div>,
    document.body,
  );
}
