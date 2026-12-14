import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import { useScrollState } from "../animations/ScrollRuntime";
import { usePreferences } from "../features/preferences";
import { useActiveSceneId } from "../scenes/ScenePrimitives";
import { AudioEngine } from "./AudioEngine";
import { resolveAudioEnvironment } from "./registry";

type PlaybackStatus = "locked" | "ready" | "blocked" | "off";
type AudioRuntimeValue = {
  status: PlaybackStatus;
  activate: () => Promise<boolean>;
  turnOff: () => void;
};
const Context = createContext<AudioRuntimeValue | null>(null);

export function useAudioRuntime() {
  const value = useContext(Context);
  if (!value) throw new Error("AudioRuntime is not mounted");
  return value;
}

function riverAudioPhase(engine: AudioEngine): "1" | "2" {
  const progress =
    Number(
      document.querySelector<HTMLElement>('[data-scene="04"]')?.dataset
        .progress,
    ) / 100;
  const wasDeep = engine.getSnapshot().environment === "river-deep";
  // The split-level waterline begins its descent near 0.815 and the fully
  // submerged plate appears at 0.895. Crossfade within that interval.
  return Number.isFinite(progress) && progress >= (wasDeep ? 0.82 : 0.86)
    ? "2"
    : "1";
}

function EnvironmentTracker({ engine }: { engine: AudioEngine }) {
  const { pathname } = useLocation();
  const activeId = useActiveSceneId();
  const { scrollY } = useScrollState();
  const eventState = useRef({
    crocodilianArmed: true,
    breathArmed: true,
    roarArmed: true,
  });
  useEffect(() => {
    const riverPhase = riverAudioPhase(engine);
    const environment = resolveAudioEnvironment(pathname, activeId, riverPhase);
    engine.setEnvironment(environment);
    document.documentElement.dataset.audioEnvironment = environment.id;
  }, [engine, pathname, activeId, scrollY]);

  // The visual river phase can update after the scroll state. Follow its
  // settled value while in Chapter 04, including when scrolling stops.
  useEffect(() => {
    if (pathname !== "/" || activeId !== 4) return;
    const sync = () => {
      const environment = resolveAudioEnvironment(
        pathname,
        4,
        riverAudioPhase(engine),
      );
      if (engine.getSnapshot().environment === environment.id) return;
      engine.setEnvironment(environment);
      document.documentElement.dataset.audioEnvironment = environment.id;
    };
    sync();
    const timer = window.setInterval(sync, 100);
    return () => window.clearInterval(timer);
  }, [engine, pathname, activeId]);

  // Scroll-controlled cues sample the established scene data after rendering, using wide
  // re-arm thresholds. AudioEngine also enforces the per-cue cooldown.
  useEffect(() => {
    if (pathname !== "/" || (activeId !== 4 && activeId !== 6)) return;
    const check = () => {
      if (
        window.location.pathname !== "/" ||
        !engine.getSnapshot().unlocked ||
        document.hidden
      )
        return;
      const state = eventState.current;
      if (activeId === 4) {
        const progress =
          Number(
            document.querySelector<HTMLElement>('[data-scene="04-crocodilian"]')
              ?.dataset.progress,
          ) / 100;
        if (progress < 0.65) state.crocodilianArmed = true;
        if (progress >= 0.82 && state.crocodilianArmed) {
          state.crocodilianArmed = false;
          engine.playOneShot("river-crocodilian");
        }
      }
      if (activeId === 6) {
        const progress =
          Number(
            document.querySelector<HTMLElement>('[data-scene="06"]')?.dataset
              .kingProgress,
          ) / 100;
        if (progress < 0.25) state.breathArmed = true;
        if (progress < 0.55) state.roarArmed = true;
        if (progress >= 0.36 && progress < 0.62 && state.breathArmed) {
          state.breathArmed = false;
          engine.playOneShot("king-breath");
        }
        // A cinematic reveal cue; the scene has no mouth animation.
        if (progress >= 0.72 && state.roarArmed) {
          state.roarArmed = false;
          engine.playOneShot("king-roar");
        }
      }
    };
    check();
    const timer = window.setInterval(check, 100);
    return () => window.clearInterval(timer);
  }, [engine, pathname, activeId]);

  // The distant flyers' canvas publishes their actual wing phase each frame.
  // A positive-to-negative crossing marks a visible downstroke.
  useEffect(() => {
    if (pathname !== "/" || activeId !== 3) return;
    let previous = Number.NaN;
    const timer = window.setInterval(() => {
      if (
        window.location.pathname !== "/" ||
        !engine.getSnapshot().unlocked ||
        document.hidden
      )
        return;
      const canvas = document.querySelector<HTMLCanvasElement>(
        "[data-sky-far-flyers]",
      );
      if (!canvas || Number(canvas.dataset.flyerCount) < 1) return;
      const phase = Number(canvas.dataset.flyerPhases?.split(",")[0]);
      if (Number.isFinite(phase)) {
        if (previous > 0 && phase <= 0) engine.playOneShot("sky-wingbeats");
        previous = phase;
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [engine, pathname, activeId]);
  return null;
}

/** Persists across routes and chapters under the existing scroll runtime. */
export function AudioRuntime({ children }: { children: ReactNode }) {
  const { soundEnabled, volume, update } = usePreferences();
  const [status, setStatus] = useState<PlaybackStatus>(
    soundEnabled ? "locked" : "off",
  );
  const engineRef = useRef<AudioEngine | null>(null);
  if (!engineRef.current)
    engineRef.current = new AudioEngine(undefined, () => setStatus("blocked"));
  const engine = engineRef.current;

  useEffect(() => engine.setVolume(volume), [engine, volume]);
  useEffect(() => {
    engine.setChannelVolume("ambience", 1);
    engine.setChannelVolume("environment", 0.75);
    engine.setChannelVolume("creatures", 0.45);
    engine.setChannelVolume("interface", 0.5);
    engine.setChannelVolume("music", 0);
  }, [engine]);
  useEffect(() => {
    if (!soundEnabled) {
      engine.disable();
      setStatus("off");
    }
  }, [engine, soundEnabled]);

  useEffect(() => {
    const syncOverlay = () => {
      const modalOpen = Boolean(document.querySelector('[role="dialog"]'));
      engine.setModalOpen(modalOpen);
      document.documentElement.dataset.audioDucked = String(modalOpen);
      const phase = document
        .querySelector("[data-page-transition]")
        ?.getAttribute("data-page-transition");
      engine.setRouteCovered(phase === "outgoing" || phase === "covered");
    };
    const observer = new MutationObserver(syncOverlay);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-page-transition"],
    });
    const visibility = () => {
      document.documentElement.dataset.audioHidden = String(document.hidden);
      void engine.setHidden(document.hidden).then((restored) => {
        if (!document.hidden && !restored && soundEnabled) setStatus("locked");
      });
    };
    document.addEventListener("visibilitychange", visibility);
    syncOverlay();
    visibility();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [engine, soundEnabled]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.audioEnvironment;
      delete document.documentElement.dataset.audioDucked;
      delete document.documentElement.dataset.audioHidden;
      void engine.dispose();
    },
    [engine],
  );

  const value = useMemo<AudioRuntimeValue>(
    () => ({
      status,
      activate: async () => {
        const ready = await engine.unlock();
        setStatus(ready ? "ready" : "blocked");
        if (ready) update({ soundEnabled: true });
        return ready;
      },
      turnOff: () => {
        engine.disable();
        update({ soundEnabled: false });
        setStatus("off");
      },
    }),
    [engine, status, update],
  );

  return (
    <Context.Provider value={value}>
      <EnvironmentTracker engine={engine} />
      {children}
    </Context.Provider>
  );
}
