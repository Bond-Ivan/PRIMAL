import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AudioEngine } from "../src/audio/AudioEngine";
import {
  audioAssets,
  audioEnvironments,
  resolveAudioEnvironment,
} from "../src/audio/registry";

class FakeParam {
  value = 1;
  rampAt = 0;
  cancelScheduledValues() {}
  setValueAtTime(value: number) {
    this.value = value;
  }
  linearRampToValueAtTime(value: number, at: number) {
    this.value = value;
    this.rampAt = at;
  }
}
class FakeNode {
  gain = new FakeParam();
  connected = true;
  connect() {
    this.connected = true;
  }
  disconnect() {
    this.connected = false;
  }
}
class FakeContext {
  static instances: FakeContext[] = [];
  state = "suspended";
  currentTime = 0;
  destination = new FakeNode();
  nodes: FakeNode[] = [];
  constructor() {
    FakeContext.instances.push(this);
  }
  createGain() {
    const node = new FakeNode();
    this.nodes.push(node);
    return node;
  }
  createMediaElementSource() {
    return new FakeNode();
  }
  async resume() {
    this.state = "running";
  }
  async suspend() {
    this.state = "suspended";
  }
  async close() {
    this.state = "closed";
  }
}
class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = [];
  static block = false;
  static defer = false;
  static rejectPending?: (error: Error) => void;
  preload = "";
  loop = false;
  paused = true;
  playCount = 0;
  constructor(public src: string) {
    super();
    FakeAudio.instances.push(this);
  }
  play() {
    this.paused = false;
    this.playCount += 1;
    if (FakeAudio.defer)
      return new Promise<void>((_, reject) => {
        FakeAudio.rejectPending = reject;
      });
    return FakeAudio.block
      ? Promise.reject(new DOMException("blocked", "NotAllowedError"))
      : Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  removeAttribute(name: string) {
    if (name === "src") this.src = "";
  }
  load() {}
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeContext.instances = [];
  FakeAudio.instances = [];
  FakeAudio.block = false;
  FakeAudio.defer = false;
  FakeAudio.rejectPending = undefined;
  vi.stubGlobal("AudioContext", FakeContext);
  vi.stubGlobal("Audio", FakeAudio);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("stays silent until a user gesture and releases its graph when switched off", async () => {
  const engine = new AudioEngine();
  engine.setEnvironment(audioEnvironments.forest);
  expect(FakeContext.instances).toHaveLength(0);
  expect(await engine.unlock()).toBe(true);
  expect(FakeContext.instances).toHaveLength(1);
  expect(engine.getSnapshot().loops).toEqual(["forest-bed", "forest-foliage"]);
  expect(FakeAudio.instances).toHaveLength(2);
  engine.setVolume(0.4);
  expect(FakeContext.instances[0].nodes[0].gain.value).toBe(0.4);
  engine.disable();
  await vi.advanceTimersByTimeAsync(220);
  expect(FakeContext.instances[0].state).toBe("closed");
  expect(engine.getSnapshot().contextState).toBe("none");
});

it("crossfades streams without replaying unchanged ambience and cleans old tracks", async () => {
  const cues = {
    "dawn-wind": { ...audioAssets["dawn-wind"], src: "/test/dawn.wav" },
    "forest-bed": { ...audioAssets["forest-bed"], src: "/test/forest.wav" },
  };
  const engine = new AudioEngine(cues);
  engine.setEnvironment(audioEnvironments.dawn);
  await engine.unlock();
  expect(engine.getSnapshot().loops).toEqual(["dawn-wind"]);
  engine.setEnvironment(audioEnvironments.forest);
  expect(engine.getSnapshot().loops).toEqual(["dawn-wind", "forest-bed"]);
  expect(FakeContext.instances[0].nodes[6].gain.value).toBe(0);
  expect(FakeContext.instances[0].nodes[6].gain.rampAt).toBe(1.5);
  expect(FakeContext.instances[0].nodes[7].gain.value).toBeCloseTo(
    10 ** (15 / 20),
  );
  expect(FakeContext.instances[0].nodes[7].gain.rampAt).toBe(1.5);
  engine.setEnvironment(audioEnvironments.forest);
  expect(FakeAudio.instances).toHaveLength(2);
  engine.setModalOpen(true);
  expect(FakeContext.instances[0].nodes[1].gain.value).toBe(0.36);
  await vi.advanceTimersByTimeAsync(1600);
  expect(engine.getSnapshot().loops).toEqual(["forest-bed"]);
  expect(FakeAudio.instances[0].paused).toBe(true);
  expect(FakeAudio.instances[0].src).toBe("");
  await engine.setHidden(true);
  expect(FakeAudio.instances[1].paused).toBe(true);
  expect(await engine.setHidden(false)).toBe(true);
  expect(FakeAudio.instances[1].playCount).toBe(2);
  await engine.dispose();
  expect(FakeContext.instances[0].state).toBe("closed");
});

it("uses channel and cue gains and releases an event after leaving its chapter", async () => {
  const cues = {
    "king-roar": audioAssets["king-roar"],
    "king-volcanic": audioAssets["king-volcanic"],
  };
  const engine = new AudioEngine(cues);
  engine.setChannelVolume("creatures", 0.45);
  engine.setEnvironment(audioEnvironments.king);
  await engine.unlock();
  expect(FakeContext.instances[0].nodes[2].gain.value).toBe(0.45);
  expect(FakeContext.instances[0].nodes[6].gain.value).toBeCloseTo(
    10 ** (10 / 20),
  );
  expect(engine.playOneShot("king-roar")).toBe(true);
  expect(engine.getSnapshot().oneShots).toBe(1);
  engine.setEnvironment(audioEnvironments.about);
  expect(FakeContext.instances[0].nodes[7].gain.value).toBe(0);
  await vi.advanceTimersByTimeAsync(180);
  expect(engine.getSnapshot().oneShots).toBe(0);
  expect(FakeAudio.instances[1].paused).toBe(true);
  expect(FakeAudio.instances[1].src).toBe("");
  await engine.dispose();
});

it("keeps a river event through the waterline crossfade", async () => {
  const engine = new AudioEngine({
    "river-crocodilian": audioAssets["river-crocodilian"],
  });
  engine.setEnvironment(audioEnvironments.river);
  await engine.unlock();
  expect(engine.playOneShot("river-crocodilian")).toBe(true);
  engine.setEnvironment(audioEnvironments["river-deep"]);
  expect(engine.getSnapshot().oneShots).toBe(1);
  engine.setEnvironment(audioEnvironments.ocean);
  await vi.advanceTimersByTimeAsync(180);
  expect(engine.getSnapshot().oneShots).toBe(0);
  await engine.dispose();
});

it("rejects missing files and rate-limits one-shot events", async () => {
  const cues = {
    "king-breath": { ...audioAssets["king-breath"], src: "/test/breath.wav" },
  };
  const engine = new AudioEngine(cues);
  expect(engine.playOneShot("king-breath")).toBe(false);
  await engine.unlock();
  expect(engine.playOneShot("king-roar")).toBe(false);
  expect(engine.playOneShot("king-breath")).toBe(true);
  expect(engine.playOneShot("king-breath")).toBe(false);
  expect(engine.getSnapshot().oneShots).toBe(1);
  engine.disable();
  await vi.advanceTimersByTimeAsync(220);
  expect(engine.getSnapshot().oneShots).toBe(0);
  expect(FakeAudio.instances[0].src).toBe("");
});

it("maps six chapters and quiet museum routes", () => {
  expect(
    [1, 2, 3, 4, 5, 6].map(
      (id) => resolveAudioEnvironment("/", id as 1 | 2 | 3 | 4 | 5 | 6).id,
    ),
  ).toEqual(["dawn", "forest", "sky", "river", "ocean", "king"]);
  expect(resolveAudioEnvironment("/", 4, "2").id).toBe("river-deep");
  expect(resolveAudioEnvironment("/archive", 6).id).toBe("archive");
  expect(resolveAudioEnvironment("/archive/dryosaurus", 2).id).toBe("species");
  expect(resolveAudioEnvironment("/about", 1).id).toBe("about");
});

it("caps all streamed loops during rapid forward and reverse environment changes", async () => {
  const cues = Object.fromEntries(
    Object.entries(audioAssets).map(([id, cue]) => [
      id,
      cue.kind === "loop" ? { ...cue, src: `/test/${id}.wav` } : cue,
    ]),
  );
  const engine = new AudioEngine(cues);
  await engine.unlock();
  for (const environment of [
    audioEnvironments.dawn,
    audioEnvironments.forest,
    audioEnvironments.sky,
    audioEnvironments.river,
    audioEnvironments.ocean,
    audioEnvironments.king,
    audioEnvironments.ocean,
    audioEnvironments.forest,
  ]) {
    engine.setEnvironment(environment);
    expect(engine.getSnapshot().loops.length).toBeLessThanOrEqual(4);
  }
  await engine.dispose();
  expect(FakeAudio.instances.every((audio) => audio.paused && !audio.src)).toBe(
    true,
  );
});

it("drops a failed file without interrupting the other active bed", async () => {
  const engine = new AudioEngine({
    "forest-bed": audioAssets["forest-bed"],
    "forest-foliage": audioAssets["forest-foliage"],
  });
  engine.setEnvironment(audioEnvironments.forest);
  await engine.unlock();
  expect(engine.getSnapshot().loops).toEqual(["forest-bed", "forest-foliage"]);
  FakeAudio.instances[0].dispatchEvent(new Event("error"));
  expect(engine.getSnapshot().loops).toEqual(["forest-foliage"]);
  expect(FakeAudio.instances[0].paused).toBe(true);
  expect(FakeAudio.instances[1].paused).toBe(false);
  expect(engine.getSnapshot().unlocked).toBe(true);
  await engine.dispose();
});

it("surfaces a media autoplay denial and releases the rejected source", async () => {
  FakeAudio.block = true;
  const blocked = vi.fn();
  const cues = {
    ...audioAssets,
    "dawn-wind": { ...audioAssets["dawn-wind"], src: "/test/dawn.wav" },
  };
  const engine = new AudioEngine(cues, blocked);
  engine.setEnvironment(audioEnvironments.dawn);
  await engine.unlock();
  await Promise.resolve();
  expect(blocked).toHaveBeenCalledOnce();
  expect(engine.getSnapshot().unlocked).toBe(false);
  expect(engine.getSnapshot().loops).toEqual([]);
  expect(FakeAudio.instances[0].src).toBe("");
  await engine.dispose();
});

it("ignores a late autoplay denial after Sound Off", async () => {
  FakeAudio.defer = true;
  const blocked = vi.fn();
  const cues = {
    ...audioAssets,
    "dawn-wind": { ...audioAssets["dawn-wind"], src: "/test/dawn.wav" },
  };
  const engine = new AudioEngine(cues, blocked);
  engine.setEnvironment(audioEnvironments.dawn);
  await engine.unlock();
  engine.disable();
  FakeAudio.rejectPending?.(new DOMException("blocked", "NotAllowedError"));
  await Promise.resolve();
  expect(blocked).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(220);
  expect(engine.getSnapshot().contextState).toBe("none");
});

it("drops in-flight one-shots when the tab becomes hidden", async () => {
  const cues = {
    ...audioAssets,
    "king-breath": { ...audioAssets["king-breath"], src: "/test/breath.wav" },
  };
  const engine = new AudioEngine(cues);
  await engine.unlock();
  expect(engine.playOneShot("king-breath")).toBe(true);
  await engine.setHidden(true);
  expect(engine.getSnapshot().oneShots).toBe(0);
  expect(FakeAudio.instances[0].src).toBe("");
  await engine.dispose();
});

it("limits simultaneous one-shot sources independently of cooldowns", async () => {
  const ids = [
    "dawn-call",
    "forest-creature",
    "sky-wingbeats",
    "sky-call",
    "river-crocodilian",
  ] as const;
  const cues = {
    ...audioAssets,
    ...Object.fromEntries(
      ids.map((id) => [id, { ...audioAssets[id], src: `/test/${id}.wav` }]),
    ),
  };
  const engine = new AudioEngine(cues);
  await engine.unlock();
  expect(ids.map((id) => engine.playOneShot(id))).toEqual([
    true,
    true,
    true,
    true,
    false,
  ]);
  expect(engine.getSnapshot().oneShots).toBe(4);
  await engine.dispose();
});
