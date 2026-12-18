import { ExpeditionLoader } from "../components/ExpeditionLoader";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { IconButton, Logo } from "../components/Primitives";
import {
  ChevronIcon,
  CloseIcon,
  GearIcon,
  MenuIcon,
} from "../components/ControlIcons";
import { scenes } from "../config/scenes";
import { useActiveSceneId } from "../scenes/ScenePrimitives";
import { SettingsPanel, usePreferences } from "../features/preferences";
import { AudioRuntime } from "../audio/AudioRuntime";
import { SoundControl } from "../audio/SoundControl";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { ScrollRuntime, useScrollPause } from "../animations/ScrollRuntime";
import { GlobalPageTransition } from "../animations/GlobalPageTransition";
import { GlobalAtmosphere } from "../animations/atmosphere/GlobalAtmosphere";
import { useScrollState } from "../animations/ScrollRuntime";
import styles from "./SiteLayout.module.scss";
import menuStyles from "./MobileNavigation.module.scss";

const links = [
  { to: "/", label: "Expedition" },
  { to: "/archive", label: "Archive" },
  { to: "/about", label: "About" },
];

export function Navigation({
  onNavigate,
  className = "",
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <nav
      aria-label="Primary navigation"
      className={`${styles.navigation} ${className}`}
    >
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === "/"}
          onClick={onNavigate}
          className={({ isActive }) => (isActive ? styles.active : "")}
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function MobileMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const activeId = useActiveSceneId();
  const setScrollPaused = useScrollPause();
  const [present, setPresent] = useState(open);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const navigatingRef = useRef(false);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      navigatingRef.current = false;
      setPresent(true);
      setClosing(false);
      return;
    }
    if (!present) return;
    setClosing(true);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(() => setPresent(false), reduced ? 0 : 240);
    return () => window.clearTimeout(timer);
  }, [open, present]);

  useEffect(() => {
    if (!present) return;
    const savedY = window.scrollY;
    const oldBodyOverflow = document.body.style.overflow;
    const oldHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    setScrollPaused(true);
    closeRef.current?.focus({ preventScroll: true });

    const preventOutside = (event: WheelEvent | TouchEvent) => {
      if (!panelRef.current?.contains(event.target as Node))
        event.preventDefault();
    };
    const onFocus = (event: FocusEvent) => {
      if (!panelRef.current?.contains(event.target as Node))
        closeRef.current?.focus({ preventScroll: true });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      const panel = panelRef.current;
      if (!panel) return;
      if (event.key === "Tab") {
        const focusable = Array.from(
          panel.querySelectorAll<HTMLElement>(
            "button:not([disabled]), a[href]",
          ),
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        return;
      }
      const deltas: Record<string, number> = {
        ArrowDown: 72,
        ArrowUp: -72,
        PageDown: panel.clientHeight * 0.8,
        PageUp: -panel.clientHeight * 0.8,
        " ": event.shiftKey
          ? -panel.clientHeight * 0.8
          : panel.clientHeight * 0.8,
      };
      if (event.key in deltas) {
        event.preventDefault();
        panel.scrollBy({ top: deltas[event.key], behavior: "instant" });
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        panel.scrollTo({
          top: event.key === "Home" ? 0 : panel.scrollHeight,
          behavior: "instant",
        });
      }
    };
    document.addEventListener("wheel", preventOutside, {
      capture: true,
      passive: false,
    });
    document.addEventListener("touchmove", preventOutside, {
      capture: true,
      passive: false,
    });
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("wheel", preventOutside, true);
      document.removeEventListener("touchmove", preventOutside, true);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = oldBodyOverflow;
      document.documentElement.style.overflow = oldHtmlOverflow;
      setScrollPaused(false, navigatingRef.current ? window.scrollY : savedY);
      if (!navigatingRef.current)
        document
          .querySelector<HTMLButtonElement>("[data-mobile-menu-toggle]")
          ?.focus({ preventScroll: true });
    };
  }, [present, setScrollPaused]);

  if (!present) return null;
  const navigateFromMenu = () => {
    navigatingRef.current = true;
    onCloseRef.current();
  };
  return (
    <div
      id="primal-mobile-menu"
      className={menuStyles.overlay}
      data-mobile-menu
      data-closing={closing}
    >
      <div
        className={menuStyles.backdrop}
        aria-hidden="true"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      />
      <section
        ref={panelRef}
        className={menuStyles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Expedition navigation"
        data-mobile-menu-panel
        data-closing={closing}
        data-lenis-prevent
      >
        <div className={menuStyles.panelContent}>
          <div className={menuStyles.topline}>
            <div className={menuStyles.brand}>
              <span>PRIMAL</span>
              <small>BEFORE HUMANITY</small>
            </div>
            <button
              ref={closeRef}
              type="button"
              className={menuStyles.close}
              aria-label="Close menu"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          </div>
          <div className={menuStyles.intro}>
            <span className={menuStyles.eyebrow}>PRIMAL / Before Humanity</span>
            <h2>Explore</h2>
          </div>
          <div className={menuStyles.section}>
            <p className={menuStyles.sectionLabel}>Sections</p>
            <Navigation
              className={menuStyles.primaryNav}
              onNavigate={navigateFromMenu}
            />
          </div>
          <div className={menuStyles.section}>
            <p className={menuStyles.sectionLabel}>Chapters</p>
            <nav aria-label="Mobile chapters" className={menuStyles.chapters}>
              {scenes.map((scene) => (
                <a
                  key={scene.id}
                  href={`${import.meta.env.BASE_URL}#${scene.slug}`}
                  aria-current={activeId === scene.id ? "location" : undefined}
                  onClick={navigateFromMenu}
                >
                  <span className={menuStyles.index}>
                    {String(scene.id).padStart(2, "0")}
                  </span>
                  <span className={menuStyles.chapterCopy}>
                    <strong>{scene.title}</strong>
                    <small>{scene.era}</small>
                  </span>
                  <ChevronIcon className={menuStyles.chapterArrow} />
                </a>
              ))}
            </nav>
          </div>
          <div className={menuStyles.fern} aria-hidden="true" />
        </div>
      </section>
    </div>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [openPopover, setOpenPopover] = useState<"sound" | "language" | null>(
    null,
  );
  const setSoundOpen = useCallback(
    (open: boolean) => setOpenPopover(open ? "sound" : null),
    [],
  );
  const setLanguageOpen = useCallback(
    (open: boolean) => setOpenPopover(open ? "language" : null),
    [],
  );
  const location = useLocation();
  const { scrolled } = useScrollState();
  useEffect(() => {
    setMenuOpen(false);
    setSettingsOpen(false);
    setOpenPopover(null);
  }, [location.pathname]);
  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
        <Logo />
        <div className={styles.desktopNav}>
          <Navigation />
        </div>
        <div className={styles.controls}>
          <span className={styles.soundSlot}>
            <SoundControl
              open={openPopover === "sound"}
              onOpenChange={setSoundOpen}
            />
          </span>
          <span className={styles.languageSlot}>
            <LanguageSwitcher
              open={openPopover === "language"}
              onOpenChange={setLanguageOpen}
            />
          </span>
          <span className={styles.settingsSlot}>
            <IconButton
              label="Open settings"
              className={styles.settingsButton}
              onClick={() => {
                setOpenPopover(null);
                setSettingsOpen(true);
              }}
            >
              <GearIcon />
            </IconButton>
          </span>
          <span className={styles.mobileToggle}>
            <IconButton
              label={menuOpen ? "Navigation menu open" : "Open menu"}
              aria-expanded={menuOpen}
              data-mobile-menu-toggle
              aria-controls={menuOpen ? "primal-mobile-menu" : undefined}
              className={styles.menuButton}
              onClick={() => {
                setOpenPopover(null);
                setMenuOpen(!menuOpen);
              }}
            >
              <MenuIcon open={menuOpen} />
            </IconButton>
          </span>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  );
}

export function SiteLayout() {
  const { motionEnabled, quality } = usePreferences();
  const { pathname } = useLocation();
  return (
    <div data-quality={quality}>
      <ScrollRuntime motionEnabled={motionEnabled && quality === "full"}>
        <AudioRuntime>
          <GlobalPageTransition>
            <Header />
            <GlobalAtmosphere />
            <main id="main">
              <Suspense
                fallback={
                  pathname === "/" ? (
                    <ExpeditionLoader />
                  ) : (
                    <div className={styles.routeLoading} role="status">
                      Preparing expedition
                    </div>
                  )
                }
              >
                <Outlet />
              </Suspense>
            </main>
            <footer className={styles.footer}>
              <span>PRIMAL / Before Humanity</span>
              <nav
                aria-label="Footer navigation"
                className={styles.footerLinks}
              >
                <NavLink to="/">Expedition</NavLink>
                <NavLink to="/archive">Archive</NavLink>
                <NavLink to="/about">About</NavLink>
                <a href={`${import.meta.env.BASE_URL}about#scientific-sources`}>
                  Scientific sources
                </a>
              </nav>
              <span>Prehistoric worlds are an artistic reconstruction.</span>
            </footer>
          </GlobalPageTransition>
        </AudioRuntime>
      </ScrollRuntime>
    </div>
  );
}
