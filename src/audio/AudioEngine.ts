import {
  audioAssets,
  type AudioChannel,
  type AudioCue,
  type AudioCueId,
  type AudioEnvironment,
} from "./registry";

const channels: readonly AudioChannel[] = [
  "ambience",
  "creatures",
  "environment",
  "interface",
  "music",
];
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const cueGain = (cue: AudioCue) =>
  10 ** (Math.max(-40, Math.min(24, cue.gainDb ?? 0)) / 20);
const environmentGroup = (id: string) => (id === "river-deep" ? "river" : id);
const maxDestinationLoops = 3;
const maxActiveLoops = 4; // includes outgoing streams during a crossfade
const maxOneShots = 4;

type Track = {
  audio: HTMLAudioElement;
  source: MediaElementAudioSourceNode;
  gain: GainNode;
  timer?: number;
  onEnd?: () => void;
  released?: boolean;
};

/** One lazy Web Audio graph; long loops remain streamed HTML media elements. */
export class AudioEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private buses = new Map<AudioChannel, GainNode>();
  private levels = new Map<AudioChannel, number>(channels.map((id) => [id, 1]));
  private loops = new Map<AudioCueId, Track>();
  private oneShots = new Set<Track>();
  private cooldowns = new Map<string, number>();
  private environment: AudioEnvironment = {
    id: "silent",
    loops: [],
    fadeMs: 500,
  };
  private volume = 0.7;
  private unlocked = false;
  private hidden = false;
  private modalOpen = false;
  private routeCovered = false;
  private shutdownTimer?: number;
  private generation = 0;

  constructor(
    private readonly cues: Readonly<Record<string, AudioCue>> = audioAssets,
    private readonly onPlaybackBlocked?: () => void,
  ) {}

  getSnapshot() {
    return {
      unlocked: this.unlocked,
      environment: this.environment.id,
      loops: [...this.loops.keys()],
      oneShots: this.oneShots.size,
      contextState: this.context?.state ?? "none",
    };
  }

  /** Call directly from a click/tap; media.play() is requested before awaiting resume(). */
  async unlock(): Promise<boolean> {
    this.generation += 1;
    window.clearTimeout(this.shutdownTimer);
    try {
      if (!this.context) {
        const Context = window.AudioContext;
        if (!Context) return false;
        const context = new Context();
        const master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
        for (const channel of channels) {
          const bus = context.createGain();
          bus.connect(master);
          this.buses.set(channel, bus);
        }
        this.context = context;
        this.master = master;
      }
      const resume = this.context.resume();
      this.unlocked = true;
      this.applyMix(180);
      this.syncLoops();
      await resume;
      if (!this.unlocked || this.context.state !== "running")
        throw new Error("Audio blocked");
      return true;
    } catch {
      this.unlocked = false;
      this.stopAll();
      this.ramp(this.master?.gain, 0, 0);
      return false;
    }
  }

  disable() {
    this.unlocked = false;
    this.generation += 1;
    const token = this.generation;
    window.clearTimeout(this.shutdownTimer);
    this.ramp(this.master?.gain, 0, 180);
    this.shutdownTimer = window.setTimeout(() => {
      if (token !== this.generation) return;
      this.stopAll();
      const context = this.context;
      this.context = null;
      this.master = null;
      this.buses.clear();
      void context?.close().catch(() => undefined);
    }, 210);
  }

  setVolume(value: number) {
    this.volume = clamp(Number.isFinite(value) ? value : 0);
    this.applyMix(120);
  }

  setChannelVolume(channel: AudioChannel, value: number) {
    this.levels.set(channel, clamp(Number.isFinite(value) ? value : 0));
    this.applyMix(180);
  }

  setEnvironment(environment: AudioEnvironment) {
    if (this.environment.id === environment.id) return;
    if (
      environmentGroup(this.environment.id) !== environmentGroup(environment.id)
    ) {
      for (const track of this.oneShots) {
        this.ramp(track.gain.gain, 0, 150);
        window.clearTimeout(track.timer);
        track.timer = window.setTimeout(() => {
          this.oneShots.delete(track);
          this.releaseTrack(track);
        }, 180);
      }
    }
    this.environment = environment;
    this.syncLoops();
  }

  setModalOpen(open: boolean) {
    if (this.modalOpen === open) return;
    this.modalOpen = open;
    this.applyMix(240);
  }

  setRouteCovered(covered: boolean) {
    if (this.routeCovered === covered) return;
    this.routeCovered = covered;
    this.applyMix(220);
  }

  async setHidden(hidden: boolean): Promise<boolean> {
    if (this.hidden === hidden) return true;
    this.hidden = hidden;
    if (hidden) {
      for (const track of this.loops.values()) track.audio.pause();
      for (const track of this.oneShots) this.releaseTrack(track);
      this.oneShots.clear();
      await this.context?.suspend().catch(() => undefined);
      return true;
    }
    if (!this.unlocked || !this.context) return false;
    try {
      const resume = this.context.resume();
      for (const [id, track] of this.loops)
        void track.audio.play().catch((error: unknown) => {
          const current =
            this.loops.get(id) === track && this.environment.loops.includes(id);
          if (this.loops.get(id) === track) this.loops.delete(id);
          this.releaseTrack(track);
          if (current) this.reportBlocked(error);
        });
      await resume;
      if (this.context.state !== "running") throw new Error("Audio blocked");
      this.syncLoops();
      return true;
    } catch {
      this.unlocked = false;
      this.stopAll();
      return false;
    }
  }

  /** One-shots are opt-in at confirmed scene events in Stage 10.2. */
  playOneShot(id: AudioCueId): boolean {
    const cue = this.cues[id];
    if (
      !this.unlocked ||
      this.hidden ||
      !this.context ||
      !cue?.src ||
      cue.kind !== "one-shot" ||
      this.oneShots.size >= maxOneShots
    )
      return false;
    const now = performance.now();
    if (now - (this.cooldowns.get(id) ?? -Infinity) < (cue.cooldownMs ?? 0))
      return false;
    try {
      const track = this.makeTrack(cue);
      const finish = () => {
        if (!this.oneShots.delete(track)) return;
        this.releaseTrack(track);
      };
      track.onEnd = finish;
      track.audio.addEventListener("ended", finish, { once: true });
      track.audio.addEventListener("error", finish, { once: true });
      track.timer = window.setTimeout(finish, 20_000);
      this.oneShots.add(track);
      this.cooldowns.set(id, now);
      void track.audio.play().catch((error: unknown) => {
        const current = this.oneShots.has(track);
        finish();
        if (current) this.reportBlocked(error);
      });
      return true;
    } catch {
      return false;
    }
  }

  async dispose() {
    this.unlocked = false;
    ++this.generation;
    window.clearTimeout(this.shutdownTimer);
    this.stopAll();
    const context = this.context;
    this.context = null;
    this.master = null;
    this.buses.clear();
    await context?.close().catch(() => undefined);
  }

  private applyMix(durationMs: number) {
    this.ramp(
      this.master?.gain,
      this.unlocked && !this.hidden ? this.volume : 0,
      durationMs,
    );
    for (const channel of channels) {
      const modalFactor =
        this.modalOpen && channel !== "interface"
          ? channel === "ambience"
            ? 0.36
            : 0.48
          : 1;
      const routeFactor =
        this.routeCovered && channel !== "interface" ? 0.6 : 1;
      this.ramp(
        this.buses.get(channel)?.gain,
        (this.levels.get(channel) ?? 1) * modalFactor * routeFactor,
        durationMs,
      );
    }
  }

  private ramp(
    param: AudioParam | undefined,
    target: number,
    durationMs: number,
  ) {
    if (!param || !this.context) return;
    const at = this.context.currentTime;
    param.cancelScheduledValues(at);
    param.setValueAtTime(param.value, at);
    param.linearRampToValueAtTime(target, at + durationMs / 1000);
  }

  private syncLoops() {
    if (!this.unlocked || this.hidden || !this.context) return;
    const wanted = new Set(
      this.environment.loops
        .filter((id) => this.cues[id]?.kind === "loop" && this.cues[id]?.src)
        .slice(0, maxDestinationLoops),
    );
    for (const [id, track] of this.loops) {
      window.clearTimeout(track.timer);
      if (wanted.has(id)) {
        this.ramp(
          track.gain.gain,
          cueGain(this.cues[id]),
          this.environment.fadeMs,
        );
      } else {
        this.ramp(track.gain.gain, 0, this.environment.fadeMs);
        track.timer = window.setTimeout(() => {
          if (this.loops.get(id) !== track) return;
          this.loops.delete(id);
          this.releaseTrack(track);
        }, this.environment.fadeMs + 30);
      }
    }
    for (const id of wanted) {
      if (this.loops.has(id)) continue;
      while (this.loops.size >= maxActiveLoops) {
        const outgoing = [...this.loops].find(([key]) => !wanted.has(key));
        if (!outgoing) break;
        this.loops.delete(outgoing[0]);
        this.releaseTrack(outgoing[1]);
      }
      try {
        const track = this.makeTrack(this.cues[id]);
        this.loops.set(id, track);
        track.onEnd = () => {
          if (this.loops.get(id) === track) this.loops.delete(id);
          this.releaseTrack(track);
        };
        track.audio.addEventListener("error", track.onEnd, { once: true });
        track.audio.loop = true;
        track.gain.gain.value = 0;
        this.ramp(
          track.gain.gain,
          cueGain(this.cues[id]),
          this.environment.fadeMs,
        );
        void track.audio.play().catch((error: unknown) => {
          const current =
            this.loops.get(id) === track && this.environment.loops.includes(id);
          if (this.loops.get(id) === track) this.loops.delete(id);
          this.releaseTrack(track);
          if (current) this.reportBlocked(error);
        });
      } catch {
        // A missing or unsupported source cannot block navigation.
      }
    }
  }

  private reportBlocked(error: unknown) {
    if (
      !this.unlocked ||
      this.hidden ||
      !error ||
      typeof error !== "object" ||
      !("name" in error) ||
      error.name !== "NotAllowedError"
    )
      return;
    this.unlocked = false;
    this.stopAll();
    void this.context?.suspend().catch(() => undefined);
    this.onPlaybackBlocked?.();
  }

  private makeTrack(cue: AudioCue): Track {
    if (!this.context || !cue.src) throw new Error("Audio source unavailable");
    const audio = new Audio(cue.src);
    audio.preload = "none";
    const source = this.context.createMediaElementSource(audio);
    const gain = this.context.createGain();
    gain.gain.value = cueGain(cue);
    source.connect(gain);
    gain.connect(this.buses.get(cue.channel)!);
    return { audio, source, gain };
  }

  private releaseTrack(track: Track) {
    if (track.released) return;
    track.released = true;
    window.clearTimeout(track.timer);
    if (track.onEnd) {
      track.audio.removeEventListener("ended", track.onEnd);
      track.audio.removeEventListener("error", track.onEnd);
    }
    track.audio.pause();
    track.audio.removeAttribute("src");
    track.audio.load();
    track.source.disconnect();
    track.gain.disconnect();
  }

  private stopAll() {
    for (const track of this.loops.values()) this.releaseTrack(track);
    for (const track of this.oneShots) this.releaseTrack(track);
    this.loops.clear();
    this.oneShots.clear();
  }
}
