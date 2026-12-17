/** One WebGL overlay for the registered base, both wet cutouts and distant canopy. */
import { crocodilianAnchors } from "./crocodilianMotion";

export interface CrocodilianWaterInput {
  reveal: number;
  eyeAlpha: number;
  bridgeAlpha: number;
  fullAlpha: number;
  jawShot: boolean;
  splash: number;
  waterline: number;
  rippleStrength: number;
}

export interface RiverWaterInput {
  time: number;
  wind: number;
  farReveal: number;
  nearReveal: number;
  quality: "full" | "light";
  crocodilian?: CrocodilianWaterInput;
}

export interface RiverWaterRuntime {
  draw(input: RiverWaterInput): void;
  dispose(): void;
}

type ArtId = "base" | "far" | "near";
type Rect = { x: number; y: number; w: number; h: number };

export const riverContactAnchors = {
  nearMuzzle: { x: 627, y: 782 },
  nearForeleg: { x: 1150, y: 795 },
  farMuzzle: { x: 418, y: 652 },
  farForeleg: { x: 100, y: 652 },
} as const;

const vertexSource = `
attribute vec2 a_corner;
uniform vec4 u_rect;
uniform vec2 u_canvasSize;
varying vec2 v_uv;
varying vec2 v_pos;
void main() {
  vec2 pos = u_rect.xy + a_corner * u_rect.zw;
  v_pos = pos;
  v_uv = vec2(a_corner.x, 1.0 - a_corner.y);
  gl_Position = vec4(pos.x / u_canvasSize.x * 2.0 - 1.0,
                     1.0 - pos.y / u_canvasSize.y * 2.0, 0.0, 1.0);
}`;

const fragmentSource = `
precision highp float;
varying vec2 v_uv;
varying vec2 v_pos;
uniform vec2 u_canvasSize;
uniform sampler2D u_image;
uniform sampler2D u_mask;
uniform sampler2D u_nearImage;
uniform sampler2D u_farImage;
uniform vec4 u_rect;
uniform vec4 u_baseRect;
uniform vec4 u_nearRect;
uniform vec4 u_farRect;
uniform vec4 u_contacts[4];
uniform vec2 u_reveals;
uniform float u_time;
uniform float u_wind;
uniform float u_quality;
uniform float u_kind;
uniform float u_crocMode;
uniform float u_waterline;
uniform float u_eyeAlpha;
uniform float u_bridgeAlpha;
uniform float u_fullAlpha;
uniform float u_jawShot;
uniform float u_splash;

float animalAlpha(sampler2D image, vec4 rect, vec2 pos) {
  vec2 uv = (pos - rect.xy) / rect.zw;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  return texture2D(image, vec2(uv.x, 1.0 - uv.y)).a;
}

float coverAlpha(sampler2D image, vec4 rect, vec2 pos, float reveal) {
  return smoothstep(0.03, 0.75, animalAlpha(image, rect, pos)) * reveal;
}

vec2 safeDirection(vec2 delta) {
  return delta / max(length(delta), 1.0);
}

float ripple(vec4 contact, float seed) {
  if (contact.w < 0.01) return 0.0;
  vec2 d = v_pos - contact.xy;
  float distanceToContact = length(vec2(d.x, d.y * 2.35));
  if (distanceToContact > 110.0 * contact.z) return 0.0;
  float life = fract(u_time / (3.15 + seed * 0.47) + seed * 0.31);
  float radius = (6.0 + life * 73.0) * contact.z;
  float width = (4.0 + life * 7.0) * contact.z;
  float band = exp(-pow((distanceToContact - radius) / max(width, 1.0), 2.0));
  return band * pow(1.0 - life, 1.45) * contact.w;
}

float crocodilianVisibility(sampler2D image, vec4 rect, vec2 pos, float jaws) {
  vec2 uv = (pos - rect.xy) / rect.zw;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  float alpha = texture2D(image, vec2(uv.x, 1.0 - uv.y)).a;
  if (jaws < 0.5) {
    vec2 leftEye = (uv - vec2(0.29, 0.42)) / vec2(0.063, 0.10);
    vec2 rightEye = (uv - vec2(0.62, 0.42)) / vec2(0.063, 0.10);
    float eyes = max(1.0 - smoothstep(0.7, 1.15, length(leftEye)),
                     1.0 - smoothstep(0.7, 1.15, length(rightEye)));
    vec2 bridgePos = (uv - vec2(0.46, 0.46)) / vec2(0.22, 0.11);
    float bridge = 1.0 - smoothstep(0.7, 1.1, length(bridgePos));
    alpha *= max(u_fullAlpha, max(u_eyeAlpha * eyes, u_bridgeAlpha * bridge));
  }
  return alpha * (1.0 - smoothstep(u_waterline - 3.0, u_waterline + 4.0, pos.y));
}

void main() {
  vec2 world = (v_pos - u_baseRect.xy) / u_baseRect.zw;
  if (u_kind > 4.5) {
    // A short local crest marks the cut without stretching water into a curtain.
    if (u_splash < 0.012) discard;
    float x = (v_pos.x / u_canvasSize.x - 0.54) / 0.58;
    float shape = exp(-x * x * 2.1);
    float crest = u_waterline - u_canvasSize.y * (0.08 + 0.10 * u_splash) * shape;
    float band = exp(-pow((v_pos.y - crest) / (16.0 + 22.0 * u_splash), 2.0));
    float lower = smoothstep(crest - 6.0, crest + 42.0, v_pos.y)
                  * (1.0 - smoothstep(u_waterline + 20.0, u_waterline + 120.0, v_pos.y));
    float alpha = u_splash * shape * (band * 0.50 + lower * 0.24);
    if (alpha < 0.008) discard;
    vec2 samplePos = vec2(v_pos.x + sin(v_pos.y * 0.09 + u_time * 1.4) * 4.0,
                          max(u_waterline + 12.0, v_pos.y));
    vec2 uv = clamp((samplePos - u_baseRect.xy) / u_baseRect.zw, 0.0, 1.0);
    vec4 water = texture2D(u_image, vec2(uv.x, 1.0 - uv.y));
    float foam = band * 0.09;
    gl_FragColor = vec4((water.rgb + vec3(foam * 0.8, foam * 0.7, foam * 0.4)) * alpha, alpha);
    return;
  }
  if (u_kind > 3.5) {
    // A dark, broken reflection is sampled from the currently visible shot.
    float depth = v_pos.y - u_waterline;
    float reflectionDepth = u_jawShot > 0.5 ? 190.0 : 125.0;
    if (depth < 0.0 || depth > reflectionDepth) discard;
    vec2 reflected = vec2(v_pos.x + sin(v_pos.y * 0.16 + u_time * 1.23 + v_pos.x * 0.018) * (2.0 + depth * 0.035),
                          u_waterline - depth * 0.68);
    float visible = u_jawShot > 0.5
      ? crocodilianVisibility(u_farImage, u_farRect, reflected, 1.0)
      : crocodilianVisibility(u_nearImage, u_nearRect, reflected, 0.0);
    float waterMask = texture2D(u_mask, v_uv).r;
    float fractured = 0.55 + 0.25 * sin(v_pos.y * 0.31 + u_time * 1.7);
    float alpha = visible * waterMask * (1.0 - smoothstep(12.0, reflectionDepth, depth))
                  * fractured * (u_jawShot > 0.5 ? 0.20 : 0.16);
    if (alpha < 0.005) discard;
    vec4 source = u_jawShot > 0.5
      ? texture2D(u_farImage, vec2((reflected.x - u_farRect.x) / u_farRect.z,
                                   1.0 - (reflected.y - u_farRect.y) / u_farRect.w))
      : texture2D(u_nearImage, vec2((reflected.x - u_nearRect.x) / u_nearRect.z,
                                    1.0 - (reflected.y - u_nearRect.y) / u_nearRect.w));
    gl_FragColor = vec4(source.rgb * alpha * vec3(0.60, 0.67, 0.64), alpha);
    return;
  }
  if (u_kind > 2.5) {
    // Only dark upper foliage is re-sampled; trunk and sky stay on the original plate.
    vec2 rightTree = (world - vec2(0.72, 0.13)) / vec2(0.19, 0.17);
    vec2 hangingLeaves = (world - vec2(0.29, 0.045)) / vec2(0.16, 0.12);
    float region = max(1.0 - smoothstep(0.6, 1.0, length(rightTree)),
                       1.0 - smoothstep(0.6, 1.0, length(hangingLeaves)));
    if (region < 0.01) discard;
    vec4 original = texture2D(u_image, v_uv);
    float dark = 1.0 - smoothstep(0.28, 0.65, dot(original.rgb, vec3(0.3, 0.59, 0.11)));
    float foliage = smoothstep(0.015, 0.07, original.r - original.b);
    float alpha = region * dark * foliage * 0.74;
    if (alpha < 0.01) discard;
    float sway = (sin(u_time * 0.35 + world.x * 9.0) * 0.65 + u_wind * 0.65)
                 * (0.4 + 0.6 * u_quality);
    vec2 offset = vec2(sway / u_rect.z, 0.22 * sway / u_rect.w);
    vec4 color = texture2D(u_image, clamp(v_uv + offset, 0.0, 1.0));
    alpha *= smoothstep(0.015, 0.07, color.r - color.b);
    float nearCover = coverAlpha(u_nearImage, u_nearRect, v_pos, u_reveals.y);
    float farCover = coverAlpha(u_farImage, u_farRect, v_pos, u_reveals.x);
    float visible = alpha * (1.0 - max(nearCover, farCover));
    gl_FragColor = vec4(color.rgb * visible, visible);
    return;
  }

  float mask = texture2D(u_mask, v_uv).r;
  if (mask < 0.015) discard;
  float depth = smoothstep(0.40, 0.96, world.y);
  vec2 coord = vec2(world.x * 1672.0, world.y * 941.0);
  float large = sin(coord.y * 0.077 - u_time * 1.18 + coord.x * 0.012
                    + sin(coord.x * 0.008 + u_time * 0.13) * 0.52);
  float medium = sin(coord.y * 0.19 - u_time * 1.72 + coord.x * 0.027
                     + sin(coord.y * 0.035 + u_time * 0.21) * 0.8);
  float fine = u_quality > 0.7
    ? sin(coord.y * 0.39 - u_time * 2.33 + coord.x * 0.066) : 0.0;
  float amplitude = mix(0.7, 3.3, depth) * (0.75 + 0.25 * u_quality);
  vec2 warp = vec2((large * 0.60 + medium * 0.28 + fine * 0.12) * amplitude,
                   (medium * 0.52 + large * 0.27 + fine * 0.16) * amplitude * 0.55);
  warp.x += u_wind * (0.18 + depth * 0.35);

  float r0 = ripple(u_contacts[0], 0.2) + 0.48 * ripple(u_contacts[0], 1.8);
  float r1 = ripple(u_contacts[1], 0.9);
  float r2 = ripple(u_contacts[2], 2.4) + 0.35 * ripple(u_contacts[2], 0.7);
  float r3 = ripple(u_contacts[3], 1.5);
  float rings = r0 + r1 + r2 + r3;
  warp += safeDirection(v_pos - u_contacts[0].xy) * r0 * 1.6;
  warp += safeDirection(v_pos - u_contacts[1].xy) * r1 * 1.0;
  warp += safeDirection(v_pos - u_contacts[2].xy) * r2 * 1.2;
  warp += safeDirection(v_pos - u_contacts[3].xy) * r3 * 0.8;
  vec2 shiftedUv = clamp(v_uv + vec2(warp.x / u_rect.z, -warp.y / u_rect.w), 0.0, 1.0);
  float shiftedMask = texture2D(u_mask, shiftedUv).r;
  float coverage = smoothstep(0.04, 0.8, min(mask, shiftedMask));
  if (coverage < 0.01) discard;
  vec4 originalColor = texture2D(u_image, v_uv);
  vec4 color = texture2D(u_image, shiftedUv);
  float edgeSafety = smoothstep(0.12, 0.85, min(originalColor.a, color.a));
  if (u_kind > 0.5) color.rgb = mix(originalColor.rgb, color.rgb, edgeSafety);
  float brightness = dot(color.rgb, vec3(0.29, 0.57, 0.14));
  float sunPath = exp(-pow((world.x - (0.28 + depth * 0.07)) / 0.16, 2.0));
  float crest = pow(max(0.0, medium * 0.7 + fine * 0.3), 4.0);
  float glint = sunPath * depth * crest * smoothstep(0.27, 0.68, brightness);
  float shallow = smoothstep(0.77, 0.92, world.y) *
                  max(0.0, large * medium) * smoothstep(0.2, 0.6, brightness);
  color.rgb += color.a * (vec3(0.11, 0.075, 0.026) * glint +
               vec3(0.024, 0.026, 0.016) * shallow +
               vec3(0.048, 0.038, 0.022) * rings * smoothstep(0.20, 0.60, brightness));
  float opacity = coverage;
  if (u_kind > 0.5) opacity *= edgeSafety;
  if (u_kind < 0.5) {
    float nearCover = coverAlpha(u_nearImage, u_nearRect, v_pos, u_reveals.y);
    float farCover = coverAlpha(u_farImage, u_farRect, v_pos, u_reveals.x);
    opacity *= 1.0 - max(nearCover, farCover);
  } else if (u_kind < 1.5) {
    // The farther animal's baked water must stay behind the nearer animal.
    float nearCover = coverAlpha(u_nearImage, u_nearRect, v_pos, u_reveals.y);
    opacity *= u_reveals.x * (1.0 - nearCover);
  } else {
    opacity *= u_reveals.y;
  }
  if (u_crocMode > 0.5 && u_kind < 0.5 && v_pos.y < u_waterline + 5.0) {
    float animal = u_jawShot > 0.5
      ? crocodilianVisibility(u_farImage, u_farRect, v_pos, 1.0)
      : crocodilianVisibility(u_nearImage, u_nearRect, v_pos, 0.0);
    opacity *= 1.0 - smoothstep(0.05, 0.85, animal);
  }
  gl_FragColor = vec4(color.rgb * opacity, color.a * opacity);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("River shader allocation failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const reason = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`River shader compile failed: ${reason}`);
  }
  return shader;
}

function texture(gl: WebGLRenderingContext, image: HTMLImageElement) {
  const result = gl.createTexture();
  if (!result) throw new Error("River texture allocation failed");
  gl.bindTexture(gl.TEXTURE_2D, result);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return result;
}

function relativeRect(element: HTMLElement, space: HTMLElement): Rect {
  const parent = space.getBoundingClientRect();
  const child = element.getBoundingClientRect();
  const scaleX = space.clientWidth / parent.width;
  const scaleY = space.clientHeight / parent.height;
  return {
    x: (child.left - parent.left) * scaleX,
    y: (child.top - parent.top) * scaleY,
    w: child.width * scaleX,
    h: child.height * scaleY,
  };
}

export async function createRiverWaterRuntime(
  canvas: HTMLCanvasElement,
  space: HTMLElement,
  mode: "river" | "crocodilian" = "river",
): Promise<RiverWaterRuntime | null> {
  if (!("WebGLRenderingContext" in window)) return null;
  const art = Object.fromEntries(
    (["base", "far", "near"] as const).map((id) => {
      const layer = space.querySelector<HTMLElement>(
        `[data-river-layer="${id}"]`,
      )!;
      return [
        id,
        {
          image: layer.querySelector<HTMLImageElement>(
            "img:not([data-river-mask])",
          )!,
          mask: layer.querySelector<HTMLImageElement>("img[data-river-mask]")!,
        },
      ];
    }),
  ) as Record<ArtId, { image: HTMLImageElement; mask: HTMLImageElement }>;
  try {
    await Promise.all(
      Object.values(art).flatMap(({ image, mask }) => [
        image.decode(),
        mask.decode(),
      ]),
    );
  } catch {
    return null;
  }
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  const textures: WebGLTexture[] = [];
  try {
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    program = gl.createProgram();
    if (!program) throw new Error("River program allocation failed");
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(
        `River program link failed: ${gl.getProgramInfoLog(program)}`,
      );
    }
    buffer = gl.createBuffer();
    if (!buffer) throw new Error("River quad allocation failed");
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const handles = Object.fromEntries(
      (["base", "far", "near"] as const).map((id) => {
        const image = texture(gl, art[id].image);
        const mask = texture(gl, art[id].mask);
        textures.push(image, mask);
        return [id, { image, mask }];
      }),
    ) as Record<ArtId, { image: WebGLTexture; mask: WebGLTexture }>;
    const uniform = (name: string) => gl.getUniformLocation(program!, name);
    const locations = {
      rect: uniform("u_rect"),
      baseRect: uniform("u_baseRect"),
      nearRect: uniform("u_nearRect"),
      farRect: uniform("u_farRect"),
      canvasSize: uniform("u_canvasSize"),
      reveals: uniform("u_reveals"),
      contacts: uniform("u_contacts[0]"),
      time: uniform("u_time"),
      wind: uniform("u_wind"),
      quality: uniform("u_quality"),
      kind: uniform("u_kind"),
      crocMode: uniform("u_crocMode"),
      waterline: uniform("u_waterline"),
      eyeAlpha: uniform("u_eyeAlpha"),
      bridgeAlpha: uniform("u_bridgeAlpha"),
      fullAlpha: uniform("u_fullAlpha"),
      jawShot: uniform("u_jawShot"),
      splash: uniform("u_splash"),
      image: uniform("u_image"),
      mask: uniform("u_mask"),
      nearImage: uniform("u_nearImage"),
      farImage: uniform("u_farImage"),
    };
    gl.useProgram(program);
    const corner = gl.getAttribLocation(program, "a_corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const bind = (
      unit: number,
      value: WebGLTexture,
      location: WebGLUniformLocation | null,
    ) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, value);
      gl.uniform1i(location, unit);
    };
    const setRect = (location: WebGLUniformLocation | null, rect: Rect) =>
      gl.uniform4f(location, rect.x, rect.y, rect.w, rect.h);
    const contacts = new Float32Array(16);
    let previousTime = -1;
    const touch = matchMedia("(pointer: coarse)").matches;
    let previousQuality: RiverWaterInput["quality"] | null = null;
    let lost = false;
    const onLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      canvas.dataset.waterState = "fallback";
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.dataset.waterState = "ready";
    canvas.dataset.waterRenderer = "webgl";
    canvas.dataset.waterTextureCount = String(textures.length);
    return {
      draw(input) {
        if (lost || gl.isContextLost()) return;
        if (input.quality === "light" && input.time - previousTime < 1 / 24)
          return;
        previousTime = input.time;
        const width = Math.max(1, space.clientWidth);
        const height = Math.max(1, space.clientHeight);
        const maxPixels =
          input.quality === "light" ? 900_000 : touch ? 1_100_000 : 2_200_000;
        const maxDpr = input.quality === "light" ? 0.9 : 1.35;
        const ratio = Math.min(
          window.devicePixelRatio || 1,
          maxDpr,
          Math.sqrt(maxPixels / (width * height)),
        );
        const pixelWidth = Math.max(1, Math.round(width * ratio));
        const pixelHeight = Math.max(1, Math.round(height * ratio));
        if (
          canvas.width !== pixelWidth ||
          canvas.height !== pixelHeight ||
          previousQuality !== input.quality
        ) {
          canvas.width = pixelWidth;
          canvas.height = pixelHeight;
          previousQuality = input.quality;
          gl.viewport(0, 0, pixelWidth, pixelHeight);
          canvas.dataset.waterResolution = `${pixelWidth}x${pixelHeight}`;
        }
        const base = relativeRect(art.base.image, space);
        const near = relativeRect(art.near.image, space);
        const far = relativeRect(art.far.image, space);
        const writeContact = (
          index: number,
          rect: Rect,
          point: { x: number; y: number },
          size: number,
          strength: number,
        ) => {
          const offset = index * 4;
          contacts[offset] = rect.x + (rect.w * point.x) / 1672;
          contacts[offset + 1] = rect.y + (rect.h * point.y) / 941;
          contacts[offset + 2] = size;
          contacts[offset + 3] = strength;
        };
        writeContact(
          0,
          near,
          riverContactAnchors.nearMuzzle,
          1,
          input.nearReveal,
        );
        writeContact(
          1,
          near,
          riverContactAnchors.nearForeleg,
          0.58,
          input.nearReveal * 0.38,
        );
        writeContact(
          2,
          far,
          riverContactAnchors.farMuzzle,
          0.55,
          input.farReveal * 0.65,
        );
        writeContact(
          3,
          far,
          riverContactAnchors.farForeleg,
          0.34,
          input.farReveal * 0.3,
        );
        const croc = input.crocodilian;
        const waterline = (croc?.waterline ?? 0.621) * height;
        if (croc) {
          const rect = croc.jawShot ? far : near;
          const points = croc.jawShot
            ? [
                crocodilianAnchors.jawFront,
                crocodilianAnchors.jawRear,
                crocodilianAnchors.jawEye,
                crocodilianAnchors.muzzle,
              ]
            : [
                crocodilianAnchors.leftEye,
                crocodilianAnchors.rightEye,
                crocodilianAnchors.muzzle,
                crocodilianAnchors.rightShoulder,
              ];
          const contactScale = croc.jawShot ? 1 : Math.min(1, rect.w / 1600);
          points.forEach((point, index) => {
            writeContact(
              index,
              rect,
              point,
              (index === 2 ? 0.8 : 0.58) * contactScale,
              croc.rippleStrength * [0.66, 0.66, 0.85, 0.4][index],
            );
            contacts[index * 4 + 1] = waterline;
          });
        }
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(locations.canvasSize, width, height);
        setRect(locations.baseRect, base);
        setRect(locations.nearRect, near);
        setRect(locations.farRect, far);
        gl.uniform4fv(locations.contacts, contacts);
        gl.uniform2f(locations.reveals, input.farReveal, input.nearReveal);
        gl.uniform1f(locations.time, input.time);
        gl.uniform1f(locations.wind, input.wind);
        gl.uniform1f(locations.quality, input.quality === "light" ? 0.55 : 1);
        gl.uniform1f(locations.crocMode, mode === "crocodilian" ? 1 : 0);
        gl.uniform1f(locations.waterline, waterline);
        gl.uniform1f(locations.eyeAlpha, croc?.eyeAlpha ?? 0);
        gl.uniform1f(locations.bridgeAlpha, croc?.bridgeAlpha ?? 0);
        gl.uniform1f(locations.fullAlpha, croc?.fullAlpha ?? 0);
        gl.uniform1f(locations.jawShot, croc?.jawShot ? 1 : 0);
        gl.uniform1f(locations.splash, croc?.splash ?? 0);
        bind(2, handles.near.image, locations.nearImage);
        bind(3, handles.far.image, locations.farImage);
        const passes =
          mode === "crocodilian"
            ? ([
                ["base", 0],
                ["base", 4],
                ["base", 5],
              ] as const)
            : ([
                ["base", 0],
                ["far", 1],
                ["near", 2],
              ] as const);
        for (const [id, kind] of passes) {
          const rect = id === "base" ? base : id === "far" ? far : near;
          setRect(locations.rect, rect);
          gl.uniform1f(locations.kind, kind);
          bind(0, handles[id].image, locations.image);
          bind(1, handles[id].mask, locations.mask);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        canvas.dataset.waterFrame = String(
          Number(canvas.dataset.waterFrame || 0) + 1,
        );
        canvas.dataset.waterTime = input.time.toFixed(2);
        if (croc) canvas.dataset.crocWaterline = waterline.toFixed(2);
        canvas.dataset.rippleNear = `${contacts[0].toFixed(2)},${contacts[1].toFixed(2)}`;
        canvas.dataset.rippleFar = `${contacts[8].toFixed(2)},${contacts[9].toFixed(2)}`;
      },
      dispose() {
        canvas.removeEventListener("webglcontextlost", onLost);
        textures.forEach((item) => gl.deleteTexture(item));
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.dataset.waterState = "disposed";
      },
    };
  } catch (error) {
    textures.forEach((item) => gl.deleteTexture(item));
    if (buffer) gl.deleteBuffer(buffer);
    if (program) gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    console.warn("River water renderer unavailable", error);
    return null;
  }
}
