import { useEffect, useRef, type CSSProperties } from "react";
import { ChevronIcon, SoundIcon } from "../components/ControlIcons";
import { usePreferences } from "../features/preferences";
import { useAudioRuntime } from "./AudioRuntime";
import { hasProductionAudio } from "./registry";
import styles from "./SoundControl.module.scss";

export function SoundControl({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { soundEnabled, volume, update } = usePreferences();
  const { status, activate, turnOff } = useAudioRuntime();
  const root = useRef<HTMLDivElement>(null);
  const adjustRef = useRef<HTMLButtonElement>(null);
  const playing = soundEnabled && status === "ready";
  const percent = Math.round(volume * 100);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onOpenChange(false);
      adjustRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  const toggle = () => {
    if (playing) {
      turnOff();
      return;
    }
    void activate().then((ready) => {
      if (!ready || !hasProductionAudio) onOpenChange(true);
    });
  };

  return (
    <div
      ref={root}
      className={styles.control}
      data-audio-status={status}
      data-audio-library={hasProductionAudio ? "installed" : "pending"}
    >
      <button
        type="button"
        className={styles.toggle}
        aria-pressed={playing}
        aria-label={
          playing ? "Sound on" : soundEnabled ? "Start sound" : "Sound off"
        }
        onClick={toggle}
      >
        <SoundIcon className={styles.soundIcon} active={playing} />
        <span className={styles.toggleText}>
          {playing ? "Sound on" : soundEnabled ? "Start sound" : "Sound off"}
        </span>
      </button>
      <button
        ref={adjustRef}
        type="button"
        className={styles.adjust}
        aria-label="Adjust sound volume"
        aria-expanded={open}
        aria-controls="sound-volume-panel"
        onClick={() => onOpenChange(!open)}
      >
        <ChevronIcon className={styles.chevron} />
      </button>
      <div
        id="sound-volume-panel"
        className={styles.panel}
        role="group"
        aria-label="Sound volume"
        aria-hidden={!open}
        inert={!open}
        data-open={open}
      >
        <div className={styles.panelTop}>
          <SoundIcon className={styles.panelIcon} active={playing} />
          <div className={styles.panelCopy}>
            <strong>Sound</strong>
            <span>Immersive expedition audio</span>
          </div>
          <button
            type="button"
            className={styles.power}
            role="switch"
            aria-label="Enable sound"
            aria-checked={playing}
            onClick={toggle}
          >
            <span />
          </button>
        </div>
        <div className={styles.rangeHead}>
          <label htmlFor="primal-master-volume">Volume</label>
          <output htmlFor="primal-master-volume">{percent}%</output>
        </div>
        <div
          className={styles.range}
          style={{ "--volume": `${percent}%` } as CSSProperties}
        >
          <div className={styles.track} aria-hidden="true">
            <span className={styles.fill} />
            <span className={styles.ammonite} />
          </div>
          <input
            id="primal-master-volume"
            type="range"
            min="0"
            max="100"
            step="1"
            value={percent}
            aria-label="Volume"
            onChange={(event) =>
              update({ volume: Number(event.currentTarget.value) / 100 })
            }
          />
        </div>
        {!hasProductionAudio && (
          <p className={styles.availability}>
            Soundscapes are being prepared. No audio tracks are installed yet.
          </p>
        )}
        {status === "blocked" && (
          <p className={styles.availability} role="status">
            Playback was blocked. Tap Sound again to retry.
          </p>
        )}
        <span className={styles.fern} aria-hidden="true" />
      </div>
    </div>
  );
}
