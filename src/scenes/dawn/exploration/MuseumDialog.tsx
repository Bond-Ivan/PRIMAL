import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import gsap from "gsap";
import styles from "./MuseumDialog.module.scss";

export type MuseumPhase = "opening" | "open" | "closing";

export function MuseumDialog({
  title,
  kind,
  closing,
  motionDisabled,
  onClose,
  onClosed,
  footer,
  children,
}: {
  title: string;
  kind: "note" | "compare" | "journal";
  closing: boolean;
  motionDisabled: boolean;
  onClose: () => void;
  onClosed: () => void;
  footer: ReactNode;
  children: ReactNode;
}) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closeRef = useRef(onClose);
  const closedRef = useRef(onClosed);
  const [phase, setPhase] = useState<MuseumPhase>("opening");
  closeRef.current = onClose;
  closedRef.current = onClosed;

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const buttons = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (!buttons.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !dialogRef.current.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      timelineRef.current?.kill();
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog) return;
    timelineRef.current?.kill();
    const reveals = dialog.querySelectorAll<HTMLElement>("[data-reveal]");
    if (motionDisabled) {
      gsap.set(backdrop, { opacity: closing ? 0 : 1 });
      gsap.set(dialog, {
        opacity: closing ? 0 : 1,
        x: 0,
        y: 0,
        clipPath: "inset(0 0% 0 0)",
      });
      gsap.set(reveals, { opacity: 1, y: 0 });
      if (closing) closedRef.current();
      else setPhase("open");
      return;
    }
    if (closing) {
      setPhase("closing");
      let completed = false;
      const finish = () => {
        if (completed) return;
        completed = true;
        closedRef.current();
      };
      // WebKit can suspend GSAP's ticker during a long scene run. The dialog
      // must still release scroll and focus if its closing timeline stalls.
      const fallback = window.setTimeout(finish, 1200);
      timelineRef.current = gsap
        .timeline({ onComplete: finish })
        .to(reveals, { opacity: 0, y: -6, duration: 0.14, stagger: 0.015 }, 0)
        .to(
          dialog,
          {
            opacity: 0,
            x: kind === "note" ? -18 : 0,
            y: 14,
            clipPath: "inset(0 8% 0 0)",
            duration: 0.32,
            ease: "power2.inOut",
          },
          0.1,
        )
        .to(backdrop, { opacity: 0, duration: 0.2 }, 0.22);
      return () => {
        window.clearTimeout(fallback);
        timelineRef.current?.kill();
      };
    } else {
      setPhase("opening");
      timelineRef.current = gsap
        .timeline({ onComplete: () => setPhase("open") })
        .to(backdrop, { opacity: 1, duration: 0.18, ease: "power1.out" }, 0)
        .to(
          dialog,
          {
            opacity: 1,
            x: 0,
            y: 0,
            clipPath: "inset(0 0% 0 0)",
            duration: 0.39,
            ease: "power3.out",
          },
          0.06,
        )
        .to(
          reveals,
          {
            opacity: 1,
            y: 0,
            duration: 0.22,
            stagger: 0.018,
            ease: "power2.out",
          },
          0.17,
        );
    }
    return () => {
      timelineRef.current?.kill();
    };
  }, [closing, kind, motionDisabled]);

  useEffect(() => {
    dialogRef.current
      ?.querySelector<HTMLButtonElement>("[data-dialog-close]")
      ?.focus();
  }, [kind]);

  return (
    <div
      ref={backdropRef}
      className={styles.backdrop}
      data-dialog-phase={phase}
      data-dialog-kind={kind}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-museum-dialog
      >
        <div className={styles.topBar}>
          <span>PRIMAL / {title.toUpperCase()}</span>
          <button
            type="button"
            aria-label="Close"
            data-dialog-close
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className={styles.body} data-dialog-body data-lenis-prevent>
          {children}
        </div>
        <div className={styles.footer} data-dialog-footer>
          {footer}
        </div>
      </section>
    </div>
  );
}
