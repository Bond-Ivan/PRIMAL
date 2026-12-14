import { createMosasaurRig, mosasaurConfig } from "./mosasaurPose";

const source = "/assets-optimized/scene-05";
const vertexSource = `
attribute vec2 a_position;
attribute vec2 a_uv;
uniform vec2 u_resolution;
varying vec2 v_uv;
void main() {
  vec2 clip = a_position / u_resolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
}`;

// The caustic helper is the supplied Stage 6.0 reference/caustics.glsl.
const fragmentSource = `
precision highp float;
uniform sampler2D u_texture;
uniform sampler2D u_mask;
uniform float u_seconds;
uniform float u_strength;
uniform vec2 u_sourceSize;
varying vec2 v_uv;
float primalCaustics(vec2 q, float t) {
  float u=q.x+.19*sin(1.7*q.y+.73*t)+.12*sin(.9*q.x+1.35*q.y-.43*t);
  float v=q.y+.22*sin(1.4*q.x-.62*t)+.11*sin(1.25*q.x-.85*q.y+.91*t);
  float a=abs(sin(u*3.14159265+v*.78+.58*t));
  float b=abs(sin(v*3.14159265-u*.88-.49*t));
  float c=abs(sin((u+v)*2.1+.65*sin(u*.75)-.36*t));
  float f=1.0-smoothstep(.025,.215,min(a,b));
  float g=1.0-smoothstep(.018,.168,c);
  return clamp(.77*f+.40*g,0.0,1.0);
}
vec4 primalApplyCaustics(vec4 sourceColor, float receiver, vec2 q, float seconds, float strength) {
  float k=primalCaustics(q,seconds)*clamp(receiver,0.0,1.0)*max(strength,0.0);
  vec3 rgb=clamp(sourceColor.rgb*(1.0+k*vec3(.83,.98,.79))+k*vec3(.058,.083,.073),0.0,1.0);
  return vec4(rgb,sourceColor.a);
}
void main() {
  vec4 color = texture2D(u_texture, v_uv);
  if (color.a < .002) discard;
  float receiver = texture2D(u_mask, v_uv).r;
  vec2 q = (v_uv * u_sourceSize) / 190.0;
  gl_FragColor = primalApplyCaustics(color, receiver, q, u_seconds, u_strength);
}`;

function compile(gl: WebGLRenderingContext, type: number, sourceCode: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not allocate mosasaur shader");
  gl.shaderSource(shader, sourceCode);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    throw new Error(String(gl.getShaderInfoLog(shader)));
  return shader;
}

function makeProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) throw new Error("Could not allocate mosasaur program");
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(String(gl.getProgramInfoLog(program)));
  return program;
}

async function loadTexture(gl: WebGLRenderingContext, url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const texture = gl.createTexture();
  if (!texture) throw new Error("Could not allocate mosasaur texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

export interface MosasaurRenderer {
  draw(
    seconds: number,
    strength: number,
    lightStrength: number,
    quality: "full" | "light",
    lightSeconds?: number,
  ): boolean;
  projectSourcePoint(x: number, y: number): number[] | null;
  dispose(): void;
}

export async function createMosasaurRenderer(
  canvas: HTMLCanvasElement,
): Promise<MosasaurRenderer> {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) throw new Error("WebGL unavailable for mosasaur");
  let program: WebGLProgram | null = null;
  let positionBuffer: WebGLBuffer | null = null;
  let uvBuffer: WebGLBuffer | null = null;
  let indexBuffer: WebGLBuffer | null = null;
  let colorTexture: WebGLTexture | null = null;
  let maskTexture: WebGLTexture | null = null;
  try {
    const rig = createMosasaurRig();
    program = makeProgram(gl);
    positionBuffer = gl.createBuffer();
    uvBuffer = gl.createBuffer();
    indexBuffer = gl.createBuffer();
    if (!positionBuffer || !uvBuffer || !indexBuffer)
      throw new Error("Could not allocate mosasaur mesh buffers");
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, rig.positions.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, rig.uv, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, rig.indices, gl.STATIC_DRAW);
    [colorTexture, maskTexture] = await Promise.all([
      loadTexture(gl, `${source}/s05-mosasaur-rig.webp`),
      loadTexture(gl, `${source}/s05-mosasaur-rig-caustics-mask.png`),
    ]);
    const activeProgram = program;
    const activePosition = positionBuffer;
    const activeUv = uvBuffer;
    const activeIndex = indexBuffer;
    const activeColor = colorTexture;
    const activeMask = maskTexture;
    gl.useProgram(activeProgram);
    const aPosition = gl.getAttribLocation(activeProgram, "a_position");
    const aUv = gl.getAttribLocation(activeProgram, "a_uv");
    gl.bindBuffer(gl.ARRAY_BUFFER, activePosition);
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, activeUv);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, activeIndex);
    gl.uniform2f(
      gl.getUniformLocation(activeProgram, "u_resolution"),
      mosasaurConfig.texture.size[0],
      mosasaurConfig.texture.size[1],
    );
    gl.uniform2f(
      gl.getUniformLocation(activeProgram, "u_sourceSize"),
      mosasaurConfig.texture.size[0],
      mosasaurConfig.texture.size[1],
    );
    gl.uniform1i(gl.getUniformLocation(activeProgram, "u_texture"), 0);
    gl.uniform1i(gl.getUniformLocation(activeProgram, "u_mask"), 1);
    const secondsUniform = gl.getUniformLocation(activeProgram, "u_seconds");
    const strengthUniform = gl.getUniformLocation(activeProgram, "u_strength");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    let frames = 0;
    let totalDrawMs = 0;
    const draw = (
      seconds: number,
      strength: number,
      lightStrength: number,
      quality: "full" | "light",
      lightSeconds = seconds,
    ) => {
      if (gl.isContextLost()) return false;
      const started = performance.now();
      const cssWidth = canvas.clientWidth;
      if (!cssWidth) return false;
      const width = Math.max(
        320,
        Math.min(
          quality === "light" ? 960 : 1600,
          Math.round(cssWidth * Math.min(devicePixelRatio || 1, 2)),
        ),
      );
      const height = Math.round(
        (width * mosasaurConfig.texture.size[1]) /
          mosasaurConfig.texture.size[0],
      );
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      rig.poseAtTime(seconds, strength);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(activeProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, activePosition);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, rig.positions);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, activeColor);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, activeMask);
      gl.uniform1f(secondsUniform, lightSeconds);
      gl.uniform1f(strengthUniform, lightStrength);
      gl.drawElements(gl.TRIANGLES, rig.indices.length, gl.UNSIGNED_SHORT, 0);
      frames++;
      totalDrawMs += performance.now() - started;
      canvas.dataset.rigFrame = String(frames);
      canvas.dataset.rigPhase = (
        ((seconds / mosasaurConfig.motion.periodSeconds) % 1) *
        360
      ).toFixed(1);
      canvas.dataset.rigStrength = strength.toFixed(3);
      canvas.dataset.rigCausticTime = lightSeconds.toFixed(2);
      if (frames % 30 === 0)
        canvas.dataset.rigDrawMs = (totalDrawMs / frames).toFixed(2);
      return true;
    };
    draw(0, 0, 0, "full");
    return {
      draw,
      projectSourcePoint: rig.projectSourcePoint,
      dispose() {
        gl.deleteTexture(activeColor);
        gl.deleteTexture(activeMask);
        gl.deleteBuffer(activePosition);
        gl.deleteBuffer(activeUv);
        gl.deleteBuffer(activeIndex);
        gl.deleteProgram(activeProgram);
        if (!canvas.isConnected)
          gl.getExtension("WEBGL_lose_context")?.loseContext();
      },
    };
  } catch (error) {
    if (colorTexture) gl.deleteTexture(colorTexture);
    if (maskTexture) gl.deleteTexture(maskTexture);
    if (positionBuffer) gl.deleteBuffer(positionBuffer);
    if (uvBuffer) gl.deleteBuffer(uvBuffer);
    if (indexBuffer) gl.deleteBuffer(indexBuffer);
    if (program) gl.deleteProgram(program);
    if (!canvas.isConnected)
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    throw error;
  }
}
