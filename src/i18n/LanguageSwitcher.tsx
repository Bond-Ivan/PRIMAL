import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ChevronIcon } from "../components/ControlIcons";
import { changeLocale, supportedLocales, type Locale } from "./index";
import styles from "./LanguageSwitcher.module.scss";

const labels: Record<Locale, { code: string; name: string }> = {
  en: { code: "EN", name: "English" },
  ru: { code: "RU", name: "Русский" },
  "zh-Hans": { code: "中文", name: "简体中文" },
};

export function LanguageSwitcher({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { i18n } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = i18n.language as Locale;

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onOpenChange(false);
      trigger.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  return (
    <div
      ref={root}
      className={styles.switcher}
      role="group"
      aria-label="Language"
    >
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label={`Language · ${labels[current].code}`}
        aria-expanded={open}
        aria-controls="primal-language-menu"
        onClick={() => onOpenChange(!open)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          onOpenChange(true);
          requestAnimationFrame(() =>
            root.current
              ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
              ?.focus(),
          );
        }}
      >
        <span>{labels[current]?.code ?? "EN"}</span>
        <ChevronIcon className={styles.chevron} />
      </button>
      <div
        id="primal-language-menu"
        className={styles.menu}
        data-open={open}
        aria-hidden={!open}
        inert={!open}
      >
        {supportedLocales.map((language) => (
          <button
            key={language}
            type="button"
            lang={language}
            aria-label={labels[language].name}
            aria-pressed={current === language}
            onClick={() => {
              onOpenChange(false);
              void changeLocale(language);
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            <span className={styles.code}>{labels[language].code}</span>
            <span className={styles.name}>{labels[language].name}</span>
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="m3 8 3.2 3.2L13 4.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
