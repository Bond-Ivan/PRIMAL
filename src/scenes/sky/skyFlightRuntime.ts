import type { SkyFlightSample } from "./skyFlight";
import { smoothSky } from "./skyFlight";
import { GLIDE_OFFSET_Y, RIG_HEIGHT, RIG_WIDTH } from "./pterosaurRigConfig";

const px = (n: number) => `${n.toFixed(2)}px`;

/** Writes only world, camera and transition transforms; the mesh owns anatomy. */
export function applySkyFlight(
  section: HTMLElement,
  sample: SkyFlightSample,
  progress: number,
  pointer: { x: number; y: number },
  idle: { x: number; y: number },
  mobile: boolean,
  tablet: boolean,
  staticMode: boolean,
) {
  const world = section.querySelector<HTMLElement>("[data-ptero-world]");
  const rig = section.querySelector<HTMLElement>("[data-ptero-rig]");
  const camera = section.querySelector<HTMLElement>("[data-ptero-camera]");
  const pointerNode = section.querySelector<HTMLElement>(
    "[data-ptero-pointer]",
  );
  const idleNode = section.querySelector<HTMLElement>("[data-ptero-idle]");
  const depth = section.querySelector<HTMLElement>("[data-ptero-depth]");
  const flight = section.querySelector<HTMLElement>("[data-ptero-scroll]");
  const viewport = section.querySelector<HTMLElement>("[data-sky-viewport]");
  if (
    !world ||
    !rig ||
    !camera ||
    !pointerNode ||
    !idleNode ||
    !depth ||
    !flight ||
    !viewport
  )
    return;

  const approach = staticMode ? 0 : sample.approach;
  const scale = staticMode ? sample.scale : sample.approachScale;
  // Aim the existing left wing at the lens while keeping its screen position
  // continuous as the scale origin moves from the body toward the membrane.
  const wingX = 660 / RIG_WIDTH;
  const wingY = (GLIDE_OFFSET_Y + 235) / RIG_HEIGHT;
  const originX = 0.5 + (wingX - 0.5) * approach;
  const originY = 0.53 + (wingY - 0.53) * approach;
  const width = rig.offsetWidth;
  const height = rig.offsetHeight;
  const viewportWidth = viewport.clientWidth;
  const viewportHeight = viewport.clientHeight;
  const initialWingX =
    sample.x * viewportWidth + (wingX - 0.5) * width * sample.scale;
  const initialWingY =
    sample.y * viewportHeight +
    (wingY - 0.5 + (wingY - 0.53) * (sample.scale - 1)) * height;
  const targetWingX =
    initialWingX * (1 - approach) + viewportWidth * 0.5 * approach;
  const targetWingY =
    initialWingY * (1 - approach) + viewportHeight * 0.5 * approach;
  const worldX =
    targetWingX - (wingX - 0.5 + (wingX - originX) * (scale - 1)) * width;
  const worldY =
    targetWingY - (wingY - 0.5 + (wingY - originY) * (scale - 1)) * height;

  world.style.zIndex = String(approach > 0.7 ? 100 : sample.zIndex);
  rig.style.setProperty(
    "--ptero-world-x",
    `${((worldX / viewportWidth) * 100).toFixed(3)}%`,
  );
  rig.style.setProperty(
    "--ptero-world-y",
    `${((worldY / viewportHeight) * 100).toFixed(3)}%`,
  );
  camera.style.setProperty(
    "--ptero-camera-x",
    px((sample.depth - 0.35) * 14 * progress * (1 - approach)),
  );
  camera.style.setProperty(
    "--ptero-camera-y",
    px(25 * sample.depth * progress * (1 - approach)),
  );
  const pointerScale = mobile ? 0 : tablet ? 0.67 : 1;
  pointerNode.style.setProperty(
    "--ptero-pointer-x",
    px(-pointer.x * sample.pointerX * pointerScale * (1 - approach)),
  );
  pointerNode.style.setProperty(
    "--ptero-pointer-y",
    px(-pointer.y * sample.pointerY * pointerScale * (1 - approach)),
  );
  idleNode.style.setProperty(
    "--ptero-idle-x",
    px(staticMode ? 0 : idle.x * sample.idleFactor * (1 - approach)),
  );
  idleNode.style.setProperty(
    "--ptero-idle-y",
    px(staticMode ? 0 : idle.y * sample.idleFactor * (1 - approach)),
  );
  depth.style.setProperty("--ptero-depth-scale", scale.toFixed(4));
  depth.style.setProperty("--ptero-focus-x", `${(originX * 100).toFixed(3)}%`);
  depth.style.setProperty("--ptero-focus-y", `${(originY * 100).toFixed(3)}%`);
  depth.style.setProperty("--ptero-saturation", sample.saturation.toFixed(3));
  depth.style.setProperty("--ptero-contrast", sample.contrast.toFixed(3));
  depth.style.setProperty("--ptero-brightness", sample.brightness.toFixed(3));
  depth.style.setProperty("--ptero-blur", px(sample.blur));
  flight.style.setProperty(
    "--ptero-flight-roll",
    `${(staticMode ? 0 : (sample.roll + sample.pitch * 0.25) * (1 - approach)).toFixed(2)}deg`,
  );

  section.dataset.skyPhase = String(sample.phase);
  rig.dataset.flightDepth = sample.depth.toFixed(3);
  rig.dataset.flightDistance = sample.distance.toFixed(3);
  rig.dataset.flightScale = scale.toFixed(3);
  rig.dataset.flightApproach = approach.toFixed(3);
  rig.dataset.flightPointerAmplitude = sample.pointerX.toFixed(1);
  rig.dataset.flightZ = String(sample.zIndex);
  section.dataset.wingActive = String(approach > 0.95);
  section.style.setProperty("--wing-approach", approach.toFixed(3));
  section.style.setProperty(
    "--wing-detail-opacity",
    (staticMode ? 0 : smoothSky((progress - 0.97) / 0.015)).toFixed(4),
  );
  section.style.setProperty(
    "--phase5-copy-opacity",
    (0.55 * (1 - smoothSky((progress - 0.87) / 0.05))).toFixed(3),
  );
}
