import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PreferencesProvider } from "../features/preferences";
import { SiteLayout } from "../layouts/SiteLayout";
import { NotFoundPage } from "../pages/NotFoundPage";
import { ErrorBoundary } from "./ErrorBoundary";
import { LocaleRuntime } from "../i18n/LocaleRuntime";

const ExpeditionPage = lazy(() =>
  import("../pages/ExpeditionPage").then(({ ExpeditionPage }) => ({
    default: ExpeditionPage,
  })),
);
const ArchivePage = lazy(() =>
  import("../archive/Archive").then(({ ArchivePage }) => ({
    default: ArchivePage,
  })),
);
const SpeciesPage = lazy(() =>
  import("../pages/SpeciesPage").then(({ SpeciesPage }) => ({
    default: SpeciesPage,
  })),
);
const AboutPage = lazy(() =>
  import("../pages/AboutExperience").then(({ AboutExperience }) => ({
    default: AboutExperience,
  })),
);

export function App() {
  return (
    <ErrorBoundary>
      <PreferencesProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <LocaleRuntime />
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<ExpeditionPage />} />
              <Route path="/archive" element={<ArchivePage />} />
              <Route path="/archive/:slug" element={<SpeciesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </PreferencesProvider>
    </ErrorBoundary>
  );
}
