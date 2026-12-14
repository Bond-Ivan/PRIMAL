export type FlightState =
  "GLIDING" | "UPSTROKE" | "DOWNSTROKE" | "STABILIZING" | "BANKING";

export interface FlightSample {
  state: FlightState;
  deflection: number;
  bodyPitch: number;
  bodyRoll: number;
  bob: number;
}

export const CYCLE_SECONDS = 7.4;
export const WINGBEAT_AMPLITUDE = 0.65;

const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

const keys: readonly [number, number][] = [
  [0, 0],
  [4.25, 0],
  [4.88, 1],
  [5.51, 0],
  [6.1, -1],
  [6.75, 0],
  [CYCLE_SECONDS, 0],
];

export function sampleFlight(seconds: number): FlightSample {
  const time = ((seconds % CYCLE_SECONDS) + CYCLE_SECONDS) % CYCLE_SECONDS;
  let deflection = 0;
  for (let index = 1; index < keys.length; index++) {
    const [end, value] = keys[index];
    if (time > end) continue;
    const [start, previous] = keys[index - 1];
    deflection =
      previous + (value - previous) * smooth((time - start) / (end - start));
    break;
  }
  const state: FlightState =
    time < 4.25
      ? "GLIDING"
      : time < 5.51
        ? "UPSTROKE"
        : time < 6.75
          ? "DOWNSTROKE"
          : "STABILIZING";
  const active = Math.abs(deflection);
  return {
    state,
    deflection:
      deflection * WINGBEAT_AMPLITUDE +
      (1 - active) * 0.012 * Math.sin(seconds * 1.3),
    bodyPitch: -1.2 * deflection + 0.5 * Math.sin(seconds * 0.51),
    bodyRoll: 1.4 * Math.sin(seconds * 0.29 + 0.6),
    bob: -5 * deflection + 3 * Math.sin(seconds * 0.63),
  };
}

export function staticFlight(): FlightSample {
  return { state: "GLIDING", deflection: 0, bodyPitch: 0, bodyRoll: 0, bob: 0 };
}
