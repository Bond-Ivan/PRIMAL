import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CloseIcon, SoundIcon } from "../components/ControlIcons";
import styles from "./preferences.module.scss";

type Quality = "full" | "light";
interface Preferences {
  motionEnabled: boolean;
  quality: Quality;
  soundEnabled: boolean;
  volume: number;
}
const defaults: Preferences = {
  motionEnabled: true,
  quality: "full",
  soundEnabled: false,
  volume: 0.7,
};
interface PreferencesContextValue extends Preferences {
  update: (patch: Partial<Preferences>) => void;
}
const Context = createContext<PreferencesContextValue>({
  ...defaults,
  update: () => undefined,
});

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<Preferences>(() => {
    try {
      return {
        ...defaults,
        ...(JSON.parse(
          localStorage.getItem("primal-preferences") || "{}",
        ) as Partial<Preferences>),
      };
    } catch {
      return defaults;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("primal-preferences", JSON.stringify(value));
    } catch {
      // Keep using the in-memory preferences in private or quota-limited tabs.
    }
  }, [value]);
  return (
    <Context.Provider
      value={{
        ...value,
        update: (patch) => setValue((prior) => ({ ...prior, ...patch })),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function usePreferences() {
  return useContext(Context);
}

export function SettingsPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const preferences = usePreferences();
  const [present, setPresent] = useState(open);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      setPresent(true);
      setClosing(false);
      return;
    }
    if (!present) return;
    setClosing(true);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(() => setPresent(false), reduced ? 0 : 200);
    return () => window.clearTimeout(timer);
  }, [open, present]);

  useEffect(() => {
    if (!present) return;
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href], input:not([disabled])",
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = oldOverflow;
      previous?.focus({ preventScroll: true });
    };
  }, [present]);

  if (!present) return null;
  return (
    <div
      className={styles.backdrop}
      data-settings-backdrop
      data-closing={closing}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Expedition settings"
        data-settings-panel
        data-closing={closing}
        data-lenis-prevent
      >
        <div className={styles.sceneWash} aria-hidden="true" />
        <div className={styles.cornerFern} aria-hidden="true" />
        <div className={styles.inner}>
          <div className={styles.topline}>
            <div className={styles.brand}>
              <span>PRIMAL</span>
              <small>BEFORE HUMANITY</small>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className={styles.close}
              aria-label="Close"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
          </div>
          <div className={styles.heading}>
            <img src="/assets-optimized/ui/settings-trilobite.webp" alt="" />
            <h2>Expedition settings</h2>
          </div>
          <div className={styles.setting}>
            <img
              className={styles.illustration}
              src="/assets-optimized/ui/settings-motion.webp"
              alt=""
            />
            <div className={styles.copy}>
              <h3>Movement</h3>
              <p>Enable subtle pointer and scroll movement.</p>
            </div>
            <div
              className={styles.motionGroup}
              role="group"
              aria-label="Movement"
            >
              <button
                type="button"
                className={styles.motionSwitch}
                aria-pressed={preferences.motionEnabled}
                data-settings-motion
                onClick={() =>
                  preferences.update({
                    motionEnabled: !preferences.motionEnabled,
                  })
                }
              >
                <span className={styles.motionLabel}>
                  {preferences.motionEnabled ? "On" : "Off"}
                </span>
                <span className={styles.motionKnob} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className={styles.setting}>
            <img
              className={styles.illustration}
              src="/assets-optimized/ui/settings-quality.webp"
              alt=""
            />
            <div className={styles.copy}>
              <h3>Image quality</h3>
              <p>Light mode reduces image effects and movement.</p>
            </div>
            <div
              className={styles.qualityGroup}
              role="group"
              aria-label="Image quality"
              data-settings-quality={preferences.quality}
            >
              <span className={styles.qualityMarker} aria-hidden="true" />
              <button
                type="button"
                aria-pressed={preferences.quality === "light"}
                onClick={() => preferences.update({ quality: "light" })}
              >
                Light
              </button>
              <button
                type="button"
                aria-pressed={preferences.quality === "full"}
                onClick={() => preferences.update({ quality: "full" })}
              >
                Full
              </button>
            </div>
          </div>
          <div className={styles.note}>
            <SoundIcon active className={styles.noteIcon} />
            <p>
              Sound starts only after you turn it on. Your choice is saved for
              your next visit.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
