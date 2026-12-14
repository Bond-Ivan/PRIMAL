import masterConfig from "../../../assets/scene-06/rig/trex-master.json";
import closeupConfig from "../../../assets/scene-06/rig/trex-closeup.json";
import fernConfig from "../../../assets/scene-06/rig/fern-rig.json";
import treeConfig from "../../../assets/scene-06/rig/tree-rig.json";
// The approved rig modules are pure JavaScript and are shared with the asset validators.
// @ts-expect-error The supplied JavaScript rig has no TypeScript declaration.
import { createTrexRig } from "../../../assets/scene-06/rig/trex-rig.mjs";
// @ts-expect-error The supplied JavaScript rig has no TypeScript declaration.
import { createFernRig } from "../../../assets/scene-06/rig/fern-rig.mjs";
// @ts-expect-error The supplied JavaScript rig has no TypeScript declaration.
import { createTreeRig } from "../../../assets/scene-06/rig/tree-rig.mjs";
import { kingLayers } from "./assets";
import type { KingCinematicLayout } from "./cinematic-timeline.mjs";
import type { KingTextureId } from "./layout.mjs";
import { kingShadowGeometry } from "./kingShadow";

interface Rig {
  width: number;
  height: number;
  uv: Float32Array;
  rest: Float32Array;
  positions: Float32Array;
  indices: Uint16Array;
  poseAtTime: (seconds: number, strength: number) => Float32Array;
  projectSourcePoint: (x: number, y: number, p?: Float32Array) => number[];
  blinkAtTime?: (seconds: number, strength: number) => number;
}
interface Plane {
  image: WebGLTexture;
  position: WebGLBuffer;
  uv: WebGLBuffer;
  indices: WebGLBuffer;
  count: number;
  width: number;
  height: number;
  rig?: Rig;
}
export interface KingRenderStats {
  frames: number;
  meanMs: number;
  medianMs: number;
  p95Ms: number;
  lastDraws: number;
  bufferWidth: number;
  bufferHeight: number;
  contexts: 1;
}
export interface KingRenderer {
  render: (
    layout: KingCinematicLayout,
    seconds: number,
    reduced: boolean,
    quality: string,
  ) => void;
  stats: () => KingRenderStats;
  dispose: () => void;
  project: (
    id: "master" | "closeup" | "ferns" | "tree",
    x: number,
    y: number,
    layout: KingCinematicLayout,
  ) => [number, number];
}

const vertex = `
attribute vec2 aPosition;
attribute vec2 aUV;
uniform vec4 uRect;
uniform vec2 uSource;
uniform vec2 uViewport;
varying vec2 vUV;
void main() {
  vec2 screen = uRect.xy + aPosition / uSource * uRect.zw;
  gl_Position = vec4(screen.x / uViewport.x * 2.0 - 1.0, 1.0 - screen.y / uViewport.y * 2.0, 0.0, 1.0);
  vUV = aUV;
}`;
const fragment = `
precision highp float;
varying vec2 vUV;
uniform sampler2D uImage;
uniform sampler2D uMask;
uniform sampler2D uMask2;
uniform sampler2D uAtlas;
uniform sampler2D uBackdrop;
uniform vec2 uViewport;
uniform vec2 uVent;
uniform vec4 uBlinkBox;
uniform vec2 uSource;
uniform float uTime;
uniform float uMotion;
uniform float uFrame;
uniform float uShadowAlpha;
uniform int uMode;
float waves(float x) { return sin(x) * 0.65 + sin(x * 2.0 + 1.4) * 0.25 + sin(x * 3.0 - 0.7) * 0.10; }
void main() {
  if (uMode == 4) {
    float r = length((vUV - 0.5) * 2.0);
    float a = (1.0 - smoothstep(0.12, 1.0, r)) * uShadowAlpha;
    gl_FragColor = vec4(vec3(0.035, 0.024, 0.019) * a, a);
    return;
  }
  if (uMode == 5) {
    vec2 screen = vUV * uViewport;
    vec2 d = screen - uVent;
    float region = (1.0 - smoothstep(60.0, 190.0, length(vec2(d.x * 0.85, d.y * 1.6)))) *
      1.0 - smoothstep(-36.0, 22.0, d.y);
    float t = uTime * 0.45;
    vec2 wobble = vec2(waves(screen.y * 0.08 + t * 2.3 + screen.x * 0.018),
      waves(screen.x * 0.065 - t * 1.7 + screen.y * 0.02)) * region * uMotion * 1.7 / uViewport;
    gl_FragColor = texture2D(uBackdrop, clamp(vec2(vUV.x, 1.0 - vUV.y) + wobble, 0.0, 1.0));
    return;
  }
  vec2 sampleUV = vUV;
  float dissolve = 1.0;
  if (uMode == 1) {
    vec3 motion = texture2D(uMask, vUV).rgb;
    float sourceY = vUV.y * uSource.y;
    float loose = 1.0 - smoothstep(1578.5 - 280.0, 1578.5 - 62.0, sourceY);
    float t = uTime * 6.2831853 / 12.0;
    float rise = sin(t + vUV.y * 3.8) * 0.5 + 0.5;
    float drift = waves(t + vUV.y * 4.0) * 38.0;
    float expand = (vUV.x - 0.4497) * 0.065 * uSource.x * (0.5 + 0.5 * sin(t - 0.6));
    vec2 local = vec2(waves(t * 1.7 + vUV.y * 12.0 + vUV.x * 8.0) * 24.0,
      waves(t * 1.3 + vUV.x * 9.0 - vUV.y * 5.0) * 17.0) * motion.r;
    vec2 offset = vec2(drift + expand + local.x, -105.0 * rise + local.y) * motion.g * loose * uMotion;
    sampleUV = vUV - offset / uSource;
    dissolve = 1.0 - motion.b * uMotion * 0.18 * (0.5 + 0.5 * sin(t + vUV.x * 6.0));
  }
  vec4 texel = texture2D(uImage, sampleUV);
  if (uMode == 2) {
    float lava = texture2D(uMask, vUV).r;
    float crater = texture2D(uMask2, vUV).r;
    float t = uTime * 6.2831853 / 12.0;
    float flow = waves(vUV.y * 24.0 - t * 1.5 + vUV.x * 5.0);
    float flicker = waves(t * 1.25 + vUV.x * 13.0);
    float energy = lava * (0.07 + 0.075 * flow) + crater * (0.06 + 0.055 * flicker);
    texel.rgb += vec3(0.78, 0.27, 0.055) * energy * uMotion;
  }
  if (uMode == 3 && uFrame > 0.5) {
    vec2 pixel = vUV * uSource;
    vec2 local = (pixel - uBlinkBox.xy) / uBlinkBox.zw;
    if (all(greaterThanEqual(local, vec2(0.0))) && all(lessThan(local, vec2(1.0)))) {
      vec2 atlasUV = vec2((uFrame * uBlinkBox.z + local.x * uBlinkBox.z) / (13.0 * uBlinkBox.z), local.y);
      vec4 lid = texture2D(uAtlas, atlasUV);
      texel.rgb = lid.rgb * lid.a + texel.rgb * (1.0 - lid.a);
      texel.a = lid.a + texel.a * (1.0 - lid.a);
    }
  }
  texel.a *= dissolve;
  gl_FragColor = vec4(texel.rgb * texel.a, texel.a);
}`;
const particleVertex = `
attribute vec4 aParticle;
attribute float aKind;
uniform vec2 uViewport;
varying vec2 vData;
void main() {
 gl_Position = vec4(aParticle.x / uViewport.x * 2.0 - 1.0, 1.0 - aParticle.y / uViewport.y * 2.0, 0.0, 1.0);
 gl_PointSize = aParticle.z;
 vData = vec2(aParticle.w, aKind);
}`;
const particleFragment = `
precision mediump float;
varying vec2 vData;
void main() {
 float r = length(gl_PointCoord - 0.5) * 2.0;
 float a = (1.0 - smoothstep(0.0, 1.0, r)) * vData.x;
 vec3 color = vData.y > 1.5 ? vec3(1.0, 0.43, 0.12) : vec3(0.78, 0.72, 0.63);
 gl_FragColor = vec4(color * a, a);
}`;
function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const object = gl.createShader(type);
  if (!object) throw Error("Unable to allocate shader");
  gl.shaderSource(object, source);
  gl.compileShader(object);
  if (!gl.getShaderParameter(object, gl.COMPILE_STATUS))
    throw Error(gl.getShaderInfoLog(object) || "Shader compile failed");
  return object;
}
function program(gl: WebGLRenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  if (!p) throw Error("Unable to allocate program");
  const v = shader(gl, gl.VERTEX_SHADER, vs),
    f = shader(gl, gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(p) || "Program link failed");
  return p;
}
function texture(
  gl: WebGLRenderingContext,
  image: TexImageSource,
  linearData = false,
) {
  const t = gl.createTexture();
  if (!t) throw Error("Unable to allocate texture");
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(
    gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,
    linearData ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL,
  );
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return t;
}
async function image(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
function buffer(
  gl: WebGLRenderingContext,
  target: number,
  values: ArrayBufferView,
  usage: number,
) {
  const b = gl.createBuffer();
  if (!b) throw Error("Unable to allocate buffer");
  gl.bindBuffer(target, b);
  gl.bufferData(target, values as BufferSource, usage);
  return b;
}
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 87.7) * 43758.5453;
  return x - Math.floor(x);
}

export async function createKingRenderer(
  canvas: HTMLCanvasElement,
  fallbackImages: Map<string, HTMLImageElement>,
): Promise<KingRenderer> {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  if (!gl) throw Error("WebGL unavailable");
  const rigs: Record<string, Rig> = {
    master: createTrexRig(masterConfig),
    closeup: createTrexRig(closeupConfig),
    ferns: createFernRig(fernConfig),
    tree: createTreeRig(treeConfig),
  };
  const base = "/assets-optimized/scene-06/";
  const extras = await Promise.all([
    image(base + "s06-smoke-motion-rgb.png"),
    image(base + "s06-volcano-lava-mask.png"),
    image(base + "s06-volcano-crater-mask.png"),
    image(base + "trex-master-blink-atlas.png"),
    image(base + "trex-closeup-blink-atlas.png"),
  ]);
  const allTextures: WebGLTexture[] = [];
  const allBuffers: WebGLBuffer[] = [];
  const tex = (img: TexImageSource, linearData = false) => {
    const t = texture(gl, img, linearData);
    allTextures.push(t);
    return t;
  };
  const buf = (
    target: number,
    values: ArrayBufferView,
    usage: number = gl.STATIC_DRAW,
  ) => {
    const b = buffer(gl, target, values, usage);
    allBuffers.push(b);
    return b;
  };
  const planes = new Map<KingTextureId, Plane>();
  for (const layer of kingLayers) {
    const img = fallbackImages.get(layer.id);
    if (!img || !img.naturalWidth) throw Error(`Missing layer ${layer.id}`);
    const rig = rigs[layer.id];
    const positions =
      rig?.positions ??
      new Float32Array([
        0,
        0,
        layer.width,
        0,
        layer.width,
        layer.height,
        0,
        layer.height,
      ]);
    const uv = rig?.uv ?? new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
    const indices = rig?.indices ?? new Uint16Array([0, 1, 2, 0, 2, 3]);
    planes.set(layer.id, {
      image: tex(img),
      position: buf(
        gl.ARRAY_BUFFER,
        positions,
        rig ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW,
      ),
      uv: buf(gl.ARRAY_BUFFER, uv),
      indices: buf(gl.ELEMENT_ARRAY_BUFFER, indices),
      count: indices.length,
      width: layer.width,
      height: layer.height,
      rig,
    });
  }
  const [smokeMask, lavaMask, craterMask, masterAtlas, closeupAtlas] =
    extras.map((img, index) => tex(img, index < 3));
  const white = tex(
    new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1),
  );
  const main = program(gl, vertex, fragment),
    particlesProgram = program(gl, particleVertex, particleFragment);
  const loc = (name: string) => gl.getUniformLocation(main, name);
  const positionLoc = gl.getAttribLocation(main, "aPosition"),
    uvLoc = gl.getAttribLocation(main, "aUV");
  const quadPosition = buf(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
  );
  const quadUV = buf(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
  );
  const quadIndices = buf(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array([0, 1, 2, 0, 2, 3]),
  );
  const particleData = new Float32Array(91 * 5);
  const particleBuffer = buf(gl.ARRAY_BUFFER, particleData, gl.DYNAMIC_DRAW);
  let framebuffer: WebGLFramebuffer | null = null;
  let backdrop: WebGLTexture | null = null;
  let backdropW = 0,
    backdropH = 0;
  let disposed = false;
  let frames = 0,
    total = 0,
    lastDraws = 0;
  const samples = new Float32Array(240);
  const setUnit = (unit: number, t: WebGLTexture, name: string) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(loc(name), unit);
  };
  const dimensions = (width: number, height: number) => {
    const dpr = Math.min(devicePixelRatio || 1, 1.6);
    const w = Math.max(1, Math.round(width * dpr)),
      h = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(loc("uViewport"), width, height);
  };
  const backgroundTarget = () => {
    if (
      backdropW === canvas.width &&
      backdropH === canvas.height &&
      framebuffer &&
      backdrop
    )
      return;
    if (framebuffer) gl.deleteFramebuffer(framebuffer);
    if (backdrop) gl.deleteTexture(backdrop);
    backdrop = gl.createTexture();
    framebuffer = gl.createFramebuffer();
    if (!backdrop || !framebuffer)
      throw Error("Unable to allocate heat background");
    gl.bindTexture(gl.TEXTURE_2D, backdrop);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      canvas.width,
      canvas.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      backdrop,
      0,
    );
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error("Heat background framebuffer incomplete");
    backdropW = canvas.width;
    backdropH = canvas.height;
  };
  const bindQuad = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, quadPosition);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadUV);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadIndices);
  };
  const drawRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    mode: number,
    alpha = 1,
  ) => {
    bindQuad();
    gl.uniform4f(loc("uRect"), x, y, w, h);
    gl.uniform2f(loc("uSource"), 1, 1);
    gl.uniform1i(loc("uMode"), mode);
    gl.uniform1f(loc("uShadowAlpha"), alpha);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    lastDraws++;
  };
  const drawLayer = (
    id: KingTextureId,
    layout: KingCinematicLayout,
    seconds: number,
    reduced: boolean,
  ) => {
    const plane = planes.get(id)!;
    const rect = layout.rects[id];
    if (plane.rig) {
      plane.rig.poseAtTime(
        seconds,
        reduced ? 0 : id === "master" || id === "closeup" ? 1 : 1,
      );
      gl.bindBuffer(gl.ARRAY_BUFFER, plane.position);
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        0,
        plane.rig.positions as Float32Array<ArrayBuffer>,
      );
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, plane.position);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, plane.uv);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, plane.indices);
    gl.uniform4f(loc("uRect"), rect.x, rect.y, rect.w, rect.h);
    gl.uniform2f(loc("uSource"), plane.width, plane.height);
    const mode =
      id === "smoke"
        ? 1
        : id === "volcano"
          ? 2
          : id === "master" || id === "closeup"
            ? 3
            : 0;
    gl.uniform1i(loc("uMode"), mode);
    if (mode === 1) setUnit(1, smokeMask, "uMask");
    if (mode === 2) {
      setUnit(1, lavaMask, "uMask");
      setUnit(2, craterMask, "uMask2");
    }
    if (mode === 3) {
      const config = id === "master" ? masterConfig : closeupConfig;
      const blink = plane.rig?.blinkAtTime?.(seconds, reduced ? 0 : 1) ?? 0;
      gl.uniform1f(loc("uFrame"), Math.round(blink * 12));
      gl.uniform4fv(loc("uBlinkBox"), config.blink.box);
      setUnit(3, id === "master" ? masterAtlas : closeupAtlas, "uAtlas");
    }
    setUnit(0, plane.image, "uImage");
    gl.drawElements(gl.TRIANGLES, plane.count, gl.UNSIGNED_SHORT, 0);
    lastDraws++;
  };
  const drawParticles = (
    layout: KingCinematicLayout,
    seconds: number,
    kind: 0 | 1 | 2,
    quality: string,
  ) => {
    const count = quality === "full" ? [46, 27, 18][kind] : [25, 14, 10][kind];
    const width = layout.width,
      height = layout.height;
    const vent = layout.anchors.vent;
    for (let i = 0; i < count; i++) {
      const seed = i + kind * 137;
      const speed = 0.012 + hash(seed + 2) * 0.023;
      const phase = (hash(seed + 3) + seconds * speed) % 1;
      const offset = i * 5;
      const x =
        kind === 2
          ? vent[0] +
            (hash(seed + 4) - 0.5) * 65 +
            Math.sin(seconds * 0.8 + seed) * 11 * phase
          : hash(seed + 4) * width +
            layout.camera.pointerX * (kind === 0 ? 4 : 18);
      const y =
        kind === 2
          ? vent[1] - phase * 135
          : ((hash(seed + 5) + seconds * speed * (kind === 0 ? 0.3 : 0.65)) %
              1) *
            height;
      particleData[offset] = x;
      particleData[offset + 1] = y;
      particleData[offset + 2] =
        kind === 0
          ? 1.3 + hash(seed + 6)
          : kind === 1
            ? 2.1 + hash(seed + 6) * 1.6
            : 2.5 + hash(seed + 6) * 2.7;
      particleData[offset + 3] =
        (kind === 2 ? 0.34 : kind === 0 ? 0.12 : 0.2) *
        (kind === 2 ? Math.sin(Math.PI * phase) : 1);
      particleData[offset + 4] = kind;
    }
    gl.useProgram(particlesProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, particleData.subarray(0, count * 5));
    const p = gl.getAttribLocation(particlesProgram, "aParticle"),
      k = gl.getAttribLocation(particlesProgram, "aKind");
    gl.enableVertexAttribArray(p);
    gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(k, 1, gl.FLOAT, false, 20, 16);
    gl.uniform2f(
      gl.getUniformLocation(particlesProgram, "uViewport"),
      width,
      height,
    );
    gl.drawArrays(gl.POINTS, 0, count);
    lastDraws++;
    gl.disableVertexAttribArray(p);
    gl.disableVertexAttribArray(k);
    gl.useProgram(main);
    gl.enableVertexAttribArray(positionLoc);
    gl.enableVertexAttribArray(uvLoc);
  };
  return {
    render(layout, seconds, reduced, quality) {
      if (disposed || gl.isContextLost()) return;
      const start = performance.now();
      lastDraws = 0;
      gl.useProgram(main);
      gl.enableVertexAttribArray(positionLoc);
      gl.enableVertexAttribArray(uvLoc);
      dimensions(layout.width, layout.height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(loc("uTime"), seconds);
      gl.uniform1f(loc("uMotion"), reduced ? 0 : 1);
      gl.uniform2f(
        loc("uVent"),
        layout.anchors.vent[0],
        layout.anchors.vent[1],
      );
      const heat =
        !reduced &&
        quality === "full" &&
        canvas.width * canvas.height < 2700000;
      if (heat) {
        backgroundTarget();
        // An FBO attachment cannot remain bound for sampling on any texture unit.
        gl.activeTexture(gl.TEXTURE4);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      } else gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      drawLayer("base", layout, seconds, reduced);
      drawLayer("smoke", layout, seconds, reduced);
      if (heat) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.disable(gl.BLEND);
        setUnit(4, backdrop!, "uBackdrop");
        drawRect(0, 0, layout.width, layout.height, 5);
        gl.enable(gl.BLEND);
      }
      drawLayer("volcano", layout, seconds, reduced);
      if (!reduced) drawParticles(layout, seconds, 2, quality);
      drawLayer("distant", layout, seconds, reduced);
      if (!reduced) drawParticles(layout, seconds, 0, quality);
      drawLayer("mid", layout, seconds, reduced);
      if (
        layout.cinematic.shot === "full" &&
        layout.cinematic.shadowOpacity > 0
      ) {
        setUnit(0, white, "uImage");
        for (const s of kingShadowGeometry(layout))
          drawRect(
            s.x - s.rx,
            s.y - s.ry,
            s.rx * 2,
            s.ry * 2,
            4,
            s.opacity * layout.cinematic.shadowOpacity,
          );
      }
      if (layout.cinematic.shot === "full")
        drawLayer("master", layout, seconds, reduced);
      if (layout.cinematic.shot === "closeup")
        drawLayer("closeup", layout, seconds, reduced);
      if (!reduced) drawParticles(layout, seconds, 1, quality);
      drawLayer("ferns", layout, seconds, reduced);
      drawLayer("boulders", layout, seconds, reduced);
      drawLayer("tree", layout, seconds, reduced);
      drawLayer("reveal", layout, seconds, reduced);
      gl.flush();
      const elapsed = performance.now() - start;
      samples[frames % samples.length] = elapsed;
      frames++;
      total += elapsed;
    },
    stats() {
      const count = Math.min(frames, samples.length);
      const ordered = Array.from(samples.slice(0, count)).sort((a, b) => a - b);
      return {
        frames,
        meanMs: frames ? total / frames : 0,
        medianMs: ordered[Math.floor(count * 0.5)] ?? 0,
        p95Ms: ordered[Math.floor(count * 0.95)] ?? 0,
        lastDraws,
        bufferWidth: canvas.width,
        bufferHeight: canvas.height,
        contexts: 1,
      };
    },
    project(id, x, y, layout) {
      const rig = rigs[id];
      const p = rig.projectSourcePoint(x, y, rig.positions);
      const rect = layout.rects[id];
      return [rect.x + p[0] * rect.scale, rect.y + p[1] * rect.scale];
    },
    dispose() {
      disposed = true;
      for (const b of allBuffers) gl.deleteBuffer(b);
      for (const t of allTextures) gl.deleteTexture(t);
      if (backdrop) gl.deleteTexture(backdrop);
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
      gl.deleteProgram(main);
      gl.deleteProgram(particlesProgram);
    },
  };
}
