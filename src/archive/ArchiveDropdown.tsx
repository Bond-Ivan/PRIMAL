import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import styles from "./ArchiveDropdown.module.scss";

interface Props {
  label: string;
  allLabel: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

/** A select-only combobox: focus stays on the trigger, options live in a viewport portal. */
export function ArchiveDropdown({
  label,
  allLabel,
  value,
  options,
  onChange,
  disabled = false,
}: Props) {
  const { t } = useTranslation();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [active, setActive] = useState(0);
  const [placement, setPlacement] = useState({
    left: 0,
    top: 0,
    width: 0,
    maxHeight: 320,
    above: false,
  });
  const typeahead = useRef({ text: "", time: 0 });
  const values = ["", ...options];
  const selected = Math.max(0, values.indexOf(value));
  const textFor = (index: number) => t(values[index] || allLabel);
  const show = (index = selected) => {
    if (disabled) return;
    setActive(index);
    setPresent(true);
    setOpen(true);
  };
  const close = () => setOpen(false);
  const choose = (index: number) => {
    onChange(values[index]);
    close();
  };

  useEffect(() => {
    if (open || !present) return;
    const timer = window.setTimeout(() => setPresent(false), 180);
    return () => clearTimeout(timer);
  }, [open, present]);

  useLayoutEffect(() => {
    if (!present) return;
    const update = () => {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect) return;
      const view = window.visualViewport;
      const leftEdge = (view?.offsetLeft ?? 0) + 8;
      const topEdge = (view?.offsetTop ?? 0) + 8;
      const rightEdge = leftEdge + (view?.width ?? innerWidth) - 16;
      const bottomEdge = topEdge + (view?.height ?? innerHeight) - 16;
      const below = bottomEdge - rect.bottom - 8;
      const aboveSpace = rect.top - topEdge - 8;
      const above = below < 220 && aboveSpace > below;
      const maxHeight = Math.max(0, Math.min(360, above ? aboveSpace : below));
      const width = Math.min(Math.max(rect.width, 220), rightEdge - leftEdge);
      setPlacement({
        left: Math.max(leftEdge, Math.min(rect.left, rightEdge - width)),
        top: above ? rect.top - 8 : rect.bottom + 8,
        width,
        maxHeight,
        above,
      });
      if (rect.bottom < topEdge || rect.top > bottomEdge) setOpen(false);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [present]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !trigger.current?.contains(event.target) &&
        !list.current?.contains(event.target)
      )
        close();
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [open]);

  useEffect(() => {
    if (open)
      list.current
        ?.querySelector(`[data-option-index="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  return (
    <div className={styles.field}>
      <span id={`${id}-label`} className={styles.label}>
        {t(label)}
      </span>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        role="combobox"
        tabIndex={0}
        aria-labelledby={`${id}-label`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={present ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        disabled={disabled}
        data-archive-filter={label.toLowerCase()}
        onClick={() => (open ? close() : show())}
        onBlur={close}
        onKeyDown={(event) => {
          if (event.key === "Tab") {
            close();
            return;
          }
          if (event.key === "Escape") {
            if (open) {
              event.preventDefault();
              event.stopPropagation();
              close();
            }
            return;
          }
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const direction = event.key === "ArrowDown" ? 1 : -1;
            if (open)
              setActive((index) =>
                Math.max(0, Math.min(values.length - 1, index + direction)),
              );
            else show();
          } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            const index = event.key === "Home" ? 0 : values.length - 1;
            if (open) setActive(index);
            else show(index);
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (open) choose(active);
            else show();
          } else if (
            event.key.length === 1 &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey
          ) {
            event.preventDefault();
            const now = performance.now();
            const prefix =
              (now - typeahead.current.time > 700
                ? ""
                : typeahead.current.text) + event.key;
            typeahead.current = { text: prefix, time: now };
            const index = values.findIndex((_, index) =>
              textFor(index)
                .toLocaleLowerCase()
                .startsWith(prefix.toLocaleLowerCase()),
            );
            if (index >= 0) {
              if (open) setActive(index);
              else show(index);
            }
          }
        }}
      >
        <span className={styles.value}>{textFor(selected)}</span>
        <svg
          className={styles.chevron}
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {present &&
        createPortal(
          <div
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={`${id}-label`}
            className={styles.list}
            data-open={open}
            data-above={placement.above}
            data-lenis-prevent
            inert={!open}
            style={{
              left: placement.left,
              top: placement.top,
              width: placement.width,
              maxHeight: placement.maxHeight,
              visibility: placement.width ? "visible" : "hidden",
            }}
          >
            {values.map((option, index) => (
              <div
                key={option}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={option === value}
                data-active={active === index}
                data-option-index={index}
                className={styles.option}
                onPointerDown={(event) => event.preventDefault()}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                onClick={() => choose(index)}
              >
                <span>{textFor(index)}</span>
                <svg
                  className={styles.check}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m4.5 10 3.5 3.5 7.5-7.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
            ))}
          </div>,
          document.getElementById("root") ?? document.body,
        )}
    </div>
  );
}
