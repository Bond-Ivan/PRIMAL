import { Component, type ErrorInfo, type ReactNode } from "react";
import { translate } from "../i18n";

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("PRIMAL runtime error", error, info);
  }
  render() {
    if (this.state.failed)
      return (
        <main
          style={{
            minHeight: "100vh",
            padding: "8rem 2rem",
            background: "#091a18",
            color: "#f4eee0",
          }}
        >
          <h1>PRIMAL</h1>
          <p>
            {translate(
              "The expedition could not be displayed. Please reload the page.",
            )}
          </p>
          <a href={import.meta.env.BASE_URL} style={{ color: "#c9a96c" }}>
            {translate("Return home")}
          </a>
        </main>
      );
    return this.props.children;
  }
}
